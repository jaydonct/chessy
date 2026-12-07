import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';

export default function PlayHub() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">Play</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link to="/play/computer">
          <Card className="hover:border-accent">
            <h2 className="font-semibold">Play vs Computer</h2>
            <p className="mt-1 text-sm text-content-muted">Pick a level and a color.</p>
          </Card>
        </Link>
        <Link to="/play/local">
          <Card className="hover:border-accent">
            <h2 className="font-semibold">Pass & Play</h2>
            <p className="mt-1 text-sm text-content-muted">Share the board with a friend.</p>
          </Card>
        </Link>
        <Link to="/play/online">
          <Card className="hover:border-accent">
            <h2 className="font-semibold">Play Online</h2>
            <p className="mt-1 text-sm text-content-muted">Quick pair or share a challenge link.</p>
          </Card>
        </Link>
        <Link to="/login">
          <Card className="hover:border-accent">
            <h2 className="font-semibold">Account</h2>
            <p className="mt-1 text-sm text-content-muted">
              Log in for rated games and leaderboards.
            </p>
          </Card>
        </Link>
      </div>
    </div>
  );
}
