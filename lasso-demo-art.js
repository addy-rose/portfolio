'use strict';
(() => {
const screens = {
  login: [1,0,5,[["Sign in","home",121,481,232,46],["Use demo account","demo",105,534,262,44]]],
  demo: [1,1,5,[["Sign in","home",121,481,232,46],["Clear demo details","login",105,534,262,44]]],
  home: [1,2,5,[["Open menu","menu",371,92,44,44],["Contribute a photo","prepare",121,395,232,46],["Home","home",114,860,117,52],["Contributions","history",242,860,117,52]]],
  menu: [1,3,5,[["Close menu","back",372,125,44,44],["Home","home",146,189,270,57],["Contributions","history",146,252,270,57],["Dark mode","toggleDarkMode",146,405,270,44]]],
  prepare: [1,4,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Open camera","opening",121,811,232,46],["Choose an existing photo","existing",105,861,262,44]]],
  opening: [2,0,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Choose an existing photo","existing",105,696,262,44]]],
  camera: [2,1,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Library","existing",78,823,85,77],["Shutter","capture",191,817,91,89],["Help","unavailable",310,823,85,77]]],
  captured: [2,2,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Library","existing",78,823,85,77],["Shutter","capture",191,817,91,89],["Help","unavailable",310,823,85,77]]],
  photo: [2,3,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Hard to see the container?","dark",60,599,353,58],["Use this photo","material",121,811,232,46],["Retake photo","camera",105,861,262,44]]],
  existing: [2,4,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Use selected photo","material",121,811,232,46],["Choose a different photo","existing",105,861,262,44]]],
  unavailable: [3,0,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Photo checklist","prepare",60,418,353,75],["Choose an existing photo","existing",121,811,232,46],["Try camera again","opening",105,861,262,44]]],
  dark: [3,1,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Retake photo","camera",121,811,232,46],["Choose an existing photo","existing",105,861,262,44]]],
  material: [3,2,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["PET plastic","material:PET plastic",60,272,353,66],["HDPE plastic","material:HDPE plastic",60,338,353,66],["Glass","material:Glass",60,405,353,66],["Aluminum","material:Aluminum",60,471,353,66],["Steel / tin","material:Steel / tin",60,538,353,66],["Unknown / other","material:Unknown / other",60,604,353,66],["Need help choosing?","guide",60,690,353,38],["Continue","review",121,859,232,46]]],
  selected: [3,3,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["PET plastic","material:PET plastic",60,272,353,66],["HDPE plastic","material:HDPE plastic",60,338,353,66],["Glass","material:Glass",60,405,353,66],["Aluminum","material:Aluminum",60,471,353,66],["Steel / tin","material:Steel / tin",60,538,353,66],["Unknown / other","material:Unknown / other",60,604,353,66],["Need help choosing?","guide",60,690,353,38],["Continue","review",121,859,232,46]]],
  guide: [3,4,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["PET plastic","material:PET plastic",60,272,353,66],["HDPE plastic","material:HDPE plastic",60,338,353,66],["Glass","material:Glass",60,405,353,66],["Aluminum","material:Aluminum",60,471,353,66],["Steel / tin","material:Steel / tin",60,538,353,66],["Unknown / other","material:Unknown / other",60,604,353,66],["Continue","review",121,811,232,46],["Back to material choices","material",105,861,262,44]]],
  review: [4,0,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Material: PET plastic","material",60,530,353,38],["Submit contribution","submit",121,811,232,46],["Replace photo","prepare",105,861,262,44]]],
  upload: [4,1,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Simulate upload failure","fail",105,861,262,44]]],
  finishing: [4,2,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Simulate upload failure","fail",105,861,262,44]]],
  success: [4,3,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Contribute another photo","prepare",121,811,232,46],["View contributions","history",105,861,262,44]]],
  fail: [4,4,5,[["Go back","back",58,92,44,44],["Close contribution","home",371,92,44,44],["Retry upload","retry",121,811,232,46],["Back to review","review",105,861,262,44]]],
  history: [5,0,5,[["Open menu","menu",371,92,44,44],["Contribute another photo","prepare",121,748,232,46],["Home","home",114,865,117,52],["Contributions","history",242,865,117,52],["Lasso Loop home","home",58,96,76,36],["Water bottle","detail",62,601,349,58],["Used plastic bottle","earlier",62,665,349,58]]],
  detail: [5,1,5,[["Go back","back",58,92,44,44],["Edit material label","edit",121,811,232,46],["Delete photo","deleting",105,861,262,44]]],
  edit: [5,2,5,[["Go back","back",58,92,44,44],["PET plastic","material:PET plastic",60,276,353,66],["HDPE plastic","material:HDPE plastic",60,342,353,66],["Glass","material:Glass",60,409,353,66],["Aluminum","material:Aluminum",60,475,353,66],["Steel / tin","material:Steel / tin",60,542,353,66],["Unknown / other","material:Unknown / other",60,608,353,66],["Save changes","save",121,811,232,46],["Keep current label","detail",105,861,262,44]]],
  editSelected: [5,3,5,[["Go back","back",58,92,44,44],["PET plastic","material:PET plastic",60,276,353,66],["HDPE plastic","material:HDPE plastic",60,342,353,66],["Glass","material:Glass",60,409,353,66],["Aluminum","material:Aluminum",60,475,353,66],["Steel / tin","material:Steel / tin",60,542,353,66],["Unknown / other","material:Unknown / other",60,608,353,66],["Save changes","save",121,811,232,46],["Keep current label","detail",105,861,262,44]]],
  saved: [5,4,5,[["Go back","back",58,92,44,44],["Back to contributions","history",121,811,232,46],["Contribute another photo","prepare",105,861,262,44]]],
  updatedHistory: [6,0,5,[["Go back","back",58,92,44,44],["Open menu","menu",371,92,44,44],["Contribute another photo","prepare",121,774,232,46],["Home","home",114,860,117,52],["Contributions","history",242,860,117,52],["Water bottle","detail",62,562,349,58],["Used plastic bottle","earlier",62,627,349,58],["Empty glass bottle","glass",62,691,349,58]]],
  deleting: [6,1,5,[["Go back","back",58,92,44,44],["Delete photo","confirmDelete",121,811,232,46],["Keep contribution","detail",105,861,262,44]]],
  deleted: [6,2,5,[["Go back","back",58,92,44,44],["Open menu","menu",371,92,44,44],["Contribute another photo","prepare",121,741,232,46],["Home","home",114,860,117,52],["Contributions","history",242,860,117,52],["Used plastic bottle","earlier",62,594,349,58],["Empty glass bottle","glass",62,659,349,58]]],
  earlier: [6,3,5,[["Go back","back",58,92,44,44],["Back to contributions","history",121,859,232,46]]],
  glass: [6,4,5,[["Go back","back",58,92,44,44],["Back to contributions","history",121,859,232,46]]]
};

// Each tile uses the coordinates of its 474 × 950 Figma mockup.
const labelOverlays = {
  review: [[75, 538, 307, 22], '#eeede8', '#2c352d', 'Material: ', 'PET plastic'],
  success: [[93, 622, 250, 22], '#f5f7cc', '#354226', '', 'PET plastic'],
  fail: [[93, 562, 250, 22], '#fce8e6', '#49231f', '', 'PET plastic'],
  detail: [[93, 508, 250, 22], '#f5f7cc', '#354226', '', 'PET plastic'],
  edit: [[93, 238, 250, 22], '#f5f7cc', '#354226', 'Current label: ', 'PET plastic'],
  saved: [[93, 588, 250, 22], '#f7f5dd', '#3f3822', '', 'Unknown / other'],
  deleting: [[93, 532, 250, 22], '#f5f7cc', '#354226', '', 'PET plastic'],
  updatedHistory: [[127, 591, 230, 21], '#f5f5f5', '#202820', '', 'PET plastic', ' · Updated today']
};

function position(element, [x, y, width, height]) {
  element.style.left = `${100 * x / 474}%`;
  element.style.top = `${100 * y / 950}%`;
  element.style.width = `${100 * width / 474}%`;
  element.style.height = `${100 * height / 950}%`;
}

const contributionScreens = new Set(['history', 'updatedHistory', 'deleted']);
const contributionViews = { overview: 'Overview', breakdown: 'Breakdown', journey: 'Journey' };
const contributionActions = new Set(['detail', 'earlier', 'glass']);
const exportedContributionControls = [
  ['Open menu', 'menu', 371, 92, 44, 44],
  ['Home', 'home', 114, 860, 117, 62],
  ['Contributions', 'history', 237, 860, 126, 62],
  ['Lasso Loop home', 'home', 58, 96, 76, 36]
];

function sampleContributions(demo, range) {
  const records = [
    { name: 'Water bottle', material: demo.savedLabel, date: 'Dec 4', action: 'detail' },
    { name: 'Used plastic bottle', material: 'PET plastic', date: 'Nov 30', action: 'earlier' }
  ];
  if (demo.deleted) records.shift();
  if (range === 'all') {
    records.push({ name: 'Empty glass bottle', material: 'Glass', date: 'Oct 29', action: 'glass' });
  }
  return records;
}

function addContributionViews(frame, host, demo, defaultRange, exportedView) {
  const range = demo.contributionRange || defaultRange;
  const tabs = document.createElement('div');
  tabs.className = 'figma-contribution-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', 'Contributions views');
  for (const [view, label] of Object.entries(contributionViews)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.dataset.contributionView = view;
    button.setAttribute('aria-pressed', String(view === demo.contributionView));
    button.addEventListener('click', () => {
      demo.contributionView = view;
      renderFrame(host, demo);
      host.querySelector(`[data-contribution-view="${view}"]`).focus({ preventScroll: true });
    });
    tabs.append(button);
  }

  frame.append(tabs);
  if (exportedView === 'journey') return false;

  const filter = document.createElement('select');
  filter.className = 'figma-contribution-range';
  filter.setAttribute('aria-label', 'Contribution date range');
  filter.add(new Option('Past 7 days', 'week'));
  filter.add(new Option('All time', 'all'));
  filter.value = range;
  filter.addEventListener('change', () => {
    demo.contributionRange = filter.value;
    renderFrame(host, demo);
    host.querySelector('.figma-contribution-range').focus({ preventScroll: true });
  });
  frame.append(filter);
  if (exportedView) return false;

  if (demo.contributionView === 'overview' && range === defaultRange) return false;

  const records = sampleContributions(demo, range);
  const panel = document.createElement('div');
  panel.className = 'figma-contribution-panel';
  panel.setAttribute('aria-live', 'polite');
  const title = document.createElement('h3');
  title.className = 'figma-panel-title';
  const list = document.createElement('ul');
  list.className = 'figma-contribution-list';
  title.textContent = `${records.length} photos contributed`;
  for (const record of records) {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = record.name;
    button.dataset.svgAction = record.action;
    const details = document.createElement('small');
    details.textContent = `${record.material} · ${record.date}`;
    row.append(button, details);
    list.append(row);
  }
  panel.append(title, list);
  frame.append(panel);
  return true;
}

function renderFrame(host, demo) {
  const key = demo.state;
  const previousControl = host.contains(document.activeElement) ? document.activeElement.dataset.svgAction : null;
  const artwork = key === 'material' && demo.material === 'PET plastic' ? 'selected' :
    key === 'edit' && demo.editLabel === 'Unknown / other' ? 'editSelected' : key;
  const [sprite, tile, tiles, controls] = screens[artwork];
  const isContributionScreen = contributionScreens.has(key);
  const defaultRange = key === 'history' ? 'week' : 'all';
  const exportedView = isContributionScreen && demo.contributionView !== 'overview'
    ? demo.contributionView
    : null;
  const frame = document.createElement('div');
  frame.className = 'figma-demo-frame';
  frame.dataset.theme = demo.darkMode ? 'dark' : 'light';
  const variant = demo.darkMode ? 'dark' : 'screens';
  frame.style.backgroundImage = `url("assets/lasso-case/demo-${variant}-${sprite}.webp")`;
  frame.style.backgroundSize = `${tiles * 100}% 100%`;
  frame.style.backgroundPositionX = `${tiles > 1 ? tile * 100 / (tiles - 1) : 0}%`;
  if (exportedView) {
    const range = demo.contributionRange || defaultRange;
    const view = exportedView === 'breakdown' ? `breakdown-${range}` : 'journey';
    frame.classList.add('figma-exported-contribution');
    frame.style.backgroundImage = `url("assets/lasso-case/contributions/${view}-${frame.dataset.theme}@2x.png")`;
    frame.style.backgroundSize = '100% 100%';
    frame.style.backgroundPositionX = '0';
  }
  frame.setAttribute('role', 'group');
  frame.setAttribute('aria-label', `Lasso Loop: ${exportedView ? contributionViews[exportedView] : key}`);
  if (exportedView) {
    const description = document.createElement('span');
    description.className = 'figma-screen-description';
    description.textContent = exportedView === 'breakdown'
      ? 'Material breakdown showing the number of plastic, glass, and metal contributions.'
      : 'How closed-loop recycling works: collect used containers, sort and process materials, then make new products.';
    frame.append(description);
  }

  const label = labelOverlays[key];
  if (label && !exportedView) {
    const [bounds, lightColor, darkColor, prefix, original, suffix = ''] = label;
    const material = ['review', 'success', 'fail'].includes(key) ? demo.material : demo.savedLabel;
    if (material && material !== original) {
      const text = document.createElement('span');
      text.className = 'figma-demo-label';
      text.style.background = demo.darkMode ? darkColor : lightColor;
      text.textContent = prefix + material + suffix;
      position(text, bounds);
      frame.append(text);
    }
  }

  const showContributionPanel = isContributionScreen &&
    addContributionViews(frame, host, demo, defaultRange, exportedView);

  for (const [label, action, ...bounds] of exportedView ? exportedContributionControls : controls) {
    if (showContributionPanel && contributionActions.has(action)) continue;
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'figma-demo-control';
    control.dataset.svgAction = action;
    control.setAttribute('aria-label', label);
    position(control, bounds);
    if (action === 'toggleDarkMode') {
      control.setAttribute('role', 'switch');
      control.setAttribute('aria-checked', String(demo.darkMode));
    }
    if (action.startsWith('material:')) {
      const editing = key === 'edit' || key === 'editSelected';
      const selected = (editing ? demo.editLabel : demo.material) === label;
      const drawn = label === (artwork === 'editSelected' ? 'Unknown / other' : 'PET plastic') &&
        ['guide', 'selected', 'edit', 'editSelected'].includes(artwork);
      control.setAttribute('role', 'radio');
      control.setAttribute('aria-checked', String(selected));
      if (selected !== drawn && (demo.material || editing)) {
        const radio = document.createElement('span');
        radio.className = selected ? 'figma-demo-radio is-selected' : 'figma-demo-radio';
        radio.setAttribute('aria-hidden', 'true');
        control.append(radio);
      }
    }
    control.disabled = (label === 'Sign in' && key === 'login') ||
      (label === 'Continue' && !demo.material) ||
      (label === 'Save changes' && (!demo.editLabel || demo.editLabel === demo.savedLabel));
    if (!control.disabled && ((label === 'Continue' && artwork === 'material') ||
        (label === 'Save changes' && artwork === 'edit'))) {
      control.classList.add('figma-demo-enabled');
      control.textContent = label;
    }
    frame.append(control);
  }
  host.replaceChildren(frame);
  if (previousControl === 'toggleDarkMode' || previousControl?.startsWith('material:')) {
    Array.from(frame.querySelectorAll('[data-svg-action]'))
      .find(control => control.dataset.svgAction === previousControl)
      ?.focus({preventScroll: true});
  }
}
window.LassoDemoArt = renderFrame;
})();
