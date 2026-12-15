function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawLazoMark(ctx, centerX, centerY, size) {
  const scale = size / 256;
  ctx.save();
  ctx.translate(centerX - size / 2, centerY - size / 2);
  ctx.scale(scale, scale);

  // Orejas del moño en oro cálido
  ctx.fillStyle = '#C49A45';
  const leftEar = new Path2D('M124 72 C92 26, 48 36, 62 68 C70 84, 102 78, 124 72 Z');
  const rightEar = new Path2D('M132 72 C164 26, 208 36, 194 68 C186 84, 154 78, 132 72 Z');
  ctx.fill(leftEar);
  ctx.fill(rightEar);

  // Cintas carmesí con estrella calada
  ctx.fillStyle = '#C83E34';
  const ribbonCross = new Path2D(
    'M108 68 H148 V124 H212 V164 H148 V224 H108 V164 H44 V124 H108 V68 Z M128 118 L136 136 L154 144 L136 152 L128 170 L120 152 L102 144 L120 136 Z'
  );
  ctx.fill(ribbonCross, 'evenodd');
  ctx.restore();
}

export async function generateShareCardDataUrl({
  ownerName,
  giftCount,
  shareUrl,
  sceneSnapshotDataUrl,
}) {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Fondo crema nieve cálida
  ctx.fillStyle = '#FAF6EF';
  ctx.fillRect(0, 0, width, height);

  // Tarjeta interior marfil con borde dorado fino
  const pad = 64;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 44);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(196, 154, 69, 0.45)';
  ctx.stroke();

  // Etiqueta superior
  ctx.fillStyle = '#F2ECE1';
  drawRoundedRect(ctx, width / 2 - 190, 130, 380, 56, 16);
  ctx.fill();

  ctx.fillStyle = '#2D5A44';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Navidad · 25 de diciembre', width / 2, 158);

  // Título editorial
  ctx.fillStyle = '#1F1A17';
  ctx.font = '500 74px "Fraunces", Georgia, serif';
  ctx.fillText(`El saco de ${ownerName}`, width / 2, 275);

  // Subtítulo
  ctx.fillStyle = '#5C5349';
  ctx.font = '400 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Déjame un regalo con dedicatoria', width / 2, 355);
  ctx.fillText('para abrirlo el 25 de diciembre', width / 2, 402);

  // Contenedor suave para la escena 3D
  const stageX = 124;
  const stageY = 470;
  const stageW = width - stageX * 2;
  const stageH = 740;
  drawRoundedRect(ctx, stageX, stageY, stageW, stageH, 36);
  ctx.fillStyle = '#F2ECE1';
  ctx.fill();

  // Snapshot 3D
  if (sceneSnapshotDataUrl) {
    try {
      const sceneImg = await loadImage(sceneSnapshotDataUrl);
      const scale = Math.min((stageW - 40) / sceneImg.width, (stageH - 40) / sceneImg.height);
      const drawW = sceneImg.width * scale;
      const drawH = sceneImg.height * scale;
      const drawX = stageX + (stageW - drawW) / 2;
      const drawY = stageY + (stageH - drawH) / 2;
      ctx.drawImage(sceneImg, drawX, drawY, drawW, drawH);
    } catch {
      // Continuar sin imagen si el navegador bloquea la lectura
    }
  }

  // Contador discreto de regalos
  const countLabel =
    giftCount === 1 ? '1 regalo guardado en el saco' : `${giftCount} regalos guardados en el saco`;
  ctx.fillStyle = '#5C5349';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(countLabel, width / 2, 1275);

  // Pastilla inferior con enlace limpio
  const displayUrl = shareUrl.replace(/^https?:\/\//, '').slice(0, 46);
  drawRoundedRect(ctx, 140, 1335, width - 280, 76, 20);
  ctx.fillStyle = '#C83E34';
  ctx.fill();

  ctx.fillStyle = '#FFFDF9';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(displayUrl, width / 2, 1373);

  // Firma de marca con isotipo Lazo + palabra en Fraunces
  drawLazoMark(ctx, width / 2 - 46, 1474, 34);
  ctx.fillStyle = '#1F1A17';
  ctx.font = '500 28px "Fraunces", Georgia, serif';
  ctx.fillText('Lazo', width / 2 + 16, 1476);

  return canvas.toDataURL('image/png');
}