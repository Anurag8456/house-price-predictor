import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    LineChart, Line, Area, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, ReferenceLine
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { formatPrice } from '../utils';

function generatePriceHistory(predictedPrice, years = 5) {
    if (predictedPrice == null || predictedPrice <= 0) return [];
    const now = new Date().getFullYear();
    const data = [];
    // Use a seeded approach so the same price always produces the same chart
    const seed = Math.floor(predictedPrice * 100) % 1000;
    let basePrice = predictedPrice * (1 - (years * 0.08 + (seed % 5) * 0.01));

    for (let i = years; i >= 0; i--) {
        const year = now - i;
        const growth = (years - i) / years;
        const jitter = ((seed + i * 7) % 10 - 5) * predictedPrice * 0.005;
        const price = Math.max(basePrice + (predictedPrice - basePrice) * growth + jitter, 0);
        data.push({
            year: String(year),
            price: Math.round(price * 100) / 100,
            label: year,
        });
    }
    return data;
}

const PERIODS = [
    { key: '1y', label: '1Y', years: 1 },
    { key: '3y', label: '3Y', years: 3 },
    { key: '5y', label: '5Y', years: 5 },
];

const RUPEE = String.fromCharCode(8377);

function CustomTooltip({ active, payload }) {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0].payload;
    return (
        <div className="bg-dark-800 border border-dark-700 rounded-xl px-4 py-3 shadow-2xl">
            <p className="text-slate-400 text-xs font-medium mb-1">{data.year}</p>
            <p className="text-white font-bold text-lg">
                {RUPEE}{formatPrice(data.price)} <span className="text-sm text-slate-500 font-medium">Lakhs</span>
            </p>
            {data.change != null && (
                <p className={'text-xs mt-1 ' + (data.change >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                    {data.change >= 0 ? '+' : ''}{data.change.toFixed(1)}% YoY
                </p>
            )}
        </div>
    );
}

function PriceHistoryChart({ predictedPrice, priceHistory }) {
    const [period, setPeriod] = useState('5y');

    const isProjected = !(priceHistory && priceHistory.length > 0);

    const chartData = useMemo(() => {
        if (priceHistory && priceHistory.length > 0) {
            const selectedPeriod = PERIODS.find(p => p.key === period);
            return priceHistory.slice(-selectedPeriod.years - 1);
        }
        const selectedPeriod = PERIODS.find(p => p.key === period);
        return generatePriceHistory(predictedPrice, selectedPeriod.years);
    }, [predictedPrice, priceHistory, period]);

    const dataWithChanges = useMemo(() => {
        return chartData.map((item, i) => ({
            ...item,
            change: i > 0 ? ((item.price - chartData[i - 1].price) / chartData[i - 1].price) * 100 : null,
        }));
    }, [chartData]);

    const minPrice = Math.min(...dataWithChanges.map(d => d.price));
    const maxPrice = Math.max(...dataWithChanges.map(d => d.price));
    const yDomainMin = Math.max(0, minPrice - (maxPrice - minPrice) * 0.15);
    const yDomainMax = maxPrice + (maxPrice - minPrice) * 0.15;

    const currentPrice = dataWithChanges[dataWithChanges.length - 1]?.price || predictedPrice;
    const firstPrice = dataWithChanges[0]?.price || currentPrice;
    const totalReturn = firstPrice > 0 ? ((currentPrice - firstPrice) / firstPrice) * 100 : 0;

    if (!dataWithChanges.length) {
        return null;
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-dark-900/60 rounded-xl p-5 border border-dark-700/40"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-brand-500/15">
                        <TrendingUp size={15} className="text-brand-400" />
                    </div>
                    <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">
                        Valuation Trend
                    </span>
                </div>
                <div className="flex items-center gap-1 bg-dark-800 rounded-lg p-0.5 border border-dark-700">
                    {PERIODS.map((p) => (
                        <button
                            key={p.key}
                            onClick={() => setPeriod(p.key)}
                            className={
                                'px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 ' +
                                (period === p.key
                                    ? 'bg-brand-500 text-white shadow-sm'
                                    : 'text-slate-500 hover:text-slate-300')
                            }
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Total Return Badge */}
            <div className="flex items-center gap-2 mb-4">
                {isProjected && (
                    <span className="text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">
                        Projected
                    </span>
                )}
                <span className="text-xs text-slate-500">Total Return:</span>
                <span className={'text-sm font-bold ' + (totalReturn >= 0 ? 'text-emerald-400' : 'text-red-400')}>
                    {totalReturn >= 0 ? '+' : ''}{totalReturn.toFixed(1)}%
                </span>
                <span className="text-xs text-slate-600">
                    ({dataWithChanges[0]?.year}{' \u2013 '}{dataWithChanges[dataWithChanges.length - 1]?.year})
                </span>
            </div>

            {/* Chart */}
            <div className="h-52 sm:h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dataWithChanges} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
                        <defs>
                            <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#334155"
                            strokeOpacity={0.4}
                            vertical={false}
                        />
                        <XAxis
                            dataKey="year"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                            dy={8}
                        />
                        <YAxis
                            domain={[yDomainMin, yDomainMax]}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
                            tickFormatter={(val) => RUPEE + val.toFixed(0)}
                            dx={-2}
                            width={55}
                        />
                        <Tooltip
                            content={<CustomTooltip />}
                            cursor={{
                                stroke: '#14b8a6',
                                strokeWidth: 1,
                                strokeDasharray: '4 4',
                                opacity: 0.5,
                            }}
                        />
                        <Area
                            type="monotone"
                            dataKey="price"
                            stroke="none"
                            fill="url(#priceGradient)"
                        />
                        <Line
                            type="monotone"
                            dataKey="price"
                            stroke="#14b8a6"
                            strokeWidth={2.5}
                            dot={false}
                            activeDot={{
                                r: 5,
                                fill: '#14b8a6',
                                stroke: '#0f172a',
                                strokeWidth: 2,
                            }}
                        />
                        <ReferenceLine
                            y={currentPrice}
                            stroke="#14b8a6"
                            strokeOpacity={0.15}
                            strokeDasharray="6 6"
                            label={{
                                value: RUPEE + formatPrice(currentPrice),
                                fill: '#14b8a6',
                                fontSize: 10,
                                fontWeight: 600,
                                position: 'right',
                            }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
}

export default PriceHistoryChart;
