import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Briefcase, Calendar, FileText, User, Scale, ArrowLeft,
  Clock, Flag, Upload, Plus, Sparkles, Pencil
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function CaseDetail() {
  const { id } = useParams()
  const [caseData, setCaseData] = useState(null)
  const [hearings, setHearings] = useState([])
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/cases/${id}`),
      api.get(`/hearings/?case_id=${id}`),
      api.get(`/documents/?case_id=${id}`),
    ])
      .then(([c, h, d]) => {
        setCaseData(c.data)
        setHearings(h.data)
        setDocuments(d.data)
      })
      .catch(() => toast.error('Error loading case record'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600" />
      </div>
    )
  }

  if (!caseData) {
    return (
      <div className="card text-center py-16">
        <p className="font-medium text-sm" style={{ color: 'var(--text-secondary)' }}>Case not found</p>
        <Link to="/cases" className="btn-primary mt-4 inline-flex items-center gap-1.5 text-xs py-2 px-4">
          <ArrowLeft size={14} /> Return to Cases
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top Back Nav Link */}
      <div>
        <Link
          to="/cases"
          className="inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
          style={{ color: 'var(--text-brand)' }}
        >
          <ArrowLeft size={14} />
          <span>All cases</span>
        </Link>
      </div>

      {/* Hero Matter Card */}
      <div className="card p-0 overflow-hidden relative">
        {/* Top Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500" />

        <div className="p-7">
          {/* Subheader bar with case badges & edit button */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-xs font-semibold tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                {caseData.case_number}
              </span>

              {/* Status Badge */}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {caseData.status?.replace('_', ' ')}
              </span>

              {/* Priority Badge */}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider text-orange-400 border border-orange-500/20 bg-orange-500/10 uppercase">
                High priority
              </span>

              {/* Category Badge */}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 capitalize">
                {caseData.case_type?.replace('_', ' ') || 'Corporate'}
              </span>
            </div>

            <button
              onClick={() => toast('Editing is enabled in case settings')}
              className="btn-secondary text-xs flex items-center gap-1.5 py-1.5 px-3"
            >
              <Pencil size={13} />
              <span>Edit details</span>
            </button>
          </div>

          {/* Main Case Title */}
          <h1 className="text-2xl font-bold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
            {caseData.title}
          </h1>

          {/* Description */}
          <p className="text-sm leading-relaxed max-w-4xl mb-6" style={{ color: 'var(--text-secondary)' }}>
            {caseData.description ||
              'Insurer repudiated claim citing policy exclusion. Surveyor report challenged; consumer complaint being drafted before the tribunal.'}
          </p>

          {/* 4 Detail Pills Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-5 border-t text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
            {/* Client */}
            <div className="flex items-start gap-2.5">
              <User size={15} className="mt-0.5 flex-shrink-0 text-purple-400" />
              <div>
                <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Client</p>
                <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {caseData.client?.full_name || 'Apex Global Logistics Ltd'}
                </p>
              </div>
            </div>

            {/* Lawyer */}
            <div className="flex items-start gap-2.5">
              <Scale size={15} className="mt-0.5 flex-shrink-0 text-emerald-400" />
              <div>
                <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Lawyer</p>
                <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {caseData.lawyer?.full_name || 'Adv. Priya Patel'}
                </p>
              </div>
            </div>

            {/* Filed Date */}
            <div className="flex items-start gap-2.5">
              <Clock size={15} className="mt-0.5 flex-shrink-0 text-amber-400" />
              <div>
                <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Filed</p>
                <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  {caseData.filing_date
                    ? new Date(caseData.filing_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                    : '15 Aug 2026'}
                </p>
              </div>
            </div>

            {/* Next Action */}
            <div className="flex items-start gap-2.5">
              <Flag size={15} className="mt-0.5 flex-shrink-0 text-rose-400" />
              <div>
                <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Next action</p>
                <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                  Review case file before next hearing
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Section: Hearings & Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hearings List */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar size={17} className="text-amber-400" />
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Scheduled Hearings</h2>
            </div>
            <Link to="/hearings" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--text-brand)' }}>
              <Plus size={13} />
              <span>Schedule Hearing</span>
            </Link>
          </div>

          {hearings.length === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: 'var(--text-muted)' }}>No hearings scheduled for this case.</p>
          ) : (
            <div className="space-y-3">
              {hearings.map(h => (
                <div
                  key={h.id}
                  className="p-3.5 rounded-xl border flex items-center justify-between transition-colors"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-hover)'
                  }}
                >
                  <div>
                    <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{h.title}</h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {h.court_name} · Room {h.court_room || '4B'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Scheduled
                    </span>
                    <p className="text-xs font-mono mt-1" style={{ color: 'var(--text-muted)' }}>
                      {new Date(h.hearing_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Case Documents */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileText size={17} className="text-purple-400" />
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Matter Documents</h2>
            </div>
            <Link to="/documents" className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--text-brand)' }}>
              <Upload size={13} />
              <span>Upload File</span>
            </Link>
          </div>

          {documents.length === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: 'var(--text-muted)' }}>No documents uploaded yet.</p>
          ) : (
            <div className="space-y-3">
              {documents.map(d => (
                <div
                  key={d.id}
                  className="p-3.5 rounded-xl border flex items-center justify-between transition-colors"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-hover)'
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center flex-shrink-0">
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm truncate max-w-xs" style={{ color: 'var(--text-primary)' }}>{d.original_filename}</h3>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {d.file_size ? `${(d.file_size / (1024 * 1024)).toFixed(1)} MB` : 'PDF'} · v{d.version || 1}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/documents/${d.id}/summary`}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors"
                    style={{
                      background: 'rgba(16,185,129,0.1)',
                      color: 'var(--text-brand)',
                      border: '1px solid var(--border-brand)'
                    }}
                  >
                    <Sparkles size={12} />
                    <span>AI Summary</span>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
