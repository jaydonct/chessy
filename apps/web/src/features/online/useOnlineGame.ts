import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { Color } from '@/lib/chess/game';
import { API_BASE } from '@/lib/api';

export interface OnlineState {
  id: string;
  fen: string;
  pgn: string;
  started: boolean;
  result: string | null;
  termination: string | null;
  myColor: Color | null;
  whiteName: string;
  blackName: string;
  whiteRating: number | null;
  blackRating: number | null;
  clock: { white: number; black: number };
  lastMove: { from: string; to: string } | null;
}

interface SnapshotPayload {
  id: string;
  fen: string;
  pgn: string;
  started: boolean;
  result: string | null;
  termination: string | null;
  players: { socketId: string; username: string; color: Color; rating?: number | null }[];
  clock: { white: number; black: number };
}

export interface ChatMessage {
  from: string;
  text: string;
}

export function useOnlineGame(gameId: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const [state, setState] = useState<OnlineState | null>(null);
  const [connected, setConnected] = useState(false);
  const [drawOffered, setDrawOffered] = useState<string | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);

  const fromSnapshot = useCallback((payload: SnapshotPayload): OnlineState => {
    const mine = payload.players.find((p) => p.socketId === socketRef.current?.id);
    return {
      id: payload.id,
      fen: payload.fen,
      pgn: payload.pgn,
      started: payload.started,
      result: payload.result,
      termination: payload.termination,
      myColor: mine?.color ?? null,
      whiteName: payload.players[0]?.username ?? 'White',
      blackName: payload.players[1]?.username ?? 'Black',
      whiteRating: payload.players[0]?.rating ?? null,
      blackRating: payload.players[1]?.rating ?? null,
      clock: payload.clock ?? { white: 0, black: 0 },
      lastMove: null,
    };
  }, []);

  useEffect(() => {
    if (!gameId) return;
    const socket = io(API_BASE, { withCredentials: true, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      socket.emit('game:join', { id: gameId });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('game:start', (p: SnapshotPayload) => setState(fromSnapshot(p)));
    socket.on('game:state', (p: SnapshotPayload) => setState(fromSnapshot(p)));
    socket.on(
      'game:move',
      ({ fen, pgn, move }: { fen: string; pgn: string; move: { from: string; to: string } }) => {
        setState((s) => (s ? { ...s, fen, pgn, lastMove: move } : s));
      },
    );
    socket.on('clock', (clock: { white: number; black: number }) => {
      setState((s) => (s ? { ...s, clock } : s));
    });
    socket.on(
      'game:end',
      ({ result, termination, pgn }: { result: string; termination: string; pgn: string }) => {
        setState((s) => (s ? { ...s, result, termination, pgn } : s));
      },
    );
    socket.on('draw:offered', ({ by }: { by: string }) => setDrawOffered(by));
    socket.on('chat:message', (m: ChatMessage) => setChat((c) => [...c.slice(-99), m]));
    socket.on('game:error', ({ error }: { error: string }) => {
      setState((s) => s ?? { ...EMPTY_STATE, id: gameId, termination: error });
    });

    return () => {
      socket.emit('queue:leave');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [gameId, fromSnapshot]);

  const send = useCallback((event: string, payload: Record<string, unknown>) => {
    socketRef.current?.emit(event, payload);
  }, []);

  const move = useCallback(
    (from: string, to: string, promotion?: string) => {
      if (!gameId) return;
      send('move', { id: gameId, from, to, promotion });
    },
    [gameId, send],
  );

  const resign = useCallback(() => gameId && send('resign', { id: gameId }), [gameId, send]);
  const offerDraw = useCallback(() => gameId && send('draw:offer', { id: gameId }), [gameId, send]);
  const acceptDraw = useCallback(() => {
    if (!gameId) return;
    send('draw:accept', { id: gameId });
    setDrawOffered(null);
  }, [gameId, send]);
  const sendChat = useCallback(
    (text: string) => gameId && send('chat:send', { id: gameId, text }),
    [gameId, send],
  );

  return {
    state,
    connected,
    drawOffered,
    chat,
    sendChat,
    socket: socketRef.current,
    move,
    resign,
    offerDraw,
    acceptDraw,
  };
}

const EMPTY_STATE: OnlineState = {
  id: '',
  fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  pgn: '',
  started: false,
  result: null,
  termination: null,
  myColor: null,
  whiteName: '',
  blackName: '',
  whiteRating: null,
  blackRating: null,
  clock: { white: 0, black: 0 },
  lastMove: null,
};
