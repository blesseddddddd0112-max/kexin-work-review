const posterArea = [56 / 720, 282 / 1019, 608 / 720, 457 / 1019];
const editorArea = [397 / 1736, 226 / 1085, 894 / 1736, 558 / 1085];

const clips = new Map([
  ['/kexin-work-review/pictures/5.webp', { name: 'image-template', area: posterArea, fill: '#dfe8e1' }],
  ['/kexin-work-review/pictures/6.webp', { name: 'remake', area: posterArea, fill: '#dfe8e1' }],
  ['/kexin-work-review/pictures/7.webp', { name: 'autofill', area: posterArea, fill: '#dfe8e1' }],
  ['/kexin-work-review/customization/editor-5.webp', { name: 'image-template', area: editorArea, fill: '#f9faf9' }],
  ['/kexin-work-review/customization/editor-6.webp', { name: 'autofill', area: editorArea, fill: '#f9faf9' }],
]);

const frameInterval = 1 / 15;

function visibleArea(card, aspect, width, height, lens, cut, cameraDistance) {
  const [x, y, z] = card.at;
  if (z >= cameraDistance || (card.shows ?? 1) < .15) return 0;

  const cardLens = card.lens ?? lens;
  const scale = cardLens.zoom * cameraDistance / (cameraDistance - z);
  const centerX = width / 2 + x * scale + cardLens.shift[0];
  const centerY = height / 2 - y * scale + cardLens.shift[1];
  const [shapeWidth, shapeHeight] = card.shape ?? [Math.min(1, aspect), Math.min(1, 1 / aspect)];
  const halfWidth = shapeWidth * card.size * scale / 2;
  const halfHeight = shapeHeight * card.size * scale / 2;
  const left = Math.max(0, cut.left, centerX - halfWidth);
  const right = Math.min(width, cut.left + cut.width, centerX + halfWidth);
  const top = Math.max(0, cut.top, centerY - halfHeight);
  const bottom = Math.min(height, cut.top + cut.height, centerY + halfHeight);
  if (right - left < 10 || bottom - top < 14) return 0;

  const [qx, qy] = card.q;
  const facing = Math.max(.1, Math.abs(1 - 2 * (qx * qx + qy * qy)));
  return (right - left) * (bottom - top) * facing * (card.shows ?? 1);
}

function makeSurface(texture, area, fill) {
  const still = texture.image;
  if (!still?.width || !still.height) return null;

  const canvas = document.createElement('canvas');
  canvas.width = still.width;
  canvas.height = still.height;
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) return null;

  context.drawImage(still, 0, 0);
  const rect = area.map((value, index) => value * (index % 2 ? canvas.height : canvas.width));
  context.beginPath();
  if (typeof context.roundRect === 'function') {
    context.roundRect(...rect, Math.min(canvas.width * .017, 15));
  } else {
    context.rect(...rect);
  }
  context.clip();

  const [left, top, width, height] = rect;
  const { generateMipmaps, minFilter, anisotropy } = texture;
  return {
    paint(video, linearFilter) {
      const scale = Math.min(width / video.videoWidth, height / video.videoHeight);
      const drawnWidth = video.videoWidth * scale;
      const drawnHeight = video.videoHeight * scale;
      context.fillStyle = fill;
      context.fillRect(left, top, width, height);
      context.drawImage(
        video,
        left + (width - drawnWidth) / 2,
        top + (height - drawnHeight) / 2,
        drawnWidth,
        drawnHeight,
      );
      if (texture.image !== canvas) texture.image = canvas;
      texture.generateMipmaps = false;
      texture.minFilter = linearFilter;
      texture.anisotropy = 1;
      texture.needsUpdate = true;
    },
    restore() {
      if (texture.image !== canvas) return;
      texture.image = still;
      texture.generateMipmaps = generateMipmaps;
      texture.minFilter = minFilter;
      texture.anisotropy = anisotropy;
      texture.needsUpdate = true;
    },
  };
}

export function createReviewMotion(records, paths, { cameraDistance, linearFilter, still }) {
  const candidates = new Map();
  const players = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = null;

  paths.forEach((path, index) => {
    const clip = clips.get(path);
    if (clip) candidates.set(index, { ...clip, record: records[index], surface: null });
  });

  function release(keepPlayer) {
    if (!active) return;
    active.candidate.surface?.restore();
    if (active.player !== keepPlayer) active.player.video.pause();
    active = null;
  }

  function getPlayer(name) {
    if (players.has(name)) return players.get(name);

    const video = document.createElement('video');
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    const player = { video, failed: false };
    video.addEventListener('error', () => { player.failed = true; }, { once: true });
    video.src = `/kexin-work-review/media/motion/${name}.mp4`;
    players.set(name, player);
    return player;
  }

  function activate(candidate) {
    const player = getPlayer(candidate.name);
    const keepPlaying = active?.player === player;
    release(player);
    active = { candidate, player, paintedAt: null };
    if (!keepPlaying) {
      player.video.play().catch(error => {
        if (error.name !== 'AbortError') player.failed = true;
      });
    }
  }

  function stopIfHidden() {
    if (document.hidden || reduced.matches) release();
  }

  document.addEventListener('visibilitychange', stopIfHidden);
  reduced.addEventListener('change', stopIfHidden);

  return {
    isLivePoster(index) {
      return candidates.has(index);
    },

    update(cards, { width, height }, lens, cut, enabled) {
      if (!enabled || still || reduced.matches || document.hidden) {
        release();
        return;
      }

      let chosen = null;
      let chosenWeight = 0;
      for (const card of cards) {
        const candidate = candidates.get(card.picture);
        if (!candidate?.record?.texture.image || players.get(candidate.name)?.failed) continue;
        const visible = visibleArea(card, candidate.record.aspect, width, height, lens, cut, cameraDistance);
        const weight = visible * (candidate === active?.candidate ? 1.4 : 1);
        if (weight > chosenWeight) {
          chosen = candidate;
          chosenWeight = weight;
        }
      }

      if (!chosen) {
        release();
        return;
      }
      if (active?.candidate !== chosen) activate(chosen);

      const { video } = active.player;
      if (video.readyState < 2 || !video.videoWidth) return;
      const time = video.currentTime;
      if (active.paintedAt !== null && Math.abs(time - active.paintedAt) < frameInterval) return;

      const { texture } = chosen.record;
      chosen.surface ??= makeSurface(texture, chosen.area, chosen.fill);
      chosen.surface?.paint(video, linearFilter);
      active.paintedAt = time;
    },

    stop() {
      release();
    },

    dispose() {
      release();
      document.removeEventListener('visibilitychange', stopIfHidden);
      reduced.removeEventListener('change', stopIfHidden);
      for (const { video } of players.values()) {
        video.removeAttribute('src');
        video.load();
      }
      players.clear();
    },
  };
}
