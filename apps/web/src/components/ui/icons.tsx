import type { SVGProps } from 'react';

/**
 * Monochrome line icons on a 24px grid. They inherit currentColor, so they are
 * black on the light theme and white on the dark theme. Never emoji.
 */
const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  width: 20,
  height: 20,
  'aria-hidden': true,
};

export function IconSwords(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M18.5 3.5 21 6l-9.5 9.5L9 13z" />
      <path d="M5.5 20.5 3 18l4.5-4.5L10 16z" />
      <path d="M15 7l2 2" />
    </svg>
  );
}

export function IconChart(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M4 4v16h16" />
      <path d="M8 16v-4" />
      <path d="M12.5 16V7" />
      <path d="M17 16v-6" />
    </svg>
  );
}

export function IconPuzzle(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M9.5 4.5a2 2 0 1 1 4 0V6H16a1 1 0 0 1 1 1v2.5h1.5a2 2 0 1 1 0 4H17V16a1 1 0 0 1-1 1h-2.5v1.5a2 2 0 1 1-4 0V17H7a1 1 0 0 1-1-1v-2.5H4.5a2 2 0 1 1 0-4H6V7a1 1 0 0 1 1-1h2.5z" />
    </svg>
  );
}

export function IconBook(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M4 4.5h5a2 2 0 0 1 2 2V19a1.5 1.5 0 0 0-1.5-1.5H4z" />
      <path d="M20 4.5h-5a2 2 0 0 0-2 2V19a1.5 1.5 0 0 1 1.5-1.5H20z" />
    </svg>
  );
}

export function IconGrid(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" />
      <path d="M3.5 12h17M12 3.5v17" />
    </svg>
  );
}

export function IconGear(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.7M12 18.8v2.7M4.2 4.2l1.9 1.9M17.9 17.9l1.9 1.9M2.5 12h2.7M18.8 12h2.7M4.2 19.8l1.9-1.9M17.9 6.1l1.9-1.9" />
    </svg>
  );
}

export function IconSun(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  );
}

export function IconMoon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
    </svg>
  );
}

export function IconTrophy(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M8 4h8v4a4 4 0 0 1-8 0z" />
      <path d="M8 5.5H5.5v1.5A3 3 0 0 0 8 10M16 5.5h2.5v1.5A3 3 0 0 1 16 10" />
      <path d="M12 12v4M9 20h6M10 20l.5-4h3l.5 4" />
    </svg>
  );
}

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

export function IconLogout(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M14.5 4.5h-8a1.5 1.5 0 0 0-1.5 1.5v12a1.5 1.5 0 0 0 1.5 1.5h8" />
      <path d="M18.5 8.5 22 12l-3.5 3.5M22 12H10" />
    </svg>
  );
}

export function IconUser(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c0-3.4 3.1-5.5 7-5.5s7 2.1 7 5.5" />
    </svg>
  );
}
