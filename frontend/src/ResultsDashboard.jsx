import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, Sparkles, Home, BarChart3, ArrowRight, Search, Shield, DollarSign } from 'lucide-react';
import PriceHistoryChart from './PriceHistoryChart';
import { formatPrice } from './utils';

function LoadingSkeleton() {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-dark-800 rounded-2xl p-8 border border-dark-700 shadow-2xl h-full flex flex-col gap-6"
        >
            <div className="flex items-center gap-3 mb-2">
                <div className="w-5 h-5 rounded bg-dark-700 animate-pulse" />
                <div className="h-4 w-36 rounded bg-dark-700 animate-pulse" />
            </div>
            <div className="h-16 w-72 rounded-xl bg-dark-700 animate-pulse" />
            <div className="h-4 w-48 rounded bg-dark-700 animate-pulse" />
            <div className="mt-4 space-y-3">
                <div className="h-3 w-full rounded bg-dark-700 animate-pulse" />
                <div className="h-3 w-5/6 rounded bg-dark-700 animate-pulse" />
                <div className="h-3 w-4/6 rounded bg-dark-700 animate-pulse" />
            </div>
            <div className="flex gap-4 mt-2">
                <div className="flex-1 h-20 rounded-xl bg-dark-700 animate-pulse" />
                <div className="flex-1 h-20 rounded-xl bg-dark-700 animate-pulse" />
                <div className="flex-1 h-20 rounded-xl bg-dark-700 animate-pulse" />
            </div>
            <div className="h-40 rounded-xl bg-dark-700 animate-pulse mt-2" />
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
            className="bg-dark-800/50 rounded-2xl p-8 border border-dashed border-dark-700 shadow-2xl h-full flex flex-col items-center justify-center text-center min-h-[400px]"
        >
            <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full bg-brand-500/10 flex items-center justify-center">
                    <Search size={40} className="text-brand-400/60" />
                </div>
                <motion.div
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center"
                >
                    <Sparkles size={16} className="text-emerald-400" />
                </motion.div>
            </div>

            <h3 className="text-xl font-bold text-slate-300 mb-3">Ready to Predict</h3>
            <p className="text-slate-500 max-w-sm leading-relaxed mb-6">
                Enter your property details on the left and click{' '}
                <span className="text-brand-400 font-medium">Generate Prediction</span>{' '}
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
                        className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-dark-700/40 border border-dark-700/60"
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

function ResultsDashboard({ result, loading }) {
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
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                    className="bg-dark-800 rounded-2xl p-8 border border-brand-500/30 shadow-2xl relative overflow-hidden h-full"
                >
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-6">
                        {/* XGBoost Valuation */}
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <div className="p-1.5 rounded-lg bg-brand-500/15">
                                    <TrendingUp size={16} className="text-brand-400" />
                                </div>
                                <span className="text-xs font-bold tracking-widest text-brand-400 uppercase">
                                    XGBoost Valuation
                                </span>
                            </div>
                            <div className="flex items-baseline gap-3">
                                <span className="text-6xl sm:text-7xl font-black text-white tracking-tighter">
                                    {String.fromCharCode(8377)}{formatPrice(result.predictedPrice)}
                                </span>
                                <span className="text-xl text-slate-500 font-medium">Lakhs</span>
                            </div>
                            <p className="text-slate-500 text-sm mt-1">
                                Estimated market value based on property attributes
                            </p>
                        </div>

                        {/* Confidence & Price Per SqFt */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {result.confidence != null && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="bg-dark-900/60 rounded-xl p-4 border border-dark-700/60"
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <Shield size={14} className="text-brand-400" />
                                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Confidence</span>
                                    </div>
                                    <span className="text-2xl font-bold text-white">{result.confidence}%</span>
                                </motion.div>
                            )}
                            {result.pricePerSqft != null && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 }}
                                    className="bg-dark-900/60 rounded-xl p-4 border border-dark-700/60"
                                >
                                    <div className="flex items-center gap-2 mb-2">
                                        <DollarSign size={14} className="text-emerald-400" />
                                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Per Sq.Ft.</span>
                                    </div>
                                    <span className="text-2xl font-bold text-white">{String.fromCharCode(8377)}{result.pricePerSqft.toLocaleString('en-IN')}</span>
                                </motion.div>
                            )}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-dark-900/60 rounded-xl p-4 border border-dark-700/60"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <BarChart3 size={14} className="text-violet-400" />
                                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Status</span>
                                </div>
                                <span className="text-lg font-bold text-emerald-400">Verified</span>
                            </motion.div>
                        </div>

                        {/* Price History Chart */}
                        <PriceHistoryChart
                            predictedPrice={result.predictedPrice}
                            priceHistory={result.priceHistory}
                        />

                        {/* AI Investment Analysis */}
                        {result.aiReport && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.35 }}
                            >
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="p-1.5 rounded-lg bg-emerald-500/15">
                                        <Sparkles size={16} className="text-emerald-400" />
                                    </div>
                                    <span className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                                        AI Investment Analysis
                                    </span>
                                </div>
                                <div className="space-y-3 bg-dark-900/40 rounded-xl p-5 border border-dark-700/40">
                                    {result.aiReport.split('\n').filter(Boolean).map((paragraph, i) => (
                                        <p key={i} className="text-slate-300 leading-relaxed text-sm">
                                            {paragraph}
                                        </p>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default ResultsDashboard;
