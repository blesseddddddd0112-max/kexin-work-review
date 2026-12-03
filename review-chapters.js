const documentUrl = 'https://bytedance.larkoffice.com/wiki/Y2XGwribLiRegqkauonc9vqbnue';
const documentLink = `<a class="report-document-link" href="${documentUrl}" target="_blank" rel="noopener noreferrer">查看完整述职 <span aria-hidden="true">↗</span></a>`;

const supply = [
  { id: 'creator', name: '作者助手 V1.0', image: 'category-preview/creator-v1', copy: '把灵感推荐、模板诊断和投稿答疑放进作者助手，让作者从手头的任务开始。' },
  { id: 'creator-interview', name: '用户访谈', copy: '访谈 3 位作者后，我们把「挑方向」和「开始做」拆成两个阶段。' },
  { id: 'creator-v2', name: '作者助手 V2.0', image: 'category-preview/creator-v2', copy: '先用热点榜单帮作者挑方向，再把参考视频、提示词和推荐模型带入创作页。' },
  { id: 'creator-incentives', name: 'AI 积分返还', image: 'author-supply/creator-incentives-figma', still: 'author-supply/creator-incentives-figma', copy: '把累计返还、当前进度和下一档门槛放在一起，让作者看清投入后的回报。' },
];

const creation = [
  { id: 'image-template', name: '图模板', image: 'category-preview/image-template', copy: '补齐静图和 Live 导出，让作者按作品需要选择保存方式。多张图也可以逐张调整和保存。' },
  { id: 'remake', name: '拍同款', image: 'category-preview/remake', copy: '拍完自动填回当前片段，可以接着拍下一段。只想配音时，可以关掉摄像头继续录。' },
  { id: 'autofill', name: '基础模板', image: 'category-preview/autofill', copy: '按片段要求填空位，补选时保留已选素材。填好后还可以换素材、拖动顺序或撤销。' },
];

function artwork(path, alt, still = `${path}-still`) {
  return `<img src="/kexin-work-review/media/${still}.webp" data-motion="/kexin-work-review/media/${path}.webp" alt="${alt}" decoding="async">`;
}

function spread(id, title, copy, media) {
  return `<section id="${id}" class="report-spread" aria-labelledby="${id}-title">
    <div class="report-spread__media">${media}</div>
    <div class="report-spread__copy"><h2 id="${id}-title">${title}</h2><p>${copy}</p></div>
  </section>`;
}

function divider(first, second) {
  return `<section class="report-divider"><h2><span>→ ${first}</span><span>${second}</span></h2></section>`;
}

function projectDeck(id, title, cases) {
  return `<section class="report-deck report-deck--${id}" aria-labelledby="${id}-title">
    <div class="report-deck__track">
      ${cases.map(({ id }) => `<div id="${id}" class="report-deck__marker"></div>`).join('')}
    </div>
    <div class="report-deck__stage">
      <div class="report-spread__media">
        ${cases.map(({ name, image, still }, index) => `<figure class="report-deck__figure"${index ? ' hidden' : ''}>
          ${image ? artwork(image, `${name}的项目演示`, still) : `
            <div class="report-interview" aria-label="访谈发现">
              <p><strong>挑方向</strong><span>先看什么在热、哪个适合自己做。</span></p>
              <p><strong>开始做</strong><span>参考视频、提示词和模型要跟着带进创作页。</span></p>
            </div>`}
        </figure>`).join('')}
      </div>
      <div class="report-spread__copy">
        <h2 id="${id}-title">${title}</h2>
        <ol class="report-deck__progress">
          ${cases.map(({ id, name, copy }, index) => `<li>
            <a href="#${id}"${index ? '' : ' aria-current="step"'}>${name}</a>
            <div class="report-deck__description"${index ? ' inert' : ''}><p>${copy}</p></div>
          </li>`).join('')}
        </ol>
        ${documentLink}
      </div>
    </div>
  </section>`;
}

function closing() {
  return `<section id="next" class="rc-next" aria-labelledby="rc-next-heading">
    <div class="rc-next-inner">
      <p class="rc-label">下一步</p>
      <h2 id="rc-next-heading">看用户<br>走通了哪一步</h2>
      <p>跟进灵感到投稿、安装 Skill 到有效使用，把关键交互的验证提前到评审。</p>
      <p id="thanks" class="rc-thanks">感谢吴頔哥给我的方向与信任，感谢泽乾在业务上的帮助，也谢谢一起做项目的伙伴们。</p>
      <div class="rc-actions"><a href="#top">回到顶部</a>${documentLink}</div>
    </div>
  </section>`;
}

