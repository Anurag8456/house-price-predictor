import { motion } from 'framer-motion';
import { Database, Cpu, Sparkles, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

const STEPS = [
  { key: 'query', label: 'Property Data', sublabel: 'Saving query', icon: Database },
  { key: 'ml', label: 'Feature Processing', sublabel: 'XGBoost prediction', icon: Cpu },
  { key: 'ai', label: 'ML Inference', sublabel: 'Model execution', icon: Sparkles },
  { key: 'save', label: 'Valuation Generated', sublabel: 'Storing output', icon: CheckCircle2 },
];

function StepIcon({ step, status }) {
  const Icon = STEPS.find(s => s.key === step)?.icon || Database;

  if (status === 'done') {
    return (
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center"
      >
        <CheckCircle2 size={20} className="text-emerald-400" />
      </motion.div>
    );
  }

  if (status === 'in_progress') {
    return (
      <motion.div
        animate={{ boxShadow: ['0 0 0px rgba(20,184,166,0.2)', '0 0 20px rgba(20,184,166,0.4)', '0 0 0px rgba(20,184,166,0.2)'] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-11 h-11 rounded-2xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center"
      >
        <Loader2 size={20} className="text-brand-400 animate-spin" />
      </motion.div>
    );
  }

  if (status === 'error') {
    return (
      <div className="w-11 h-11 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center">
        <AlertCircle size={20} className="text-red-400" />
      </div>
    );
  }

  return (
    <div className="w-11 h-11 rounded-2xl bg-dark-700/60 border border-white/[0.04] flex items-center justify-center">
      <Icon size={18} className="text-slate-600" />
    </div>
  );
}

export default function ProgressPipeline({ progress }) {
  const steps = progress || [];
  const errorMsg = steps.find(s => s.status === 'error');
  const currentStep = steps.find(s => s.status === 'in_progress');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card rounded-3xl p-6 sm:p-8 border border-white/[0.06] shadow-card relative overflow-hidden"
    >
      {/* Background glow for active step */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[200px] bg-brand-500/[0.04] rounded-full blur-[80px] pointer-events-none" />

      <div className="relative z-10">
        <h2 className="text-lg font-bold mb-8 flex items-center gap-3 text-white font-display">
          <div className="p-2 rounded-xl bg-brand-500/10">
            <Loader2 size={18} className="text-brand-400 animate-spin" />
          </div>
          AI Valuation Pipeline
        </h2>

        <div className="space-y-2 relative">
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
                className="relative"
              >
                <div className="flex items-center gap-4 py-3">
                  <div className="relative z-10">
                    <StepIcon step={step.key} status={status} />
                  </div>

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
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-brand-500/15 text-brand-400 border border-brand-500/20">
                          Processing
                        </span>
                      )}
                      {status === 'done' && (
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                          Complete
                        </span>
                      )}
                    </div>
                    {message && (
                      <p className={`text-xs mt-1 ${
                        status === 'error' ? 'text-red-400' : 'text-slate-500'
                      }`}>
                        {message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Connector line */}
                {i < STEPS.length - 1 && (
                  <div className={`ml-[21px] w-px h-3 ${
                    status === 'done' ? 'bg-emerald-500/30' : 'bg-dark-600'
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
            className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
          >
            <p className="text-red-400 text-sm">{errorMsg.message}</p>
          </motion.div>
        )}

        {!errorMsg && currentStep && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6 text-xs text-slate-600 text-center"
          >
            This may take a moment on the first request while services wake up...
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
