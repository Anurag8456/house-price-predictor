import { motion } from 'framer-motion';
import { ClipboardCheck, Cpu, Brain, TrendingUp, ArrowRight, Database, Server, Monitor } from 'lucide-react';
import TiltCard from './TiltCard';

const STEPS = [
  {
    num: '01',
    title: 'Enter Property Details',
    description: 'Specify area, bedrooms, bathrooms, property type, and location through our intuitive form.',
    icon: ClipboardCheck,
  },
  {
    num: '02',
    title: 'Feature Processing',
    description: 'Your inputs are processed into optimized features for the machine learning model.',
    icon: Cpu,
  },
  {
    num: '03',
    title: 'XGBoost Prediction',
    description: 'Our trained XGBoost model analyzes features against market patterns to predict value.',
    icon: Brain,
  },
  {
    num: '04',
    title: 'Estimated Market Value',
    description: 'Receive a detailed valuation with price-per-sqft metrics and market context.',
    icon: TrendingUp,
  },
];

const ARCHITECTURE = [
  { icon: Monitor, label: 'React Frontend', sublabel: 'Vite + Tailwind', color: 'from-blue-500/20 to-cyan-500/20' },
  { icon: Server, label: 'Spring Boot', sublabel: 'API Layer', color: 'from-emerald-500/20 to-green-500/20' },
  { icon: Brain, label: 'FastAPI ML', sublabel: 'Python Service', color: 'from-violet-500/20 to-purple-500/20' },
  { icon: Database, label: 'XGBoost Model', sublabel: 'House Price ML', color: 'from-brand-500/20 to-teal-500/20' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-28">
      {/* Subtle background accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-brand-500/[0.02] rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-16 sm:mb-20"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-sm font-medium text-brand-400 mb-4">
            The Engine
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            How It Works
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            A four-step pipeline from property input to AI-powered valuation
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-20 sm:mb-24">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <TiltCard intensity={6}>
                <div className="glass-card rounded-3xl p-6 sm:p-7 border border-white/[0.06] h-full relative group hover:border-brand-500/20 transition-colors duration-300">
                  {/* Step number */}
                  <span className="text-5xl font-display font-bold text-white/[0.04] absolute top-4 right-5">
                    {step.num}
                  </span>

                  {/* Icon */}
                  <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-5 group-hover:bg-brand-500/15 transition-colors">
                    <step.icon size={22} className="text-brand-400" />
                  </div>

                  <h3 className="font-display text-lg font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>

                  {/* Connector arrow (visible on lg) */}
                  {i < STEPS.length - 1 && (
                    <div className="hidden lg:flex absolute -right-3 sm:-right-4 top-1/2 -translate-y-1/2 z-10">
                      <ArrowRight size={16} className="text-dark-600" />
                    </div>
                  )}
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>

        {/* Architecture */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7 }}
        >
          <div className="text-center mb-10">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
              Built like a real product.
            </h3>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Modern web architecture connecting a responsive frontend, API layer and dedicated machine-learning service.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {ARCHITECTURE.map((tech, i) => (
              <motion.div
                key={tech.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
              >
                <div className={`glass-card rounded-2xl p-5 sm:p-6 border border-white/[0.06] text-center group hover:border-white/[0.1] transition-all duration-300 hover:scale-[1.02]`}>
                  <div className={`w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br ${tech.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <tech.icon size={22} className="text-white/80" />
                  </div>
                  <h4 className="font-display text-sm font-bold text-white mb-1">{tech.label}</h4>
                  <p className="text-xs text-slate-500">{tech.sublabel}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
