// TEMPORARY: the [ and ] keys change the walk speed, and a label shows it. Delete this file when Jess picks a speed.
const SPEED_CHANGE = 0.5; // in tiles for each second
const SPEED_LIMITS = { min: 1, max: 20 };

export function addSpeedKeys(startSpeed: number, onChange: (speed: number) => void): void {
  let speed = startSpeed;

  const label = document.createElement('div');
  label.style.cssText = 'position:fixed; left:12px; top:12px; font:16px sans-serif; color:#fff';
  document.body.appendChild(label);
  const showSpeed = () => (label.textContent = `Speed: ${speed.toFixed(1)} tiles a second  [ slower  ] faster`);
  showSpeed();

  window.addEventListener('keydown', (event) => {
    if (event.code !== 'BracketLeft' && event.code !== 'BracketRight') return;
    const change = event.code === 'BracketRight' ? SPEED_CHANGE : -SPEED_CHANGE;
    speed = Math.min(Math.max(speed + change, SPEED_LIMITS.min), SPEED_LIMITS.max);
    onChange(speed);
    showSpeed();
  });
}
