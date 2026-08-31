import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import PredictionForm from './PredictionForm';
import ResultsDashboard from './ResultsDashboard';
import ProgressSteps from './ProgressSteps';

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState([]);

  const handleResult = useCallback((data) => {
    setResult(data);
    setLoading(false);
    setProgress([]);
  }, []);

  const handleLoading = useCallback(() => {
    setLoading(true);
    setResult(null);
    setProgress([]);
  }, []);

  const handleProgress = useCallback((stepData) => {
    setProgress((prev) => {
      // Update existing step or add new one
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
      <div className="min-h-screen bg-dark-900 p-4 sm:p-6 lg:p-8 selection:bg-brand-500 selection:text-white">
        <div className="max-w-6xl mx-auto">
          <motion.header
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 sm:mb-12 text-center"
          >
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-emerald-400 mb-3 sm:mb-4 tracking-tight">
              Fit &amp; Fair Value Predictor
            </h1>
            <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
              Machine learning and generative AI combined to estimate real estate value.
            </p>
          </motion.header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
            <div className="lg:col-span-5">
              <PredictionForm
                onResult={handleResult}
                onLoading={handleLoading}
                onProgress={handleProgress}
              />
            </div>
            <div className="lg:col-span-7">
              {loading && progress.length > 0 ? (
                <ProgressSteps progress={progress} />
              ) : (
                <ResultsDashboard result={result} loading={loading} />
              )}
            </div>
          </div>
        </div>
      </div>
  );
}

export default App;
