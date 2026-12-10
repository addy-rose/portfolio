const reading = [
  {
    title: 'The Design of Everyday Things', author: 'Don Norman', color: '#e6d9b8',
    quote: 'Two of the most important characteristics of good design are discoverability and understanding.',
    cover: "assets/about/books/everyday-things.webp"
  },
  {
    title: 'This Means This, This Means That', author: 'Sean Hall', color: '#dfcfd9',
    quote: 'The meaning of these three sentences may also change according to how the wider context is constructed.',
    cover: "assets/about/books/this-means-this.webp"
  },
  {
    title: 'A Pattern Language', author: 'Christopher Alexander and coauthors', color: '#cddbc6',
    quote: '…you can use this solution a million times over, without ever doing it the same way twice.',
    cover: "assets/about/books/pattern-language.webp"
  },
  {
    title: 'Miyazakiworld', author: 'Susan Napier', color: '#cbd9e2',
    quote: '…a narrative anchored within a larger whole that has both texture and specificity.',
    cover: "assets/about/books/miyazakiworld.webp"
  },
  {"title": "Emotional Design: Why We Love (or Hate) Everyday Things", "author": "Don Norman", "quote": "…everything you do has both a cognitive and an affective component—cognitive to assign meaning, affective to assign value.", "cover": "assets/about/books/emotional-design.webp"},
  {"title": "Microinteractions: Designing with Details", "author": "Dan Saffer", "quote": "The difference between a product we love and a product we just tolerate are often the microinteractions we have with it.", "cover": "assets/about/books/microinteractions.webp"}
];

const panel = document.querySelector('.reading-panel');
const track = panel.querySelector('.reading-track');
const quote = panel.querySelector('.reading-quote');
const pause = document.querySelector('.reading-pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let pinnedBook;

function reveal(book) {
  const line = document.createElement('p');
  const credit = document.createElement('cite');
  line.textContent = '“' + book.quote + '”';
  credit.textContent = book.author;
  quote.replaceChildren(line, credit);
  quote.dataset.visible = 'true';
  panel.dataset.quoteOpen = 'true';
}

function dismiss() {
  pinnedBook = undefined;
  quote.replaceChildren();
  quote.dataset.visible = 'false';
  panel.dataset.quoteOpen = 'false';
}

function makeRow(duplicate) {
  const group = document.createElement('div');
  group.className = 'reading-group';
  if (duplicate) group.setAttribute('aria-hidden', 'true');
  for (const book of reading) {
    const button = document.createElement('button');
    const cover = document.createElement('img');
    button.type = 'button';
    button.className = 'reading-book';
    button.setAttribute('aria-label', 'Read a quote from ' + book.title);
    if (duplicate) button.tabIndex = -1;
    cover.src = book.cover;
    cover.alt = '';
    cover.decoding = 'async';
    button.append(cover);
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') reveal(book);
    });
    button.addEventListener('focus', () => reveal(book));
    button.addEventListener('pointerdown', event => {
      if (duplicate) event.preventDefault();
    });
    button.addEventListener('click', () => {
      if (pinnedBook === book) {
        dismiss();
      } else {
        pinnedBook = book;
        reveal(book);
      }
    });
    group.append(button);
  }
  return group;
}

track.append(makeRow(false), makeRow(true));

function setPaused(value) {
  panel.dataset.paused = String(value);
  pause.textContent = value ? 'Play' : 'Pause';
  pause.setAttribute('aria-label', value ? 'Play carousel animation' : 'Pause carousel animation');
}

setPaused(reduced.matches);
reduced.addEventListener('change', event => {
  delete panel.dataset.motionOverride;
  setPaused(event.matches);
});

pause.addEventListener('click', () => {
  const resume = panel.dataset.paused === 'true';
  if (resume && reduced.matches) panel.dataset.motionOverride = 'true';
  dismiss();
  setPaused(!resume);
});
panel.addEventListener('pointerleave', () => {
  if (!pinnedBook && !panel.contains(document.activeElement)) dismiss();
});
panel.addEventListener('focusout', event => {
  if (!pinnedBook && !panel.contains(event.relatedTarget)) dismiss();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dismiss();
});
document.addEventListener('pointerdown', event => {
  if (pinnedBook && !panel.contains(event.target)) dismiss();
});
