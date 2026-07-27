import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Sparkles } from 'lucide-react';

function ResultsDashboard({ result }) {
    return (
        <AnimatePresence mode="wait">
            {result && (
                <motion.div
                    key="results"
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="bg-dark-800 rounded-2xl p-8 border border-brand-500/30 shadow-2xl relative overflow-hidden h-full"
                >
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="mb-8 relative z-10">
                        <h3 className="text-sm font-bold tracking-widest text-brand-400 uppercase mb-2 flex items-center gap-2">
                            <TrendingUp size={16} /> XGBoost Valuation
                        </h3>
                        <div className="text-6xl font-black text-white tracking-tighter">
                            ₹{result.predictedPrice.toFixed(2)} <span className="text-2xl text-slate-500 font-medium">Lakhs</span>
                        </div>
                    </div>

                    <div className="relative z-10">
                        <h3 className="text-sm font-bold tracking-widest text-slate-400 uppercase mb-4 flex items-center gap-2">
                            <Sparkles size={16} className="text-emerald-400" /> AI Investment Analysis
                        </h3>
                        <div className="space-y-4">
                            {result.aiReport.split('\n').filter(Boolean).map((paragraph, i) => (
                                <p key={i} className="text-slate-300 leading-relaxed">{paragraph}</p>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default ResultsDashboard;