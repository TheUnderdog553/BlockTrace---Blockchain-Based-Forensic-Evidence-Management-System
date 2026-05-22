import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  FileText, 
  Upload, 
  ArrowLeftRight, 
  ShieldCheck, 
  BarChart3,
  Database,
  Settings,
  Scale,
  Shield,
  Activity,
  Wallet,
  GitBranch,
  Home
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { getSettings } from '../services/orgConfig'

const navItems = [
  { icon: Home, label: 'Home', path: '/' },
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: FileText, label: 'Evidence List', path: '/evidence' },
  { icon: Upload, label: 'Upload Evidence', path: '/upload' },
  { icon: ArrowLeftRight, label: 'Transfer Custody', path: '/transfer' },
  { icon: ShieldCheck, label: 'Verification', path: '/verify' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Shield, label: 'Ransomware Tracking', path: '/ransomware' },
  { icon: Activity, label: 'Ransomware Analytics', path: '/ransomware-analytics' },
  { icon: Wallet, label: 'Wallet Monitoring', path: '/wallet-monitoring' },
  { icon: GitBranch, label: 'Payment Flow', path: '/payment-flow' },
  { icon: Scale, label: 'Court Report', path: '/court-report' },
]

const bottomItems = [
  { icon: Database, label: 'Blockchain Status', path: '/status' },
  { icon: Settings, label: 'Settings', path: '/settings' },
]

export default function Sidebar({ isOpen }) {
  const [identitySettings, setIdentitySettings] = useState(getSettings())
  const [stats, setStats] = useState({ total: 0, pending: 0, verified: 0 })

  // Refresh settings dynamically
  useEffect(() => {
    const refreshSettings = () => setIdentitySettings(getSettings())
    window.addEventListener('blocktraceSettingsUpdated', refreshSettings)
    window.addEventListener('storage', refreshSettings)

    return () => {
      window.removeEventListener('blocktraceSettingsUpdated', refreshSettings)
      window.removeEventListener('storage', refreshSettings)
    }
  }, [])

  // Load and refresh stats dynamically from localStorage
  useEffect(() => {
    const loadStats = () => {
      try {
        const stored = localStorage.getItem('evidenceData')
        if (stored) {
          const data = JSON.parse(stored)
          const total = data.length
          const verified = data.filter(e => String(e.status).toLowerCase() === 'verified').length
          const pending = data.filter(e => {
            const status = String(e.status).toLowerCase()
            return status !== 'verified' && status !== 'deleted'
          }).length
          setStats({ total, pending, verified })
        } else {
          setStats({ total: 0, pending: 0, verified: 0 })
        }
      } catch (error) {
        console.error('Failed to parse evidence stats in Sidebar:', error)
      }
    }

    loadStats()
    window.addEventListener('storage', loadStats)
    window.addEventListener('notificationUpdate', loadStats)

    return () => {
      window.removeEventListener('storage', loadStats)
      window.removeEventListener('notificationUpdate', loadStats)
    }
  }, [])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          exit={{ x: -300 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed left-0 top-16 bottom-0 w-64 bg-abyss/45 backdrop-blur-xl border-r border-white/5 overflow-y-auto z-40 scrollbar-thin"
        >
          <div className="p-5 space-y-6">
            {/* Organization Info */}
            <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon to-accent flex items-center justify-center shadow-[0_0_15px_rgba(0,240,255,0.2)]">
                  <Database className="w-5 h-5 text-slate-950" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-xs text-gray-100 truncate">{identitySettings.organization}</p>
                  <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider truncate">MSPID: {identitySettings.mspId}</p>
                </div>
              </div>
            </div>

            {/* Main Navigation */}
            <nav className="space-y-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 border ${
                      isActive
                        ? 'bg-neon/10 border-neon/30 text-neon shadow-[0_0_15px_rgba(0,240,255,0.08)]'
                        : 'text-gray-300 border-transparent hover:bg-white/[0.03] hover:text-neon hover:border-white/5'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={`w-4.5 h-4.5 ${isActive ? 'animate-pulse-slow' : ''}`} />
                      <span className="font-semibold text-xs tracking-wide">{item.label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Divider */}
            <div className="border-t border-white/5" />

            {/* Bottom Navigation */}
            <nav className="space-y-1">
              {bottomItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 border ${
                      isActive
                        ? 'bg-neon/10 border-neon/30 text-neon'
                        : 'text-gray-400 border-transparent hover:bg-white/[0.03] hover:text-gray-200'
                    }`
                  }
                >
                  <item.icon className="w-4.5 h-4.5" />
                  <span className="text-xs font-semibold tracking-wide">{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {/* Stats Card */}
            <div className="bg-white/[0.01] border border-white/5 rounded-2xl p-4 space-y-3 shadow-[0_4px_20px_rgba(0,0,0,0.15)]">
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Ledger Stats</p>
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-medium">Total Evidence</span>
                  <span className="text-xs font-bold text-neon">{stats.total}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-medium">Pending Review</span>
                  <span className="text-xs font-bold text-warning">{stats.pending}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-400 font-medium">Verified</span>
                  <span className="text-xs font-bold text-success">{stats.verified}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
