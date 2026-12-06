export interface EngineLine {
  depth: number;
  cp: number | null;
  mate: number | null;
  pv: string[];
  multipv: number;
}

export type Resolver = (value: unknown) => void;

export interface QueueItem {
  commands: string[];
  resolve: Resolver;
  kind: 'bestmove' | 'info';
}
