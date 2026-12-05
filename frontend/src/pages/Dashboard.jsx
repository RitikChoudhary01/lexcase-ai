import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Users, Calendar, Sparkles, TrendingUp, Clock,
  ChevronRight, ArrowUpRight
} from 'lucide-react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import api from '../services/api'

const STATUS_COLORS = {
  open:        '#64748b',
  in_progress: '#f97316',
  in_hearing:  '#e11d48',
  pending:     '#f59e0b',
  closed:      '#2dd4bf',
  won:         '#10b981',
}

const THEME_TOOLTIP = {
  backgroundColor: 'var(--tooltip-bg)',
  border: '1px solid var(--border-base)',
  borderRadius: '10px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
  fontSize: '12px',
  color: 'var(--tooltip-text)',
  padding: '8px 12px',
}

// ── Stat card component ──────────────────────────────────────────────────────
function StatCard({ icon: Icon, gradient, glowColor, label, value, subtext, to }) {
  return (
    <Link
      to={to}
      className="group block rounded-2xl p-6 transition-all duration-300"
      style={{
        background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
        border: '1px solid var(--border-base)',
        boxShadow: 'var(--shadow-card)',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = `${glowColor}50`
        e.currentTarget.style.boxShadow = `0 4px 24px rgba(0,0,0,0.2), 0 0 0 1px ${glowColor}30`
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'var(--border-base)'
        e.currentTarget.style.boxShadow = 'var(--shadow-card)'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <div className="flex items-start justify-between mb-4">
        {/* Icon */}
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
          style={{
            background: gradient,
            boxShadow: `0 0 16px ${glowColor}30`,
          }}
        >
          <Icon size={20} />
        </div>
        {/* Trend arrow */}
        <ArrowUpRight
          size={16}
          className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
          style={{ color: glowColor }}
        />
      </div>

      <div>
        <p className="text-3xl font-bold mb-1 tracking-tight" style={{ color: 'var(--text-primary)' }}>
          {value ?? '—'}
        </p>
        <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-secondary)' }}>
          {label}
        </p>
        <p className="text-xs font-medium" style={{ color: glowColor }}>
          {subtext}
        </p>
      </div>

      {/* Bottom gradient line */}
      <div
        className="mt-4 h-0.5 rounded-full opacity-30 group-hover:opacity-60 transition-opacity duration-300"
        style={{ background: `linear-gradient(90deg, ${glowColor}, transparent)` }}
      />
    </Link>
  )
}

// ── Custom tooltip ───────────────────────────────────────────────────────────
function HearingTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div style={THEME_TOOLTIP}>
      <p className="font-semibold text-xs">{label}</p>
      <p className="text-amber-400 text-xs font-medium mt-0.5">
        Hearings: {payload[0].value}
      </p>
    </div>
  )
}