function connectScrollMotion(root, preference) {
  const scenes = [...root.querySelectorAll('.report-spread, .report-deck__stage')];
  const transitions = [...root.querySelectorAll('.report-divider')].map(divider => ({
    divider,
    deck: divider.nextElementSibling,
  }));
  const decks = [...root.querySelectorAll('.report-deck')].map(deck => ({
    markers: [...deck.querySelectorAll('.report-deck__marker')],
    links: [...deck.querySelectorAll('.report-deck__progress a')],
    figures: [...deck.querySelectorAll('.report-deck__figure')],
    copy: [...deck.querySelectorAll('.report-deck__description')],
    hoverList: deck.querySelector('.report-deck--supply .report-deck__progress'),
    hovered: null,
    current: 0,
    animations: [],
  }));

  function selectCase(deck, current, animate) {
    const previous = deck.current;
    const outgoing = deck.figures[previous];
    const direction = Math.sign(current - previous);
    deck.animations.forEach(animation => animation.cancel());
    deck.current = current;
    deck.links.forEach((link, index) => {
      const active = index === current;
      const leaving = animate && index === previous;
      if (active) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
      const figure = deck.figures[index];
      figure.hidden = !active && !leaving;
      figure.classList.toggle('is-leaving', leaving);
      figure.toggleAttribute('inert', !active);
      deck.copy[index].toggleAttribute('inert', !active);
    });
    if (!animate) return;

    const easing = 'cubic-bezier(.22, 1, .36, 1)';
    const incoming = deck.figures[current].animate(
      [{ opacity: 0, transform: `translateY(${direction * 20}px) scale(.985)` },
        { opacity: 1, transform: 'none' }], { duration: 360, easing });
    const exit = outgoing.animate(
      [{ opacity: 1, transform: 'none' },
        { opacity: 0, transform: `translateY(${direction * -12}px) scale(.99)` }], { duration: 230, easing });
    const text = deck.copy[current].animate(
      [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
      { duration: 290, easing });
    exit.onfinish = () => {
      outgoing.hidden = true;
      outgoing.classList.remove('is-leaving');
    };
    deck.animations = [incoming, exit, text];
  }

  const clamp = value => Math.max(0, Math.min(1, value));
  function update() {
    const height = innerHeight;
    const switchLine = Math.min(height * .2, 144);
    const animate = !preference.matches;
    for (const scene of scenes) {
      const top = scene.getBoundingClientRect().top;
      const entry = animate ? clamp((height * .92 - top) / (height * .65)) : 1;
      scene.style.setProperty('--report-entry', entry);
    }
    for (const { divider, deck } of transitions) {
      const top = deck.getBoundingClientRect().top;
      const start = height * .66;
      const end = height * .08;
      const progress = animate ? clamp((start - top) / (start - end)) : Number(top <= 0);
      const bulge = progress ** 1.6;
      const fade = clamp((progress - .24) / .76);
      divider.style.setProperty('--handoff-opacity', 1 - fade * fade * (3 - 2 * fade));
      divider.style.setProperty('--handoff-scale', 1 + bulge * 1.25);
      divider.style.setProperty('--handoff-tilt', `${-18 * bulge}deg`);
      divider.style.setProperty('--handoff-blur', `${bulge * 17}px`);
      divider.classList.toggle('is-bending', bulge > .12 && progress < 1);
      divider.classList.toggle('is-past', progress === 1);
    }
    for (const deck of decks) {
      const positions = deck.markers.map(marker => marker.getBoundingClientRect().top);
      const current = deck.hovered ?? Math.max(0, positions.findLastIndex(top => top <= switchLine));
      if (deck.current !== current) selectCase(deck, current, animate);
      const next = positions[current + 1];
      const length = next == null ? height * .65 : next - positions[current];
      const progress = deck.hovered === null ? clamp((switchLine - positions[current]) / Math.max(1, length)) : 1;
      deck.links[current].parentElement.style.setProperty('--case-progress', `${progress * 100}%`);
    }
  }

  let pending = false;
  function queueUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      update();
    });
  }

  for (const deck of decks) {
    deck.hoverList?.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const link = event.target.closest('li')?.querySelector('a');
      const index = deck.links.indexOf(link);
      if (index < 0 || index === deck.current) return;
      deck.hovered = index;
      queueUpdate();
    });
  }

  window.addEventListener('scroll', () => {
    for (const deck of decks) deck.hovered = null;
    queueUpdate();
  }, { passive: true });
  window.addEventListener('resize', queueUpdate);
  preference.addEventListener('change', queueUpdate);
  update();
}

export function initReviewChapters(root) {
  root.classList.add('rc-root', 'report-story');
  root.innerHTML =
    spread('ecosystem', '刚接手生态时，我有点困惑', '剪映生态的需求多而碎，链路也长。从作者生产到用户创作，每一环都很重要。', artwork('character/ecosystem-concern', '小女孩扶额，表达刚接手生态时的困惑')) +
    spread('ecosystem-cycle', '供给与产能，怎样转起来？', '作者产出模板，平台分发给用户。用户使用和投稿，给作者带回反馈和收益。', '<img src="/kexin-work-review/customization/ecosystem-cycle.png" alt="作者、模板、平台与用户之间的供给和产能循环">') +
    divider('先从提供给出发', '提供源源不断的水源') +
    projectDeck('supply', '提供给', supply) +
    divider('再把创作产能提起来', '把选材、制作和交付接顺') +
    projectDeck('production', '提产能', creation) +
    spread('exploration', '主动探索', '项目之外，我也参与了灵感采集插件、双列卡片规则和设计到代码的探索。', artwork('character/exploration-hd', '横向支持：业务之外也能搭把手')) +
    closing();

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  connectScrollMotion(root, preference);
  const images = [...root.querySelectorAll('img[data-motion]')];
  const visible = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
    }
    updateMotion();
  }, { threshold: .1 });

  function updateMotion() {
    images.forEach(image => {
      const src = !preference.matches && visible.has(image) ? image.dataset.motion : image.dataset.still;
      if (image.getAttribute('src') !== src) image.src = src;
    });
  }

  for (const image of images) {
    image.dataset.still = image.getAttribute('src');
    observer.observe(image);
  }
  preference.addEventListener('change', updateMotion);
}
