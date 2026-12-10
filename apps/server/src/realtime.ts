import type { Server as HttpServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import { Chess } from 'chess.js';
import { randomBytes } from 'node:crypto';
import { db, findUserById, persist } from './store.ts';
import { updateRating } from '../../../packages/shared/src/rating.ts';

interface Player {
  socketId: string;
  userId: string | null;
  username: string;
  color: 'w' | 'b';
  timeLeft: number;
  lastTick: number;
}

interface LiveGame {
  id: string;
  chess: Chess;
  players: Player[];
  timeControl: { base: number; increment: number };
  started: boolean;
  result: string | null;
  termination: string | null;
  timer: NodeJS.Timeout | null;
  drawOfferBy: string | null;
}

const games = new Map<string, LiveGame>();
const queue: { socket: Socket; minutes: number; increment: number }[] = [];

type AuthFn = (req: unknown) => { id: string; username: string } | null;

export function setupRealtime(server: HttpServer, authFromCookie: AuthFn) {
  const io = new Server(server, { cors: { origin: true, credentials: true } });

  io.use((socket, next) => {
    const claims = authFromCookie(socket.request);
    if (claims) socket.data.user = claims;
    next();
  });

  io.on('connection', (socket) => {
    const user = socket.data.user as { id: string; username: string } | null;
    const name = user?.username ?? `guest-${socket.id.slice(0, 5)}`;

    socket.on('game:create', (payload: { minutes?: number; increment?: number } = {}) => {
      const id = randomBytes(4).toString('hex');
      const game: LiveGame = {
        id,
        chess: new Chess(),
        players: [
          {
            socketId: socket.id,
            userId: user?.id ?? null,
            username: name,
            color: 'w',
            timeLeft: (payload.minutes ?? 5) * 60_000,
            lastTick: 0,
          },
        ],
        timeControl: {
          base: (payload.minutes ?? 5) * 60_000,
          increment: (payload.increment ?? 0) * 1000,
        },
        started: false,
        result: null,
        termination: null,
        timer: null,
        drawOfferBy: null,
      };
      games.set(id, game);
      void socket.join(id);
      socket.emit('game:created', { id });
    });

    socket.on('game:join', ({ id }: { id: string }) => {
      const game = games.get(id);
      if (!game) return socket.emit('game:error', { error: 'Game not found' });
      if (game.players.length >= 2) {
        // Spectator
        void socket.join(id);
        socket.emit('game:state', snapshot(game));
        return;
      }
      const host = game.players[0];
      game.players.push({
        socketId: socket.id,
        userId: user?.id ?? null,
        username: name,
        color: 'b',
        timeLeft: game.timeControl.base,
        lastTick: 0,
      });
      void socket.join(id);
      game.started = true;
      host.lastTick = Date.now();
      io.to(id).emit('game:start', snapshot(game));
      startTimer(io, game);
    });

    socket.on('queue:join', (payload: { minutes?: number; increment?: number } = {}) => {
      const entry = { socket, minutes: payload.minutes ?? 5, increment: payload.increment ?? 0 };
      // Only pair players who asked for the same time control.
      const rival = queue.find(
        (q) => q.minutes === entry.minutes && q.increment === entry.increment,
      );
      if (rival) {
        queue.splice(queue.indexOf(rival), 1);
        pairPlayers(io, rival, entry);
      } else {
        queue.push(entry);
      }
    });

    socket.on('queue:leave', () => {
      const i = queue.findIndex((q) => q.socket.id === socket.id);
      if (i >= 0) queue.splice(i, 1);
    });

    socket.on(
      'move',
      ({
        id,
        from,
        to,
        promotion,
      }: {
        id: string;
        from: string;
        to: string;
        promotion?: string;
      }) => {
        const game = games.get(id);
        if (!game || !game.started || game.result) return;
        const player = game.players.find((p) => p.socketId === socket.id);
        if (!player || player.color !== game.chess.turn()) return;
        applyMove(io, game, player, from, to, promotion);
      },
    );

    socket.on('resign', ({ id }: { id: string }) => {
      const game = games.get(id);
      const player = game?.players.find((p) => p.socketId === socket.id);
      if (!game || !player || game.result) return;
      finish(io, game, player.color === 'w' ? '0-1' : '1-0', 'resignation');
    });

    socket.on('draw:offer', ({ id }: { id: string }) => {
      const game = games.get(id);
      const player = game?.players.find((p) => p.socketId === socket.id);
      if (!game || !player || game.result) return;
      game.drawOfferBy = player.socketId;
      socket.to(id).emit('draw:offered', { by: player.username });
    });

    socket.on('draw:accept', ({ id }: { id: string }) => {
      const game = games.get(id);
      if (!game?.drawOfferBy || game.result) return;
      finish(io, game, '1/2-1/2', 'agreement');
    });

    socket.on('chat:send', ({ id, text }: { id: string; text?: string }) => {
      const game = games.get(id);
      const player = game?.players.find((p) => p.socketId === socket.id);
      const body = (text ?? '').trim().slice(0, 300);
      if (!game || !player || !body) return;
      io.to(id).emit('chat:message', { from: player.username, text: body });
    });

    socket.on('disconnect', () => {
      const i = queue.findIndex((q) => q.socket.id === socket.id);
      if (i >= 0) queue.splice(i, 1);
      for (const game of games.values()) {
        const player = game.players.find((p) => p.socketId === socket.id);
        if (player && game.started && !game.result) {
          finish(io, game, player.color === 'w' ? '0-1' : '1-0', 'abandonment');
        }
      }
    });
  });
}

function snapshot(game: LiveGame) {
  return {
    id: game.id,
    fen: game.chess.fen(),
    pgn: game.chess.pgn(),
    turn: game.chess.turn(),
    started: game.started,
    result: game.result,
    termination: game.termination,
    players: game.players.map((p) => ({
      socketId: p.socketId,
      username: p.username,
      color: p.color,
      timeLeft: p.timeLeft,
      rating: p.userId ? Math.round(findUserById(p.userId)?.rating.rating ?? 0) : null,
    })),
    clock: { white: game.players[0]?.timeLeft ?? 0, black: game.players[1]?.timeLeft ?? 0 },
  };
}

function startTimer(io: Server, game: LiveGame) {
  game.timer = setInterval(() => {
    if (!game.started || game.result) return;
    const turn = game.chess.turn();
    const player = game.players.find((p) => p.color === turn);
    if (!player) return;
    const now = Date.now();
    if (player.lastTick > 0)
      player.timeLeft = Math.max(0, player.timeLeft - (now - player.lastTick));
    player.lastTick = now;
    if (player.timeLeft === 0) {
      finish(io, game, turn === 'w' ? '0-1' : '1-0', 'timeout');
    } else {
      io.to(game.id).emit('clock', {
        white: game.players[0].timeLeft,
        black: game.players[1].timeLeft,
      });
    }
  }, 500);
}

function applyMove(
  io: Server,
  game: LiveGame,
  player: Player,
  from: string,
  to: string,
  promotion?: string,
) {
  let move;
  try {
    move = game.chess.move({ from, to, promotion });
  } catch {
    return;
  }
  if (!move) return;
  const now = Date.now();
  if (player.lastTick > 0) player.timeLeft = Math.max(0, player.timeLeft - (now - player.lastTick));
  player.timeLeft += game.timeControl.increment;
  player.lastTick = now;
  io.to(game.id).emit('game:move', {
    fen: game.chess.fen(),
    pgn: game.chess.pgn(),
    move: { from: move.from, to: move.to, san: move.san },
  });

  if (game.chess.isGameOver()) {
    if (game.chess.isCheckmate()) {
      finish(io, game, game.chess.turn() === 'w' ? '0-1' : '1-0', 'checkmate');
    } else {
      finish(io, game, '1/2-1/2', game.chess.isStalemate() ? 'stalemate' : 'draw');
    }
  }
}

function finish(io: Server, game: LiveGame, result: string, termination: string) {
  if (game.result) return;
  game.result = result;
  game.termination = termination;
  if (game.timer) clearInterval(game.timer);
  const record = {
    id: game.id,
    whiteId: game.players[0]?.userId ?? null,
    blackId: game.players[1]?.userId ?? null,
    whiteName: game.players[0]?.username ?? 'white',
    blackName: game.players[1]?.username ?? 'black',
    pgn: game.chess.pgn(),
    fen: game.chess.fen(),
    result,
    termination,
    rated: Boolean(game.players[0]?.userId && game.players[1]?.userId),
    createdAt: new Date().toISOString(),
  };
  db.games.push(record);

  if (record.rated) {
    const white = findUserById(record.whiteId!);
    const black = findUserById(record.blackId!);
    if (white && black) {
      const whiteScore = result === '1-0' ? 1 : result === '0-1' ? 0 : 0.5;
      const newWhite = updateRating(white.rating, [{ opponent: black.rating, score: whiteScore }]);
      const newBlack = updateRating(black.rating, [
        { opponent: white.rating, score: 1 - whiteScore },
      ]);
      white.rating = newWhite;
      black.rating = newBlack;
    }
  }
  persist();
  io.to(game.id).emit('game:end', { result, termination, pgn: record.pgn });
}

function pairPlayers(
  io: Server,
  a: { socket: Socket; minutes: number; increment: number },
  b: { socket: Socket; minutes: number; increment: number },
) {
  const id = randomBytes(4).toString('hex');
  const base = a.minutes * 60_000;
  const timeControl = { base, increment: a.increment * 1000 };
  const nameOf = (s: Socket) =>
    (s.data.user as { username?: string } | undefined)?.username ?? `guest-${s.id.slice(0, 5)}`;
  const game: LiveGame = {
    id,
    chess: new Chess(),
    players: [
      {
        socketId: a.socket.id,
        userId: (a.socket.data.user as { id?: string } | undefined)?.id ?? null,
        username: nameOf(a.socket),
        color: 'w',
        timeLeft: base,
        lastTick: Date.now(),
      },
      {
        socketId: b.socket.id,
        userId: (b.socket.data.user as { id?: string } | undefined)?.id ?? null,
        username: nameOf(b.socket),
        color: 'b',
        timeLeft: base,
        lastTick: 0,
      },
    ],
    timeControl,
    started: true,
    result: null,
    termination: null,
    timer: null,
    drawOfferBy: null,
  };
  games.set(id, game);
  void a.socket.join(id);
  void b.socket.join(id);
  io.to(id).emit('game:start', snapshot(game));
  startTimer(io, game);
}
