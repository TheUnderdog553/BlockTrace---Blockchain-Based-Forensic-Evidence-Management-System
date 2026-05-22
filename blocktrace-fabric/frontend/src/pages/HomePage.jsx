import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import {
  Shield,
  Lock,
  Link2,
  CheckCircle2,
  BarChart3,
  Scale,
  Blocks,
  Zap,
  Globe,
  ChevronDown,
  AlertTriangle,
  Wallet,
  GitBranch,
  ArrowRight,
  Eye
} from 'lucide-react'

/* ───── animation helpers ───── */
const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0 } }

function Section({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.section
      ref={ref}
      variants={fadeUp}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

/* ───── floating particles (decorative) ───── */
function Particles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: Math.random() * 4 + 2,
            height: Math.random() * 4 + 2,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: i % 3 === 0 ? '#00BFFF' : i % 3 === 1 ? '#3B82F6' : '#8B5CF6',
            opacity: 0.25,
          }}
          animate={{ y: [0, -30, 0], opacity: [0.15, 0.4, 0.15] }}
          transition={{ duration: 4 + Math.random() * 4, repeat: Infinity, delay: Math.random() * 3 }}
        />
      ))}
    </div>
  )
}

/* ───── mockups for showcases ───── */
const RansomwareMockup = () => (
  <div className="bg-slate-900 rounded-xl p-6 border border-slate-700/50 relative overflow-hidden min-h-[300px]">
    <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-500/10 blur-[40px] rounded-full pointer-events-none"></div>
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
         <AlertTriangle className="text-red-500 w-6 h-6" />
         <div className="h-5 w-32 bg-slate-700 rounded-md"></div>
      </div>
      <div className="h-6 w-20 bg-red-500/20 rounded-full border border-red-500/30 flex items-center justify-center">
        <span className="text-[10px] text-red-400 font-bold tracking-wider">CRITICAL</span>
      </div>
    </div>
    <div className="grid grid-cols-3 gap-4 mb-6">
       {[1, 2, 3].map(i => (
         <motion.div 
           initial={{ opacity: 0, y: 10 }}
           whileInView={{ opacity: 1, y: 0 }}
           transition={{ delay: i * 0.1 }}
           key={i} 
           className="h-20 bg-slate-800 rounded-lg border border-slate-700/50 flex flex-col justify-center px-4 relative overflow-hidden"
         >
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent"></div>
            <div className="h-3 w-12 bg-slate-700 rounded mb-2"></div>
            <div className="h-6 w-16 bg-slate-600 rounded"></div>
         </motion.div>
       ))}
    </div>
    <div className="space-y-3">
       {[1, 2].map(i => (
         <motion.div 
           initial={{ opacity: 0, x: -10 }}
           whileInView={{ opacity: 1, x: 0 }}
           transition={{ delay: 0.3 + (i * 0.1) }}
           key={i} 
           className="h-14 bg-slate-800/50 rounded-lg border border-slate-700/30 flex items-center px-4 gap-4"
         >
            <div className="h-3 w-24 bg-slate-600 rounded"></div>
            <div className="h-3 flex-1 bg-slate-700 rounded"></div>
         </motion.div>
       ))}
    </div>
  </div>
)

