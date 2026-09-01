import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Bath, Bed, Sparkles, Loader2, MapPin, Building2, AlertCircle, ChevronDown } from 'lucide-react';
import TiltCard from './TiltCard';

const PROPERTY_TYPES = [
  { value: 'apartment', label: 'Apartment' },
  { value: 'house', label: 'Independent House' },
  { value: 'villa', label: 'Villa' },
  { value: 'penthouse', label: 'Penthouse' },
  { value: 'plot', label: 'Plot / Land' },
];

const LOCATIONS = [
  { value: 'mumbai', label: 'Mumbai' },
  { value: 'delhi', label: 'Delhi' },
  { value: 'bangalore', label: 'Bangalore' },
  { value: 'pune', label: 'Pune' },
  { value: 'hyderabad', label: 'Hyderabad' },
  { value: 'chennai', label: 'Chennai' },
  { value: 'kolkata', label: 'Kolkata' },
  { value: 'ahmedabad', label: 'Ahmedabad' },
];

function SliderField({ label, icon: Icon, name, value, onChange, min, max, step, unit, hint }) {
  const range = max - min;
  const percent = range > 0 ? ((value - min) / range) * 100 : 0;

  return (
    <div className="group">
      <label className="block text-sm font-medium text-slate-400 mb-2.5" htmlFor={name}>
        <span className="flex items-center gap-2">
          {Icon && <Icon size={15} className="text-brand-400/70 group-focus-within:text-brand-400 transition-colors" />}
          {label}
        </span>
      </label>
      <div className="relative">
        <input
          type="range"
          id={name}
          name={name}
          min={min}
          max={max}
          step={step ?? 1}
          value={value}
          onChange={onChange}
          className="w-full h-1.5 rounded-full cursor-pointer"
          style={{
            background: `linear-gradient(to right, #14b8a6 0%, #14b8a6 ${percent}%, #1e293b ${percent}%, #1e293b 100%)`,
          }}
          aria-describedby={hint ? `${name}-hint` : undefined}
        />
        <div className="flex justify-between mt-2 items-center">
          <span className="text-xs text-slate-600">{min}{unit || ''}</span>
          <span className="text-sm font-semibold text-white bg-dark-700/80 px-3 py-0.5 rounded-lg border border-white/[0.06] tabular-nums">
            {value.toLocaleString()}{unit || ''}
          </span>
          <span className="text-xs text-slate-600">{max.toLocaleString()}{unit || ''}</span>
        </div>
      </div>
      {hint && <p id={`${name}-hint`} className="text-xs text-slate-600 mt-1.5">{hint}</p>}
    </div>
  );
}

function SelectField({ label, icon: Icon, name, value, onChange, options, placeholder }) {
  return (
    <div className="group">
      <label className="block text-sm font-medium text-slate-400 mb-2.5" htmlFor={name}>
        <span className="flex items-center gap-2">
          {Icon && <Icon size={15} className="text-brand-400/70 group-focus-within:text-brand-400 transition-colors" />}
          {label}
        </span>
      </label>
      <div className="relative">
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full bg-dark-700/60 border border-white/[0.06] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-brand-500/50 focus:ring-2 focus:ring-brand-500/20 transition-all appearance-none cursor-pointer hover:border-white/[0.1]"
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
      </div>
    </div>
  );
}

export default function PredictionSection({ onResult, onLoading, onProgress }) {
  const [formData, setFormData] = useState({
    sqft: 1500,
    bath: 2,
    bhk: 3,
    propertyType: 'apartment',
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'propertyType' || name === 'location' ? value : parseInt(value) || 0,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    onLoading();

    const apiUrl = import.meta.env.VITE_API_URL || '';
    const fullUrl = apiUrl.replace(/\/+$/, '') + '/api/v1/predict/stream';

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000); // 90s for cold starts

      const response = await fetch(fullUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorMsg = `Server error (${response.status})`;
        try {
          const errorBody = await response.json();
          if (errorBody.error) errorMsg = errorBody.error;
        } catch { /* not JSON */ }
        throw new Error(errorMsg);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        let currentEventType = null;
        for (const line of lines) {
          // SSE spec: space after colon is optional; Spring Boot sends 'event:progress' (no space)
          if (line.startsWith('event:') || line.startsWith('event: ')) {
            currentEventType = line.replace(/^event:\s*/, '').trim();
          } else if (line.startsWith('data:') || line.startsWith('data: ')) {
            const rawData = line.replace(/^data:\s*/, '');
            try {
              const parsed = JSON.parse(rawData);
              if (currentEventType === 'progress') {
                onProgress(parsed);
              } else if (currentEventType === 'result') {
                onResult(parsed);
              } else if (currentEventType === 'error') {
                setError(parsed.message || 'An error occurred during prediction.');
                onResult(null);
              }
            } catch {
              // SSE comment or empty data — skip
            }
            currentEventType = null;
          } else if (line.trim() === '') {
            // Empty line = end of SSE event, reset event type
            currentEventType = null;
          }
        }
      }
    } catch (err) {
      console.error('Prediction request failed:', err);
      if (err.name === 'AbortError') {
        setError('The prediction request timed out. The backend or ML engine may be starting up — please try again in a minute.');
      } else if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
        setError('Unable to reach the backend. This may be due to CORS restrictions or the service may be restarting. Please try again in a moment.');
      } else {
        setError(err.message || 'Could not reach the prediction engine. Please confirm the backend is running.');
      }
      onResult(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <TiltCard intensity={3}>
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-white/[0.06] shadow-card h-full">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2.5 text-white font-display">
          <div className="p-2 rounded-xl bg-brand-500/10">
            <Home size={18} className="text-brand-400" />
          </div>
          Property Details
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SelectField
              label="Property Type"
              icon={Building2}
              name="propertyType"
              value={formData.propertyType}
              onChange={handleChange}
              options={PROPERTY_TYPES}
            />
            <SelectField
              label="Location"
              icon={MapPin}
              name="location"
              value={formData.location}
              onChange={handleChange}
              options={LOCATIONS}
              placeholder="Select city"
            />
          </div>

          <SliderField
            label="Total Area"
            icon={Home}
            name="sqft"
            value={formData.sqft}
            onChange={handleChange}
            min={300}
            max={10000}
            step={50}
            unit=" sq.ft."
            hint="Studio: ~300 sq.ft. | Luxury villas: 10,000+ sq.ft."
          />

          <div className="grid grid-cols-2 gap-4">
            <SliderField
              label="Bedrooms (BHK)"
              icon={Bed}
              name="bhk"
              value={formData.bhk}
              onChange={handleChange}
              min={1}
              max={10}
            />
            <SliderField
              label="Bathrooms"
              icon={Bath}
              name="bath"
              value={formData.bath}
              onChange={handleChange}
              min={1}
              max={8}
            />
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20"
              role="alert"
            >
              <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
              <p className="text-red-400 text-sm leading-relaxed">{error}</p>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold py-4 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed mt-2 shadow-xl shadow-brand-500/20 hover:shadow-brand-500/30 hover:scale-[1.01] active:scale-[0.99] text-base"
            aria-label={submitting ? 'Analyzing market data' : 'Generate prediction'}
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin" size={20} aria-hidden="true" />
                Analyzing Market Data...
              </>
            ) : (
              <>
                <Sparkles size={18} aria-hidden="true" />
                Predict Property Value
              </>
            )}
          </button>
        </form>
      </div>
    </TiltCard>
  );
}
