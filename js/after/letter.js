// The letter itself. It is always in Vietnamese: whoever finds it can't read either language.
// The sign that keeps coming back is counted here, so that what is said about it stays true.
export const W = 5.4, H = 4.3;
const LINES = ['Hà Nội, một tối mưa', 'Em thương nhớ,', 'Phố mất điện, anh viết cho em bên ngọn nến.', 'Hôm em đi, anh ra ga mà không dám gọi em.', 'Tàu chạy rồi mới nhớ chưa đưa em cái áo.', 'Ở đấy có lạnh không em?', 'Cây hoa sữa đầu ngõ nở rồi, em ạ.', 'Anh đi qua nhà em, cửa vẫn đóng.', 'Mẹ hay hỏi bao giờ em về.', 'Anh chỉ muốn nói với em một điều,', 'điều hôm ấy anh đã không nói với em, là', 'chiều chủ nhật nào anh cũng ra ga, đợi chuyến tàu'];
const PX = 380, SZ = 58, TOP = 150, STEP = 122, LEFT = 150, SIGN = /(^|[^\p{L}])(em)(?![\p{L}])/giu;
// a width without a canvas: measured once with the real font, so that the grains know where to rise from (sheetOf(true) gives them again)
export const SIGNS = /* em */ [[-2.162,1.492],[-0.042,1.171],[-1.668,0.85],[1.138,0.85],[0.34,0.529],[-0.454,0.208],[0.141,-0.113],[-0.855,-0.434],[-0.507,-0.755],[-0.385,-1.076],[0.484,-1.397]];
export async function sheetOf(measure) {
  await new FontFace('Hand', `url(${new URL('../../fonts/hand.woff2', import.meta.url)})`).load().then((f) => document.fonts.add(f)).catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * PX); c.height = Math.round(H * PX); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.font = `${SZ}px Hand, cursive`; g.globalCompositeOperation = 'lighter'; const out = [];
  LINES.forEach((l, i) => { const y = TOP + i * STEP, x = i === 0 ? c.width - LEFT - g.measureText(l).width : LEFT + (i === 1 ? 0 : (i * 37) % 23), a = -.006 + .004 * Math.sin(i * 2.1); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgb(200,0,0)'; g.fillText(l, 0, 0);
    // the hand pressed harder there
    for (const m of l.matchAll(SIGN)) { const at = m.index + m[1].length, dx = g.measureText(l.slice(0, at)).width, w = g.measureText(m[2]).width; g.fillStyle = 'rgb(55,255,0)'; g.fillText(m[2], dx, 0); g.strokeStyle = 'rgb(90,120,0)'; g.lineWidth = 2.4; g.strokeText(m[2], dx, 0); out.push([(x + dx + w / 2) / c.width * W - W / 2, H / 2 - (y - 22) / c.height * H]); } g.restore(); });
  return measure ? out : c;
}
