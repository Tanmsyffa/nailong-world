/**
 * Editorial PNG Keepsake Card generator ("Kartu Kenangan Hari Ini").
 * Renders the user's birthday wish, claimed promise count, and warm closing
 * onto an offscreen canvas so she can save it directly to her device gallery.
 */
export interface KeepsakeCardParams {
  dateLabel: string;
  wishText: string;
  claimedCount: number;
  totalVouchers: number;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function downloadKeepsakeCardPng(params: KeepsakeCardParams): boolean {
  try {
    const width = 1080;
    const height = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Warm cream background
    ctx.fillStyle = '#F7F1EA';
    ctx.fillRect(0, 0, width, height);

    // Inner parchment card
    const pad = 64;
    const cardW = width - pad * 2;
    const cardH = height - pad * 2;
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.roundRect(pad, pad, cardW, cardH, 28);
    ctx.fill();
    ctx.strokeStyle = '#E6DBD2';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner delicate double hairline frame
    ctx.strokeStyle = '#EFE5DC';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(pad + 22, pad + 22, cardW - 44, cardH - 44, 18);
    ctx.stroke();

    // Eyebrow date
    ctx.fillStyle = '#9A4A66';
    ctx.font = '600 26px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.fillText(params.dateLabel.toUpperCase(), width / 2, pad + 112);

    // Title
    ctx.fillStyle = '#342A3D';
    ctx.font = '700 58px Georgia, "Times New Roman", serif';
    ctx.fillText('Kartu Kenangan Hari Ini', width / 2, pad + 190);

    // Subtle editorial rule
    ctx.fillStyle = '#C98A9E';
    ctx.fillRect(width / 2 - 44, pad + 226, 88, 3);

    // Subtitle
    ctx.fillStyle = '#706179';
    ctx.font = 'italic 28px Georgia, "Times New Roman", serif';
    ctx.fillText('Harapan Kia yang disimpan di umur barumu:', width / 2, pad + 296);

    // Wish quote box
    const boxX = pad + 78;
    const boxY = pad + 340;
    const boxW = cardW - 156;
    const boxH = 440;
    ctx.fillStyle = '#FBF6EE';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 20);
    ctx.fill();
    ctx.strokeStyle = '#EADFD4';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const cleanWish =
      params.wishText.trim() ||
      'Semoga tahun ini membawa kepala yang lebih ringan, tubuh yang sehat, dan banyak hari tenang untuk dijalani bersama.';

    ctx.fillStyle = '#342A3D';
    ctx.font = '400 34px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    const lines = wrapLines(ctx, `"${cleanWish}"`, boxW - 88, 7);
    const lineHeight = 52;
    const startY = boxY + (boxH - lines.length * lineHeight) / 2 + 34;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * lineHeight);
    });

    // Claimed promises counter pill
    const pillText =
      params.claimedCount > 0
        ? `${params.claimedCount} dari ${params.totalVouchers} janji kecil sudah diklaim`
        : `${params.totalVouchers} janji kecil siap kamu klaim kapan saja`;

    ctx.fillStyle = '#F5ECE5';
    ctx.beginPath();
    ctx.roundRect(width / 2 - 280, boxY + boxH + 56, 560, 62, 31);
    ctx.fill();
    ctx.fillStyle = '#7D3A54';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(pillText, width / 2, boxY + boxH + 96);

    // Closing signature
    ctx.fillStyle = '#C98A9E';
    ctx.fillRect(width / 2 - 32, height - pad - 190, 64, 2);

    ctx.fillStyle = '#342A3D';
    ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
    ctx.fillText('Untuk Najwa Asyifatuzakia, nama yang paling ingin selalu kujaga.', width / 2, height - pad - 130);

    ctx.fillStyle = '#867890';
    ctx.font = '500 22px system-ui, -apple-system, sans-serif';
    ctx.fillText("Nailong's Wonder World", width / 2, height - pad - 76);

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = 'kartu-kenangan-kia.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}
