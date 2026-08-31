import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Sparkles, Home, BarChart3, Search, Shield, DollarSign, ArrowRight, RotateCcw } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';

function LoadingSkeleton() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card rounded-3xl p-8 border border-white/[0.06] shadow-card h-full flex flex-col gap-6 relative overflow-hidden"
    >
      <div className="absolute inset-0 animate-shimmer" />
      <div className="flex items-center gap-3 mb-2 relative z-10">
        <div className="w-5 h-5 rounded-lg bg-dark-700 animate-pulse" />
        <div className="h-4 w-36 rounded-lg bg-dark-700 animate-pulse" />
      </div>
      <div className="h-16 w-72 rounded-2xl bg-dark-700 animate-pulse relative z-10" />
      <div className="h-4 w-48 rounded-lg bg-dark-700 animate-pulse relative z-10" />
      <div className="mt-4 space-y-3 relative z-10">
        <div className="h-3 w-full rounded-lg bg-dark-700 animate-pulse" />
        <div className="h-3 w-5/6 rounded-lg bg-dark-700 animate-pulse" />
      </div>
      <div className="flex gap-4 mt-2 relative z-10">
        <div className="flex-1 h-24 rounded-2xl bg-dark-700 animate-pulse" />
        <div className="flex-1 h-24 rounded-2xl bg-dark-700 animate-pulse" />
        <div className="flex-1 h-24 rounded-2xl bg-dark-700 animate-pulse" />
      </div>
      <div className="h-48 rounded-2xl bg-dark-700 animate-pulse mt-2 relative z-10" />
    </motion.div>
  );
}

function EmptyState() {
  return (
    <motion.div
      key="empty"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-card rounded-3xl p-8 border border-dashed border-white/[0.08] shadow-card h-full flex flex-col items-center justify-center text-center min-h-[400px] relative overflow-hidden"
    >
      <div className="relative mb-8">
        <div className="w-24 h-24 rounded-3xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
          <Search size={40} className="text-brand-400/60" />
        </div>
        <motion.div
          animate={{ y: [-4, 4, -4] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"
        >
          <Sparkles size={14} className="text-emerald-400" />
        </motion.div>
      </div>

      <h3 className="font-display text-xl font-bold text-white mb-3">Ready to Predict</h3>
      <p className="text-slate-500 max-w-sm leading-relaxed mb-6">
        Enter your property details and click{' '}
        <span className="text-brand-400 font-medium">Predict Property Value</span>{' '}
        to receive an AI-powered valuation.
      </p>

      <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
        {[
          { icon: Home, label: 'Area', desc: 'Sq. Ft.' },
          { icon: BarChart3, label: 'Rooms', desc: 'BHK' },
          { icon: Shield, label: 'AI', desc: 'Analysis' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-dark-700/40 border border-white/[0.04]"
          >
            <item.icon size={18} className="text-brand-400/70" />
            <span className="text-xs font-semibold text-slate-400">{item.label}</span>
            <span className="text-[10px] text-slate-600">{item.desc}</span>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex items-center gap-2 text-xs text-slate-600"
      >
        <ArrowRight size={12} />
        Fill in the form to get started
      </motion.div>
    </motion.div>
  );
}

function MetricCard({ icon: Icon, label, value, iconColor, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="bg-dark-700/40 rounded-2xl p-5 border border-white/[0.04] hover:border-white/[0.08] transition-colors group"
    >
      <div className="flex items-center gap-2 mb-3">
        <div className={`p-1.5 rounded-lg ${iconColor || 'bg-brand-500/15'}`}>
          <Icon size={14} className="text-brand-400" />
        </div>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</span>
      </div>
      <span className="text-xl font-bold text-white font-display">{value}</span>
    </motion.div>
  );
}

export default function ResultsSection({ result, loading }) {
  if (loading) return <LoadingSkeleton />;

  return (
    <AnimatePresence mode="wait">
      {!result ? (
        <EmptyState />
      ) : (
        <motion.div
          key="results"
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card rounded-3xl p-6 sm:p-8 border border-brand-500/20 shadow-card relative overflow-hidden h-full"
        >
          {/* Background effects */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-brand-500/[0.06] rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-emerald-500/[0.04] rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-8">
            {/* Valuation header */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 rounded-xl bg-brand-500/15 border border-brand-500/20">
                  <TrendingUp size={16} className="text-brand-400" />
                </div>
                <span className="text-xs font-bold tracking-widest text-brand-400 uppercase">
                  XGBoost Valuation
                </span>
              </div>
              <div className="flex items-baseline gap-3 flex-wrap">
                <AnimatedCounter
                  value={result.predictedPrice}
                  className="text-5xl sm:text-6xl md:text-7xl font-black text-white tracking-tight font-display"
                />
              </div>
              <p className="text-slate-500 text-sm mt-2">
                Estimated market value based on property attributes
              </p>
            </div>

            {/* Metric cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {result.confidence != null && (
                <MetricCard
                  icon={Shield}
                  label="Confidence"
                  value={`${result.confidence}%`}
                  iconColor="bg-brand-500/15"
                  delay={0.1}
                />
              )}
              {result.pricePerSqft != null && (
                <MetricCard
                  icon={DollarSign}
                  label="Per Sq.Ft."
                  value={`₹${result.pricePerSqft.toLocaleString('en-IN')}`}
                  iconColor="bg-emerald-500/15"
                  delay={0.15}
                />
              )}
              <MetricCard
                icon={BarChart3}
                label="Status"
                value="Verified"
                iconColor="bg-violet-500/15"
                delay={0.2}
              />
            </div>

            {/* AI Investment Analysis */}
            {result.aiReport && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/20">
                    <Sparkles size={16} className="text-emerald-400" />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                    AI Investment Analysis
                  </span>
                </div>
                <div className="space-y-3 bg-dark-700/30 rounded-2xl p-5 border border-white/[0.04]">
                  {result.aiReport.split('\n').filter(Boolean).map((paragraph, i) => (
                    <p key={i} className="text-slate-300 leading-relaxed text-sm">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Run another prediction */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              onClick={() => {
                document.querySelector('#predict')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-brand-400 transition-colors font-medium"
            >
              <RotateCcw size={14} />
              Run another prediction
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
