export function nextOrder(prev?: number, next?: number) {
  if (prev === undefined && next === undefined) return 1000;
  if (prev !== undefined && next === undefined) return prev + 1000;
  if (prev === undefined && next !== undefined) return next / 2;
  return (prev! + next!) / 2;
}