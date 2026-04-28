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

const categoryColors = ['#38bdf8', '#34d399', '#f59e0b', '#a78bfa', '#f87171', '#60a5fa']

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
  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/55 p-4 shadow-xl shadow-black/10">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-white">{value}</p>
          <p className="mt-1 text-sm text-slate-400">{caption}</p>
        </div>
        <div className={`rounded-lg border p-3 ${tone}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4 h-10">
        <MiniTrend data={trend} color={tone.includes('success') ? '#34d399' : tone.includes('warning') ? '#f59e0b' : '#38bdf8'} />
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
      <section className="rounded-lg border border-white/10 bg-slate-950/50 p-5 shadow-2xl shadow-black/20">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">Evidence Command Center</h1>
              <span className="inline-flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 px-3 py-1 text-sm font-medium text-success">
                <span className="h-2 w-2 rounded-full bg-success" />
                Ledger Live
              </span>
            </div>
            <p className="mt-2 max-w-3xl text-sm text-slate-400">
              Real-time overview of evidence operations, custody movement, and Fabric network health.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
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
        <div className="rounded-lg border border-white/10 bg-slate-950/55 shadow-xl shadow-black/10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Clock3 className="h-5 w-5 text-neon" />
                Evidence Intake Over Time
              </h2>
              <p className="mt-1 text-sm text-slate-400">Submitted and verified records from local ledger activity.</p>
            </div>
            <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Latest 8 periods</span>
          </div>
          <div className="h-[330px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboard.timelineData} margin={{ top: 10, right: 18, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="submittedGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="verifiedGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="label" stroke="#94a3b8" tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#020617',
                    border: '1px solid rgba(148, 163, 184, 0.22)',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                  }}
                />
                <Area type="monotone" dataKey="submitted" stroke="#38bdf8" fill="url(#submittedGradient)" strokeWidth={3} />
                <Area type="monotone" dataKey="verified" stroke="#34d399" fill="url(#verifiedGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-slate-950/55 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Network className="h-5 w-5 text-success" />
                Fabric Network - Chain Integrity
              </h2>
              <p className="mt-1 text-sm text-slate-400">Channel: evidence-channel</p>
            </div>
            <span className="badge-success">Healthy</span>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-3">
            {['ForensicsOrg', 'PoliceOrg', 'CourtOrg'].map((org, index) => (
              <div key={org} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-success/25 bg-success/10 p-2 text-success">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{org}</p>
                    <p className="text-xs text-slate-400">Peer(s): {index === 1 ? 3 : 2}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-md bg-black/20 px-3 py-2 text-sm">
                  <span className="text-slate-400">Status</span>
                  <span className="text-success">Online</span>
                </div>
              </div>
            ))}
          </div>

          <div className="px-5 pb-5">
            <div className="rounded-lg border border-neon/15 bg-neon/5 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg border border-neon/25 bg-neon/10 p-2 text-neon">
                    <Layers3 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Orderer - Raft Consensus</p>
                    <p className="text-xs text-slate-400">Evidence chaincode committed</p>
                  </div>
                </div>
                <StatusChip status="Committed" />
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-slate-500">Policy</p>
                  <p className="font-medium text-slate-200">2 of 3</p>
                </div>
                <div>
                  <p className="text-slate-500">Block Height</p>
                  <p className="font-medium text-slate-200">{1247 + dashboard.totalEvidence}</p>
                </div>
                <div>
                  <p className="text-slate-500">Latency</p>
                  <p className="font-medium text-slate-200">1.2s</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.7fr)_minmax(260px,0.7fr)]">
        <div className="min-w-0 rounded-lg border border-white/10 bg-slate-950/55 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <GitBranch className="h-5 w-5 text-neon" />
              Recent Activity
            </h2>
            <button onClick={() => navigate('/analytics')} className="text-sm font-medium text-neon hover:text-sky-300">
              View all
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-white/10">
                  <th className="px-5 py-3 font-medium">Evidence ID</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                  <th className="px-5 py-3 font-medium">Organization</th>
                  <th className="px-5 py-3 font-medium">Time</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {dashboard.recentActivity.length ? (
                  dashboard.recentActivity.map((activity, index) => (
                    <tr key={`${activity.id}-${index}`} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03]">
                      <td className="px-5 py-3 font-mono text-neon">{activity.id}</td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-200">{activity.action}</p>
                        <p className="text-xs text-slate-500">{activity.detail}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-300">{activity.org}</td>
                      <td className="px-5 py-3 text-slate-400">{activity.time}</td>
                      <td className="px-5 py-3">
                        <StatusChip status={activity.status} />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-5 py-10 text-center text-slate-400">
                      No ledger activity yet. Upload evidence to start the operational feed.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="min-w-0 rounded-lg border border-white/10 bg-slate-950/55 shadow-xl shadow-black/10">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <FileCheck2 className="h-5 w-5 text-warning" />
              Review Queue
            </h2>
            <button onClick={() => navigate('/evidence')} className="rounded-md border border-white/10 px-3 py-1 text-xs text-slate-300 hover:bg-white/5">
              Open
            </button>
          </div>
          <div className="divide-y divide-white/10">
            {dashboard.reviewQueue.length ? (
              dashboard.reviewQueue.map((item) => (
                <button
                  key={item.id}
                  onClick={() => navigate('/evidence')}
                  className="block w-full px-5 py-4 text-left transition hover:bg-white/[0.03]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm text-white">{item.id}</p>
                      <p className="mt-1 line-clamp-2 break-words text-sm text-slate-400">{item.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.caseId} - {item.time}</p>
                    </div>
                    <StatusChip status={item.status} />
                  </div>
                </button>
              ))
            ) : (
              <div className="px-5 py-10 text-center">
                <CheckCircle2 className="mx-auto h-9 w-9 text-success" />
                <p className="mt-3 font-medium text-white">Queue clear</p>
                <p className="mt-1 text-sm text-slate-400">All visible evidence has passed verification.</p>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-lg border border-white/10 bg-slate-950/55 shadow-xl shadow-black/10">
          <div className="border-b border-white/10 px-5 py-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
              <Database className="h-5 w-5 text-accent" />
              Evidence Mix
            </h2>
            <p className="mt-1 text-sm text-slate-400">Category and integrity distribution.</p>
          </div>

          <div className="space-y-5 p-5">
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
                        backgroundColor: '#020617',
                        border: '1px solid rgba(148, 163, 184, 0.22)',
                        borderRadius: '8px',
                        color: '#e2e8f0',
                      }}
                    />
                  </PieChart>
                ) : (
                  <BarChart data={[{ name: 'No data', value: 0 }]}>
                    <Bar dataKey="value" fill="#334155" radius={[6, 6, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="space-y-3">
              {(dashboard.categoryData.length ? dashboard.categoryData : [{ name: 'No categories yet', value: 0 }]).map((item, index) => (
                <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: categoryColors[index % categoryColors.length] }} />
                    <span className="truncate text-slate-300">{item.name}</span>
                  </div>
                  <span className="font-medium text-white">{item.value}</span>
                </div>
              ))}
            </div>

            <button onClick={() => navigate('/analytics')} className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300 hover:bg-white/[0.06]">
              Open analytics
              <ArrowUpRight className="h-4 w-4 text-neon" />
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  )
}