const WalletMockup = () => (
  <div className="bg-slate-900 rounded-xl p-6 border border-slate-700/50 relative overflow-hidden min-h-[300px]">
    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none"></div>
    <div className="flex items-center gap-4 mb-8">
      <motion.div 
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="p-4 bg-purple-500/20 rounded-xl border border-purple-500/30"
      >
        <Wallet className="w-8 h-8 text-purple-400" />
      </motion.div>
      <div>
        <div className="h-4 w-28 bg-slate-600 rounded mb-2"></div>
        <div className="h-8 w-40 bg-slate-400 rounded"></div>
      </div>
    </div>
    <div className="space-y-4">
      {[1, 2, 3].map(i => (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.15 }}
          key={i} 
          className="flex items-center justify-between p-4 bg-slate-800 rounded-lg border border-slate-700/50 group hover:border-purple-500/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <motion.div 
              animate={i === 1 ? { scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
              className={`w-2 h-2 rounded-full ${i === 1 ? 'bg-green-400' : 'bg-slate-500'}`}
            ></motion.div>
            <div>
              <div className="h-3 w-32 bg-slate-600 rounded mb-1"></div>
              <div className="h-2 w-48 bg-slate-700 rounded"></div>
            </div>
          </div>
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center">
              <Eye className="w-4 h-4 text-slate-400" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
)

const FlowMockup = () => (
  <div className="bg-slate-900 rounded-xl p-6 border border-slate-700/50 relative overflow-hidden h-[300px] flex items-center justify-center">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-slate-900 to-slate-900 pointer-events-none"></div>
    
    <div className="relative w-full h-full max-w-sm mx-auto">
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ filter: 'drop-shadow(0 0 6px rgba(59, 130, 246, 0.6))' }}>
        <motion.path 
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          d="M 50 150 C 120 150, 120 70, 200 70" 
          fill="none" 
          stroke="#3b82f6" 
          strokeWidth="3" 
          strokeDasharray="6 6"
        />
        <motion.path 
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
          d="M 50 150 C 120 150, 120 230, 200 230" 
          fill="none" 
          stroke="#3b82f6" 
          strokeWidth="3" 
          strokeDasharray="6 6"
        />
        <motion.path 
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.5 }}
          d="M 200 70 C 270 70, 270 150, 340 150" 
          fill="none" 
          stroke="#8B5CF6" 
          strokeWidth="3" 
          strokeDasharray="6 6"
        />
        <motion.path 
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeInOut", delay: 0.7 }}
          d="M 200 230 C 270 230, 270 150, 340 150" 
          fill="none" 
          stroke="#8B5CF6" 
          strokeWidth="3" 
          strokeDasharray="6 6"
        />
      </svg>
      
      <motion.div 
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        transition={{ type: "spring" }}
        className="absolute top-[134px] left-[34px] w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full border-4 border-slate-900 z-10 shadow-[0_0_20px_rgba(59,130,246,0.8)] flex items-center justify-center"
      >
        <GitBranch className="w-4 h-4 text-white" />
      </motion.div>
      <motion.div 
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.3 }}
        className="absolute top-[54px] left-[184px] w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full border-4 border-slate-900 z-10 shadow-[0_0_20px_rgba(168,85,247,0.8)]" 
      />
      <motion.div 
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.5 }}
        className="absolute top-[214px] left-[184px] w-10 h-10 bg-gradient-to-br from-neon to-blue-500 rounded-full border-4 border-slate-900 z-10 shadow-[0_0_20px_rgba(0,191,255,0.8)]" 
      />
      <motion.div 
        initial={{ scale: 0 }}
        whileInView={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.8 }}
        className="absolute top-[134px] left-[324px] w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-full border-4 border-slate-900 z-10 shadow-[0_0_20px_rgba(34,197,94,0.8)] flex items-center justify-center"
      >
        <CheckCircle2 className="w-4 h-4 text-white" />
      </motion.div>
    </div>
  </div>
)

/* ───── feature showcase component ───── */
function FeatureShowcase({ title, desc, icon: Icon, imageContent, reverse = false, actionText, onAction }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  
  return (
    <div ref={ref} className={`flex flex-col gap-12 lg:gap-20 items-center ${reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'} py-20`}>
      <motion.div 
        className="flex-1 space-y-6 lg:max-w-xl"
        initial={{ opacity: 0, x: reverse ? 50 : -50 }}
        animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: reverse ? 50 : -50 }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
      >
        <div className="inline-flex rounded-2xl border border-neon/20 bg-neon/[0.06] p-4 text-neon shadow-[0_0_30px_-10px_rgba(0,191,255,0.3)]">
          <Icon className="h-8 w-8" />
        </div>
        <h3 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight">
          {title}
        </h3>
        <p className="text-lg text-slate-400 leading-relaxed">
          {desc}
        </p>
        <div className="pt-4">
          <button 
            onClick={onAction}
            className="group inline-flex items-center gap-2 text-neon hover:text-white font-semibold transition-colors"
          >
            {actionText}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-2" />
          </button>
        </div>
      </motion.div>
      <motion.div 
        className="flex-1 w-full"
        initial={{ opacity: 0, scale: 0.9, rotateY: reverse ? -10 : 10 }}
        animate={inView ? { opacity: 1, scale: 1, rotateY: 0 } : { opacity: 0, scale: 0.9, rotateY: reverse ? -10 : 10 }}
        transition={{ duration: 0.8, delay: 0.4, type: 'spring', bounce: 0.4 }}
        style={{ perspective: 1000 }}
      >
        <div className="relative rounded-2xl border border-white/[0.08] bg-abyss/40 backdrop-blur-md p-3 shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] transform-gpu transition-transform hover:scale-[1.02] duration-500">
          <div className="absolute inset-0 bg-gradient-to-br from-neon/5 via-transparent to-purple/5 opacity-50 rounded-2xl"></div>
          <div className="rounded-xl overflow-hidden border border-white/[0.05]">
            {imageContent}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* ───── blockchain animation ───── */
function BlockchainVisual() {
  const blocks = [0, 1, 2, 3, 4]
  return (
    <div className="flex items-center justify-center gap-1 md:gap-2">
      {blocks.map((i) => (
        <motion.div
          key={i}
          className="relative"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2 + i * 0.18, type: 'spring', stiffness: 260, damping: 20 }}
        >
          {i > 0 && (
            <motion.div
              className="absolute -left-3 md:-left-4 top-1/2 h-[2px] w-3 md:w-4 bg-gradient-to-r from-neon/60 to-accent/60"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.4 + i * 0.18 }}
              style={{ transformOrigin: 'left' }}
            />
          )}
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-lg border border-neon/30 bg-abyss/60 backdrop-blur flex items-center justify-center shadow-[0_0_15px_rgba(0,191,255,0.2)]">
            <Blocks className="w-4 h-4 md:w-6 md:h-6 text-neon/70" />
          </div>
        </motion.div>
      ))}
    </div>
  )
}

