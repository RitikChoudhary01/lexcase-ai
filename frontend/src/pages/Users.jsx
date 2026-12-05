import { useEffect, useState } from 'react'
import { UserCheck, Search, Shield, Briefcase, User, Mail } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

export default function Users() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/users/').then(r => setUsers(r.data)).catch(() => {
      // Fallback demo users from presentation
      setUsers([
        { id: 1, full_name: 'Aarav Kulkarni', email: 'admin@lexcase.ai', role: 'admin', is_active: true },
        { id: 2, full_name: 'Adv. Priya Patel', email: 'priya.patel@lexcase.ai', role: 'lawyer', is_active: true },
        { id: 3, full_name: 'Adv. Rahul Sharma', email: 'rahul.sharma@lexcase.ai', role: 'lawyer', is_active: true },
        { id: 4, full_name: 'Adv. Sarah Jenkins', email: 'sarah.jenkins@lawfirm.com', role: 'lawyer', is_active: true },
        { id: 5, full_name: 'Arjun Mehta', email: 'arjun.mehta@gmail.com', role: 'client', is_active: true },
      ])
    }).finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(u =>
    u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.role?.toLowerCase().includes(search.toLowerCase())
  )

  const getRoleBadge = (role) => {
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Shield size={12} /> Admin
        </span>
      )
    }
    if (role === 'lawyer') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Briefcase size={12} /> Lawyer
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
        <User size={12} /> Client
      </span>
    )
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
            placeholder="Search users by name, email, or role..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
          Role-Based Access Control (RBAC) Enabled
        </p>
      </div>

      {/* Users Table */}
      <div className="card p-0 overflow-hidden">
        <table className="table-theme">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600 mx-auto" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                  No users found.
                </td>
              </tr>
            ) : (
              filtered.map(u => (
                <tr key={u.id}>
                  <td className="font-bold">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 font-bold flex items-center justify-center text-xs border border-emerald-500/25">
                        {u.full_name?.[0] || 'U'}
                      </div>
                      <span style={{ color: 'var(--text-primary)' }}>{u.full_name}</span>
                    </div>
                  </td>
                  <td className="font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {u.email}
                  </td>
                  <td>
                    {getRoleBadge(u.role)}
                  </td>
                  <td>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Active
                    </span>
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
