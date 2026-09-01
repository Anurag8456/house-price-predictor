import { useState, useCallback, useRef, lazy, Suspense } from 'react';
import { Sparkles } from 'lucide-react';
import Reveal from './components/Reveal';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PredictionSection from './components/PredictionSection';
import ResultsSection from './components/ResultsSection';
import ProgressPipeline from './components/ProgressPipeline';

// Lazy-load below-the-fold sections — they split into separate chunks
const PriceHistorySection = lazy(() => import('./components/PriceHistorySection'));
const HowItWorks = lazy(() => import('./components/HowItWorks'));
const TechStack = lazy(() => import('./components/TechStack'));
const Footer = lazy(() => import('./components/Footer'));

function SectionFallback() {
  return (
    <div className="py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-40 rounded-2xl bg-dark-800/40 animate-pulse" />
      </div>
    </div>
  );
}

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState([]);

  const safetyTimerRef = useRef(null);

  const handleResult = useCallback((data) => {
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    setResult(data);
    setLoading(false);
    setProgress([]);
  }, []);

  const handleLoading = useCallback(() => {
    setLoading(true);
    setResult(null);
    setProgress([]);
    // Safety net: if no result arrives in 120s, clear loading so user isn't stuck forever
    if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
    safetyTimerRef.current = setTimeout(() => {
      console.warn('[App] Safety timeout: no result in 120s, clearing loading');
      setLoading(false);
      setProgress([]);
    }, 120000);
  }, []);

  const handleProgress = useCallback((stepData) => {
    setProgress((prev) => {
      const idx = prev.findIndex(s => s.step === stepData.step);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = stepData;
        return next;
      }
      return [...prev, stepData];
    });
  }, []);

  return (
    <div className="grain-overlay min-h-screen bg-dark-950 selection:bg-brand-500/30 selection:text-white">
      <Navbar />

      {/* Hero */}
      <Hero />

      {/* Hero → Predict divider */}
      <div className="relative h-24 -mt-12 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-px bg-gradient-to-r from-transparent via-brand-500/20 to-transparent" />
      </div>

      {/* Prediction + Results workspace */}
      <section id="predict" className="relative py-20 sm:py-28">
        {/* Section glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-brand-500/[0.03] rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute inset-0 grid-pattern opacity-30 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-12 sm:mb-16"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-sm font-medium text-brand-400 mb-4">
              <Sparkles size={14} />
              AI Prediction Engine
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
              Estimate Your Property
            </h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">
              Enter property details below for an instant AI-powered valuation
            </p>
          </motion.div>

          <Reveal variant="fadeUp" delay={0.15}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            {/* Left: Prediction Form */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <PredictionSection
                  onResult={handleResult}
                  onLoading={handleLoading}
                  onProgress={handleProgress}
                />
              </div>
            </div>

            {/* Right: Results / Progress */}
            <div className="lg:col-span-7">
              {loading && progress.length > 0 ? (
                <ProgressPipeline progress={progress} />
              ) : (
                <ResultsSection result={result} loading={loading} />
              )}
            </div>
          </div>
          </Reveal>
        </div>
      </section>

      {/* Price History / Insights — lazy loaded */}
      <Suspense fallback={<SectionFallback />}>
        <PriceHistorySection result={result} />
      </Suspense>

      {/* Section divider */}
      <div className="relative h-px max-w-2xl mx-auto">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-brand-500/20 to-transparent" />
      </div>

      {/* How It Works — lazy loaded */}
      <Suspense fallback={<SectionFallback />}>
        <HowItWorks />
      </Suspense>

      {/* Section divider */}
      <div className="relative h-px max-w-2xl mx-auto">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
      </div>

      {/* Tech Stack — lazy loaded */}
      <Suspense fallback={<SectionFallback />}>
        <TechStack />
      </Suspense>

      {/* CTA Section */}
      <section className="relative py-20 sm:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Reveal variant="scale" delay={0.1}>
            <div className="glass-card rounded-3xl p-10 sm:p-14 border border-white/[0.06] shadow-card relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-brand-500/[0.06] to-transparent pointer-events-none" />
              <div className="relative z-10">
                <Reveal variant="fadeUp" delay={0.15}>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
                    Ready to estimate?
                  </h2>
                </Reveal>
                <Reveal variant="fadeUp" delay={0.25}>
                  <p className="text-slate-400 text-lg mb-8 max-w-lg mx-auto">
                    Get an AI-powered property valuation in seconds.
                  </p>
                </Reveal>
                <Reveal variant="fadeUp" delay={0.35}>
                  <button
                    onClick={() => document.querySelector('#predict')?.scrollIntoView({ behavior: 'smooth' })}
                    className="px-8 py-4 bg-brand-500 hover:bg-brand-600 text-white text-base font-bold rounded-2xl transition-all duration-200 shadow-xl shadow-brand-500/20 hover:shadow-brand-500/30 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Start Valuation
                  </button>
                </Reveal>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Footer — lazy loaded */}
      <Suspense fallback={<SectionFallback />}>
        <Footer />
      </Suspense>
    </div>
  );
}

export default App;
