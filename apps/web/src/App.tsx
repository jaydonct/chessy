import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Landing } from '@/pages/Landing';
import Placeholder from '@/pages/Placeholder';

const PlayHub = lazy(() => import('@/pages/PlayHub'));
const PlayComputer = lazy(() => import('@/pages/PlayComputer'));
const PlayLocal = lazy(() => import('@/pages/PlayLocal'));
const AnalysisPage = lazy(() => import('@/pages/AnalysisPage'));

export function App() {
  return (
    <Suspense fallback={<div className="p-8 text-content-muted">Loading…</div>}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Landing />} />
          <Route path="/play" element={<PlayHub />} />
          <Route path="/play/computer" element={<PlayComputer />} />
          <Route path="/play/local" element={<PlayLocal />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/review" element={<Placeholder title="Review" />} />
          <Route path="/review/:id" element={<Placeholder title="Review" />} />
          <Route path="/puzzles" element={<Placeholder title="Puzzles" />} />
          <Route path="/learn" element={<Placeholder title="Learn" />} />
          <Route path="/learn/:slug" element={<Placeholder title="Lesson" />} />
          <Route path="/openings" element={<Placeholder title="Openings" />} />
          <Route path="/settings" element={<Placeholder title="Settings" />} />
          <Route path="/leaderboard" element={<Placeholder title="Leaderboard" />} />
          <Route path="/profile/:username" element={<Placeholder title="Profile" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
