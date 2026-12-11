import type { SVGProps } from 'react';

/** Line icons on a 24px grid, drawn with currentColor. No emoji in the UI. */
const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export function IconClock(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </svg>
  );
}

export function IconFlame(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M12 3.5c2.6 2.7.9 4.6 2.4 6.3 1.2 1.3 3.1 1.6 3.1 3.7a5.5 5.5 0 0 1-11 0c0-2.3 1.4-3.6 2.6-5" />
      <path d="M12 11.5c1.3 1.3.5 2.3 1.2 3.2a2.1 2.1 0 0 1-3.9 1.2" />
    </svg>
  );
}
