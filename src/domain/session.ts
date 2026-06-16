export type SessionStatus = 'idle';

export interface SessionSnapshot {
  status: SessionStatus;
}

export function createShellSessionSnapshot(): SessionSnapshot {
  return {
    status: 'idle',
  };
}