import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, Briefcase, Calendar,
  FileText, ShieldCheck, UserCheck, UserCircle,
  LogOut, Scale, ChevronRight, Sparkles, Zap
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const navItems = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard',   color: '#10b981' },
  { to: '/clients',     icon: Users,           label: 'Clients',     color: '#a78bfa' },
  { to: '/cases',       icon: Briefcase,       label: 'Cases',       color: '#38bdf8' },
  { to: '/hearings',    icon: Calendar,        label: 'Hearings',    color: '#fbbf24' },
  { to: '/documents',   icon: FileText,        label: 'Documents',   color: '#fb923c' },
  { to: '/audit-trail', icon: ShieldCheck,     label: 'Audit Trail', color: '#34d399' },
  { to: '/users',       icon: UserCheck,       label: 'Users',       color: '#f472b6' },
  { to: '/profile',     icon: UserCircle,      label: 'Profile',     color: '#94a3b8' },
]

export default function Sidebar() {
  const { logout, user } = useAuth()
  const { isDark } = useTheme()

  // Sidebar stays dark in both modes — premium SaaS pattern
  const sidebarBg = isDark
    ? 'linear-gradient(180deg, #030609 0%, #050c12 40%, #030609 100%)'
    : 'linear-gradient(180deg, #0f172a 0%, #1e293b 55%, #0f172a 100%)'

  const dividerColor = isDark
    ? 'rgba(16,185,129,0.08)'
    : 'rgba(16,185,129,0.12)'

  return (
    <aside
      style={{
        background: sidebarBg,
        borderRight: `1px solid ${dividerColor}`,
        boxShadow: '4px 0 48px rgba(0,0,0,0.5)',
        transition: 'background 0.3s ease',
      }}
      className="w-64 flex flex-col h-full select-none"
    >
      {/* ── Brand Header ── */}
      <div
        style={{ borderBottom: `1px solid ${dividerColor}` }}
        className="flex items-center gap-3 px-5 py-5"
      >
        {/* Logo orb */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 glow-pulse"
          style={{
            background: 'linear-gradient(135deg, #064e3b, #065f46)',
            border: '1px solid rgba(16,185,129,0.3)',
            boxShadow: '0 0 20px rgba(16,185,129,0.2), inset 0 1px 0 rgba(255,255,255,0.1)',
          }}
        >
          <Scale size={19} className="text-emerald-400" />
        </div>

        <div>
          <div className="flex items-center text-lg font-bold tracking-tight text-white">
            LexCase&nbsp;<span style={{ color: '#10b981' }}>AI</span>
          </div>
          <p
            className="text-[9px] tracking-[0.18em] uppercase font-semibold mt-0.5"
            style={{ color: 'rgba(52,211,153,0.5)' }}
          >
            Legal Management
          </p>
        </div>
      </div>

      {/* ── Azure AI badge ── */}
      <div className="mx-3 mt-3">
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{
            background: 'rgba(16,185,129,0.06)',
            border: '1px solid rgba(16,185,129,0.12)',
          }}
        >
          <Zap size={11} style={{ color: '#10b981' }} />
          <span className="text-[10px] font-semibold" style={{ color: 'rgba(52,211,153,0.7)' }}>
            Powered by Azure GPT-4.1 mini
          </span>
        </div>
      </div>

      {/* ── Navigation ── */}
      <div className="flex-1 px-3 py-4 overflow-y-auto">
        <p
          className="text-[10px] font-semibold tracking-[0.15em] uppercase px-3 mb-3"
          style={{ color: 'rgba(52,211,153,0.35)' }}
        >
          Workspace
        </p>

        <nav className="space-y-0.5">
          {navItems.map(({ to, icon: Icon, label, color }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                'flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ' +
                (isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200')
              }
              style={({ isActive }) => isActive ? {
                background: 'rgba(16,185,129,0.1)',
                border: '1px solid rgba(16,185,129,0.18)',
                boxShadow: '0 0 12px rgba(16,185,129,0.08), inset 0 1px 0 rgba(255,255,255,0.05)',
              } : {
                border: '1px solid transparent',
              }}
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all duration-200"
                      style={{
                        background: isActive ? `${color}18` : 'rgba(255,255,255,0.04)',
                        boxShadow: isActive ? `0 0 10px ${color}25` : 'none',
                      }}
                    >
                      <Icon
                        size={15}
                        style={{ color: isActive ? color : 'rgba(148,163,184,0.6)' }}
                      />
                    </div>
                    <span>{label}</span>
                  </div>
                  {isActive && (
                    <ChevronRight
                      size={13}
                      style={{ color: 'rgba(52,211,153,0.6)' }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* ── AI Assistant Banner ── */}
      <div className="mx-3 mb-3">
        <div
          className="p-3 rounded-xl relative overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, rgba(5,150,105,0.12), rgba(16,185,129,0.06))',
            border: '1px solid rgba(16,185,129,0.15)',
          }}
        >
          {/* Shimmer line */}
          <div
            className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.4), transparent)' }}
          />
          <div className="flex items-center gap-1.5 mb-1">
            <Sparkles size={12} style={{ color: '#fbbf24' }} />
            <span className="text-xs font-semibold" style={{ color: '#fbbf24' }}>AI Assistant</span>
          </div>
          <p className="text-[10px] leading-snug" style={{ color: 'rgba(148,163,184,0.6)' }}>
            Summaries are AI-generated and require qualified lawyer review.
          </p>
        </div>
      </div>

      {/* ── User Profile Footer ── */}
      <div
        style={{ borderTop: `1px solid ${dividerColor}` }}
        className="px-3 py-3"
      >
        <div className="flex items-center justify-between px-2 py-2 rounded-xl transition-colors hover:bg-white/[0.03] cursor-default">
          <div className="flex items-center gap-2.5 overflow-hidden">
            {/* Avatar */}
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white uppercase flex-shrink-0"
              style={{
                background: 'linear-gradient(135deg, #059669, #10b981)',
                boxShadow: '0 0 12px rgba(16,185,129,0.3)',
              }}
            >
              {user?.full_name?.[0] || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-white truncate">
                {user?.full_name || 'Aarav Kulkarni'}
              </p>
              <p className="text-[10px] truncate" style={{ color: 'rgba(52,211,153,0.5)' }}>
                {user?.email || 'admin@lexcase.ai'}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            title="Sign Out"
            className="p-1.5 rounded-lg transition-all duration-200"
            style={{ color: 'rgba(148,163,184,0.5)' }}
            onMouseEnter={e => {
              e.currentTarget.style.color = '#f87171'
              e.currentTarget.style.background = 'rgba(239,68,68,0.1)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = 'rgba(148,163,184,0.5)'
              e.currentTarget.style.background = 'transparent'
            }}
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}
