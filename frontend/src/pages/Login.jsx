import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Scale, Briefcase, User, ShieldCheck, ArrowRight, UserPlus, LogIn, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Login() {
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('lawyer')
  const [loading, setLoading] = useState(false)

  const handleQuickFill = (quickEmail, quickPassword) => {
    setEmail(quickEmail)
    setPassword(quickPassword)
    toast.success(`Credentials loaded for ${quickEmail}`)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, password)
        toast.success('Welcome back to LexCase AI!')
        navigate('/dashboard')
      } else {
        if (password.length < 6) { toast.error('Password must be at least 6 characters'); setLoading(false); return }
        if (password !== confirmPassword) { toast.error('Passwords do not match'); setLoading(false); return }
        await register(fullName, email, password, role)
        toast.success(`Account created! Welcome to LexCase AI.`)
        navigate('/dashboard')
      }
    } catch (err) {
      const msg = err.response?.data?.detail || (mode === 'login' ? 'Invalid email or password.' : 'Registration failed.')
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: '#030609' }}
    >
      {/* Ambient mesh glows — deeper & more layered */}
      <div
        className="absolute w-[800px] h-[800px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 65%)',
          top: '-280px', left: '-280px',
          filter: 'blur(60px)',
        }}
      />
      <div
        className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(5,150,105,0.07) 0%, transparent 65%)',
          bottom: '-200px', right: '-200px',
          filter: 'blur(80px)',
        }}
      />
      <div
        className="absolute w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 65%)',
          top: '40%', right: '10%',
          filter: 'blur(60px)',
        }}
      />
      {/* Fine grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(rgba(16,185,129,1) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,1) 1px, transparent 1px)',
          backgroundSize: '70px 70px',
          opacity: 0.025,
        }}
      />

      <div className="relative w-full max-w-md z-10">

        {/* Brand */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 glow-pulse"
            style={{
              background: 'linear-gradient(135deg, #064e3b, #065f46)',
              border: '1px solid rgba(16,185,129,0.3)',
              boxShadow: '0 0 30px rgba(16,185,129,0.25), inset 0 1px 0 rgba(255,255,255,0.1)',
            }}
          >
            <Scale size={28} style={{ color: '#10b981' }} />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            LexCase <span style={{ color: '#10b981' }}>AI</span>
          </h1>
          <p
            className="text-xs font-semibold uppercase tracking-[0.2em] mt-2"
            style={{ color: 'rgba(52,211,153,0.5)' }}
          >
            Smart Legal Case & Document Management
          </p>

          {/* Azure badge */}
          <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-lg"
               style={{
                 background: 'rgba(16,185,129,0.07)',
                 border: '1px solid rgba(16,185,129,0.15)',
               }}>
            <Zap size={11} style={{ color: '#10b981' }} />
            <span className="text-[11px] font-semibold" style={{ color: 'rgba(52,211,153,0.7)' }}>
              Powered by Azure OpenAI GPT-4.1 mini
            </span>
          </div>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-7 relative"
          style={{
            background: 'rgba(10, 16, 26, 0.85)',
            backdropFilter: 'blur(32px) saturate(180%)',
            WebkitBackdropFilter: 'blur(32px) saturate(180%)',
            border: '1px solid rgba(255,255,255,0.07)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(16,185,129,0.07), inset 0 1px 0 rgba(255,255,255,0.08)',
          }}
        >
          {/* Shimmer top bar */}
          <div
            className="absolute top-0 left-0 right-0 h-px rounded-t-2xl"
            style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(16,185,129,0.5) 50%, transparent 100%)' }}
          />

          {/* Mode Tabs */}
          <div
            className="grid grid-cols-2 p-1 rounded-xl mb-6"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            {[
              { id: 'tab-signin', m: 'login', icon: LogIn, label: 'Sign In' },
              { id: 'tab-register', m: 'register', icon: UserPlus, label: 'Create Account' },
            ].map(({ id, m, icon: Icon, label }) => (
              <button
                key={m}
                type="button"
                id={id}
                onClick={() => setMode(m)}
                className="flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all duration-200"
                style={{
                  background: mode === m ? 'linear-gradient(135deg, #059669, #10b981)' : 'transparent',
                  color: mode === m ? '#ffffff' : 'rgba(148,163,184,0.6)',
                  boxShadow: mode === m ? '0 0 16px rgba(16,185,129,0.3)' : 'none',
                }}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          {/* Form Title */}
          <div className="mb-5">
            <h2 className="text-lg font-bold text-white">
              {mode === 'login' ? 'Sign in to your account' : 'Create your account'}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'rgba(148,163,184,0.55)' }}>
              {mode === 'login' ? 'Select a role or enter your credentials below' : 'Choose your account type to get started'}
            </p>
          </div>

          {/* Role Selector (Register) */}
          {mode === 'register' && (
            <div className="mb-5">
              <label className="block text-[11px] font-bold uppercase tracking-wider mb-2"
                     style={{ color: 'rgba(148,163,184,0.5)' }}>
                Registering As
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { r: 'lawyer', icon: Briefcase, label: 'Lawyer', desc: 'Manage matters, hearings & AI briefs', color: '#10b981' },
                  { r: 'client', icon: User, label: 'Client', desc: 'View matters, status & vault files', color: '#a78bfa' },
                ].map(({ r, icon: Icon, label, desc, color }) => (
                  <button
                    key={r}
                    type="button"
                    id={`role-${r}`}
                    onClick={() => setRole(r)}
                    className="p-3 rounded-xl text-left flex flex-col gap-1 transition-all duration-200"
                    style={{
                      background: role === r ? `${color}0f` : 'rgba(255,255,255,0.03)',
                      border: `1px solid ${role === r ? `${color}35` : 'rgba(255,255,255,0.07)'}`,
                      boxShadow: role === r ? `0 0 16px ${color}15` : 'none',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <Icon size={15} style={{ color: role === r ? color : 'rgba(148,163,184,0.5)' }} />
                      <span className="font-bold text-xs text-white">{label}</span>
                    </div>
                    <span className="text-[10px] leading-tight" style={{ color: 'rgba(148,163,184,0.5)' }}>
                      {desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick Demo Logins */}
          {mode === 'login' && (
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'rgba(148,163,184,0.45)' }}>
                  Quick Demo Login As
                </span>
                <span className="text-[10px]" style={{ color: 'rgba(148,163,184,0.4)' }}>1-click fill</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'quick-lawyer', icon: Briefcase, label: 'Lawyer', color: '#10b981', email: 'sarah.jenkins@lawfirm.com', pass: 'password123' },
                  { id: 'quick-client', icon: User, label: 'Client', color: '#a78bfa', email: 'alex.mercer@apexcorp.com', pass: 'password123' },
                  { id: 'quick-admin', icon: ShieldCheck, label: 'Admin', color: '#fbbf24', email: 'admin@lawfirm.com', pass: 'admin123' },
                ].map(({ id, icon: Icon, label, color, email: e, pass }) => (
                  <button
                    key={id}
                    type="button"
                    id={id}
                    onClick={() => handleQuickFill(e, pass)}
                    className="flex flex-col items-center justify-center p-2.5 rounded-xl transition-all duration-200 text-xs"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: 'rgba(148,163,184,0.7)',
                    }}
                    onMouseEnter={el => {
                      el.currentTarget.style.background = `${color}0d`
                      el.currentTarget.style.borderColor = `${color}30`
                    }}
                    onMouseLeave={el => {
                      el.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                      el.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                    }}
                  >
                    <Icon size={15} style={{ color }} className="mb-1" />
                    <span className="font-semibold text-[11px] text-white">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            <span className="text-[11px]" style={{ color: 'rgba(148,163,184,0.4)' }}>credentials</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} id="auth-form" className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'rgba(148,163,184,0.7)' }}>
                  Full Name *
                </label>
                <input
                  id="register-fullname"
                  type="text"
                  className="input text-sm"
                  placeholder={role === 'lawyer' ? 'Adv. Priya Patel' : 'Arjun Mehta'}
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'rgba(148,163,184,0.7)' }}>
                Email Address *
              </label>
              <input
                id="login-email"
                type="email"
                className="input text-sm"
                placeholder={role === 'client' ? 'client@company.com' : 'lawyer@lexcase.ai'}
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: 'rgba(148,163,184,0.7)' }}>
                Password *
              </label>
              <input
                id="login-password"
                type="password"
                className="input text-sm"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: 'rgba(148,163,184,0.7)' }}>
                  Confirm Password *
                </label>
                <input
                  id="register-confirm-password"
                  type="password"
                  className="input text-sm"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            )}

            <button
              id="auth-submit"
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2 py-3 text-sm font-semibold"
            >
              {loading ? (
                <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-white border-r-transparent" />
              ) : mode === 'login' ? (
                <>
                  <span>Sign In to LexCase AI</span>
                  <ArrowRight size={15} />
                </>
              ) : (
                <>
                  <span>Create {role === 'lawyer' ? 'Lawyer' : 'Client'} Account</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>

          {/* Switch mode link */}
          <div className="mt-5 text-center text-xs" style={{ color: 'rgba(148,163,184,0.5)' }}>
            {mode === 'login' ? (
              <p>
                Don't have an account?{' '}
                <button
                  type="button"
                  id="switch-to-register"
                  onClick={() => setMode('register')}
                  className="font-bold underline underline-offset-2 transition-colors"
                  style={{ color: '#10b981' }}
                >
                  Create an account
                </button>
              </p>
            ) : (
              <p>
                Already registered?{' '}
                <button
                  type="button"
                  id="switch-to-login"
                  onClick={() => setMode('login')}
                  className="font-bold underline underline-offset-2 transition-colors"
                  style={{ color: '#10b981' }}
                >
                  Sign in here
                </button>
              </p>
            )}
          </div>
        </div>

        <p className="text-center text-[11px] mt-5" style={{ color: 'rgba(52,211,153,0.35)' }}>
          AI output is informational only — not legal advice. Always consult a qualified lawyer.
        </p>
      </div>
    </div>
  )
}
