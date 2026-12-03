import { initReviewChapters } from './review-chapters.js';

document.documentElement.classList.add('is-work-review');
document.body.id = 'top';

const chapters = document.createElement('div');
chapters.id = 'review-chapters';
chapters.tabIndex = -1;
document.body.append(chapters);
initReviewChapters(chapters);

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const characters = new Set();

function makeCharacter(name, label, width, height) {
  const image = document.createElement('img');
  image.className = `review-character review-character--${name}`;
  image.alt = label;
  image.width = width;
  image.height = height;
  image.decoding = 'async';
  image.dataset.animation = `./media/character/${name}.webp`;
  image.dataset.still = `./media/character/${name}-still.webp`;
  image.src = image.dataset.still;
  characters.add(image);
  return image;
}

function playCharacter(image) {
  if (reducedMotion.matches || image.dataset.played === 'true') return;
  image.dataset.played = 'true';
  image.src = image.dataset.animation;
}

const characterObserver = new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting || reducedMotion.matches) continue;
    playCharacter(entry.target);
    observer.unobserve(entry.target);
  }
}, { threshold: .25 });

const finalActions = document.querySelector('#next .rc-actions');
if (finalActions) {
  const thanks = makeCharacter('heart-hd', 'KEXIN 的小女孩举手比心致谢', 736, 758);
  finalActions.before(thanks);
  characterObserver.observe(thanks);
}

function mountLibraryCharacter() {
  const portrait = document.querySelector('.library__portrait');
  if (!portrait) return;
  const intro = makeCharacter('say-hi', 'KEXIN 的小女孩挥手打招呼', 416, 560);
  portrait.append(intro);
  characterObserver.observe(intro);
}

const html = document.documentElement;
if (html.classList.contains('is-loading')) {
  const loader = new MutationObserver(() => {
    if (html.classList.contains('is-loading')) return;
    loader.disconnect();
    requestAnimationFrame(mountLibraryCharacter);
  });
  loader.observe(html, { attributes: true, attributeFilter: ['class'] });
} else {
  requestAnimationFrame(mountLibraryCharacter);
}

reducedMotion.addEventListener('change', (event) => {
  if (!event.matches) return;
  for (const character of characters) character.src = character.dataset.still;
});

const legacyLinks = new Map([
  ['pricing', 'review-chapters'],
  ['contact', 'next'],
]);
const reportDestinations = new Set([
  'top', 'library', 'personal-intro', 'directory', 'review-chapters', 'ecosystem', 'ecosystem-cycle', 'creator', 'creator-interview', 'creator-v2', 'creator-incentives', 'skills', 'image-template',
  'remake', 'autofill', 'ai-tab', 'exploration', 'inspiration', 'standards', 'coding', 'next', 'thanks',
]);

function resolveDestination(hash) {
  const name = hash.slice(1);
  return legacyLinks.get(name) || name;
}

function showChapter(id, animate) {
  const chapter = document.getElementById(id);
  if (!chapter) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior = animate && !reduceMotion ? 'smooth' : 'instant';
  const scrollToChapter = () => chapter.scrollIntoView({ behavior, block: 'start' });

  if (id === 'directory' || ((id === 'library' || id === 'personal-intro') && animate)) {
    // This section lives in the pinned story and uses its measured scroll anchor.
    import('./_nuxt/CeRC1V7Q.js').then(({ N: scrollToStoryAnchor }) => {
      requestAnimationFrame(() => {
        const hash = `#${id}`;
        if (location.hash === hash && !scrollToStoryAnchor(hash)) scrollToChapter();
      });
    }, scrollToChapter);
  } else {
    scrollToChapter();
  }
}

document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a[href]');
  if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const url = new URL(anchor.href, location.href);
  const isLocal = url.origin === location.origin && url.pathname === location.pathname;
  const id = isLocal ? resolveDestination(url.hash) : '';
  if (!reportDestinations.has(id)) return;

  event.preventDefault();
  const menu = document.querySelector('.app-nav__menu-button[aria-expanded="true"]');
  menu?.click();
  if (location.hash !== `#${id}`) history.pushState(history.state, '', `#${id}`);
  showChapter(id, true);
}, { capture: true });

window.addEventListener('popstate', () => {
  const id = resolveDestination(location.hash);
  if (reportDestinations.has(id)) showChapter(id, false);
});

const page = document.documentElement;
const firstDestination = resolveDestination(location.hash || page.dataset.place || '');
if (reportDestinations.has(firstDestination)) {
  // The story measures its scroll track during loading. Wait until that
  // measurement finishes before locating a chapter that follows the track.
  delete page.dataset.place;
  function openInitialChapter() {
    history.replaceState(history.state, '', `#${firstDestination}`);
    requestAnimationFrame(() => showChapter(firstDestination, false));
  }

  if (page.classList.contains('is-loading')) {
    const loadingState = new MutationObserver(() => {
      if (page.classList.contains('is-loading')) return;
      loadingState.disconnect();
      openInitialChapter();
    });
    loadingState.observe(page, { attributes: true, attributeFilter: ['class'] });
  } else {
    openInitialChapter();
  }
}
