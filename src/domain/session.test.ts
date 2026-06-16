import { createShellSessionSnapshot } from './session';

describe('createShellSessionSnapshot', () => {
  it('returns the initial idle shell session', () => {
    expect(createShellSessionSnapshot()).toEqual({
      status: 'idle',
    });
  });
});