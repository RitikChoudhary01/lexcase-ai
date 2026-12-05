import { Outlet, useLocation } from 'react-router-dom'
import { Bell, CheckCircle2, Calendar, Sparkles, Sun, Moon } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const PAGE_META = {
  '/dashboard':   { title: 'Dashboard',    subtitle: 'Firm overview at a glance', accent: '#10b981' },
  '/clients':     { title: 'Clients',      subtitle: 'Manage your client directory', accent: '#a78bfa' },
  '/cases':       { title: 'Cases',        subtitle: 'Track every matter end to end', accent: '#38bdf8' },
  '/hearings':    { title: 'Hearings',     subtitle: 'Court calendar & schedules', accent: '#fbbf24' },
  '/documents':   { title: 'Documents',    subtitle: 'Secure document vault', accent: '#fb923c' },
  '/audit-trail': { title: 'Audit Trail',  subtitle: 'Immutable compliance & security audit logs', accent: '#34d399' },
  '/users':       { title: 'Users',        subtitle: 'Firm user accounts & role management', accent: '#f472b6' },
  '/profile':     { title: 'Profile',      subtitle: 'Account settings and preferences', accent: '#94a3b8' },
}

export default function AppLayout() {
  const { user } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const location = useLocation()

  const currentPath = Object.keys(PAGE_META).find(p => location.pathname.startsWith(p)) || '/dashboard'
  const meta = PAGE_META[currentPath] || { title: 'LexCase AI', subtitle: 'Legal Management System', accent: '#10b981' }

  const todayStr = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'AK'

  return (
    <div
      className="flex h-screen overflow-hidden transition-colors duration-300"
      style={{ background: 'var(--bg-base)' }}
    >
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* ── Top Header ── */}
        <header
          className="px-8 py-4 flex items-center justify-between sticky top-0 z-20 transition-all duration-300"
          style={{
            background: 'var(--bg-header)',
            backdropFilter: 'blur(32px) saturate(180%)',
            WebkitBackdropFilter: 'blur(32px) saturate(180%)',
            borderBottom: '1px solid var(--border-sidebar)',
            boxShadow: 'var(--shadow-header)',
          }}
        >
          {/* Left: Page Title */}
          <div className="flex items-center gap-4">
            {/* Accent bar */}
            <div
              className="w-1 h-8 rounded-full flex-shrink-0"
              style={{
                background: `linear-gradient(180deg, ${meta.accent}, ${meta.accent}44)`,
                boxShadow: `0 0 12px ${meta.accent}60`,
              }}
            />
            <div>
              <div className="flex items-center gap-3">
                <h1
                  className="text-xl font-bold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {meta.title}
                </h1>
                {/* Date pill */}
                <div
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                  style={{
                    background: 'rgba(16,185,129,0.08)',
                    border: '1px solid rgba(16,185,129,0.15)',
                    color: 'var(--text-brand-dim)',
                  }}
                >
                  <Calendar size={12} style={{ color: '#10b981' }} />
                  <span>{todayStr}</span>
                </div>
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {meta.subtitle}
              </p>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">

            {/* AI powered badge */}
            <div
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold"
              style={{
                background: 'rgba(16,185,129,0.07)',
                border: '1px solid rgba(16,185,129,0.14)',
                color: 'var(--text-brand-dim)',
              }}
            >
              <Sparkles size={12} style={{ color: '#fbbf24' }} />
              <span>Azure GPT-4.1 mini</span>
            </div>

            {/* Welcome back pill */}
            <div
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
              style={{
                background: 'var(--bg-hover)',
                border: '1px solid var(--border-base)',
                color: 'var(--text-secondary)',
              }}
            >
              <CheckCircle2 size={13} style={{ color: '#10b981' }} />
              <span>Welcome back</span>
            </div>

            {/* ── THEME TOGGLE ── */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="theme-toggle"
              style={{ outline: 'none' }}
            >
              <span className="theme-toggle-knob">
                {isDark
                  ? <Moon size={11} style={{ color: '#c7d2fe' }} />
                  : <Sun  size={11} style={{ color: '#ffffff' }} />
                }
              </span>
            </button>

            {/* Notification Bell */}
            <button
              className="relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200"
              style={{
                background: 'var(--bg-hover)',
                border: '1px solid var(--border-base)',
                color: 'var(--text-secondary)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'var(--bg-active)'
                e.currentTarget.style.borderColor = 'var(--border-brand)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'var(--bg-hover)'
                e.currentTarget.style.borderColor = 'var(--border-base)'
              }}
            >
              <Bell size={16} />
              <span
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white text-[9px] font-bold flex items-center justify-center border-2"
                style={{ background: '#ef4444', borderColor: 'var(--bg-base)' }}
              >
                2
              </span>
            </button>

            {/* User Pill */}
            <div
              className="flex items-center gap-2.5 pl-3 ml-1"
              style={{ borderLeft: '1px solid var(--border-base)' }}
            >
              <div
                className="w-8 h-8 rounded-xl text-white font-bold flex items-center justify-center text-xs uppercase flex-shrink-0"
                style={{
                  background: 'linear-gradient(135deg, #059669, #10b981)',
                  boxShadow: '0 0 14px rgba(16,185,129,0.35)',
                }}
              >
                {initials}
              </div>
              <div className="hidden md:block leading-tight text-left">
                <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  {user?.full_name?.split(' ')[0] || 'Aarav'}
                </p>
                <p
                  className="text-[10px] font-bold uppercase tracking-wider"
                  style={{ color: 'var(--text-brand-dim)' }}
                >
                  {user?.role || 'ADMIN'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* ── Main Content ── */}
        <main
          className="flex-1 overflow-y-auto p-8 transition-colors duration-300"
          style={{ background: 'var(--bg-base)' }}
        >
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
