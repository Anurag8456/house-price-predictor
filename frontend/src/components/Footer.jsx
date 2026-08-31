import { Home } from 'lucide-react';

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Predict', href: '#predict' },
  { label: 'How It Works', href: '#how-it-works' },
];

export default function Footer() {
  const scrollTo = (href) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative border-t border-white/[0.04]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
                <Home size={16} className="text-white" />
              </div>
              <span className="font-display text-lg font-bold text-white tracking-tight">
                Fit<span className="text-brand-400">&</span>Fair
              </span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
              AI-powered property valuation. Combining machine learning with market intelligence to deliver accurate house price estimates.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-display text-sm font-bold text-white mb-4">Navigate</h4>
            <ul className="space-y-2.5">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => scrollTo(link.href)}
                    className="text-sm text-slate-500 hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech */}
          <div>
            <h4 className="font-display text-sm font-bold text-white mb-4">Powered By</h4>
            <ul className="space-y-2.5 text-sm text-slate-500">
              <li>XGBoost ML</li>
              <li>Spring Boot API</li>
              <li>FastAPI Service</li>
              <li>React Frontend</li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">
            &copy; {new Date().getFullYear()} Fit & Fair Value Predictor. All rights reserved.
          </p>
          <p className="text-xs text-slate-600">
            AI-powered real estate valuation platform.
          </p>
        </div>
      </div>
    </footer>
  );
}
