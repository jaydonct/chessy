import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ErrorBoundary } from './ErrorBoundary';
import { useUiStore } from '@/store/ui';
import { brand } from '@/config/brand';
import { useAuthStore } from '@/store/auth';
import {
  IconBook,
  IconChart,
  IconGear,
  IconGrid,
  IconLogout,
  IconMoon,
  IconPuzzle,
  IconSun,
  IconSwords,
} from '@/components/ui/icons';

const links = [
  { to: '/play', key: 'nav.play', Icon: IconSwords },
  { to: '/analysis', key: 'nav.analysis', Icon: IconChart },
  { to: '/puzzles', key: 'nav.puzzles', Icon: IconPuzzle },
  { to: '/learn', key: 'nav.learn', Icon: IconBook },
  { to: '/openings', key: 'nav.openings', Icon: IconGrid },
];

const iconCls = 'h-[18px] w-[18px] shrink-0';

const navCls = ({ isActive }: { isActive: boolean }) =>
  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-smooth ' +
  (isActive ? 'bg-surface-3 text-content' : 'text-content-muted hover:text-content');

const mobileCls = ({ isActive }: { isActive: boolean }) =>
  'flex flex-col items-center gap-1 px-2 py-1 text-[11px] font-medium ' +
  (isActive ? 'text-accent' : 'text-content-muted');

const rowCls =
  'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium ' +
  'text-content-muted transition-smooth hover:bg-surface-3 hover:text-content';
export function AppShell() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useUiStore();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const isDark = theme === 'dark';

  return (
    <div className="flex min-h-full flex-col md:flex-row">
      <aside className="hidden w-56 shrink-0 flex-col gap-1 border-r border-line bg-surface-2 p-3 md:sticky md:top-0 md:flex md:h-screen">
        <NavLink to="/" className="mb-3 flex items-center gap-2 px-2 py-1.5">
          <IconGrid className="h-5 w-5 text-accent" />
          <span className="text-base font-bold tracking-tight text-content">{brand.name}</span>
        </NavLink>

        {user && (
          <Link
            to={'/profile/' + user.username}
            className="mb-3 flex items-center gap-2 rounded-lg bg-surface-3/60 px-2 py-2 transition-smooth hover:bg-surface-3"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded bg-accent/20 text-xs font-bold text-accent">
              {user.username.slice(0, 2).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-content">
                {user.username}
              </span>
              <span className="block text-xs tabular-nums text-content-muted">
                {Math.round(user.rating.rating)}
              </span>
            </span>
          </Link>
        )}

        <nav className="flex flex-col gap-0.5">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navCls}>
              <l.Icon className={iconCls} />
              {t(l.key)}
            </NavLink>
          ))}
        </nav>

        {/* Settings, theme and log out stay pinned to the bottom of the screen. */}
        <div className="mt-auto flex flex-col gap-0.5 border-t border-line pt-2">
          <NavLink to="/settings" className={navCls}>
            <IconGear className={iconCls} />
            {t('nav.settings')}
          </NavLink>
          <button onClick={toggleTheme} className={rowCls}>
            {isDark ? <IconSun className={iconCls} /> : <IconMoon className={iconCls} />}
            {isDark ? 'Light theme' : 'Dark theme'}
          </button>
          {user && (
            <button onClick={() => void logout()} className={rowCls}>
              <IconLogout className={iconCls} />
              Log out
            </button>
          )}
        </div>
      </aside>

      <main className="flex-1 pb-16 md:pb-0">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-line bg-surface-2 py-2 md:hidden">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={mobileCls}>
            <l.Icon className="h-5 w-5" />
            {t(l.key)}
          </NavLink>
        ))}
        <NavLink to="/settings" className={mobileCls}>
          <IconGear className="h-5 w-5" />
          {t('nav.settings')}
        </NavLink>
      </nav>
    </div>
  );
}
