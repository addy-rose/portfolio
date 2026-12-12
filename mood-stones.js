'use strict';

const moodDemo = document.querySelector('[data-mood-prototype]');
if (moodDemo) {
  const moods = ['Overjoyed', 'Happy', 'Neutral', 'Unhappy', 'Gloomy'];
  const finishes = { soft: 'Soft Edges', outline: 'Ink Outline', planes: 'Color Planes', gloss: 'Soft Gloss' };
  const entries = ['Unhappy', 'Neutral'];
  let screen = 'home';
  let appearanceReturn = 'home';
  let mood = '';
  let finish = 'soft';
  let theme = 'light';
  let settling = false;
  let reflection = '';

  const button = (label, action, extra = '') =>
    `<button type="button" data-mood-action="${action}" ${extra}>${label}</button>`;
  const primary = (label, action, extra = '') => button(label, action, `class="mood-primary" ${extra}`);
  const secondary = (label, action) => button(label, action, 'class="mood-secondary"');
  const actions = (...items) => `<div class="mood-check-actions">${items.join('')}</div>`;
  const stone = (name, width, style = finish) =>
    `<img src="assets/mood-stones/${style}-${name.toLowerCase()}.svg" alt="" style="--stone-width:${width}px">`;

  function stack(stones, animate = false) {
    const base = stones.length > 4 ? 160 : 190;
    const step = stones.length > 4 ? 17 : 33;
    return `<div class="mood-stage"><div class="mood-stone-stack"${animate ? ' data-settling' : ''}
      role="img" aria-label="${stones.join(', ')} stacked from bottom to top">
      ${stones.map((name, index) => stone(name, base - index * step)).join('')}
    </div></div>`;
  }

  const screens = {
    home: () => `<h3 id="mood-screen-title">How are you feeling today?</h3>
      <p>Choose a mood and add a stone to your week.</p>${stack(['Overjoyed', 'Happy', 'Neutral'])}
      ${actions(primary('Start check-in', 'check'), secondary('View weekly report', 'report'), button('Style & appearance', 'appearance'))}`,
    check: () => `<h3 id="mood-screen-title">Choose a mood</h3>
      <p>${mood || 'Pick the stone that feels like today.'}</p>
      <div class="mood-stage">${mood ? stone(mood, 170) : '<span>Choose a stone below</span>'}</div>
      <div class="mood-choice-row" role="group" aria-label="Mood">${moods.map(name =>
        button(stone(name, 42) + name, `mood:${name}`, `aria-pressed="${mood === name}"`)).join('')}</div>
      ${actions(primary('Save check-in', 'save', mood ? '' : 'disabled'), button('Style & appearance', 'appearance'))}`,
    saved: () => `<h3 id="mood-screen-title">Check-in saved</h3>
      <p>Your ${mood.toLowerCase()} stone is on the stack.</p>${stack(entries.slice(-7), settling)}
      ${actions(primary('View weekly report', 'report'), secondary(reflection ? 'View reflection' : 'Write a reflection', 'journal'), button('Done with check-in', 'home'))}`,
    report: () => {
      const recent = entries.slice(-7);
      return `<h3 id="mood-screen-title">Your week</h3><p>The demo starts with two sample check-ins.</p>${stack(recent)}
        <dl class="mood-report-count" aria-label="Check-ins by mood">${moods.map(name =>
          `<div><dt>${name}</dt><dd>${recent.filter(item => item === name).length}</dd></div>`).join('')}</dl>
        ${actions(primary('Add a check-in', 'check'), button('Customize stones', 'appearance'))}`;
    },
    appearance: () => `<h3 id="mood-screen-title">Style & appearance</h3>
      ${stack([mood || 'Happy'], false)}
      <div class="mood-finish-grid" role="group" aria-label="Stone finish">${Object.entries(finishes).map(([key, label]) =>
        button(label, `finish:${key}`, `aria-pressed="${key === finish}"`)).join('')}</div>
      <div class="mood-appearance-row" role="group" aria-label="Appearance">
        ${button('Light', 'theme:light', `aria-pressed="${theme === 'light'}"`)}
        ${button('Dark', 'theme:dark', `aria-pressed="${theme === 'dark'}"`)}
      </div>${actions(primary('Done choosing', 'back'))}`,
    journal: () => `<h3 id="mood-screen-title">Write a reflection</h3>
      <p>What would you like to remember about today?</p>
      <form data-mood-journal>
        <textarea class="mood-entry" aria-label="Reflection" maxlength="500" required></textarea>
        ${actions('<button class="mood-primary" type="submit">Save reflection</button>', button('Skip reflection', 'saved'))}
      </form>`,
    reflected: () => `<h3 id="mood-screen-title">Reflection complete</h3>
      <p>Your check-in is on the stack.</p>${actions(primary('View weekly report', 'report'), button('Done with check-in', 'home'))}`
  };

  function render(focusAction) {
    moodDemo.dataset.theme = theme;
    moodDemo.innerHTML = `<div class="mood-phone-top"><span>Mood Stones</span>${screen === 'home' ? '' :
      button('Done', 'home', 'aria-label="Exit check-in"')}</div><div class="mood-content">${screens[screen]()}</div>`;
    if (screen === 'journal') moodDemo.querySelector('textarea').value = reflection;
    if (focusAction) {
      const active = Array.from(moodDemo.querySelectorAll('[data-mood-action]')).find(node => node.dataset.moodAction === focusAction);
      const title = moodDemo.querySelector('#mood-screen-title');
      title.tabIndex = -1;
      (active || title).focus({ preventScroll: true });
    }
    settling = false;
  }

  moodDemo.addEventListener('click', event => {
    const control = event.target.closest('[data-mood-action]');
    if (!control || control.disabled) return;
    const action = control.dataset.moodAction;
    const [kind, value] = action.split(':');
    if (kind === 'mood') mood = value;
    else if (kind === 'finish') finish = value;
    else if (kind === 'theme') theme = value;
    else if (action === 'appearance') {
      appearanceReturn = screen;
      screen = action;
    } else if (action === 'back') screen = appearanceReturn;
    else if (action === 'save') {
      if (!mood) return;
      entries.push(mood);
      reflection = '';
      screen = 'saved';
      settling = true;
    } else {
      if (action === 'check') mood = '';
      screen = action;
    }
    render(action);
  });
  moodDemo.addEventListener('submit', event => {
    if (!event.target.matches('[data-mood-journal]')) return;
    event.preventDefault();
    const note = event.target.querySelector('textarea').value.trim();
    if (!note) return;
    reflection = note;
    screen = 'reflected';
    render('report');
  });
  render();
}
