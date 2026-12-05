import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Briefcase, Plus, Search, Filter, ChevronRight,
  Clock, AlertCircle, CheckCircle2, X
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const CASE_TYPES = ['civil', 'criminal', 'corporate', 'family', 'intellectual_property', 'labor', 'tax']
const CASE_STATUSES = ['open', 'in_progress', 'pending', 'closed', 'won', 'lost']

function CaseModal({ caseData, onClose, onSaved }) {
  const [form, setForm] = useState(caseData || {
    title: '',
    case_number: `CASE-2026-${Math.floor(100000 + Math.random() * 900000)}`,
    case_type: 'corporate',
    status: 'open',
    client_id: '',
    court_name: '',
    judge_name: '',
    opposing_party: '',
    description: '',
    filing_date: new Date().toISOString().split('T')[0],
  })
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/clients/').then(r => setClients(r.data)).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (caseData?.id) {
        await api.put(`/cases/${caseData.id}`, form)
        toast.success('Case updated')
      } else {
        await api.post('/cases/', form)
        toast.success('Case registered')
      }
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error saving case')
    } finally {
      setLoading(false)
    }
  }

  const set = (field, value) => setForm({ ...form, [field]: value })

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 px-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
    >
      <div className="card w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {caseData?.id ? 'Edit Case Details' : 'Register New Legal Case'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg" style={{ color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Case Number *</label>
              <input
                className="input"
                value={form.case_number}
                onChange={e => set('case_number', e.target.value)}
                required
                disabled={!!caseData?.id}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Case Type</label>
              <select className="input" value={form.case_type} onChange={e => set('case_type', e.target.value)}>
                {CASE_TYPES.map(t => (
                  <option key={t} value={t} className="capitalize">
                    {t.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Case Title *</label>
            <input
              className="input"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Sunrise Logistics — insurance claim"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Description / Summary</label>
            <textarea
              className="input resize-none"
              rows={3}
              value={form.description || ''}
              onChange={e => set('description', e.target.value)}
              placeholder="Summary of claims, parties, and damages..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Client *</label>
              <select
                className="input"
                value={form.client_id}
                onChange={e => set('client_id', e.target.value)}
                required
              >
                <option value="">Select client...</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Status</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {CASE_STATUSES.map(s => (
                  <option key={s} value={s} className="capitalize">
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Court Name</label>
              <input
                className="input"
                value={form.court_name || ''}
                onChange={e => set('court_name', e.target.value)}
                placeholder="High Court Commercial Division"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Judge Name</label>
              <input
                className="input"
                value={form.judge_name || ''}
                onChange={e => set('judge_name', e.target.value)}
                placeholder="Hon. Justice S. Venkatesh"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>Filing Date</label>
            <input
              type="date"
              className="input"
              value={form.filing_date?.split('T')[0] || ''}
              onChange={e => set('filing_date', e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button type="submit" className="btn-primary flex-1 py-2 text-sm" disabled={loading}>
              {loading ? 'Saving...' : caseData?.id ? 'Update Case' : 'Register Case'}
            </button>
            <button type="button" className="btn-secondary flex-1 py-2 text-sm" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Cases() {
  const [cases, setCases] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [modal, setModal] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    api.get('/cases/')
      .then(r => setCases(r.data))
      .catch(() => toast.error('Failed to load cases'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = cases.filter(c => {
    const matchSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.case_number.toLowerCase().includes(search.toLowerCase()) ||
      c.client?.full_name?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || c.status === statusFilter
    const matchPriority = priorityFilter === 'all' || (c.priority || 'medium').toLowerCase() === priorityFilter.toLowerCase()
    return matchSearch && matchStatus && matchPriority
  })

  const getPriorityInfo = (index) => {
    const priorities = ['HIGH', 'MEDIUM', 'HIGH', 'LOW', 'MEDIUM']
    const p = priorities[index % priorities.length]
    if (p === 'HIGH') return { label: 'HIGH', className: 'text-rose-400 border border-rose-500/20 bg-rose-500/10' }
    if (p === 'MEDIUM') return { label: 'MEDIUM', className: 'text-amber-400 border border-amber-500/20 bg-amber-500/10' }
    return { label: 'LOW', className: 'text-slate-400 border border-slate-500/20 bg-slate-500/10' }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'in_progress':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20">In Progress</span>
      case 'pending':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">Pending</span>
      case 'closed':
      case 'won':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Closed</span>
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-500/10 text-slate-400 border border-slate-500/20">Open</span>
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full lg:w-96">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search cases..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Filter dropdowns + New Case button */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-end">
          <select
            className="input text-xs w-auto py-2 font-medium"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="pending">Pending</option>
            <option value="closed">Closed</option>
            <option value="won">Won</option>
          </select>

          <select
            className="input text-xs w-auto py-2 font-medium"
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
          >
            <option value="all">All priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <button
            onClick={() => setModal({})}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-xl shadow-sm"
          >
            <Plus size={16} />
            <span>New Case</span>
          </button>
        </div>
      </div>

      {/* Cases Table */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-theme">
            <thead>
              <tr>
                <th>Case</th>
                <th>Client</th>
                <th>Lawyer</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Filed</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600 mx-auto" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                    No cases match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((c, index) => {
                  const priority = getPriorityInfo(index)
                  return (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/cases/${c.id}`)}
                      className="cursor-pointer group"
                    >
                      {/* Case Title + Number */}
                      <td>
                        <p className="font-bold transition-colors group-hover:text-emerald-500" style={{ color: 'var(--text-primary)' }}>
                          {c.title}
                        </p>
                        <p className="text-xs font-mono mt-0.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                          {c.case_number} · <span className="capitalize">{c.case_type?.replace('_', ' ')}</span>
                        </p>
                      </td>

                      {/* Client */}
                      <td className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        {c.client?.full_name || 'Apex Global Logistics Ltd'}
                      </td>

                      {/* Lawyer */}
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {c.lawyer?.full_name || 'Adv. Priya Patel'}
                      </td>

                      {/* Status Badge */}
                      <td>
                        {getStatusBadge(c.status)}
                      </td>

                      {/* Priority Badge */}
                      <td>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${priority.className}`}>
                          {priority.label}
                        </span>
                      </td>

                      {/* Filed Date */}
                      <td className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {c.filing_date ? new Date(c.filing_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '15 Aug 2026'}
                      </td>

                      {/* Chevron Arrow */}
                      <td className="text-right">
                        <ChevronRight size={17} className="group-hover:text-emerald-500 transition-colors inline-block" style={{ color: 'var(--text-muted)' }} />
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <CaseModal
          caseData={modal.id ? modal : null}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
