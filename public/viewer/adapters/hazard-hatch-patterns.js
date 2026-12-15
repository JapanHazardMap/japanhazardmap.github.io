// public/viewer/adapters/hazard-hatch-patterns.js

export const COLLAPSE_ZONE_PATTERNS = {
  flow: {
    id: 'hatch-collapse-flow',
    subType: 'flow',
    label: '家屋倒壊等氾濫想定区域（氾濫流）',
    strokeColor: '#dc2626',
    lineColor: '#b91c1c',
    fillTint: 'rgba(220, 38, 38, 0.10)',
    direction: 'slash', // 右上がり斜線（/）
  },
  erosion: {
    id: 'hatch-collapse-erosion',
    subType: 'erosion',
    label: '家屋倒壊等氾濫想定区域（河岸侵食）',
    strokeColor: '#9333ea',
    lineColor: '#6b21a8',
    fillTint: 'rgba(147, 51, 234, 0.10)',
    direction: 'backslash', // 左上がり斜線（\）
  },
};

export function resolveCollapseZoneSpec(layer) {
  const token = [layer?.datasetId, layer?.fileName, layer?.id, layer?.name, layer?.titleJa]
    .filter(Boolean)
    .join(' ');

  if (/(?:^|[^A-Za-z0-9])A31a[_-](?:41|40)(?:[_.-]|$)/i.test(token) || /氾濫流/.test(token)) {
    return COLLAPSE_ZONE_PATTERNS.flow;
  }
  if (
    /(?:^|[^A-Za-z0-9])A31a[_-](?:42|50)(?:[_.-]|$)/i.test(token) ||
    /河岸侵食|河岸浸食/.test(token)
  ) {
    return COLLAPSE_ZONE_PATTERNS.erosion;
  }
  return null;
}

function createDiagonalHatchImageData(size, strokeColor, fillTint, direction) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (fillTint) {
    ctx.fillStyle = fillTint;
    ctx.fillRect(0, 0, size, size);
  }

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(2, Math.round(size * 0.14));
  ctx.lineCap = 'square';

  ctx.beginPath();
  if (direction === 'backslash') {
    // 左上がり斜線（\）: タイル境界で途切れないよう前後オフセットも描画
    ctx.moveTo(-size, 0);
    ctx.lineTo(size, size * 2);
    ctx.moveTo(0, 0);
    ctx.lineTo(size, size);
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 2, size);
  } else {
    // 右上がり斜線（/）
    ctx.moveTo(0, size * 2);
    ctx.lineTo(size * 2, 0);
    ctx.moveTo(0, size);
    ctx.lineTo(size, 0);
    ctx.moveTo(-size, size);
    ctx.lineTo(size, -size);
  }
  ctx.stroke();

  return ctx.getImageData(0, 0, size, size);
}

export function ensureHazardHatchPatternImage(map, spec) {
  if (!map || !spec?.id) return null;
  if (!map.hasImage(spec.id)) {
    const imgData = createDiagonalHatchImageData(
      16,
      spec.strokeColor,
      spec.fillTint,
      spec.direction,
    );
    map.addImage(spec.id, imgData, { pixelRatio: 1 });
  }
  return spec.id;
}
