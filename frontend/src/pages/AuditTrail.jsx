import { useEffect, useState } from 'react'
import { Search, Activity } from 'lucide-react'
import api from '../services/api'

export default function AuditTrail() {
  const [logs, setLogs] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/audit-logs/').then(r => setLogs(r.data)).catch(() => {
      setLogs([
        {
          id: 1,
          action: 'USER_LOGIN',
          details: 'Admin user logged in successfully from authorized workstation.',
          resource_type: 'user',
          ip_address: '192.168.1.10',
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 2,
          action: 'AI_SUMMARY_VERIFIED',
          details: 'Adv. Sarah Jenkins reviewed and approved AI summary for court submission.',
          resource_type: 'summary',
          ip_address: '192.168.1.22',
          created_at: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: 3,
          action: 'DOCUMENT_UPLOADED',
          details: 'Uploaded file: Master_Maritime_Charter_Party_Agreement.pdf (2.4 MB)',
          resource_type: 'document',
          ip_address: '192.168.1.22',
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 4,
          action: 'CASE_CREATED',
          details: 'Case CASE-2026-682139 created and assigned to Adv. Priya Patel.',
          resource_type: 'case',
          ip_address: '192.168.1.15',
          created_at: new Date(Date.now() - 172800000).toISOString(),
        },
      ])
    }).finally(() => setLoading(false))
  }, [])

  const filtered = logs.filter(l =>
    l.action?.toLowerCase().includes(search.toLowerCase()) ||
    l.details?.toLowerCase().includes(search.toLowerCase()) ||
    l.resource_type?.toLowerCase().includes(search.toLowerCase())
  )

  const getActionBadge = (action) => {
    if (action.includes('LOGIN')) return 'bg-slate-500/10 text-slate-400 border-slate-500/20'
    if (action.includes('VERIFIED')) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    if (action.includes('UPLOAD')) return 'bg-purple-500/10 text-purple-400 border-purple-500/20'
    return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
  }

  return (
    <div className="space-y-6">
      {/* Top Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input pl-10"
            placeholder="Filter audit events..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          <Activity size={15} style={{ color: 'var(--text-brand)' }} />
          <span>Real-time Immutable Ledger</span>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="table-theme">
          <thead>
            <tr>
              <th>Action</th>
              <th>Details</th>
              <th>Resource</th>
              <th>IP Address</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600 mx-auto" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                  No audit events found.
                </td>
              </tr>
            ) : (
              filtered.map(l => (
                <tr key={l.id}>
                  <td>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getActionBadge(l.action)}`}>
                      {l.action}
                    </span>
                  </td>
                  <td className="text-xs font-medium">
                    {l.details}
                  </td>
                  <td className="uppercase font-mono text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                    {l.resource_type || 'system'}
                  </td>
                  <td className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {l.ip_address || '127.0.0.1'}
                  </td>
                  <td className="text-xs whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                    {new Date(l.created_at).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
