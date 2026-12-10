import { useEffect } from 'react';

/** Simple smooth scroll wrapper (Lenis-like physics). */
export function useSmoothScroll() {
  useEffect(() => {
    let ticking = false;
    let target = 0;
    let current = 0;

    const lerp = (a: number, b: number, n: number) => (1 - n) * a + n * b;

    const animate = () => {
      current = lerp(current, target, 0.1);
      window.scrollTo(0, current);
      if (Math.abs(current - target) > 0.5) {
        requestAnimationFrame(animate);
      } else {
        ticking = false;
      }
    };

    const handleScroll = () => {
      target = window.scrollY;
      if (!ticking) {
        requestAnimationFrame(animate);
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
}
