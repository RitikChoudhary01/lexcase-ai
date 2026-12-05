import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Sparkles, CheckCircle, AlertCircle, RefreshCw, ArrowLeft,
  Calendar, Users, CheckSquare, FileText, ShieldAlert, Check,
  Brain, Zap, Clock
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

// ── Theme card styles ──────────────────────────────────────────────────────────
const themeCard = {
  background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
  border: '1px solid var(--border-base)',
  borderRadius: '1rem',
  boxShadow: 'var(--shadow-card)',
  padding: '1.5rem',
}

// ── Section block ─────────────────────────────────────────────────────────────
function SectionCard({ icon: Icon, iconColor, title, children }) {
  return (
    <div style={themeCard}>
      <div className="flex items-center gap-2.5 mb-4">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${iconColor}18`, boxShadow: `0 0 10px ${iconColor}20` }}
        >
          <Icon size={14} style={{ color: iconColor }} />
        </div>
        <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  )
}

// ── Bullet list item ──────────────────────────────────────────────────────────
function BulletItem({ text, color }) {
  return (
    <li className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
      <span
        className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
        style={{ background: color, boxShadow: `0 0 5px ${color}` }}
      />
      <span>{text}</span>
    </li>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function AISummary() {
  const { id } = useParams()
  const [summary, setSummary] = useState(null)
  const [document, setDocument] = useState(null)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    api.get(`/documents/${id}`).then(r => setDocument(r.data)).catch(() => {})
    setLoading(true)
    api.get(`/ai/summary/${id}`)
      .then(r => setSummary(r.data))
      .catch(() => setSummary(null))
      .finally(() => setLoading(false))
  }, [id])

  const generate = async () => {
    setGenerating(true)
    try {
      const res = await api.post(`/ai/summarize/${id}`)
      setSummary(res.data)
      toast.success('AI summary generated successfully!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const verify = async (verified) => {
    try {
      const res = await api.patch(`/ai/summary/${id}/verify`, { human_verified: verified })
      setSummary(res.data)
      toast.success(verified ? 'Summary approved by lawyer ✓' : 'Verification status revoked')
    } catch {
      toast.error('Failed to update verification status')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">

      {/* Back link */}
      <Link
        to="/documents"
        className="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
        style={{ color: 'var(--text-brand)' }}
      >
        <ArrowLeft size={13} />
        <span>Back to Documents</span>
      </Link>

      {/* ── Header Banner ── */}
      <div
        className="relative overflow-hidden rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        style={{
          background: 'linear-gradient(135deg, rgba(5,150,105,0.12) 0%, rgba(16,185,129,0.06) 50%, var(--bg-hover) 100%)',
          border: '1px solid var(--border-brand)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Top shimmer line */}
        <div
          className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.5), transparent)' }}
        />

        <div className="flex items-center gap-4">
          {/* Icon orb */}
          <div
            className="w-13 h-13 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, #5b21b6, #7c3aed)',
              width: 52, height: 52,
              boxShadow: '0 0 24px rgba(139,92,246,0.35), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
          >
            <Brain size={22} className="text-white" />
          </div>

          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                AI Document Summary
              </h1>
              {summary?.human_verified ? (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ background: 'rgba(16,185,129,0.12)', color: '#10b981', border: '1px solid rgba(16,185,129,0.25)' }}
                >
                  <Check size={11} /> Lawyer Approved
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold"
                  style={{ background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.22)' }}
                >
                  <AlertCircle size={11} /> Awaiting Review
                </span>
              )}
            </div>
            <p className="text-xs mt-1 font-mono" style={{ color: 'var(--text-secondary)' }}>
              {document?.original_filename || 'Legal Document File'}
            </p>
            {summary?.ai_model && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <Zap size={10} style={{ color: 'var(--text-brand)' }} />
                <span className="text-[10px] font-semibold" style={{ color: 'var(--text-brand)' }}>
                  {summary.ai_model}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            onClick={generate}
            disabled={generating}
            className="btn-secondary text-xs flex items-center gap-1.5 py-2 px-4 disabled:opacity-50"
          >
            <RefreshCw size={12} className={generating ? 'animate-spin' : ''} />
            <span>{generating ? 'Regenerating…' : 'Re-summarize'}</span>
          </button>

          {summary && (
            <button
              onClick={() => verify(!summary.human_verified)}
              className="flex items-center gap-1.5 py-2 px-4 text-xs font-semibold rounded-xl transition-all duration-200"
              style={summary.human_verified ? {
                background: 'rgba(245,158,11,0.1)',
                border: '1px solid rgba(245,158,11,0.25)',
                color: '#f59e0b',
              } : {
                background: 'linear-gradient(135deg, #059669, #10b981)',
                boxShadow: '0 0 20px rgba(16,185,129,0.3)',
                color: '#ffffff',
              }}
            >
              <CheckCircle size={13} />
              <span>{summary.human_verified ? 'Revoke Approval' : 'Approve & Verify'}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── AI Disclaimer ── */}
      <div
        className="flex items-start gap-3 p-4 rounded-xl text-xs leading-relaxed"
        style={{
          background: 'rgba(245,158,11,0.06)',
          border: '1px solid rgba(245,158,11,0.18)',
          color: '#d97706',
        }}
      >
        <ShieldAlert size={16} className="flex-shrink-0 mt-0.5 text-amber-500" />
        <p>
          <strong className="font-bold">AI drafts, lawyers decide: </strong>
          Every summary ships flagged with{' '}
          <code
            className="px-1.5 py-0.5 rounded text-[11px] font-mono"
            style={{ background: 'rgba(245,158,11,0.1)', color: '#d97706' }}
          >
            human_verified: false
          </code>
          . AI summaries are informational drafts only — never legal advice.
          Verify all clauses before relying upon them in pleadings.
        </p>
      </div>

      {/* ── States ── */}
      {loading ? (
        <div style={themeCard} className="text-center py-16">
          <div
            className="mx-auto mb-3"
            style={{
              width: 36, height: 36,
              border: '2px solid rgba(16,185,129,0.15)',
              borderTop: '2px solid #10b981',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Loading structured brief…
          </p>
        </div>
      ) : !summary ? (
        <div style={themeCard} className="text-center py-16 space-y-4">
          <div
            className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center mb-2"
            style={{
              background: 'rgba(139,92,246,0.1)',
              border: '1px solid rgba(139,92,246,0.2)',
            }}
          >
            <Brain size={24} style={{ color: '#a78bfa' }} />
          </div>
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>No AI summary yet</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Generate an AI-powered brief for this document in seconds.
          </p>
          <button
            onClick={generate}
            disabled={generating}
            className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-5 mt-2"
          >
            <Sparkles size={13} />
            <span>{generating ? 'Extracting & Summarizing…' : 'Generate AI Brief'}</span>
          </button>
        </div>
      ) : (
        /* ── Structured Summary Cards ── */
        <div className="space-y-4 animate-fade-in-up">

          {/* Executive Brief */}
          <SectionCard icon={FileText} iconColor="#a78bfa" title="Executive Brief">
            <div className="flex items-center justify-between mb-3">
              <span
                className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                style={{ background: 'rgba(139,92,246,0.12)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.22)' }}
              >
                {summary.document_type || 'Contract / Pleading'}
              </span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              {summary.summary_text}
            </p>
          </SectionCard>

          {/* Key Legal Points */}
          <SectionCard icon={FileText} iconColor="#10b981" title="Key Legal Points">
            <ul className="space-y-2.5">
              {(summary.key_points || []).map((point, i) => (
                <BulletItem key={i} text={point} color="#10b981" />
              ))}
            </ul>
          </SectionCard>

          {/* Dates + Parties */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SectionCard icon={Calendar} iconColor="#fbbf24" title="Important Dates & Deadlines">
              <ul className="space-y-2.5">
                {(summary.important_dates || []).map((date, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: 'var(--text-primary)' }}>
                    <span
                      className="w-1.5 h-1.5 rounded-full mt-2 flex-shrink-0"
                      style={{ background: '#fbbf24', boxShadow: '0 0 5px #fbbf24' }}
                    />
                    <span className="font-mono text-xs">{date}</span>
                  </li>
                ))}
                {(summary.important_dates || []).length === 0 && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No critical dates identified.</p>
                )}
              </ul>
            </SectionCard>

            <SectionCard icon={Users} iconColor="#a78bfa" title="Identified Parties">
              <ul className="space-y-2.5">
                {(summary.parties || []).map((party, i) => (
                  <BulletItem key={i} text={party} color="#a78bfa" />
                ))}
                {(summary.parties || []).length === 0 && (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No named parties extracted.</p>
                )}
              </ul>
            </SectionCard>
          </div>

          {/* Action Items */}
          {summary.action_items?.length > 0 && (
            <SectionCard icon={CheckSquare} iconColor="#f87171" title="Recommended Action Items">
              <ul className="space-y-2.5">
                {summary.action_items.map((action, i) => (
                  <BulletItem key={i} text={action} color="#f87171" />
                ))}
              </ul>
            </SectionCard>
          )}

          {/* Meta footer */}
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-[11px]"
            style={{
              background: 'var(--bg-hover)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <Clock size={12} />
            <span>
              AI-generated via <strong style={{ color: 'var(--text-secondary)' }}>{summary.ai_model || 'Azure GPT-4.1 mini'}</strong>
              {summary.human_verified
                ? ' · Verified by qualified lawyer'
                : ' · Pending lawyer review — not legal advice'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
