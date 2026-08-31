import { motion } from 'framer-motion';
import PriceHistoryChart from './PriceHistoryChart';

export default function PriceHistorySection({ result }) {
  if (!result) return null;

  return (
    <section id="insights" className="relative py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12 sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-sm font-medium text-brand-400 mb-4">
            Market Intelligence
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Market Price Context
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Historical and projected price trends for your property valuation
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/[0.06] shadow-card">
            <PriceHistoryChart
              predictedPrice={result.predictedPrice}
              priceHistory={result.priceHistory}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
