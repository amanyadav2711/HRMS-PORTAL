import { useEffect, useRef, useState } from 'react';
export function useSceneVisibility() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(() => !document.hidden);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      rootMargin: '80px',
    });
    if (ref.current) observer.observe(ref.current);
    const change = () => setForeground(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', change);
    };
  }, []);
  return { ref, active: visible && foreground };
}
