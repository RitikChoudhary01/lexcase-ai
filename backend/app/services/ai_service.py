"""
AI document summarization service.

Supports Azure OpenAI, Google Gemini, and standard OpenAI endpoints.
Extracts text from PDFs, chunks large documents, and returns structured
JSON summaries for legal document analysis.
"""
from __future__ import annotations

import json
import logging
import os
import re
from typing import Any

from app.core.config import settings
from app.models.document import Document

logger = logging.getLogger(__name__)

# ── Constants ───────────────────────────────────────────────────────────────

SYSTEM_PROMPT = """\
You are a legal document analysis assistant specializing in case law, contracts, \
court filings, and legal correspondence.

Analyze the provided legal document text and return a structured JSON summary.

Return ONLY valid JSON in this exact format (no markdown fences):
{
  "document_type": "<type of legal document, e.g. Contract, Court Filing, Brief>",
  "summary": "<concise 150-word summary of the document>",
  "key_points": ["<point 1>", "<point 2>", "..."],
  "important_dates": ["<date and context, e.g. '2026-03-15 - Filing deadline'>"],
  "parties": ["<party name and role, e.g. 'Acme Corp - Defendant'>"],
  "action_items": ["<required action, e.g. 'File response by 2026-04-01'>"]
}

IMPORTANT RULES:
1. This summary is informational only and does NOT constitute legal advice.
2. All output must be reviewed by a qualified lawyer before use.
3. Be precise with dates and party names.
4. Identify the document type accurately.
5. Flag any unusual or potentially problematic clauses."""

CHUNK_MAX_CHARS = 12000


# ── Text extraction ─────────────────────────────────────────────────────────

def extract_text_from_pdf(file_path: str) -> str:
    """Extract plain text from a PDF using PyPDF2."""
    try:
        import PyPDF2

        text_parts: list[str] = []
        with open(file_path, "rb") as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
        return "\n".join(text_parts).strip()
    except Exception as exc:
        logger.error("PDF extraction failed for %s: %s", file_path, exc)
        return f"[Error extracting PDF text: {exc}]"


def read_text_file(file_path: str) -> str:
    """Read a plain text / DOC file."""
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read().strip()
    except Exception as exc:
        logger.error("Text file read failed for %s: %s", file_path, exc)
        return f"[Could not read file: {exc}]"


def _extract_word_text(file_path: str) -> str:
    """Extract text from a .doc/.docx Word file using python-docx."""
    try:
        from docx import Document as DocxDocument
        doc = DocxDocument(file_path)
        return "\n".join(p.text for p in doc.paragraphs if p.text.strip()).strip()
    except Exception as exc:
        logger.warning("python-docx failed for %s, falling back to text read: %s", file_path, exc)
        return read_text_file(file_path)


def chunk_text(text: str, max_chars: int = CHUNK_MAX_CHARS) -> list[str]:
    """Split text into chunks at sentence boundaries."""
    chunks: list[str] = []
    while len(text) > max_chars:
        split_at = text.rfind(". ", 0, max_chars)
        if split_at == -1:
            split_at = max_chars
        chunks.append(text[: split_at + 1].strip())
        text = text[split_at + 1 :].strip()
    if text:
        chunks.append(text)
    return chunks


def _strip_markdown_fences(raw: str) -> str:
    """Remove accidental markdown code fences around JSON."""
    return re.sub(r"^```(?:json)?\s*|```$", "", raw, flags=re.MULTILINE).strip()


def _fallback_summary(reason: str = "No AI API configured.") -> dict[str, Any]:
    return {
        "document_type": "Unknown",
        "summary": reason,
        "key_points": [],
        "important_dates": [],
        "parties": [],
        "action_items": [],
        "ai_model": "none",
    }


# ── AI provider backends ────────────────────────────────────────────────────

