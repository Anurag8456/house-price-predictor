import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Sparkles, TrendingUp, Zap, Cpu } from 'lucide-react';

const FLOATING_LABELS = [
  { text: 'AI Valuation', icon: Sparkles, x: '10%', y: '25%', delay: 0 },
  { text: 'XGBoost', icon: Cpu, x: '80%', y: '20%', delay: 0.3 },
  { text: 'Real-time Estimate', icon: Zap, x: '85%', y: '65%', delay: 0.6 },
  { text: 'Market Insight', icon: TrendingUp, x: '8%', y: '70%', delay: 0.9 },
];

function PropertyVisual() {
  return (
    <div className="relative w-48 h-48 sm:w-64 sm:h-64">
      {/* Glow behind */}
      <div className="absolute inset-0 bg-brand-500/10 rounded-full blur-3xl" />

      {/* House shape - CSS 3D geometric */}
      <div className="relative w-full h-full" style={{ perspective: '600px' }}>
        <motion.div
          animate={{ rotateY: [0, 3, 0, -3, 0], rotateX: [0, 2, 0, -2, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Base */}
          <div className="absolute bottom-8 w-32 h-24 sm:w-40 sm:h-32 rounded-xl bg-gradient-to-b from-dark-700/80 to-dark-800/80 border border-white/[0.06] shadow-2xl"
            style={{ transform: 'translateZ(10px)' }}
          >
            {/* Windows */}
            <div className="absolute top-3 left-3 w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-brand-500/20 border border-brand-500/30" />
            <div className="absolute top-3 right-3 w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-brand-500/20 border border-brand-500/30" />
            {/* Door */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-12 sm:w-10 sm:h-14 rounded-t-lg bg-gradient-to-b from-brand-500/30 to-brand-600/40 border border-brand-500/30 border-b-0" />
          </div>

          {/* Roof */}
          <div
            className="absolute bottom-[7.5rem] sm:bottom-[8.5rem] w-0 h-0"
            style={{
              borderLeft: '60px solid transparent',
              borderRight: '60px solid transparent',
              borderBottom: '40px solid rgba(20,184,166,0.15)',
              transform: 'translateZ(20px)',
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}

export default function Hero() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const opacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const scrollToPredict = () => {
    document.querySelector('#predict')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background layers */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 z-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-dark-950 via-dark-900 to-dark-950" />

        {/* Radial glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-brand-500/[0.04] rounded-full blur-[120px]" />
        <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-blue-500/[0.03] rounded-full blur-[100px]" />

        {/* Grid pattern */}
        <div className="absolute inset-0 grid-pattern opacity-40" />
      </motion.div>

      {/* Floating labels */}
      {FLOATING_LABELS.map((label) => (
        <motion.div
          key={label.text}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1 + label.delay, duration: 0.6 }}
          className="absolute glass-card rounded-full px-4 py-2 flex items-center gap-2 text-xs font-medium text-slate-400 z-10 animate-float hidden sm:flex"
          style={{
            left: label.x,
            top: label.y,
            animationDelay: `${label.delay * 2}s`,
          }}
        >
          <label.icon size={13} className="text-brand-400/70" />
          {label.text}
        </motion.div>
      ))}

      {/* Main content */}
      <motion.div style={{ opacity }} className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 mb-8"
          >
            <Sparkles size={14} className="text-brand-400" />
            <span className="text-sm font-medium text-brand-400">AI-Powered Property Valuation</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-[1.05] mb-6"
          >
            Know the value of
            <br />
            <span className="gradient-text">your next home.</span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            AI-powered house price estimation using machine learning.
            Get instant, data-driven valuations for any property.
          </motion.p>

          {/* Property visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="flex justify-center mb-10"
          >
            <PropertyVisual />
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <button
              onClick={scrollToPredict}
              className="px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white text-base font-bold rounded-2xl transition-all duration-200 shadow-xl shadow-brand-500/25 hover:shadow-brand-500/40 hover:scale-[1.02] active:scale-[0.98] flex items-center gap-2"
            >
              <Zap size={18} />
              Estimate Property Value
            </button>
            <button
              onClick={() => document.querySelector('#how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 text-base font-medium rounded-2xl border border-white/[0.06] transition-all duration-200 hover:border-white/[0.12]"
            >
              Explore how it works
            </button>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center gap-2 text-slate-600"
        >
          <span className="text-xs font-medium tracking-widest uppercase">Scroll</span>
          <ArrowDown size={16} />
        </motion.div>
      </motion.div>
    </section>
  );
}
