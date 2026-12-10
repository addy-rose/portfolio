'use strict';

const modeControl = document.querySelector('.case-mode');
const overview = document.querySelector('#overview');
const outline = document.querySelector('.case-contents');
const quickRead = document.querySelector('.case-quick');
const fullStory = [...document.querySelectorAll('[data-full]')];
const outlineLinks = [...outline.querySelectorAll('nav a')];
const modeButtons = [...modeControl.querySelectorAll('button')];

modeControl.hidden = false;
outline.open = !matchMedia('(max-width: 720px)').matches;

function updateOutline() {
  const visibleLinks = outlineLinks.filter(link => !link.hidden);
  const active = visibleLinks.findLast(link => document.querySelector(link.hash).getBoundingClientRect().top < 145);
  visibleLinks.forEach(link => {
    if (link === (active || visibleLinks[0])) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

modeControl.addEventListener('click', event => {
  const button = event.target.closest('[data-mode]');
  if (!button) return;
  const isSummary = button.dataset.mode === 'summary';
  const previousTop = overview.getBoundingClientRect().top;
  modeButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
  fullStory.forEach(section => { section.hidden = isSummary; });
  quickRead.hidden = !isSummary;
  if (previousTop < -100) overview.scrollIntoView();
  updateOutline();
});

outline.addEventListener('click', event => {
  if (event.target.closest('a') && matchMedia('(max-width: 720px)').matches) outline.open = false;
});

window.addEventListener('scroll', updateOutline, { passive: true });
updateOutline();
