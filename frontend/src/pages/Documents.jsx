import { useEffect, useState, useRef } from 'react'
import {
  FileText, Upload, Trash2, Sparkles, Eye, Download, Search,
  ShieldCheck, RefreshCw, X, FileCheck, AlertCircle
} from 'lucide-react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Documents() {
  const [documents, setDocuments] = useState([])
  const [cases, setCases] = useState([])
  const [search, setSearch] = useState('')
  const [caseFilter, setCaseFilter] = useState('all')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [caseId, setCaseId] = useState('')
  const [description, setDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [summarizingId, setSummarizingId] = useState(null)
  const fileRef = useRef()

  const load = () => {
    api.get('/documents/').then(r => setDocuments(r.data)).catch(() => {})
    api.get('/cases/').then(r => setCases(r.data)).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    const file = fileRef.current?.files?.[0]
    if (!file) return toast.error('Please choose a file to upload')
    if (!caseId) return toast.error('Please select an associated case')

    setUploading(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('case_id', caseId)
      if (description) form.append('description', description)

      await api.post('/documents/upload', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      toast.success(`"${file.name}" uploaded successfully!`)
      setShowUploadModal(false)
      setCaseId('')
      setDescription('')
      if (fileRef.current) fileRef.current.value = ''
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSummarize = async (e, id) => {
    e.preventDefault()
    e.stopPropagation()
    setSummarizingId(id)
    try {
      await api.post(`/ai/summarize/${id}`)
      toast.success('AI summary generated successfully with Azure GPT-4.1 mini!')
      load()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'AI summarization failed')
    } finally {
      setSummarizingId(null)
    }
  }

  const deleteDoc = async (id) => {
    if (!confirm('Are you sure you want to delete this document?')) return
    try {
      await api.delete(`/documents/${id}`)
      toast.success('Document deleted')
      load()
    } catch (err) {
      toast.error('Failed to delete document')
    }
  }

  const filtered = documents.filter(d => {
    const matchSearch =
      d.original_filename?.toLowerCase().includes(search.toLowerCase()) ||
      d.description?.toLowerCase().includes(search.toLowerCase()) ||
      d.tags?.toLowerCase().includes(search.toLowerCase())
    const matchCase = caseFilter === 'all' || String(d.case_id) === String(caseFilter)
    return matchSearch && matchCase
  })

  return (
    <div className="space-y-6">
      {/* Top Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search documents by name or tag..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <select
            className="input text-xs w-auto py-2 font-medium"
            value={caseFilter}
            onChange={e => setCaseFilter(e.target.value)}
          >
            <option value="all">All cases</option>
            {cases.map(c => (
              <option key={c.id} value={c.id}>
                {c.case_number} — {c.title?.slice(0, 30)}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-xl shadow-sm"
          >
            <Upload size={15} />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div
        className="p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed transition-colors"
        style={{
          background: 'rgba(16,185,129,0.06)',
          border: '1px solid rgba(16,185,129,0.18)',
          color: 'var(--text-secondary)',
        }}
      >
        <ShieldCheck size={18} className="mt-0.5 flex-shrink-0" style={{ color: '#10b981' }} />
        <div>
          <p>
            <strong className="font-semibold" style={{ color: 'var(--text-primary)' }}>Secure Document Vault:</strong>{' '}
            Supports <span className="font-mono font-medium text-emerald-400">PDF, TXT, DOCX, DOC</span> files up to 20 MB.
            AI summaries are generated using <strong className="font-semibold text-emerald-400">Azure OpenAI GPT-4.1 mini</strong> and require lawyer verification before use.
          </p>
          <p className="mt-1 font-medium" style={{ color: 'var(--text-brand)' }}>
            {documents.length} document(s) registered in vault.
          </p>
        </div>
      </div>

      {/* Document Rows List */}
      <div className="space-y-3.5">
        {filtered.length === 0 ? (
          <div className="card text-center py-16">
            <FileText size={36} className="mx-auto mb-3 opacity-40" style={{ color: 'var(--text-muted)' }} />
            <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>No legal documents found</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Upload your legal PDFs or text files to generate AI summaries.
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-primary mt-4 inline-flex items-center gap-2 text-xs py-2 px-4"
            >
              <Upload size={14} /> Upload First Document
            </button>
          </div>
        ) : (
          filtered.map(d => {
            const ext = (d.file_type || d.original_filename?.split('.').pop() || 'PDF').toUpperCase()
            const isPdf = ext === 'PDF'
            const isTxt = ext === 'TXT'
            const iconBg = isPdf
              ? 'linear-gradient(135deg, #7c3aed, #a855f7)'
              : isTxt
              ? 'linear-gradient(135deg, #059669, #10b981)'
              : 'linear-gradient(135deg, #2563eb, #38bdf8)'

            return (
              <div
                key={d.id}
                className="card card-hover p-4.5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all"
                style={{
                  background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
                  border: '1px solid var(--border-base)',
                }}
              >
                {/* Left: Document Icon & Meta */}
                <div className="flex items-center gap-4 min-w-0 flex-1">
                  <div
                    className="w-11 h-11 rounded-xl text-white flex items-center justify-center flex-shrink-0 shadow-md"
                    style={{ background: iconBg }}
                  >
                    <FileText size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="font-bold text-sm truncate transition-colors"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {d.original_filename}
                    </h3>
                    <p
                      className="text-xs font-mono mt-0.5 truncate"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Case #{d.case_id} · {d.file_size ? `${(d.file_size / 1024).toFixed(1)} KB` : 'N/A'} ·{' '}
                      <span className="font-semibold text-emerald-400">{ext}</span> ·{' '}
                      {d.created_at ? new Date(d.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'}
                    </p>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0 w-full md:w-auto justify-end">
                  {/* AI Summary Link */}
                  <Link
                    to={`/documents/${d.id}/summary`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
                    style={{
                      background: 'rgba(16,185,129,0.12)',
                      color: '#34d399',
                      border: '1px solid rgba(16,185,129,0.25)',
                    }}
                  >
                    <Sparkles size={13} style={{ color: '#10b981' }} />
                    <span>View AI Brief</span>
                  </Link>

                  {/* Re-summarize Button */}
                  <button
                    onClick={e => handleSummarize(e, d.id)}
                    disabled={summarizingId === d.id}
                    title="Regenerate AI summary with Azure GPT-4.1 mini"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all disabled:opacity-50"
                    style={{
                      background: 'rgba(124,58,237,0.12)',
                      color: '#c084fc',
                      border: '1px solid rgba(124,58,237,0.25)',
                    }}
                  >
                    <RefreshCw size={12} className={summarizingId === d.id ? 'animate-spin' : ''} />
                    <span>{summarizingId === d.id ? 'Generating...' : 'Re-summarize'}</span>
                  </button>

                  {/* Download Button */}
                  <a
                    href={`http://localhost:8000${d.storage_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 rounded-xl transition-colors"
                    style={{
                      background: 'var(--bg-hover)',
                      border: '1px solid var(--border-base)',
                      color: 'var(--text-secondary)',
                    }}
                    title="Download file"
                  >
                    <Download size={14} />
                  </a>

                  {/* Delete Button */}
                  <button
                    onClick={() => deleteDoc(d.id)}
                    className="p-2 rounded-xl transition-colors hover:text-red-400"
                    style={{
                      background: 'rgba(239,68,68,0.08)',
                      border: '1px solid rgba(239,68,68,0.2)',
                      color: '#f87171',
                    }}
                    title="Delete document"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: 'rgba(0, 0, 0, 0.75)', backdropFilter: 'blur(8px)' }}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 relative animate-fade-in-up"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-base)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(16,185,129,0.12)' }}
                >
                  <Upload size={16} style={{ color: '#10b981' }} />
                </div>
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
                  Upload Legal Document
                </h2>
              </div>
              <button
                onClick={() => setShowUploadModal(false)}
                className="p-1.5 rounded-lg transition-colors"
                style={{ color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Associate With Legal Case *
                </label>
                <select
                  className="input cursor-pointer"
                  value={caseId}
                  onChange={e => setCaseId(e.target.value)}
                  required
                  style={{
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="" disabled>Select legal case...</option>
                  {cases.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.case_number} — {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Document File (PDF, TXT, DOCX) *
                </label>
                <div
                  className="p-4 rounded-xl border border-dashed transition-all"
                  style={{
                    borderColor: 'var(--border-brand)',
                    background: 'var(--bg-hover)',
                  }}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".pdf,.txt,.doc,.docx"
                    className="block w-full text-xs cursor-pointer file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white file:text-xs file:font-semibold file:cursor-pointer hover:file:bg-emerald-500"
                    style={{ color: 'var(--text-primary)' }}
                    required
                  />
                  <p className="text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>
                    Supported: PDF, TXT, DOCX · Maximum file size: 20 MB
                  </p>
                </div>
              </div>

              <div>
                <label
                  className="block text-xs font-semibold uppercase tracking-wider mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Description (Optional)
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. Executed Charter Party contract with addendum"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="btn-primary flex-1 py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Uploading & Storing...</span>
                    </>
                  ) : (
                    <>
                      <Upload size={14} />
                      <span>Upload to Vault</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn-secondary py-2.5 px-4 text-sm"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
