import { motion } from 'framer-motion';
import { Monitor, Server, Brain, Database, Palette, Code2 } from 'lucide-react';

const TECHS = [
  { icon: Monitor, name: 'React', desc: 'Frontend UI', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { icon: Server, name: 'Spring Boot', desc: 'API Layer', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { icon: Brain, name: 'FastAPI', desc: 'ML Service', color: 'text-violet-400', bg: 'bg-violet-500/10' },
  { icon: Database, name: 'XGBoost', desc: 'Price Model', color: 'text-brand-400', bg: 'bg-brand-500/10' },
  { icon: Palette, name: 'Tailwind CSS', desc: 'Styling', color: 'text-sky-400', bg: 'bg-sky-500/10' },
  { icon: Code2, name: 'Vite', desc: 'Build Tool', color: 'text-amber-400', bg: 'bg-amber-500/10' },
];

export default function TechStack() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12 sm:mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-sm font-medium text-brand-400 mb-4">
            <Code2 size={14} />
            Technology
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
            Modern Stack
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Built with industry-standard tools for reliability and performance
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {TECHS.map((tech, i) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-2xl p-5 sm:p-6 border border-white/[0.06] text-center group hover:border-white/[0.1] transition-all duration-300 cursor-default"
            >
              <div className={`w-11 h-11 mx-auto rounded-xl ${tech.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                <tech.icon size={20} className={tech.color} />
              </div>
              <h4 className="font-display text-sm font-bold text-white mb-0.5">{tech.name}</h4>
              <p className="text-[11px] text-slate-500">{tech.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
