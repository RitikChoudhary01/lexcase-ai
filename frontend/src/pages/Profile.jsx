import { useAuth } from '../context/AuthContext'
import { UserCircle, Shield, Mail, CheckCircle2, Building, Calendar } from 'lucide-react'

export default function Profile() {
  const { user } = useAuth()

  return (
    <div className="max-w-2xl space-y-6">
      <div
        className="card p-6 rounded-2xl"
        style={{
          background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
          border: '1px solid var(--border-base)',
        }}
      >
        <div className="flex items-center gap-4 mb-6 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="w-16 h-16 rounded-2xl bg-emerald-600 text-white font-bold text-2xl flex items-center justify-center shadow-sm">
            {user?.full_name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {user?.full_name || 'Aarav Kulkarni'}
            </h2>
            <p className="text-xs font-medium capitalize mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Firm Role: <span className="font-bold text-emerald-500 uppercase">{user?.role || 'Admin'}</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div
            className="p-3.5 rounded-xl border flex items-center gap-3"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-hover)' }}
          >
            <Mail size={16} className="text-emerald-500" />
            <div>
              <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Email Address</p>
              <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>
                {user?.email || 'admin@lexcase.ai'}
              </p>
            </div>
          </div>

          <div
            className="p-3.5 rounded-xl border flex items-center gap-3"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-hover)' }}
          >
            <Shield size={16} className="text-amber-500" />
            <div>
              <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Access Level</p>
              <p className="font-semibold mt-0.5 capitalize" style={{ color: 'var(--text-primary)' }}>
                {user?.role} (RBAC Privileges)
              </p>
            </div>
          </div>

          <div
            className="p-3.5 rounded-xl border flex items-center gap-3"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-hover)' }}
          >
            <CheckCircle2 size={16} className="text-emerald-500" />
            <div>
              <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Account Status</p>
              <p className="font-semibold mt-0.5 text-emerald-500">Active & Verified</p>
            </div>
          </div>

          <div
            className="p-3.5 rounded-xl border flex items-center gap-3"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-hover)' }}
          >
            <Building size={16} className="text-purple-500" />
            <div>
              <p className="font-medium" style={{ color: 'var(--text-muted)' }}>Workspace</p>
              <p className="font-semibold mt-0.5" style={{ color: 'var(--text-primary)' }}>LexCase AI Cloud</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
