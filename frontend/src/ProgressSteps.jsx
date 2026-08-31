import { motion } from 'framer-motion';
import { Database, Cpu, Sparkles, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

const STEPS = [
    { key: 'query', label: 'Database', sublabel: 'Saving query', icon: Database },
    { key: 'ml', label: 'ML Engine', sublabel: 'XGBoost prediction', icon: Cpu },
    { key: 'ai', label: 'AI Analysis', sublabel: 'Gemini report', icon: Sparkles },
    { key: 'save', label: 'Save Results', sublabel: 'Storing output', icon: CheckCircle2 },
];

function StepIcon({ step, status }) {
    const Icon = STEPS.find(s => s.key === step)?.icon || Database;

    if (status === 'done') {
        return (
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-9 h-9 rounded-full bg-emerald-500/20 flex items-center justify-center"
            >
                <CheckCircle2 size={18} className="text-emerald-400" />
            </motion.div>
        );
    }

    if (status === 'in_progress') {
        return (
            <div className="w-9 h-9 rounded-full bg-brand-500/20 flex items-center justify-center">
                <Loader2 size={18} className="text-brand-400 animate-spin" />
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="w-9 h-9 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertCircle size={18} className="text-red-400" />
            </div>
        );
    }

    // Waiting
    return (
        <div className="w-9 h-9 rounded-full bg-dark-700/60 flex items-center justify-center">
            <Icon size={16} className="text-slate-600" />
        </div>
    );
}

export default function ProgressSteps({ progress }) {
    const steps = progress || [];
    const currentStep = steps.find(s => s.status === 'in_progress');
    const errorMsg = steps.find(s => s.status === 'error');

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-dark-800 rounded-2xl p-6 sm:p-8 border border-dark-700 shadow-2xl"
        >
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-100">
                <Loader2 size={20} className="text-brand-400 animate-spin" />
                Processing Prediction
            </h2>

            <div className="space-y-1">
                {STEPS.map((step, i) => {
                    const stepData = steps.find(s => s.step === step.key);
                    const status = stepData?.status || 'waiting';
                    const message = stepData?.message || '';

                    return (
                        <motion.div
                            key={step.key}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="flex items-center gap-3 py-2.5"
                        >
                            <StepIcon step={step.key} status={status} />

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className={`text-sm font-semibold ${
                                        status === 'done' ? 'text-emerald-400' :
                                        status === 'in_progress' ? 'text-brand-400' :
                                        status === 'error' ? 'text-red-400' :
                                        'text-slate-500'
                                    }`}>
                                        {step.label}
                                    </span>
                                    {status === 'in_progress' && (
                                        <span className="text-[10px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-400">
                                            Active
                                        </span>
                                    )}
                                    {status === 'done' && (
                                        <span className="text-[10px] font-medium tracking-wide uppercase px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                                            Done
                                        </span>
                                    )}
                                </div>
                                {message && (
                                    <p className={`text-xs mt-0.5 ${
                                        status === 'error' ? 'text-red-400' : 'text-slate-500'
                                    }`}>
                                        {message}
                                    </p>
                                )}
                            </div>

                            {/* Connector line */}
                            {i < STEPS.length - 1 && (
                                <div className={`absolute ml-[18px] mt-12 w-px h-4 ${
                                    status === 'done' ? 'bg-emerald-500/30' : 'bg-dark-700'
                                }`} />
                            )}
                        </motion.div>
                    );
                })}
            </div>

            {errorMsg && (
                <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20"
                >
                    <p className="text-red-400 text-sm">{errorMsg.message}</p>
                </motion.div>
            )}

            {!errorMsg && currentStep && (
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-5 text-xs text-slate-600 text-center"
                >
                    This may take a moment on the first request while services wake up...
                </motion.p>
            )}
        </motion.div>
    );
}
