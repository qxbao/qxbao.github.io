// The frames on the film: this site, as it looks from outside. Each picture was taken from the pages themselves (img/a/). The first of them carries the line the first page opens with.
import { decoded } from '../gl/breath.js';
const NAMES = ['question', 'scan', 'hen', 'hand', 'cell', 'boat', 'sea', 'night'], ASK = { vi: ['Vì sao lại', 'có thế giới,', 'thay vì', 'chẳng có gì?'], en: ['Why is there', 'a world, rather', 'than nothing', 'at all?'] };
export async function frames() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 2048; c.height = 768; g.fillStyle = '#120a06'; g.fillRect(0, 0, 2048, 768);
  await Promise.all(NAMES.map(async (n, i) => { try { const m = new Image(); m.src = new URL(`../../img/a/${n}.webp`, import.meta.url); await decoded(m); g.drawImage(m, (i % 4) * 512, (i >> 2) * 384, 512, 384); } catch { /* one dark frame more */ } }));
  { const d = g.createLinearGradient(0, 0, 512, 0); d.addColorStop(0, 'rgba(14,2,16,.78)'); d.addColorStop(1, 'rgba(14,2,16,.12)'); g.fillStyle = d; g.fillRect(0, 0, 512, 384); }
  const f = `600 60px ${getComputedStyle(document.documentElement).getPropertyValue('--head') || 'serif'}`, lines = ASK[document.documentElement.lang] || ASK.vi; try { await document.fonts.load(f, lines.join('')); } catch { /* then in whatever there is */ }
  g.font = f; g.fillStyle = '#fff4e2'; g.shadowColor = '#000'; g.shadowBlur = 18; lines.forEach((l, i) => { for (let k = 0; k < 2; k++) g.fillText(l, 40, 118 + i * 68); }); return c;
}
