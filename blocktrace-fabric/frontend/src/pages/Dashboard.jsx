import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  Database,
  FileCheck2,
  FileText,
  GitBranch,
  Layers3,
  Network,
  Plus,
  SearchCheck,
  ShieldCheck,
  Users,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const statusStyles = {
  verified: 'border-success/30 bg-success/15 text-success',
  success: 'border-success/30 bg-success/15 text-success',
  pending: 'border-warning/30 bg-warning/15 text-warning',
  warning: 'border-warning/30 bg-warning/15 text-warning',
  rejected: 'border-danger/30 bg-danger/15 text-danger',
  committed: 'border-neon/30 bg-neon/10 text-neon',
  healthy: 'border-success/30 bg-success/15 text-success',
  default: 'border-neon/25 bg-neon/10 text-neon',
}

const categoryColors = ['#00F0FF', '#10B981', '#F59E0B', '#C084FC', '#EF4444', '#6366F1']

const emptyTimeline = [
  { label: 'Week 1', submitted: 0, verified: 0 },
  { label: 'Week 2', submitted: 0, verified: 0 },
  { label: 'Week 3', submitted: 0, verified: 0 },
  { label: 'Week 4', submitted: 0, verified: 0 },
]

function getTimeAgo(timestamp) {
  if (!timestamp) return 'Just now'

  const now = new Date()
  const past = new Date(timestamp)
  const diffMs = now - past
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (Number.isNaN(diffMs) || diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
}

function formatDateLabel(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Current'

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

function getEvidenceDate(evidence) {
  return evidence.collectionDate || evidence.uploadedAt || evidence.createdAt || evidence.timestamp
}

function getStatusStyle(status) {
  return statusStyles[String(status || '').toLowerCase()] || statusStyles.default
}

function getEvidenceStatus(evidence) {
  return String(evidence?.status || '').toLowerCase()
}

function isReviewQueueEvidence(evidence) {
  const status = getEvidenceStatus(evidence)
  return status !== 'verified' && status !== 'deleted'
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback))
  } catch {
    return fallback
  }
}

