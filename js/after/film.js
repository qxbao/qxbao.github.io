// The eight frames on the film: this site, as it looks from outside. Each picture was taken from the pages themselves (img/a/).
const NAMES = ['question', 'cave', 'boat', 'cell', 'hand', 'hen', 'sea', 'night'];
export async function frames() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2048; c.height = 768; g.fillStyle = '#120a06'; g.fillRect(0, 0, 2048, 768);
  await Promise.all(NAMES.map(async (n, i) => { try { const m = new Image(); m.src = new URL(`../../img/a/${n}.webp`, import.meta.url); await m.decode(); g.drawImage(m, (i % 4) * 512, (i >> 2) * 384, 512, 384); } catch { /* one dark frame more */ } })); return c;
}
