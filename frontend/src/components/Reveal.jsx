import { motion } from 'framer-motion';

const VARIANTS = {
  fadeUp: {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0 },
  },
  fadeDown: {
    hidden: { opacity: 0, y: -30 },
    visible: { opacity: 1, y: 0 },
  },
  fadeLeft: {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0 },
  },
  fadeRight: {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0 },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.92 },
    visible: { opacity: 1, scale: 1 },
  },
};

/**
 * Scroll-triggered reveal wrapper.
 * Uses Framer Motion's `whileInView` with `once: true` so each section
 * animates exactly once and respects prefers-reduced-motion via CSS.
 *
 * @param {'fadeUp'|'fadeDown'|'fadeLeft'|'fadeRight'|'scale'} variant
 * @param {number} delay - seconds
 * @param {string} className
 */
export default function Reveal({
  children,
  variant = 'fadeUp',
  delay = 0,
  duration = 0.7,
  className = '',
  viewportMargin = '-80px',
}) {
  const v = VARIANTS[variant] || VARIANTS.fadeUp;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15, margin: viewportMargin }}
      variants={{
        hidden: v.hidden,
        visible: {
          ...v.visible,
          transition: {
            duration,
            delay,
            ease: [0.16, 1, 0.3, 1],
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered children reveal — children animate in sequence.
 *
 * Usage:
 *   <RevealStagger>
 *     <div>A</div>
 *     <div>B</div>
 *     <div>C</div>
 *   </RevealStagger>
 *
 * Each direct child gets a staggered delay.
 */
export function RevealStagger({
  children,
  stagger = 0.08,
  className = '',
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15, margin: '-80px' }}
      variants={{
        visible: {
          transition: { staggerChildren: stagger },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Child of RevealStagger — animates from hidden to visible.
 */
export function RevealItem({
  children,
  className = '',
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