async def _call_azure_openai(prompt: str) -> dict[str, Any]:
    """Call Azure OpenAI (or Azure AI Foundry endpoint) and parse JSON."""
    from openai import AzureOpenAI, OpenAI

    endpoint = settings.AZURE_OPENAI_ENDPOINT.rstrip("/")

    # Azure AI Foundry endpoints contain /openai/v1 — use standard OpenAI client
    if "/openai/v1" in endpoint:
        client = OpenAI(api_key=settings.AZURE_OPENAI_API_KEY, base_url=endpoint)
    else:
        client = AzureOpenAI(
            api_key=settings.AZURE_OPENAI_API_KEY,
            azure_endpoint=endpoint,
            api_version="2024-12-01-preview",
        )

    response = client.chat.completions.create(
        model=settings.AZURE_OPENAI_MODEL,
        messages=[
            {"role": "system", "content": "You are a legal document analysis assistant. Always respond with valid JSON only."},
            {"role": "user", "content": prompt},
        ],
        temperature=0.2,
        max_tokens=1500,
    )
    raw = response.choices[0].message.content.strip()
    return json.loads(_strip_markdown_fences(raw))


async def _call_gemini(prompt: str) -> dict[str, Any]:
    """Call Google Gemini and parse JSON."""
    import google.generativeai as genai

    genai.configure(api_key=settings.GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-1.5-pro")
    response = model.generate_content(prompt)
    text = response.text.strip()
    return json.loads(_strip_markdown_fences(text))


async def _call_openai(prompt: str) -> dict[str, Any]:
    """Call standard OpenAI and parse JSON."""
    from openai import OpenAI

    client = OpenAI(api_key=settings.OPENAI_API_KEY)
    response = client.chat.completions.create(
        model="gpt-4o",
        messages=[
            {"role": "system", "content": "You are a legal document analysis assistant. Always respond with valid JSON only."},
            {"role": "user", "content": prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
        max_tokens=1500,
    )
    return json.loads(response.choices[0].message.content)


# ── Main pipeline ───────────────────────────────────────────────────────────

async def generate_document_summary(document: Document) -> dict[str, Any]:
    """
    Full AI summarization pipeline:
      1. Extract text from stored file (PDF, TXT, DOCX, DOC)
      2. Chunk large documents (use first chunk for summary)
      3. Call the configured AI provider
      4. Return structured summary dict
    """
    file_path = os.path.join(settings.UPLOAD_DIR, document.stored_filename)

    if not os.path.exists(file_path):
        return _fallback_summary(f"Document file not found on server: {document.stored_filename}")

    # Step 1 — Extract text based on file type
    file_type = (document.file_type or "").lower().strip(".")
    original_name = (document.original_filename or "").lower()

    if file_type == "pdf" or original_name.endswith(".pdf"):
        raw_text = extract_text_from_pdf(file_path)
    elif file_type in ("txt",) or original_name.endswith(".txt"):
        raw_text = read_text_file(file_path)
    elif file_type in ("doc", "docx") or original_name.endswith((".doc", ".docx")):
        # Try python-docx for Word files
        raw_text = _extract_word_text(file_path)
    else:
        # Fallback: try as plain text
        raw_text = read_text_file(file_path)

    if not raw_text:
        return _fallback_summary("Unable to extract any text from this document.")
    if raw_text.startswith("[Error") or raw_text.startswith("[Could not"):
        return _fallback_summary(raw_text)

    # Step 2 — Chunk (use first chunk for summary)
    chunks = chunk_text(raw_text)
    document_text = chunks[0]
    prompt = f"{SYSTEM_PROMPT}\n\nDOCUMENT TEXT:\n{document_text}"

    # Step 3 — Call configured AI provider
    provider = settings.AI_PROVIDER.lower()
    result: dict[str, Any] | None = None

    try:
        if provider == "azure" and settings.AZURE_OPENAI_API_KEY:
            result = await _call_azure_openai(prompt)
            result["ai_model"] = f"azure/{settings.AZURE_OPENAI_MODEL}"

        elif provider == "gemini" and settings.GEMINI_API_KEY:
            result = await _call_gemini(prompt)
            result["ai_model"] = "gemini-1.5-pro"

        elif provider == "openai" and settings.OPENAI_API_KEY:
            result = await _call_openai(prompt)
            result["ai_model"] = "gpt-4o"

        elif settings.OPENAI_API_KEY:
            result = await _call_openai(prompt)
            result["ai_model"] = "gpt-4o"

    except json.JSONDecodeError as exc:
        logger.error("AI returned invalid JSON: %s", exc)
        return _fallback_summary(f"AI returned invalid JSON: {exc}")
    except Exception as exc:
        logger.error("AI provider '%s' call failed: %s", provider, exc)
        return _fallback_summary(f"AI call failed ({provider}): {exc}")

    if result is None:
        return _fallback_summary("No AI API key configured.")

    return result
