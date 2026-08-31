import { useEffect, useState, useRef } from 'react';
import { formatPrice } from '../utils';

function useAnimatedNumber(target, duration = 1200) {
  const [current, setCurrent] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(null);
  const fromRef = useRef(0);

  useEffect(() => {
    if (target == null) return;
    fromRef.current = 0;
    startRef.current = null;

    const ease = (t) => 1 - Math.pow(1 - t, 3);

    const animate = (timestamp) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = ease(progress);
      setCurrent(fromRef.current + (target - fromRef.current) * easedProgress);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        setCurrent(target);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return current;
}

export default function AnimatedCounter({ value, prefix = '₹', suffix = ' Lakhs', className = '' }) {
  const animated = useAnimatedNumber(value, 1400);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}{formatPrice(animated)}{suffix && <span className="text-lg sm:text-xl text-slate-400 font-medium ml-1">{suffix}</span>}
    </span>
  );
}
