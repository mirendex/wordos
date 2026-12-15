// the New Year look is on from 15 December to 10 January, both days included, by the device's own
// clock, and goes away by itself after that
export function isNewYear(d: Date): boolean {
  const day = d.getDate();
  if (d.getMonth() === 11) return day >= 15;
  if (d.getMonth() === 0) return day <= 10;
  return false;
}
