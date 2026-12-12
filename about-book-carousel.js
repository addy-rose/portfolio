import { createBookScene } from './about-book-scene.js';

const BOOK_TURN_MS = 920;

export async function enhanceReading({ books, panel, track, pause, reducedMotion, reveal, dismiss }) {
  const stage = await createBookScene(books);
  const viewport = track.parentElement;
  const surface = document.createElement('div');
  surface.className = 'reading-stage';
  surface.append(stage.canvas);

  const initialBook = books.findIndex(book => book.cover.endsWith('/miyazakiworld.webp'));
  let position = books.length + Math.max(0, initialBook);
  let destination = position;
  let frame;
  const indexOf = position => (position % books.length + books.length) % books.length;
  const targets = books.map(book => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'reading-book-target';
    button.setAttribute('aria-label', 'Read a quote from ' + book.title);
    surface.append(button);
    return button;
  });

  function drawTargets() {
    const visible = stage.render(position, true);
    for (const [index, target] of targets.entries()) {
      const bounds = visible.get(index);
      const selected = index === indexOf(destination);
      target.hidden = !bounds || bounds.right - bounds.left < 2;
      target.tabIndex = selected ? 0 : -1;
      target.setAttribute('aria-pressed', String(selected));
      if (target.hidden) continue;
      target.style.left = bounds.left + '%';
      target.style.top = bounds.top + '%';
      target.style.width = bounds.right - bounds.left + '%';
      target.style.height = bounds.bottom - bounds.top + '%';
      target.style.zIndex = 4 - Math.round(bounds.distance);
      target.dataset.slot = bounds.slot;
    }
  }

  function resize() {
    const { clientWidth, clientHeight } = viewport;
    if (!clientWidth || !clientHeight) return;
    stage.resize(clientWidth, clientHeight);
    drawTargets();
  }

  function select(next, focus = false) {
    cancelAnimationFrame(frame);
    destination = next;
    const from = position;
    const start = performance.now();

    function finish() {
      position = destination = books.length + indexOf(next);
      surface.dataset.moving = 'false';
      drawTargets();
      const index = indexOf(next);
      if (focus) targets[index].focus({ preventScroll: true });
      reveal(books[index], true);
    }

    if (reducedMotion.matches || from === next) {
      finish();
      return;
    }

    surface.dataset.moving = 'true';
    function animate(time) {
      const elapsed = Math.min(1, (time - start) / BOOK_TURN_MS);
      if (elapsed >= 1 || reducedMotion.matches) {
        finish();
        return;
      }
      const progress = elapsed * elapsed * (3 - 2 * elapsed);
      position = from + (next - from) * progress;
      stage.render(position);
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  targets.forEach(target => target.addEventListener('click', () => {
    if (surface.dataset.moving === 'true') return;
    select(position + Number(target.dataset.slot));
  }));

  viewport.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      dismiss();
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    if (surface.dataset.moving === 'true') return;
    select(destination + (event.key === 'ArrowRight' ? 1 : -1), true);
  });

  panel.dataset.view = '3d';
  viewport.tabIndex = -1;
  track.replaceWith(surface);
  pause.hidden = true;
  resize();
  new ResizeObserver(resize).observe(viewport);
}
