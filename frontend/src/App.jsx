import { useState } from 'react';
import { motion } from 'framer-motion';
import PredictionForm from './PredictionForm';
import ResultsDashboard from './ResultsDashboard';

function App() {
  const [result, setResult] = useState(null);

  return (
      <div className="min-h-screen bg-dark-900 p-8 selection:bg-brand-500 selection:text-white">
        <div className="max-w-6xl mx-auto">
          <motion.header
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12 text-center"
          >
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-emerald-400 mb-4 tracking-tight">
              Fit &amp; Fair Value Predictor
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Machine learning and generative AI combined to estimate real estate value.
            </p>
          </motion.header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <PredictionForm onResult={setResult} />
            </div>
            <div className="lg:col-span-7">
              <ResultsDashboard result={result} />
            </div>
          </div>
        </div>
      </div>
  );
}

export default App;