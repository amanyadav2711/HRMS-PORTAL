import { motion as Motion, useReducedMotion } from 'motion/react';
export function PageTransition({ children }) {
  const reduced = useReducedMotion();
  return (
    <Motion.div
      initial={{ opacity: 0, y: reduced ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0 : 0.28 }}
      className="page-content"
    >
      {children}
    </Motion.div>
  );
}
