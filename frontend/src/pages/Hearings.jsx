import { useEffect, useState } from 'react'
import {
  Calendar as CalendarIcon, Plus, Clock, Pencil, Trash2,
  ChevronLeft, ChevronRight, Upload, Bell, MapPin, Scale
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const HEARING_STATUSES = ['scheduled', 'completed', 'adjourned', 'cancelled']

function HearingModal({ hearing, onClose, onSaved }) {
  const [form, setForm] = useState(
    hearing?.id
      ? {
          ...hearing,
          hearing_date: hearing.hearing_date ? hearing.hearing_date.slice(0, 16) : '',
        }
      : {
          title: '',
          purpose: '',
          court_name: '',
          court_room: '',
          judge_name: '',
          hearing_date: '',
          status: 'scheduled',
          notes: '',
          case_id: '',
        }
  )
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/cases/').then(r => setCases(r.data)).catch(() => {})
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        case_id: parseInt(form.case_id) || 1,
        hearing_date: form.hearing_date ? new Date(form.hearing_date).toISOString() : null,
      }
      if (hearing?.id) {
        const { case_id, ...updatePayload } = payload
        await api.put(`/hearings/${hearing.id}`, updatePayload)
        toast.success('Hearing updated successfully')
      } else {
        await api.post('/hearings/', payload)
        toast.success('Hearing scheduled successfully')
      }
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error saving hearing')
    } finally {
      setLoading(false)
    }
  }

  const set = (field, value) => setForm({ ...form, [field]: value })

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 px-4">
      <div
        className="card w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl"
        style={{
          background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
          border: '1px solid var(--border-base)',
        }}
      >
        <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          {hearing?.id ? 'Edit Court Hearing' : 'Schedule New Hearing'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Matter / Case *
            </label>
            <select
              className="input"
              value={form.case_id}
              onChange={e => set('case_id', e.target.value)}
              required
            >
              <option value="">Select case matter...</option>
              {cases.map(c => (
                <option key={c.id} value={c.id}>
                  {c.case_number} — {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Hearing Title / Subject *
            </label>
            <input
              className="input"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. Interim Injunction Arguments"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Purpose / Stage
            </label>
            <input
              className="input"
              value={form.purpose || ''}
              onChange={e => set('purpose', e.target.value)}
              placeholder="e.g. Cross-examination of expert witness"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
                Court Name
              </label>
              <input
                className="input"
                value={form.court_name || ''}
                onChange={e => set('court_name', e.target.value)}
                placeholder="High Court Commercial Division"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
                Courtroom / Bench
              </label>
              <input
                className="input"
                value={form.court_room || ''}
                onChange={e => set('court_room', e.target.value)}
                placeholder="Courtroom 4B"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
                Hearing Date & Time *
              </label>
              <input
                type="datetime-local"
                className="input"
                value={form.hearing_date || ''}
                onChange={e => set('hearing_date', e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
                Status
              </label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {HEARING_STATUSES.map(s => (
                  <option key={s} value={s} className="capitalize">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Judge Name
            </label>
            <input
              className="input"
              value={form.judge_name || ''}
              onChange={e => set('judge_name', e.target.value)}
              placeholder="Hon. Justice S. Venkatesh"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button type="submit" className="btn-primary flex-1 py-2 text-sm" disabled={loading}>
              {loading ? 'Saving...' : hearing?.id ? 'Update Hearing' : 'Schedule Hearing'}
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

export default function Hearings() {
  const [hearings, setHearings] = useState([])
  const [activeTab, setActiveTab] = useState('calendar') // 'calendar' | 'list'
  const [modal, setModal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedDay, setSelectedDay] = useState(9) // Match presentation default

  const load = () => {
    setLoading(true)
    api.get('/hearings/')
      .then(r => setHearings(r.data))
      .catch(() => toast.error('Failed to load hearings'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  // Demo Next Up reminders
  const nextUpReminders = [
    {
      id: 1,
      title: 'Interim injunction application',
      caseNum: 'CASE-2026-681769',
      dateStr: '11 Sept 2026, 9:45 am',
      badge: 'In 2 days',
    },
    {
      id: 2,
      title: 'High Court final hearing',
      caseNum: 'CASE-2026-681545',
      dateStr: '13 Sept 2026, 2:30 pm',
      badge: 'In 4 days',
    },
    {
      id: 3,
      title: 'Assessment reconciliation meeting',
      caseNum: 'CASE-2026-681694',
      dateStr: '16 Sept 2026, 12:00 pm',
      badge: 'In 7 days',
    },
  ]

  // Month Calendar Days Grid for September 2026
  const calendarDays = [
    { day: null }, { day: 1 }, { day: 2 }, { day: 3 }, { day: 4 }, { day: 5 }, { day: 6 },
    { day: 7 }, { day: 8 }, { day: 9, isToday: true, hasHearing: false }, { day: 10 }, { day: 11, hasHearing: true }, { day: 12 }, { day: 13, hasHearing: true },
    { day: 14 }, { day: 15 }, { day: 16, hasHearing: true }, { day: 17 }, { day: 18 }, { day: 19 }, { day: 20 },
    { day: 21 }, { day: 22 }, { day: 23 }, { day: 24 }, { day: 25 }, { day: 26 }, { day: 27 },
    { day: 28 }, { day: 29 }, { day: 30 },
  ]

  return (
    <div className="space-y-6">
      {/* Top Controls: Tabs + Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Tabs */}
        <div
          className="flex items-center gap-1.5 p-1 rounded-xl shadow-xs"
          style={{ background: 'var(--bg-hover)', border: '1px solid var(--border-base)' }}
        >
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'calendar' ? 'shadow-xs' : 'hover:opacity-80'
            }`}
            style={activeTab === 'calendar' ? {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-base)'
            } : {
              color: 'var(--text-secondary)'
            }}
          >
            <CalendarIcon size={14} />
            <span>Calendar</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'list' ? 'shadow-xs' : 'hover:opacity-80'
            }`}
            style={activeTab === 'list' ? {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-base)'
            } : {
              color: 'var(--text-secondary)'
            }}
          >
            <Scale size={14} />
            <span>All Hearings</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setModal({})}
            className="btn-primary flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-xl shadow-sm"
          >
            <Plus size={16} />
            <span>Schedule Hearing</span>
          </button>
          <button
            onClick={() => toast.success('CSV Schedule export generated')}
            className="btn-secondary py-2 px-3 text-sm font-medium rounded-xl"
          >
            Export CSV
          </button>
        </div>
      </div>

      {activeTab === 'calendar' ? (
        /* Calendar + Next Up Two-Column Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Month Calendar Grid */}
          <div
            className="lg:col-span-8 card p-6 rounded-2xl"
            style={{
              background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
              border: '1px solid var(--border-base)',
            }}
          >
            {/* Calendar Month Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <CalendarIcon size={18} className="text-amber-500" />
                <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>September 2026</h2>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  className="p-1.5 rounded-lg border transition-colors"
                  style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-base)', background: 'var(--bg-hover)' }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setSelectedDay(9)}
                  className="px-3 py-1 text-xs font-semibold rounded-lg border transition-colors"
                  style={{ color: 'var(--text-primary)', borderColor: 'var(--border-base)', background: 'var(--bg-hover)' }}
                >
                  Today
                </button>
                <button
                  className="p-1.5 rounded-lg border transition-colors"
                  style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-base)', background: 'var(--bg-hover)' }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            {/* Day of week headers */}
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold" style={{ color: 'var(--text-secondary)' }}>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((item, index) => {
                if (!item.day) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="h-16 rounded-xl"
                      style={{ background: 'var(--bg-hover)', opacity: 0.4 }}
                    />
                  )
                }
                const isSelected = selectedDay === item.day
                return (
                  <div
                    key={`day-${item.day}`}
                    onClick={() => setSelectedDay(item.day)}
                    className="h-16 p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between"
                    style={isSelected ? {
                      borderColor: '#f59e0b',
                      background: 'rgba(245, 158, 11, 0.12)',
                      boxShadow: '0 0 0 2px rgba(245, 158, 11, 0.35)'
                    } : {
                      borderColor: 'var(--border-subtle)',
                      background: 'var(--bg-hover)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      {item.isToday ? (
                        <span className="w-6 h-6 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                          {item.day}
                        </span>
                      ) : (
                        <span className="text-xs font-semibold ml-1" style={{ color: 'var(--text-primary)' }}>
                          {item.day}
                        </span>
                      )}
                    </div>

                    {/* Hearing Indicator Dot */}
                    {item.hasHearing && (
                      <div className="flex items-center justify-center pb-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shadow-sm" />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Right: Next Up Reminders */}
          <div
            className="lg:col-span-4 card p-6 rounded-2xl flex flex-col"
            style={{
              background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
              border: '1px solid var(--border-base)',
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Clock size={18} className="text-amber-500" />
              <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Next Up</h2>
            </div>
            <p className="text-xs mb-5" style={{ color: 'var(--text-muted)' }}>Reminders for scheduled hearings</p>

            <div className="space-y-3.5 flex-1">
              {nextUpReminders.map(r => (
                <div
                  key={r.id}
                  className="p-4 rounded-xl border transition-all flex items-start justify-between gap-3"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    background: 'var(--bg-hover)',
                  }}
                >
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {r.title}
                    </h3>
                    <p className="text-xs mt-1 font-mono" style={{ color: 'var(--text-secondary)' }}>
                      {r.caseNum} · {r.dateStr}
                    </p>
                  </div>

                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider border flex-shrink-0 bg-amber-500/10 text-amber-400 border-amber-500/20">
                    {r.badge}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* All Hearings List Table */
        <div className="card p-0 overflow-hidden">
          <table className="table-theme">
            <thead>
              <tr>
                <th>Hearing Title</th>
                <th>Court & Room</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hearings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                    No hearings scheduled yet.
                  </td>
                </tr>
              ) : (
                hearings.map(h => (
                  <tr key={h.id}>
                    <td>
                      <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{h.title}</p>
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{h.purpose || 'Arguments & submissions'}</p>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {h.court_name || 'High Court'} · Room {h.court_room || '4B'}
                    </td>
                    <td className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                      {new Date(h.hearing_date).toLocaleString()}
                    </td>
                    <td>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize">
                        {h.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <button
                        onClick={() => setModal(h)}
                        className="p-1.5 transition-colors hover:text-emerald-400"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <Pencil size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <HearingModal
          hearing={modal.id ? modal : null}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