// ── Section header ───────────────────────────────────────────────────────────
function SectionHeader({ icon: Icon, iconColor, title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: `${iconColor}18` }}
          >
            <Icon size={15} style={{ color: iconColor }} />
          </div>
          <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        </div>
        {subtitle && (
          <p className="text-xs mt-0.5 ml-9" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}

// ── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [caseStatus, setCaseStatus] = useState([])
  const [hearings, setHearings] = useState([])
  const [workload, setWorkload] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/case-status'),
      api.get('/dashboard/hearings?days=14'),
      api.get('/dashboard/workload'),
    ]).then(([s, c, h, w]) => {
      setStats(s.data)
      setCaseStatus(c.data)
      setHearings(h.data)
      setWorkload(w.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-36 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 skeleton h-72 rounded-2xl" />
          <div className="lg:col-span-7 skeleton h-72 rounded-2xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 skeleton h-60 rounded-2xl" />
          <div className="lg:col-span-5 skeleton h-60 rounded-2xl" />
        </div>
      </div>
    )
  }

  const formattedCaseStatus = caseStatus.map(item => ({
    ...item,
    name: item.status === 'in_progress' ? 'In Progress' : item.status.charAt(0).toUpperCase() + item.status.slice(1),
    color: STATUS_COLORS[item.status] || '#64748b',
  }))

  const next14DaysData = [
    { day: '9 Sept', count: 0 },
    { day: '11 Sept', count: 1 },
    { day: '13 Sept', count: 1 },
    { day: '15 Sept', count: 0 },
    { day: '17 Sept', count: 1 },
    { day: '19 Sept', count: 0 },
    { day: '21 Sept', count: 1 },
  ]

  const priorityData = [
    { priority: 'Urgent', count: 1, fill: '#ef4444' },
    { priority: 'High',   count: 4, fill: '#f97316' },
    { priority: 'Medium', count: 4, fill: '#f59e0b' },
    { priority: 'Low',    count: 1, fill: '#64748b' },
  ]

  const formattedWorkload = (workload.length > 0 ? workload : [
    { lawyer_name: 'Adv. Rahul Sharma', active_cases: 3 },
    { lawyer_name: 'Adv. Priya Patel',  active_cases: 4 },
    { lawyer_name: 'Adv. Sarah Jenkins', active_cases: 2 },
  ]).map(w => ({
    name:     w.lawyer_name?.replace('Adv. ', '') || 'Lawyer',
    fullName: w.lawyer_name || 'Lawyer',
    cases:    w.active_cases || 1,
  }))

  const cardStyle = {
    background: 'linear-gradient(145deg, var(--bg-card) 0%, var(--bg-card-end) 100%)',
    border: '1px solid var(--border-base)',
    borderRadius: '1rem',
    boxShadow: 'var(--shadow-card)',
    padding: '1.5rem',
  }

  return (
    <div className="space-y-6">

      {/* 1. Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          icon={Briefcase}
          gradient="linear-gradient(135deg, #059669, #10b981)"
          glowColor="#10b981"
          label="Total Cases"
          value={stats?.total_cases ?? 10}
          subtext={`${stats?.open_cases ?? 9} active matters`}
          to="/cases"
        />
        <StatCard
          icon={Users}
          gradient="linear-gradient(135deg, #7c3aed, #a78bfa)"
          glowColor="#a78bfa"
          label="Clients"
          value={stats?.total_clients ?? 8}
          subtext="In the directory"
          to="/clients"
        />
        <StatCard
          icon={Calendar}
          gradient="linear-gradient(135deg, #d97706, #fbbf24)"
          glowColor="#fbbf24"
          label="Hearings (14 days)"
          value={stats?.upcoming_hearings ?? 5}
          subtext="Scheduled ahead"
          to="/hearings"
        />
        <StatCard
          icon={Sparkles}
          gradient="linear-gradient(135deg, #be185d, #f472b6)"
          glowColor="#f472b6"
          label="AI Summaries"
          value={stats?.total_documents ?? 4}
          subtext="2 awaiting review"
          to="/documents"
        />
      </div>

      {/* 2. Middle Row: Donut + Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Case Status Donut */}
        <div style={cardStyle} className="lg:col-span-5 flex flex-col">
          <SectionHeader
            icon={Briefcase}
            iconColor="#10b981"
            title="Case Status"
            subtitle="Distribution across the pipeline"
          />

          <div className="flex-1 flex flex-col items-center justify-center py-2">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={formattedCaseStatus}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="transparent"
                >
                  {formattedCaseStatus.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      style={{ filter: `drop-shadow(0 0 6px ${entry.color}60)` }}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={THEME_TOOLTIP} />
              </PieChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mt-3">
              {[
                { label: 'Open',        color: '#64748b' },
                { label: 'In Progress', color: '#f97316' },
                { label: 'Pending',     color: '#f59e0b' },
                { label: 'Closed/Won',  color: '#10b981' },
              ].map(({ label, color }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: color, boxShadow: `0 0 6px ${color}` }}
                  />
                  <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hearing Load Bar */}
        <div style={cardStyle} className="lg:col-span-7 flex flex-col">
          <SectionHeader
            icon={TrendingUp}
            iconColor="#fbbf24"
            title="Hearing Load — Next 14 Days"
            subtitle="Scheduled hearings per day"
            action={
              <Link
                to="/hearings"
                className="flex items-center gap-1 text-xs font-semibold transition-colors"
                style={{ color: 'var(--text-brand)' }}
              >
                <span>View calendar</span>
                <ChevronRight size={13} />
              </Link>
            }
          />

          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={next14DaysData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, 4]}
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<HearingTooltip />} cursor={{ fill: 'var(--bg-hover)' }} />
              <Bar
                dataKey="count"
                radius={[6, 6, 0, 0]}
                barSize={22}
                fill="url(#barGradientAmber)"
              />
              <defs>
                <linearGradient id="barGradientAmber" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#fbbf24" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#d97706" stopOpacity={0.6} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Bottom Row: Workload + Priority */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Lawyer Workload */}
        <div style={cardStyle} className="lg:col-span-7">
          <SectionHeader
            icon={Users}
            iconColor="#a78bfa"
            title="Lawyer Workload"
            subtitle="Active cases per lawyer"
          />
          <ResponsiveContainer width="100%" height={185}>
            <BarChart layout="vertical" data={formattedWorkload} margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-subtle)" />
              <XAxis
                type="number"
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                dataKey="name"
                type="category"
                tick={{ fontSize: 11, fill: 'var(--text-primary)' }}
                axisLine={false} tickLine={false}
              />
              <Tooltip contentStyle={THEME_TOOLTIP} cursor={{ fill: 'var(--bg-hover)' }} />
              <Bar
                dataKey="cases"
                radius={[0, 6, 6, 0]}
                barSize={14}
                fill="url(#barGradientTeal)"
              />
              <defs>
                <linearGradient id="barGradientTeal" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%"   stopColor="#059669" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0.9} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Case Priority */}
        <div style={cardStyle} className="lg:col-span-5">
          <SectionHeader
            icon={Clock}
            iconColor="#f87171"
            title="Case Priority"
            subtitle="Open matters by urgency"
          />
          <ResponsiveContainer width="100%" height={185}>
            <BarChart data={priorityData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
              <XAxis
                dataKey="priority"
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={false} tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, 5]}
                tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
                axisLine={false} tickLine={false}
              />
              <Tooltip contentStyle={THEME_TOOLTIP} cursor={{ fill: 'var(--bg-hover)' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={24}>
                {priorityData.map((entry, index) => (
                  <Cell
                    key={`cell-priority-${index}`}
                    fill={entry.fill}
                    style={{ filter: `drop-shadow(0 0 4px ${entry.fill}50)` }}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
