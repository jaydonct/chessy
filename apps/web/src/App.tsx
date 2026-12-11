import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { AppShell } from '@/components/layout/AppShell';
import { Landing } from '@/pages/Landing';
import { useSmoothScroll } from '@/lib/ui/useSmoothScroll';
import { CaptchaGate } from '@/features/auth/CaptchaGate';

const PlayHub = lazy(() => import('@/pages/PlayHub'));
const PlayComputer = lazy(() => import('@/pages/PlayComputer'));
const PlayLocal = lazy(() => import('@/pages/PlayLocal'));
const AnalysisPage = lazy(() => import('@/pages/AnalysisPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const ReviewPage = lazy(() => import('@/pages/ReviewPage'));
const PuzzlesPage = lazy(() => import('@/pages/PuzzlesPage'));
const LearnPage = lazy(() => import('@/pages/LearnPage'));
const LessonPage = lazy(() => import('@/pages/LessonPage'));
const OpeningsPage = lazy(() => import('@/pages/OpeningsPage'));
const LobbyPage = lazy(() => import('@/pages/LobbyPage'));
const OnlineGamePage = lazy(() => import('@/pages/OnlineGamePage'));
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage'));
const ProfilePage = lazy(() => import('@/pages/ProfilePage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));

export function App() {
  useSmoothScroll();
  const refresh = useAuthStore((s) => s.refresh);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return (
    <Suspense fallback={<div className="p-8 text-content-muted">Loading…</div>}>
      <CaptchaGate />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Landing />} />
          <Route path="/play" element={<PlayHub />} />
          <Route path="/play/computer" element={<PlayComputer />} />
          <Route path="/play/local" element={<PlayLocal />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/review/:id" element={<ReviewPage />} />
          <Route path="/puzzles" element={<PuzzlesPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/:slug" element={<LessonPage />} />
          <Route path="/openings" element={<OpeningsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/profile/:username" element={<ProfilePage />} />
          <Route path="/play/online" element={<LobbyPage />} />
          <Route path="/play/online/:id" element={<OnlineGamePage />} />
          <Route path="/login" element={<LoginPage mode="login" />} />
          <Route path="/register" element={<LoginPage mode="register" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
