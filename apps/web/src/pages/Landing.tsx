import { Link } from 'react-router-dom';
import { brand } from '@/config/brand';
import { Card } from '@/components/ui/Card';

const quickLinks = [
  { to: '/play/computer', title: 'Play vs Computer', desc: '8 levels, from beginner to master.' },
  { to: '/play/local', title: 'Pass & Play', desc: 'Two players, one device.' },
  { to: '/puzzles', title: 'Puzzles', desc: 'Sharpen your tactics.' },
  { to: '/analysis', title: 'Analysis', desc: 'Study positions with engine lines.' },
];

export function Landing() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <section className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-content">{brand.name}</h1>
        <p className="mt-2 text-content-muted">{brand.tagline}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/play/computer"
            className="rounded-lg bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover"
          >
            Play now
          </Link>
          <Link
            to="/analysis"
            className="rounded-lg bg-surface-3 px-6 py-3 font-semibold text-content hover:bg-line"
          >
            Analyse
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {quickLinks.map((l) => (
          <Link key={l.to} to={l.to} className="block focus-visible:rounded-xl">
            <Card className="h-full transition-colors hover:border-accent">
              <h2 className="font-semibold text-content">{l.title}</h2>
              <p className="mt-1 text-sm text-content-muted">{l.desc}</p>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
