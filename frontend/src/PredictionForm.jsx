import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Bath, Bed, Sparkles, Loader2 } from 'lucide-react';

function PredictionForm({ onResult }) {
    const [formData, setFormData] = useState({ sqft: 1500, bath: 2, bhk: 3 });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: parseInt(e.target.value) || 0 });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const api = (await import('./api')).default;
            const res = await api.post('/api/v1/predict', formData);
            onResult(res.data);
        } catch (err) {
            console.error(err);
            setError('Could not reach the prediction engine. Confirm the backend is running.');
            onResult(null);
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-dark-800 rounded-2xl p-8 border border-dark-700 shadow-2xl"
        >
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-100">
                <Home className="text-brand-400" /> Property Details
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Total Area (Sq. Ft.)</label>
                    <input
                        type="number"
                        name="sqft"
                        value={formData.sqft}
                        onChange={handleChange}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
                            <Bed size={16} /> Bedrooms (BHK)
                        </label>
                        <input
                            type="number"
                            name="bhk"
                            value={formData.bhk}
                            onChange={handleChange}
                            className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
                            <Bath size={16} /> Bathrooms
                        </label>
                        <input
                            type="number"
                            name="bath"
                            value={formData.bath}
                            onChange={handleChange}
                            className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-3 text-slate-100 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors"
                            required
                        />
                    </div>
                </div>

                {error && <p className="text-red-400 text-sm">{error}</p>}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg shadow-brand-500/25"
                >
                    {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    {loading ? 'Analyzing Market Data...' : 'Generate Prediction'}
                </button>
            </form>
        </motion.div>
    );
}

export default PredictionForm;