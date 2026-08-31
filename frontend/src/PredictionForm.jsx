import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Bath, Bed, Sparkles, Loader2, MapPin, Building2, AlertCircle } from 'lucide-react';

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
        <div>
            <label className="block text-sm font-medium text-slate-400 mb-2" htmlFor={name}>
                <span className="flex items-center gap-2">
                    {Icon && <Icon size={16} className="text-brand-400" />}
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
                    className="w-full h-2 bg-dark-900 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-brand-500/30 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150 [&::-webkit-slider-thumb]:hover:scale-110 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-brand-500 [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:shadow-lg [&::-moz-range-thumb]:shadow-brand-500/30 [&::-moz-range-thumb]:cursor-pointer"
                    style={{
                        background: 'linear-gradient(to right, #14b8a6 0%, #14b8a6 ' + percent + '%, #1e293b ' + percent + '%, #1e293b 100%)'
                    }}
                    aria-describedby={hint ? name + '-hint' : undefined}
                />
                <div className="flex justify-between mt-1.5">
                    <span className="text-xs text-slate-600">{min}{unit || ''}</span>
                    <span className="text-sm font-semibold text-slate-200 bg-dark-900/80 px-2.5 py-0.5 rounded-md">{value}{unit || ''}</span>
                    <span className="text-xs text-slate-600">{max}{unit || ''}</span>
                </div>
            </div>
            {hint && <p id={name + '-hint'} className="text-xs text-slate-600 mt-1.5">{hint}</p>}
        </div>
    );
}

function SelectField({ label, icon: Icon, name, value, onChange, options, placeholder }) {
    return (
        <div>
            <label className="block text-sm font-medium text-slate-400 mb-2" htmlFor={name}>
                <span className="flex items-center gap-2">
                    {Icon && <Icon size={16} className="text-brand-400" />}
                    {label}
                </span>
            </label>
            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors appearance-none cursor-pointer"
            >
                {placeholder && <option value="">{placeholder}</option>}
                {options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
        </div>
    );
}

function PredictionForm({ onResult, onLoading, onProgress }) {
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
            const response = await fetch(fullUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(`Server responded with ${response.status}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop(); // Keep incomplete line in buffer

                for (const line of lines) {
                    if (line.startsWith('event: ')) {
                        var eventType = line.slice(7).trim();
                    } else if (line.startsWith('data: ')) {
                        const rawData = line.slice(6);
                        try {
                            const parsed = JSON.parse(rawData);
                            if (eventType === 'progress') {
                                onProgress(parsed);
                            } else if (eventType === 'result') {
                                onResult(parsed);
                            } else if (eventType === 'error') {
                                setError(parsed.message || 'An error occurred during prediction.');
                                onResult(null);
                            }
                        } catch (parseErr) {
                            // SSE comment or empty data — skip
                        }
                        eventType = null;
                    }
                }
            }
        } catch (err) {
            console.error(err);
            setError(err.message || 'Could not reach the prediction engine. Please confirm the backend is running.');
            onResult(null);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-dark-800 rounded-2xl p-6 sm:p-8 border border-dark-700 shadow-2xl"
        >
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-100">
                <Home className="text-brand-400" /> Property Details
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <div className="grid grid-cols-2 gap-4">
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
                    hint="Studio: ~300 sq.ft., Luxury villas: 10,000+ sq.ft."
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
                        className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-500/10 border border-red-500/20"
                        role="alert"
                    >
                        <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                        <p className="text-red-400 text-sm leading-relaxed">{error}</p>
                    </motion.div>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold py-4 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 active:scale-[0.98]"
                    aria-label={submitting ? 'Analyzing market data' : 'Generate prediction'}
                >
                    {submitting ? (
                        <><Loader2 className="animate-spin" aria-hidden="true" /> Analyzing Market Data...</>
                    ) : (
                        <><Sparkles aria-hidden="true" /> Generate Prediction</>
                    )}
                </button>
            </form>
        </motion.div>
    );
}

export default PredictionForm;