/* ═══════════════════════════════ MAIN PAGE ═══════════════════════════════ */
export default function HomePage() {
  const navigate = useNavigate()
  const { scrollYProgress } = useScroll()
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95])

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-midnight text-gray-100">
      <Particles />

      {/* ── gradient orbs ── */}
      <div className="pointer-events-none absolute top-0 left-0 h-screen w-full overflow-hidden">
        <div className="absolute -top-[20%] -left-[10%] h-[70vw] w-[70vw] rounded-full bg-neon/[0.03] blur-[120px]" />
        <div className="absolute top-[20%] -right-[10%] h-[60vw] w-[60vw] rounded-full bg-purple/[0.03] blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[20%] h-[50vw] w-[50vw] rounded-full bg-accent/[0.03] blur-[100px]" />
      </div>

      {/* ═══════ HERO ═══════ */}
      <motion.section 
        style={{ opacity, scale }}
        className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center pt-20 pb-10"
      >
        {/* badge */}
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-neon/30 bg-neon/[0.08] px-5 py-2 text-sm font-medium text-neon backdrop-blur-md shadow-[0_0_20px_rgba(0,191,255,0.2)]"
        >
          <Zap className="h-4 w-4" />
          Hyperledger Fabric Enterprise Network
        </motion.div>

        {/* headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="max-w-5xl text-5xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl md:text-7xl lg:text-8xl"
        >
          <span className="text-white block mb-2">Unbreakable</span>
          <span className="bg-gradient-to-r from-neon via-accent to-purple bg-clip-text text-transparent">
            Forensic Evidence
          </span>
        </motion.h1>

        {/* sub */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.65 }}
          className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-slate-400 sm:text-xl"
        >
          BlockTrace brings blockchain-grade integrity to digital forensics. Track ransomware, monitor wallets, and maintain a cryptographically secure chain of custody.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.85 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-5"
        >
          <button
            onClick={() => navigate('/dashboard')}
            className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-neon to-accent px-8 py-4 text-base font-bold text-white shadow-[0_0_40px_-10px_rgba(0,191,255,0.5)] transition-all duration-300 hover:shadow-[0_0_60px_-10px_rgba(0,191,255,0.7)] hover:scale-105 active:scale-95 overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
            <span className="relative">Access Dashboard</span>
            <ArrowRight className="relative h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
          <button
            onClick={() => navigate('/ransomware')}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-8 py-4 text-base font-semibold text-slate-200 backdrop-blur-md transition-all duration-300 hover:border-neon/40 hover:bg-neon/[0.08] hover:text-neon hover:shadow-[0_0_30px_-10px_rgba(0,191,255,0.2)]"
          >
            Track Ransomware
          </button>
        </motion.div>

        {/* blockchain visual */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="mt-20"
        >
          <BlockchainVisual />
        </motion.div>

        {/* scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="absolute bottom-10"
        >
          <motion.div 
            animate={{ y: [0, 10, 0], opacity: [0.3, 1, 0.3] }} 
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-xs uppercase tracking-widest text-slate-500 font-semibold">Discover Features</span>
            <ChevronDown className="h-6 w-6 text-neon" />
          </motion.div>
        </motion.div>
      </motion.section>

      {/* ═══════ SHOWCASE SECTION ═══════ */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        
        <div className="text-center mb-24">
           <motion.span 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             className="mb-4 inline-block rounded-full border border-purple/30 bg-purple/[0.1] px-4 py-1.5 text-sm font-semibold uppercase tracking-wider text-purple-400"
           >
             Core Arsenal
           </motion.span>
           <motion.h2 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
           transition={{ delay: 0.1 }}
           className="text-4xl font-bold text-white sm:text-5xl mb-6"
           >
             Next-Gen Threat Intelligence
           </motion.h2>
           <motion.p
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             viewport={{ once: true }}
             transition={{ delay: 0.2 }}
             className="mx-auto max-w-2xl text-xl text-slate-400"
           >
             Powerful tools built on immutable ledger technology to investigate, track, and dismantle digital threats.
           </motion.p>
        </div>

        <FeatureShowcase 
          title="Ransomware Tracking & Intelligence"
          desc="Register and track ransomware incidents globally. Monitor infected systems, analyze ransom notes, and correlate wallet addresses across multiple organizations securely."
          icon={AlertTriangle}
          imageContent={<RansomwareMockup />}
          actionText="Explore Ransomware Dashboard"
          onAction={() => navigate('/ransomware')}
          index={0}
        />

        <FeatureShowcase 
          title="Real-Time Wallet Monitoring"
          desc="Keep a vigilant eye on suspect cryptocurrency wallets. Get instant alerts on transaction activities, balance changes, and monitor threat actor movements 24/7."
          icon={Wallet}
          imageContent={<WalletMockup />}
          reverse={true}
          actionText="Start Monitoring Wallets"
          onAction={() => navigate('/wallet-monitoring')}
          index={1}
        />

        <FeatureShowcase 
          title="Payment Flow Visualization"
          desc="Uncover the money trail. Our advanced network graphing visually traces complex payment flows across multiple hops, identifying laundering patterns and final destinations."
          icon={GitBranch}
          imageContent={<FlowMockup />}
          actionText="Trace Payment Flows"
          onAction={() => navigate('/payment-flow')}
          index={2}
        />

      </div>

      {/* ═══════ FEATURES GRID ═══════ */}
      <Section className="mx-auto max-w-7xl px-6 py-24 bg-black/20 border-y border-white/5 relative z-10">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Enterprise Blockchain Capabilities
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Lock, title: 'Immutable Storage', desc: 'Evidence recorded on Hyperledger Fabric — tamper-proof by design.' },
            { icon: Link2, title: 'Chain of Custody', desc: 'Cryptographically verified audit trail for every handler.' },
            { icon: CheckCircle2, title: 'Instant Verification', desc: 'IPFS hash-based integrity checks confirm authenticity in seconds.' },
            { icon: BarChart3, title: 'Real-Time Analytics', desc: 'Dashboards with trends, heatmaps, and organizational insights.' },
            { icon: Scale, title: 'Court-Ready Reports', desc: 'Generate PDF reports with QR codes and full timelines.' },
            { icon: Shield, title: 'Multi-Org Network', desc: 'Secure data sharing between diverse organizational nodes.' },
          ].map((f, i) => (
             <motion.div
               key={f.title}
               initial={{ opacity: 0, y: 20 }}
               whileInView={{ opacity: 1, y: 0 }}
               viewport={{ once: true, margin: '-50px' }}
               transition={{ duration: 0.5, delay: i * 0.1 }}
               className="group relative rounded-2xl border border-white/[0.06] bg-slate-900/40 p-8 hover:bg-slate-800/60 transition-colors duration-300"
             >
               <div className="mb-6 inline-flex rounded-xl bg-slate-800 p-3 text-neon group-hover:scale-110 transition-transform duration-300">
                 <f.icon className="h-6 w-6" />
               </div>
               <h3 className="mb-3 text-xl font-bold text-white">{f.title}</h3>
               <p className="text-slate-400 leading-relaxed">{f.desc}</p>
             </motion.div>
          ))}
        </div>
      </Section>

      {/* ═══════ CTA ═══════ */}
      <Section className="px-6 py-32 relative z-10">
        <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-neon/30 bg-gradient-to-br from-abyss via-midnight to-slate-900 p-16 text-center shadow-[0_0_50px_rgba(0,191,255,0.15)]">
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }}></div>
          <div className="pointer-events-none absolute -top-40 -right-40 h-80 w-80 rounded-full bg-neon/[0.1] blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple/[0.1] blur-[100px]" />
          
          <Globe className="mx-auto mb-8 h-16 w-16 text-neon" />
          <h2 className="text-4xl font-extrabold text-white sm:text-5xl tracking-tight relative z-10">
            Ready to Secure the Chain?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-xl text-slate-400 relative z-10">
            Deploy BlockTrace today. Uncover the truth, track the funds, and present undeniable evidence.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 relative z-10">
            <button
              onClick={() => navigate('/dashboard')}
              className="group inline-flex items-center gap-2 rounded-xl bg-neon px-10 py-4 text-lg font-bold text-slate-900 shadow-[0_0_30px_rgba(0,191,255,0.4)] transition-all hover:shadow-[0_0_50px_rgba(0,191,255,0.6)] hover:scale-105 active:scale-95"
            >
              Initialize Dashboard
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => navigate('/upload')}
              className="rounded-xl border border-white/20 bg-white/[0.05] px-10 py-4 text-lg font-bold text-white backdrop-blur-sm transition-all hover:border-white/40 hover:bg-white/[0.1]"
            >
              Upload Evidence
            </button>
          </div>
        </div>
      </Section>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="border-t border-white/[0.05] bg-black/40 py-10 text-center text-slate-500 relative z-10">
        <p className="text-sm">© {new Date().getFullYear()} BlockTrace — Blockchain-Based Threat Intelligence & Evidence Management</p>
      </footer>
    </div>
  )
}
