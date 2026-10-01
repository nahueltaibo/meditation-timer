export const MIN_LEN = 1;
export const MAX_LEN = 180;

export const decrement = (len: number) => Math.max(MIN_LEN, len - (len > 10 ? 5 : 1));
export const increment = (len: number) => Math.min(MAX_LEN, len + (len >= 10 ? 5 : 1));
