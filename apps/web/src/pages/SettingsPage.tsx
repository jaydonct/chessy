import { useBoardSettings, type BoardTheme, type PieceSet } from '@/features/board/boardSettings';
import { useState } from 'react';
import { useAuthStore } from '@/store/auth';
import { useUiStore } from '@/store/ui';
import { Card } from '@/components/ui/Card';

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
      <span className="text-sm">{label}</span>
      {children}
    </div>
  );
}

const select = 'rounded-lg bg-surface-3 px-2 py-1 text-sm';

export default function SettingsPage() {
  const b = useBoardSettings();
  const { theme, toggleTheme } = useUiStore();

  const user = useAuthStore((s) => s.user);
  const rename = useAuthStore((s) => s.rename);
  const authError = useAuthStore((s) => s.error);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  const saveName = async () => {
    const clean = name.trim();
    if (!clean) return;
    await rename(clean, undefined, password.trim());
    setName('');
  };
  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold">Settings</h1>
      <Card>
        <Row label="Your name">
          <div className="flex items-center gap-2">
            <span className="text-sm text-content">{user?.username}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New name"
              maxLength={20}
              className="w-32 rounded-lg bg-surface-3 px-2 py-1 text-sm"
            />
            <button onClick={() => void saveName()} className={select}>
              Save
            </button>
          </div>
        </Row>
        {authError && <p className="mt-1 text-right text-xs text-red-400">{authError}</p>}
        <Row label="Theme">
          <button onClick={toggleTheme} className={select}>
            {theme === 'dark' ? 'Dark' : 'Light'}
          </button>
        </Row>
        <Row label="Password (4-12)">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="4-12 chars"
            maxLength={12}
            autoComplete="new-password"
            className="w-32 rounded-lg bg-surface-3 px-2 py-1 text-sm"
          />
        </Row>
        <Row label="Piece set">
          <select
            value={b.pieceSet}
            onChange={(e) => b.setPieceSet(e.target.value as PieceSet)}
            className={select}
          >
            <option value="cburnett">Cburnett</option>
            <option value="merida">Merida</option>
          </select>
        </Row>
        <Row label="Board theme">
          <select
            value={b.theme}
            onChange={(e) => b.setTheme(e.target.value as BoardTheme)}
            className={select}
          >
            <option value="green">Green</option>
            <option value="brown">Brown</option>
            <option value="blue">Blue</option>
            <option value="purple">Purple</option>
          </select>
        </Row>
        <Row label="Coordinates">
          <input
            type="checkbox"
            checked={b.coordinates}
            onChange={(e) => b.setCoordinates(e.target.checked)}
          />
        </Row>
        <Row label="Show legal moves">
          <input
            type="checkbox"
            checked={b.showLegalMoves}
            onChange={(e) => b.setShowLegalMoves(e.target.checked)}
          />
        </Row>
        <Row label="Sounds">
          <input type="checkbox" checked={b.sound} onChange={(e) => b.setSound(e.target.checked)} />
        </Row>
        <Row label="Move animation">
          <select
            value={b.moveAnimation}
            onChange={(e) => b.setMoveAnimation(Number(e.target.value))}
            className={select}
          >
            <option value={0}>Off</option>
            <option value={100}>Fast</option>
            <option value={200}>Normal</option>
            <option value={400}>Slow</option>
          </select>
        </Row>
        <Row label="Board size">
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={60}
              max={120}
              step={5}
              value={b.boardSize}
              onChange={(e) => b.setBoardSize(Number(e.target.value))}
              className="w-32 accent-[var(--accent)]"
            />
            <span className="w-10 text-right text-sm tabular-nums">{b.boardSize}%</span>
          </div>
        </Row>
      </Card>
    </div>
  );
}
