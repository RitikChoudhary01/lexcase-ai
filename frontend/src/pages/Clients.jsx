import { useEffect, useState } from 'react'
import {
  Users, Plus, Search, Mail, Phone, MapPin, Building2,
  Trash2, Pencil, X
} from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const ACCENT_COLORS = [
  { border: 'border-emerald-500', bg: 'bg-emerald-600', text: 'text-emerald-400' },
  { border: 'border-purple-500',  bg: 'bg-purple-600',  text: 'text-purple-400' },
  { border: 'border-sky-500',     bg: 'bg-sky-600',     text: 'text-sky-400' },
  { border: 'border-amber-500',   bg: 'bg-amber-600',   text: 'text-amber-400' },
]

function ClientModal({ client, onClose, onSaved }) {
  const [form, setForm] = useState(client || {
    full_name: '',
    email: '',
    phone: '',
    address: '',
    notes: '',
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (client?.id) {
        await api.put(`/clients/${client.id}`, form)
        toast.success('Client updated')
      } else {
        await api.post('/clients/', form)
        toast.success('Client registered')
      }
      onSaved()
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Error saving client')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 px-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
    >
      <div className="card w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
            {client?.id ? 'Edit Client Details' : 'Add New Client'}
          </h2>
          <button onClick={onClose} className="p-1 rounded-lg" style={{ color: 'var(--text-muted)' }}>
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Client / Company Name *
            </label>
            <input
              className="input"
              value={form.full_name || ''}
              onChange={e => setForm({ ...form, full_name: e.target.value })}
              placeholder="e.g. Arjun Mehta or Apex Global Ltd"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Email Address *
            </label>
            <input
              type="email"
              className="input"
              value={form.email || ''}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="client@domain.com"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Phone Number
            </label>
            <input
              className="input"
              value={form.phone || ''}
              onChange={e => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 90040 12345"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Address / City
            </label>
            <input
              className="input"
              value={form.address || ''}
              onChange={e => setForm({ ...form, address: e.target.value })}
              placeholder="12 Marine Drive, Mumbai"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase mb-1" style={{ color: 'var(--text-secondary)' }}>
              Client Notes / Tags
            </label>
            <input
              className="input"
              value={form.notes || ''}
              onChange={e => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Repeat client — prefers evening calls."
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button type="submit" className="btn-primary flex-1 py-2 text-sm" disabled={loading}>
              {loading ? 'Saving...' : 'Save Client'}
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

export default function Clients() {
  const [clients, setClients] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api.get('/clients/')
      .then(r => setClients(r.data))
      .catch(() => toast.error('Failed to load clients'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const deleteClient = async (id) => {
    if (!confirm('Are you sure you want to delete this client?')) return
    try {
      await api.delete(`/clients/${id}`)
      toast.success('Client deleted')
      load()
    } catch (err) {
      toast.error('Error deleting client')
    }
  }

  const filtered = clients.filter(c =>
    c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search) ||
    c.address?.toLowerCase().includes(search.toLowerCase())
  )

  const getInitials = (name = '') =>
    name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="space-y-6">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search clients..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <button
          onClick={() => setModal({})}
          className="btn-primary flex items-center gap-2 py-2 px-4 text-sm font-semibold rounded-xl shadow-sm"
        >
          <Plus size={16} />
          <span>Add Client</span>
        </button>
      </div>

      {/* Clients Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16">
          <p className="font-medium text-sm" style={{ color: 'var(--text-secondary)' }}>No clients found</p>
          <button onClick={() => setModal({})} className="btn-primary mt-4 inline-flex items-center gap-1.5 text-xs py-2 px-4">
            <Plus size={14} /> Add First Client
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c, index) => {
            const accent = ACCENT_COLORS[index % ACCENT_COLORS.length]
            return (
              <div
                key={c.id}
                className={`card border-t-4 ${accent.border} card-hover relative flex flex-col justify-between p-5`}
              >
                <div>
                  {/* Top: Avatar + Client Name */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-full ${accent.bg} text-white font-bold flex items-center justify-center text-sm shadow-sm flex-shrink-0`}>
                        {getInitials(c.full_name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-bold truncate" style={{ color: 'var(--text-primary)' }}>
                          {c.full_name}
                        </h3>
                        <div className="flex items-center gap-1 text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          <Building2 size={13} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                          <span className="truncate">{c.notes?.split('—')[0] || 'Client Account'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => setModal(c)}
                        className="p-1.5 rounded-lg transition-colors"
                        style={{ color: 'var(--text-secondary)' }}
                        title="Edit Client"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => deleteClient(c.id)}
                        className="p-1.5 rounded-lg transition-colors hover:text-rose-400"
                        style={{ color: 'var(--text-secondary)' }}
                        title="Delete Client"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {/* Contact Info List */}
                  <div className="space-y-1.5 text-xs my-3" style={{ color: 'var(--text-secondary)' }}>
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                      <span className="truncate">{c.email}</span>
                    </div>
                    {c.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                        <span>{c.phone}</span>
                      </div>
                    )}
                    {c.address && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
                        <span className="truncate">{c.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Note Pill Badge */}
                  {c.notes && (
                    <div className="mt-3">
                      <span
                        className="inline-block px-2.5 py-1 rounded-md text-[11px] font-medium max-w-full truncate"
                        style={{
                          background: 'rgba(16,185,129,0.1)',
                          color: 'var(--text-brand)',
                          border: '1px solid var(--border-brand)'
                        }}
                      >
                        {c.notes}
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="pt-3 mt-4 border-t text-[11px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                  Client since {c.created_at ? new Date(c.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '8 Sept 2026'}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && (
        <ClientModal
          client={modal.id ? modal : null}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
    </div>
  )
}
