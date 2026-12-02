// Art-screen hotspot controller. No-ops on pages without hotspots.
export function initHotspots() {
  const buttons = [...document.querySelectorAll('.hotspot')];
  if (buttons.length === 0) return;

  const panels = new Map(
    buttons.map((b) => [b, document.getElementById(b.dataset.target)]),
  );

  function closeAll() {
    for (const [button, panel] of panels) {
      button.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    }
  }

  function open(button) {
    const wasOpen = button.getAttribute('aria-expanded') === 'true';
    closeAll();
    if (wasOpen) return;
    button.setAttribute('aria-expanded', 'true');
    const panel = panels.get(button);
    if (panel) panel.hidden = false;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => open(button));
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const active = buttons.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (!active) return;
    closeAll();
    active.focus();
  });

  closeAll();
}