function MiniTrend({ data, color = '#38bdf8' }) {
  return (
    <ResponsiveContainer width="100%" height={38}>
      <AreaChart data={data}>
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          fill={color}
          fillOpacity={0.18}
          strokeWidth={2}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

function MetricCard({ icon: Icon, label, value, caption, tone, trend }) {
  const isSuccess = tone.includes('success');
  const isWarning = tone.includes('warning');
  const isDanger = tone.includes('danger');
  const isAccent = tone.includes('accent');
  
  let iconBg = 'bg-neon/10 border-neon/30 text-neon shadow-[0_0_15px_rgba(0,240,255,0.15)]';
  let trendColor = '#00F0FF';
  if (isSuccess) {
    iconBg = 'bg-success/10 border-success/30 text-success shadow-[0_0_15px_rgba(16,185,129,0.15)]';
    trendColor = '#10B981';
  } else if (isWarning) {
    iconBg = 'bg-warning/10 border-warning/30 text-warning shadow-[0_0_15px_rgba(245,158,11,0.15)]';
    trendColor = '#F59E0B';
  } else if (isDanger) {
    iconBg = 'bg-danger/10 border-danger/30 text-danger shadow-[0_0_15px_rgba(239,68,68,0.15)]';
    trendColor = '#EF4444';
  } else if (isAccent) {
    iconBg = 'bg-accent/10 border-accent/30 text-accent shadow-[0_0_15px_rgba(99,102,241,0.15)]';
    trendColor = '#6366F1';
  }
  
  return (
    <div className="bg-slate-950/30 backdrop-blur-md border border-white/5 p-5 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.3)] hover:border-white/10 hover:shadow-[0_8px_30px_rgba(0,240,255,0.04)] hover:-translate-y-0.5 transition-all duration-300">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-white">{value}</p>
          <p className="mt-1.5 text-xs text-slate-400 font-medium">{caption}</p>
        </div>
        <div className={`rounded-xl border p-2.5 flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 h-10 opacity-70">
        <MiniTrend data={trend} color={trendColor} />
      </div>
    </div>
  )
}

function StatusChip({ status }) {
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-medium ${getStatusStyle(status)}`}>
      {status || 'Recorded'}
    </span>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [snapshot, setSnapshot] = useState({
    evidenceData: [],
    custodyChain: {},
    notifications: [],
  })

  useEffect(() => {
    setSnapshot({
      evidenceData: loadJson('evidenceData', []),
      custodyChain: loadJson('custodyChain', {}),
      notifications: loadJson('notifications', []),
    })
  }, [])

  const dashboard = useMemo(() => {
    const evidenceData = Array.isArray(snapshot.evidenceData) ? snapshot.evidenceData : []
    const notifications = Array.isArray(snapshot.notifications) ? snapshot.notifications : []
    const custodyEntries = Object.entries(snapshot.custodyChain || {})
    const totalEvidence = evidenceData.length
    const verifiedEvidence = evidenceData.filter((e) => getEvidenceStatus(e) === 'verified').length
    const pendingReviewEvidence = evidenceData.filter(isReviewQueueEvidence)
    const pendingEvidence = pendingReviewEvidence.length
    const activeCases = new Set(
      pendingReviewEvidence.map((evidence, index) => evidence.caseId || evidence.id || evidence.evidenceId || `unassigned-${index}`)
    ).size
    const verifiedRate = totalEvidence ? Math.round((verifiedEvidence / totalEvidence) * 100) : 0

    const timelineMap = new Map()
    evidenceData.forEach((evidence) => {
      const label = formatDateLabel(getEvidenceDate(evidence))
      const current = timelineMap.get(label) || { label, submitted: 0, verified: 0 }
      current.submitted += 1
      if (getEvidenceStatus(evidence) === 'verified') current.verified += 1
      timelineMap.set(label, current)
    })
    const timelineData = Array.from(timelineMap.values()).slice(-8)

    const categoryMap = new Map()
    evidenceData.forEach((evidence) => {
      const category = evidence.category || evidence.type || 'Uncategorized'
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1)
    })
    const categoryData = Array.from(categoryMap.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)

    const notificationActivity = notifications.slice(-5).reverse().map((notification, index) => ({
      id: notification.evidenceId || notification.id || `EV-NOTIF-${index + 1}`,
      action: notification.title || notification.message || 'Ledger notification',
      detail: notification.message || 'System update recorded',
      org: notification.from || notification.organization || 'System',
      time: notification.time || getTimeAgo(notification.timestamp),
      status: notification.type || 'Recorded',
    }))

    const custodyActivity = custodyEntries
      .map(([evidenceId, chain]) => {
        const latestTransfer = Array.isArray(chain) ? chain[chain.length - 1] : null
        if (!latestTransfer) return null
        return {
          id: evidenceId,
          action: latestTransfer.action || 'Custody transferred',
          detail: latestTransfer.to ? `Assigned to ${latestTransfer.to}` : 'Custody chain updated',
          org: latestTransfer.to || latestTransfer.custodian || 'Unknown',
          time: getTimeAgo(latestTransfer.timestamp),
          status: 'Committed',
        }
      })
      .filter(Boolean)

    const recentActivity = [...notificationActivity, ...custodyActivity].slice(0, 6)

    const reviewQueue = pendingReviewEvidence
      .slice(0, 4)
      .map((evidence, index) => ({
        id: evidence.id || evidence.evidenceId || `EV-${String(index + 1).padStart(4, '0')}`,
        title: evidence.title || evidence.description || evidence.fileName || 'Evidence item',
        caseId: evidence.caseId || 'Unassigned case',
        status: evidence.status || 'pending',
        time: getTimeAgo(getEvidenceDate(evidence)),
      }))

    const sparkBase = timelineData.length ? timelineData : emptyTimeline
    const makeTrend = (key) => sparkBase.map((item, index) => ({ value: item[key] ?? Math.max(totalEvidence - index, 0) }))

    return {
      totalEvidence,
      verifiedEvidence,
      pendingEvidence,
      activeCases,
      verifiedRate,
      timelineData: timelineData.length ? timelineData : emptyTimeline,
      categoryData,
      recentActivity,
      reviewQueue,
      trends: {
        submitted: makeTrend('submitted'),
        verified: makeTrend('verified'),
        pending: sparkBase.map((_, index) => ({ value: Math.max(pendingEvidence - index, 0) })),
        cases: sparkBase.map((_, index) => ({ value: Math.max(activeCases + index - 3, 0) })),
      },
    }
  }, [snapshot])

  const hasEvidence = dashboard.totalEvidence > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-[1600px] space-y-5"
    >
      <section className="rounded-2xl border border-white/5 bg-gradient-to-r from-abyss/45 via-abyss/20 to-transparent p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-neon/5 blur-[80px] rounded-full pointer-events-none" />
        <div className="relative flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">Evidence Command Center</h1>
              <span className="inline-flex items-center gap-2 rounded-xl border border-success/20 bg-success/10 px-3 py-1 text-xs font-bold text-success uppercase tracking-wider shadow-[0_0_15px_rgba(16,185,129,0.08)]">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                Ledger Live
              </span>
            </div>
            <p className="mt-2.5 max-w-3xl text-sm text-slate-400 font-medium">
              Real-time overview of evidence operations, custody movement, and Fabric network health.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 relative z-10">
            <button onClick={() => navigate('/upload')} className="btn-primary inline-flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Upload Evidence
            </button>
            <button onClick={() => navigate('/verify')} className="btn-secondary inline-flex items-center gap-2">
              <SearchCheck className="h-4 w-4" />
              Verify Evidence
            </button>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={FileText}
          label="Evidence in Ledger"
          value={dashboard.totalEvidence}
          caption={`${dashboard.pendingEvidence} awaiting review`}
          tone="border-neon/30 bg-neon/10 text-neon"
          trend={dashboard.trends.submitted}
        />
        <MetricCard
          icon={ShieldCheck}
          label="Verified Integrity"
          value={`${dashboard.verifiedRate}%`}
          caption={`${dashboard.verifiedEvidence} records verified`}
          tone="border-success/30 bg-success/10 text-success"
          trend={dashboard.trends.verified}
        />
        <MetricCard
          icon={AlertTriangle}
          label="Pending Review"
          value={dashboard.pendingEvidence}
          caption={dashboard.pendingEvidence ? 'Requires attention' : 'Queue is clear'}
          tone="border-warning/30 bg-warning/10 text-warning"
          trend={dashboard.trends.pending}
        />
        <MetricCard
          icon={Activity}
          label="Active Cases"
          value={dashboard.activeCases}
          caption="Open investigations"
          tone="border-accent/30 bg-accent/10 text-accent"
          trend={dashboard.trends.cases}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_0.95fr]">
        <div className="card shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4 mb-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Clock3 className="h-5 w-5 text-neon" />
                Evidence Intake Over Time
              </h2>
              <p className="mt-1 text-xs text-slate-400 font-medium">Submitted and verified records from local ledger activity.</p>
            </div>
            <span className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider">Latest 8 periods</span>
          </div>
          <div className="h-[330px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboard.timelineData} margin={{ top: 10, right: 18, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="submittedGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#00F0FF" stopOpacity={0.00} />
                  </linearGradient>
                  <linearGradient id="verifiedGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.20} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.00} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255, 255, 255, 0.03)" vertical={false} />
                <XAxis dataKey="label" stroke="#64748b" tickLine={false} axisLine={false} tick={{ fontSize: 11, fontWeight: 500 }} />
                <YAxis stroke="#64748b" tickLine={false} axisLine={false} allowDecimals={false} tick={{ fontSize: 11, fontWeight: 500 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#070a13',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    color: '#f8fafc',
                    fontSize: '12px',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                  }}
                />
                <Area type="monotone" dataKey="submitted" stroke="#00F0FF" fill="url(#submittedGradient)" strokeWidth={3} dot={{ fill: '#00F0FF', strokeWidth: 1.5, r: 3 }} activeDot={{ r: 5, strokeWidth: 0 }} />
                <Area type="monotone" dataKey="verified" stroke="#10B981" fill="url(#verifiedGradient)" strokeWidth={3} dot={{ fill: '#10B981', strokeWidth: 1.5, r: 3 }} activeDot={{ r: 5, strokeWidth: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Network className="h-5 w-5 text-success" />
                Fabric Network - Chain Integrity
              </h2>
              <p className="mt-1 text-xs text-slate-400 font-medium">Channel: evidence-channel</p>
            </div>
            <span className="badge-success shadow-[0_0_15px_rgba(16,185,129,0.08)]">Healthy</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 mb-4">
            {['ForensicsOrg', 'PoliceOrg', 'CourtOrg'].map((org, index) => (
              <div key={org} className="rounded-2xl border border-white/5 bg-white/[0.01] p-4 hover:border-success/20 transition-all duration-300">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-success/20 bg-success/10 p-2.5 text-success">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-white">{org}</p>
                    <p className="text-[10px] text-slate-450 font-semibold uppercase tracking-wider">Peer(s): {index === 1 ? 3 : 2}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-950/40 px-3 py-2 text-xs font-semibold">
                  <span className="text-slate-400">Status</span>
                  <span className="text-success flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                    Online
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div>
            <div className="rounded-2xl border border-neon/20 bg-neon/5 p-4 shadow-[0_0_20px_rgba(0,240,255,0.04)]">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-neon/20 bg-neon/10 p-2.5 text-neon">
                    <Layers3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-white">Orderer - Raft Consensus</p>
                    <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Evidence chaincode committed</p>
                  </div>
                </div>
                <StatusChip status="Committed" />
              </div>
              <div className="grid grid-cols-3 gap-3 text-xs font-semibold">
                <div>
                  <p className="text-slate-500">Policy</p>
                  <p className="font-bold text-slate-200 mt-0.5">2 of 3</p>
                </div>
                <div>
                  <p className="text-slate-500">Block Height</p>
                  <p className="font-bold text-slate-200 mt-0.5">{1247 + dashboard.totalEvidence}</p>
                </div>
                <div>
                  <p className="text-slate-500">Latency</p>
                  <p className="font-bold text-slate-200 mt-0.5">1.2s</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.7fr)_minmax(260px,0.7fr)]">
        <div className="card shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <GitBranch className="h-5 w-5 text-neon" />
              Recent Activity
            </h2>
            <button onClick={() => navigate('/analytics')} className="text-xs font-bold text-neon hover:text-accent transition-colors uppercase tracking-wider">
              View all
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="cyber-table">
              <thead>
                <tr>
                  <th>Evidence ID</th>
                  <th>Action</th>
                  <th>Organization</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentActivity.length ? (
                  dashboard.recentActivity.map((activity, index) => (
                    <tr key={`${activity.id}-${index}`}>
                      <td className="font-mono text-neon font-bold text-xs">{activity.id}</td>
                      <td>
                        <p className="font-bold text-white">{activity.action}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{activity.detail}</p>
                      </td>
                      <td className="font-semibold text-slate-300">{activity.org}</td>
                      <td className="font-medium text-slate-400">{activity.time}</td>
                      <td>
                        <StatusChip status={activity.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="py-10 text-center text-slate-400 font-medium">
                      No ledger activity yet. Upload evidence to start the operational feed.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card shadow-[0_8px_30px_rgba(0,0,0,0.4)]">
          <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <FileCheck2 className="h-5 w-5 text-warning" />
              Review Queue
            </h2>
            <button onClick={() => navigate('/evidence')} className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-1.5 text-xs text-slate-405 font-bold uppercase tracking-wider hover:bg-white/[0.05] transition-colors">
              Open
            </button>
          </div>
          <div className="divide-y divide-white/5">
            {dashboard.reviewQueue.length ? (
              dashboard.reviewQueue.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate('/evidence')}
                  className="block w-full py-4 text-left transition hover:bg-white/[0.02] -mx-4 px-4 rounded-xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-bold text-white">{item.id}</p>
                      <p className="mt-1 line-clamp-2 break-words text-xs font-medium text-slate-400">{item.title}</p>
                      <p className="mt-1.5 text-[10px] text-slate-500 font-semibold">{item.caseId} - {item.time}</p>
                    </div>
                    <StatusChip status={item.status} />
                  </div>
                </button>
              ))
            ) : (
              <div className="py-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-success" />
                <p className="mt-3 font-bold text-white text-sm">Queue clear</p>
                <p className="mt-1 text-xs text-slate-450 font-medium">All visible evidence has passed verification.</p>
              </div>
            )}
          </div>
        </div>

        <div className="card shadow-[0_8px_30px_rgba(0,0,0,0.4)] overflow-hidden">
          <div className="border-b border-white/5 pb-4 mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Database className="h-5 w-5 text-accent" />
              Evidence Mix
            </h2>
            <p className="mt-1 text-xs text-slate-405 font-medium">Category and integrity distribution.</p>
          </div>

          <div className="space-y-5">
            <div className="h-44 min-w-0 overflow-hidden">
              <ResponsiveContainer width="100%" height="100%">
                {hasEvidence && dashboard.categoryData.length ? (
                  <PieChart>
                    <Pie data={dashboard.categoryData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={66} paddingAngle={3}>
                      {dashboard.categoryData.map((entry, index) => (
                        <Cell key={entry.name} fill={categoryColors[index % categoryColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#070a13',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        color: '#f8fafc',
                        fontSize: '11px',
                      }}
                    />
                  </PieChart>
                ) : (
                  <BarChart data={[{ name: 'No data', value: 0 }]}>
                    <Bar dataKey="value" fill="#1e293b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="space-y-3 max-h-36 overflow-y-auto pr-1">
              {(dashboard.categoryData.length ? dashboard.categoryData : [{ name: 'No categories yet', value: 0 }]).map((item, index) => (
                <div key={item.name} className="flex items-center justify-between gap-3 text-xs font-semibold">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />
                    <span className="truncate text-slate-300">{item.name}</span>
                  </div>
                  <span className="font-bold text-white">{item.value}</span>
                </div>
              ))}
            </div>

            <button onClick={() => navigate('/analytics')} className="flex w-full items-center justify-between rounded-xl border border-white/5 bg-white/[0.01] px-4 py-3.5 text-xs font-bold text-slate-300 hover:bg-white/[0.04] hover:text-white transition-colors">
              Open analytics
              <ArrowUpRight className="h-4 w-4 text-neon" />
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  )
}
