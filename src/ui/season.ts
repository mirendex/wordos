import { isNewYear } from '../lib/season';
import { setSnow } from './snow';
import { setTilt } from './tilt';

// puts the New Year look on the page when the date is in season: see src/styles/newyear.css
function apply(): void {
  const root = document.documentElement;
  // <html data-season="off"> keeps the everyday look all year, for pages the app is shown on
  const newYear = isNewYear(new Date()) && root.dataset.season !== 'off';
  root.classList.toggle('newyear', newYear);
  setSnow(newYear);
  setTilt(newYear);
  // on Android the launcher icon follows too, swapped once the app leaves the screen
  // (SeasonIconPlugin.java)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const P = (window as any).Capacitor && (window as any).Capacitor.Plugins;
  if (P && P.SeasonIcon) P.SeasonIcon.set({ newYear }).catch(() => {});
  // the browser's bar follows the desktop's colour, whichever look is on
  const desk = getComputedStyle(root).getPropertyValue('--desk').trim();
  if (desk) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', desk);
}

// the app can stay open for days, so the date is looked at again whenever it comes back to the
// screen and once an hour while it is on it
export function installSeason(): void {
  apply();
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) apply();
  });
  setInterval(apply, 60 * 60 * 1000);
}
