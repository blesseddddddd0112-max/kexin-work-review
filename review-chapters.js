const documentUrl = 'https://bytedance.larkoffice.com/wiki/Y2XGwribLiRegqkauonc9vqbnue';
const documentLink = `<a class="report-document-link" href="${documentUrl}" target="_blank" rel="noopener noreferrer">查看完整述职 <span aria-hidden="true">↗</span></a>`;

const covers = {
  'creator': { title: '作者 Agent V1', line: '灵感推荐、模板诊断与创作答疑', tone: 'cyan', art: ['creator-tools'] },
  'creator-v2': { title: '作者 Agent V2', line: '从热点选题直接进入创作', tone: 'cyan', art: ['/kexin-work-review/media/category-preview/creator-v2-still.webp'] },
  'creator-incentives': { title: 'AI 积分返还', line: '看清收益与下一档门槛', tone: 'gold', format: 'phones', art: ['creator-rewards'] },
  'skills': { title: 'Skill 生态', line: '从创建、发布到安装并使用', tone: 'violet', format: 'cards', art: ['skill-install', 'skill-hub', 'skill-guide'] },
  'image-template': { title: '图模板', line: '一份创作，多种输出', tone: 'gold', format: 'phones', art: ['template-playback', 'template-multiple'] },
  'remake': { title: '拍同款', line: '从跟拍到成片', tone: 'red', format: 'phones', art: ['remake-camera', 'remake-voice'] },
  'autofill': { title: '基础模板', line: '让素材自动就位', tone: 'blue', format: 'phones', art: ['template-autofill'] },
  'ai-tab': { title: 'AI Tab 发模板', line: '把生成、预览与发布接到一起', tone: 'violet', format: 'phones', art: ['ai-tab','ai-generation'] },
  inspiration: { title: '灵感采集', line: '把网页灵感带回剪映', tone: 'green', art: ['/kexin-work-review/media/project-covers/inspiration.webp'] },
  standards: { title: '规范', line: '把双列卡片规则讲清楚', tone: 'silver', art: ['/kexin-work-review/media/project-covers/standards.webp'] },
  coding: { title: '自主 Coding', line: '从走查到提交修复', tone: 'mint', art: ['/kexin-work-review/media/project-covers/coding.webp'] },
};

const supply = [
  { id: 'creator', name: '作者助手 V1.0', image: 'category-preview/creator-v1', copy: '把灵感推荐、模板诊断和投稿答疑放进作者助手，让作者从手头的任务开始。' },
  { id: 'creator-interview', name: '用户访谈', image: 'author-supply/creator-interview', copy: '访谈 3 位作者后，我们把「挑方向」和「开始做」拆成两个阶段。' },
  { id: 'creator-v2', name: '作者助手 V2.0', image: 'category-preview/creator-v2', copy: '先用热点榜单帮作者挑方向，再把参考视频、提示词和推荐模型带入创作页。' },
  { id: 'creator-incentives', name: 'AI 积分返还', image: 'author-supply/creator-incentives-motion', still: 'author-supply/creator-incentives-figma', copy: '把累计返还、当前进度和下一档门槛放在一起，让作者看清投入后的回报。' },
  { id: 'skills', name: 'Skill 生态', image: 'category-preview/skill-second', copy: '通过技能广场支持创建、发布、分发和使用，把可复用的创作经验带进工作流。' },
];

const creation = [
  { id: 'image-template', name: '图模板', image: 'category-preview/image-template', copy: '补齐静图和 Live 导出，让作者按作品需要选择保存方式。多张图也可以逐张调整和保存。' },
  { id: 'remake', name: '拍同款', image: 'category-preview/remake', copy: '拍完自动填回当前片段，可以接着拍下一段。只想配音时，可以关掉摄像头继续录。' },
  { id: 'autofill', name: '基础模板', image: 'category-preview/autofill', copy: '按片段要求填空位，补选时保留已选素材。填好后还可以换素材、拖动顺序或撤销。' },
  { id: 'ai-tab', name: 'AI Tab 发模板', copy: '在同一条流程里完成选材、生成、预览和发布，把自研模板发布权限扩展到更多作者。' },
];

const exploration = [
  { id: 'inspiration', name: '灵感采集', copy: '把网页和 Pinterest 上收藏的素材带回剪映，用 AI 提取提示词或剧本，接着发起创作。' },
  { id: 'standards', name: '规范', copy: '整理剪同款的双列信息规则和卡片组件，形成设计、研发与 QA 共用的验收依据。' },
  { id: 'coding', name: '自主 Coding', copy: '对照 Figma 定位布局、标签和预览问题，辅助改码、本地编译，再与研发和 QA 推进合入。' },
];

