/* Inner pages: the header (always solid, hides while scrolling down), the menu, and the shared scroll loop. */
(() => {
  const { $, onScroll } = window.CM4, head = $('.head'); let lastY = scrollY;
  onScroll.push(() => { const y = scrollY; if (Math.abs(y - lastY) > 6) { head.classList.toggle('away', y > 240 && y > lastY); lastY = y; } });
  const menu = $('.menu'); $('.burger').addEventListener('click', () => menu.showModal()); $('.menu-x').addEventListener('click', () => menu.close()); menu.addEventListener('click', e => e.target.closest('a') && menu.close());
  let tick = false;
  const run = () => { tick = false; onScroll.forEach(f => f()); }, queue = () => { if (!tick) { tick = true; requestAnimationFrame(run); } };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); run();
})();
