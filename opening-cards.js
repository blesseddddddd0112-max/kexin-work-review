const cardWidth = 360;
const cardHeight = 510;
const directory = '/kexin-work-review/opening-cards';
const skillAspect = 286 / 218;
// The exported template cards follow the row order of Figma frame 204:71162.
const templateHeights = [197, 250, 508, 179, 414, 320, 250, 539, 539, 539, 282];
const cardAspects = [
  ...Array(32).fill(skillAspect),
  ...templateHeights.map(height => 282 / height),
];
const cardCount = cardAspects.length;
// The same nine Skill faces carry through the directory and the fan.
const skillPosterLayers = [0, 2, 4, 5, 6, 8, 11, 14, 26];
export const skillPosterTextureHeight = cardWidth / (skillAspect * cardHeight);

export function usesOpeningArtwork(pick = 0) {
  // The wall-to-ring flight precedes the first category. Keep the new faces
  // on that ring until scrolling reaches the next category's own artwork.
  return pick < 1;
}

export function usesFanSkillArtwork(fanProgress, editorStep, editorSpreadStart) {
  return fanProgress > 0 && editorStep < editorSpreadStart;
}

export function skillPosterLayer(card) {
  // Panel, tray and editor artwork use texture indices beyond the nine posters.
  return skillPosterLayers[card.picture];
}

function cardPath(index) {
  const number = String(index + 1).padStart(2, '0');
  return `${directory}/${number}.webp`;
}

export function skillPosterPath(index) {
  return cardPath(skillPosterLayers[index]);
}

export function openingTextureScale(layer, planeAspect) {
  const artAspect = cardAspects[layer];
  const textureAspect = cardWidth / cardHeight;
  return [
    Math.min(1, artAspect / textureAspect) / Math.min(1, artAspect / planeAspect),
    Math.min(1, textureAspect / artAspect) / Math.min(1, planeAspect / artAspect),
  ];
}

function loadCard(index) {
  const image = new Image();
  image.decoding = 'async';
  image.src = cardPath(index);
  return image.decode().then(() => {
    if (image.width !== cardWidth || image.height !== cardHeight) {
      throw new Error(`${image.src} must be ${cardWidth}×${cardHeight}`);
    }
    return { texture: { image, anisotropy: 1 } };
  });
}

export async function loadOpeningLayers(pack) {
  try {
    // Assemble one texture array for all 43 surfaces. Keep disk loads concurrent
    // and use the renderer's existing row copies and upload lifecycle.
    const records = await Promise.all(Array.from({ length: cardCount }, (_, index) => loadCard(index)));
    return await pack(records);
  } catch (error) {
    console.warn('Opening card artwork is unavailable. Using the original surfaces.', error);
    return null;
  }
}

function claimLayers(reserved = new Set()) {
  let next = 0;
  return () => {
    // The native wall can have more than 43 slots. Repeat only after assigning
    // every image available for its current arrangement.
    while (next < cardCount && reserved.has(next)) next += 1;
    return next++ % cardCount;
  };
}

export function createOpeningLocator(deckStart, wallStart, flightCount) {
  const flightLayers = new Map();
  const sampleCount = Math.min(cardCount, flightCount);
  const samples = Array.from({ length: sampleCount }, (_, index) => (
    Math.floor(index * cardCount / sampleCount)
  ));
  const claimExtraFlightLayer = claimLayers(new Set(samples));
  let previousWall;
  let previousCast;
  let previousTransfer;
  let placements = new Map();
  let ringLayers = new Map();

  function registerFlights(keys) {
    const airKeys = keys.filter(key => key < deckStart && !flightLayers.has(key));
    airKeys.sort((left, right) => left - right);
    for (const key of airKeys) {
      if (flightLayers.has(key)) continue;
      const layer = samples[flightLayers.size] ?? claimExtraFlightLayer();
      flightLayers.set(key, layer);
    }
  }

  function assignWall(wall, cast) {
    const byPlacement = new Map();
    const linkedDeckCards = new Map();
    const reserved = new Set();
    if (cast) {
      cast.lands.forEach((slot, index) => {
        if (slot < 0) return;
        const key = cast.keys[index];
        linkedDeckCards.set(slot, key);
        if (flightLayers.has(key)) {
          const layer = flightLayers.get(key);
          byPlacement.set(wallStart + slot, layer);
          reserved.add(layer);
        }
      });
    }

    const claimWallLayer = claimLayers(reserved);
    const rows = wall.slots.map(({ row, k }, index) => ({ row, column: k, index }));
    rows.sort((left, right) => right.row - left.row || left.column - right.column);
    for (const { index } of rows) {
      const wallKey = wallStart + index;
      if (!byPlacement.has(wallKey)) byPlacement.set(wallKey, claimWallLayer());
      const partner = linkedDeckCards.get(index);
      if (partner !== undefined) byPlacement.set(partner, byPlacement.get(wallKey));
    }

    if (cast) {
      const reservedDeck = new Set(cast.keys.flatMap(key => {
        const layer = flightLayers.get(key) ?? byPlacement.get(key);
        return layer === undefined ? [] : [layer];
      }));
      const claimDeckLayer = claimLayers(reservedDeck);
      for (const key of cast.keys) {
        if (!flightLayers.has(key) && !byPlacement.has(key)) byPlacement.set(key, claimDeckLayer());
      }
    }
    return byPlacement;
  }

  function assignRing(transfer) {
    const layers = new Map();
    const flights = transfer?.filter(({ key, twin }) => key !== twin) ?? [];
    for (const { key, twin } of flights) {
      const layer = placements.get(twin) ?? flightLayers.get(twin);
      if (layer !== undefined) layers.set(key, layer);
    }

    const claimRingLayer = claimLayers(new Set(layers.values()));
    for (const { key } of flights) {
      if (!layers.has(key)) layers.set(key, claimRingLayer());
    }
    return layers;
  }

  return {
    update(cards, wall, cast, transfer) {
      registerFlights(cards.map(card => card.key));
      const wallChanged = wall !== previousWall || cast !== previousCast;
      if (wallChanged) {
        registerFlights(cast?.keys ?? []);
        placements = wall ? assignWall(wall, cast) : new Map();
        previousWall = wall;
        previousCast = cast;
      }
      if (wallChanged || transfer !== previousTransfer) {
        ringLayers = assignRing(transfer);
        previousTransfer = transfer;
      }
    },

    layer(card) {
      return ringLayers.get(card.key) ?? placements.get(card.key) ?? flightLayers.get(card.key) ?? card.key % cardCount;
    },
  };
}