function projectCover(id) {
  const { title, line, tone, art, format = 'artwork' } = covers[id];
  return `<div class="report-project-cover report-project-cover--${tone}">
    <div class="report-project-cover__art" data-count="${art.length}" data-format="${format}" aria-hidden="true">
      ${art.map(asset => {
        const src = asset.startsWith('/') ? asset : `/kexin-work-review/media/project-covers/${asset}.webp`;
        const image = `<img src="${src}" alt="" loading="lazy" decoding="async">`;
        return format === 'phones' ? `<span class="report-project-cover__phone">${image}</span>` : image;
      }).join('')}
    </div>
    <div class="report-project-cover__title"><strong>${title}</strong><span>${line}</span></div>
  </div>`;
}

export function directoryArrival(pick) {
  const t = Math.min(1, Math.max(0, (pick + .30) / .96));
  return t * t * (3 - 2 * t);
}

const directoryCovers = [...supply, ...creation].flatMap(({ id }) => covers[id] ? [id] : []);

const directoryCoverMarkup = directoryCovers.map(id => projectCover(id));
const drumStep = 1.12;
const drumRadius = .52 / Math.tan(drumStep / 2);
const directoryEase = value => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

export function directoryProjectOpacity(pick, reducedMotion) {
  if (reducedMotion) return Number(pick >= 2 && pick < 4);
  return directoryEase((pick - 1.92) / .21) * directoryEase((4.14 - pick) / .22);
}

export function projectDirectoryFrames(progress, reducedMotion) {
  const last = directoryCoverMarkup.length - 1;
  const travel = Math.min(last, Math.max(0, progress * directoryCoverMarkup.length - .5));
  const stop = Math.floor(travel);
  const fraction = travel - stop;
  // Keep moving with the wheel, but spend more of each interval facing the reader.
  const position = stop + .28 * fraction + .72 * directoryEase(fraction);
  const current = Math.round(position);
  return directoryCoverMarkup.flatMap((html, index) => {
    const offset = index - position;
    const distance = Math.abs(offset);
    if (reducedMotion ? index !== current : distance > Math.PI / (2 * drumStep)) return [];
    const angle = reducedMotion ? 0 : offset * drumStep;
    const away = reducedMotion ? 0 : directoryEase(distance);
    return [{
      index, html, active: index === current,
      style: {
        zIndex: 100 - Math.round(distance * 50),
        '--directory-shade': away * .54,
        opacity: reducedMotion ? 1 : 1 - directoryEase((distance - .95) / .45),
        transform: reducedMotion ? 'none' : `perspective(88cqw) translateY(${Math.sin(angle) * drumRadius * 100}%) translateZ(${(Math.cos(angle) - 1) * drumRadius * 51.75}cqw) rotateX(${-angle}rad)`,
      },
    }];
  });
}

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

function projectPreview({ id, name, image, still }, showCovers) {
  const detail = image ? artwork(image, `${name}的项目演示`, still) : '';
  if (!showCovers || !covers[id]) return detail;
  return projectCover(id) + (detail ? `<div class="report-project-detail" inert>${detail}</div>` : '');
}

function projectDeck(id, title, cases, { showCovers = true } = {}) {
  return `<section class="report-deck report-deck--${id}" aria-labelledby="${id}-title">
    <div class="report-deck__track">
      ${cases.map(({ id }) => `<div id="${id}" class="report-deck__marker"${showCovers && covers[id] ? ' data-has-cover' : ''}></div>`).join('')}
    </div>
    <div class="report-deck__stage">
      <div class="report-spread__media">
        ${cases.map((project, index) => `<figure data-project="${project.id}" class="report-deck__figure"${index ? ' hidden' : ''}>
          ${projectPreview(project, showCovers)}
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
      const progress = deck.hovered === null ? clamp((switchLine - positions[current]) / Math.max(1, length)) : 0;
      const figure = deck.figures[current];
      const detail = figure.querySelector('.report-project-detail');
      if (detail) {
        const onCover = progress < .39;
        figure.classList.toggle('is-detail', !onCover);
        if (detail.hasAttribute('inert') !== onCover) {
          detail.toggleAttribute('inert', onCover);
          root.dispatchEvent(new Event('review-detail-change'));
        }
      }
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
    projectDeck('supply', '提供给', supply, { showCovers: false }) +
    divider('再把创作产能提起来', '把选材、制作和交付接顺') +
    projectDeck('production', '提产能', creation) +
    spread('exploration', '主动探索', '项目之外，我也参与了灵感采集插件、双列卡片规则和设计到代码的探索。', artwork('character/exploration-hd', '横向支持：业务之外也能搭把手')) +
    projectDeck('exploration-projects', '主动探索', exploration) +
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

  root.addEventListener('review-detail-change', updateMotion);

  function updateMotion() {
    images.forEach(image => {
      const src = !preference.matches && visible.has(image) && !image.closest('[inert]') ? image.dataset.motion : image.dataset.still;
      if (image.getAttribute('src') !== src) image.src = src;
    });
  }

  for (const image of images) {
    image.dataset.still = image.getAttribute('src');
    observer.observe(image);
  }
  preference.addEventListener('change', updateMotion);
}
