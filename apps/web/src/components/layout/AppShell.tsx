import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUiStore } from '@/store/ui';
import { brand } from '@/config/brand';
import { useAuthStore } from '@/store/auth';

const links = [
  { to: '/play', key: 'nav.play' },
  { to: '/analysis', key: 'nav.analysis' },
  { to: '/puzzles', key: 'nav.puzzles' },
  { to: '/learn', key: 'nav.learn' },
  { to: '/openings', key: 'nav.openings' },
  { to: '/leaderboard', key: 'nav.leaderboard' },
];

export function AppShell() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r border-line bg-surface-2 p-3 md:flex">
        <NavLink
          to="/"
          className="mb-4 px-3 py-2 text-lg font-bold text-content transition-smooth hover-lift"
        >
          {brand.name}
        </NavLink>
        {user && (
          <Link
            to={`/profile/${user.username}`}
            className="mb-3 flex items-center gap-2 rounded-lg bg-surface-3/60 px-2 py-2 hover:bg-surface-3 transition-smooth hover-lift"
          >
            <span
              aria-hidden
              className="grid h-8 w-8 shrink-0 place-items-center rounded bg-accent/20 text-xs font-bold text-accent"
            >
              {user.username.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-content">
                {user.username}
              </span>
              <span className="block text-xs text-content-muted tabular-nums">
                {Math.round(user.rating.rating)}
              </span>
            </span>
          </Link>
        )}
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-medium transition-smooth hover-lift ${
                isActive ? 'bg-surface-3 text-content' : 'text-content-muted hover:text-content'
              }`
            }
          >
            {t(l.key)}
          </NavLink>
        ))}
        <div className="mt-auto flex flex-col gap-1">
          {user ? (
            <>
              <button
                onClick={async () => await logout()}
                className="rounded-lg px-3 py-2 text-left text-sm font-medium text-content-muted hover:text-content"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-content-muted hover:text-content"
            >
              Log in
            </Link>
          )}
          <NavLink
            to="/settings"
            className="rounded-lg px-3 py-2 text-sm font-medium text-content-muted hover:text-content"
          >
            {t('nav.settings')}
          </NavLink>
          <button
            onClick={toggleTheme}
            className="rounded-lg px-3 py-2 text-left text-sm font-medium text-content-muted hover:text-content"
          >
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
        </div>
      </aside>

      <main className="flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-line bg-surface-2 py-2 md:hidden">
        {links.slice(0, 5).map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              `px-2 py-1 text-xs font-medium ${isActive ? 'text-accent' : 'text-content-muted'}`
            }
          >
            {t(l.key)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
