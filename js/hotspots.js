// Art-screen hotspot controller. No-ops on pages without hotspots.
export function initHotspots() {
  const buttons = document.querySelectorAll('.hotspot');
  if (buttons.length === 0) return;
}
