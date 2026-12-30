// What a place does while somebody only walks through it. A scene that is played waits for its button, and until then the walk itself tells its story:
// the stone goes up and comes down, the veils fall one by one, and the eye travels. The moment somebody starts to play, all of it eases back to where the game expects it.
const clamp = (x) => Math.min(1, Math.max(0, x));
export const S = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const full = (...v) => Object.assign(new Float32Array(32), v);
const along = (keys, q) => { let i = 0; while (i < keys.length - 2 && q > keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], x = S(a[0], b[0], q); return a.map((v, j) => v + (b[j] - v) * x); };
/* scene: any flat scene. seen: the part of its scroll during which it stands still on the page.
   aside(s): how far to the right of the words it stands on a wide screen.
   path: [when, how near, right, up, roll], about the point it is about (wide, tall). tale(q, s): what the game's own dials say meanwhile. hold: places in who that are names, not amounts */
export function telling(scene, { seen = [.27, .79], at, path = [[0, 1, 0, 0, 0], [1, 1, 0, 0, 0]], tale, hold = [0], aside, free: loose }) {
  const id = scene.id, how = (p) => clamp((p - seen[0]) / (seen[1] - seen[0])), free = loose || ((s) => s.game?.[id]?.free ?? 0);
  const as = (p, s) => {
    const g = s.game?.[id], w = free(s); if (!tale || !g || w < .004) return s; const n = tale(how(p), s), mix = (a, b) => (b == null ? a : a + (b - a) * w), out = { ...g };
    if (n.k) out.k = g.k.map((v, i) => mix(v, n.k[i])); if (n.who) out.who = g.who.map((v, i) => (n.who[i] == null ? v : hold.includes(i) ? n.who[i] : mix(v, n.who[i])));
    if (n.hand) out.hand = (g.hand || [0, 0]).map((v, i) => mix(v, n.hand[i])); if (n.more) out.more = Float32Array.from(g.more || full(), (v, i) => mix(v, n.more[i] ?? 0));
    return Object.create(s, { game: { value: { ...s.game, [id]: out } } });
  };
  const wrap = (f) => f && ((p, s) => f.call(scene, p, as(p, s)));
  return { ...scene, as, knobs: wrap(scene.knobs), look: wrap(scene.look), cast: wrap(scene.cast),
    // the plane of the picture, moved: a, b turn and scale it, x, y shift it. Read by the world, its grains and whoever is standing in it
    move(p, s) {
      const w = free(s); if (w < .004) return null; const [, z0, dx, dy, r0] = along(path, how(p)), k = s.tall ? .6 : 1, z = Math.exp(Math.log(z0) * w * (s.tall ? .75 : 1)), r = r0 * w, off = aside && !s.tall ? aside(s) : 0, [fx, fy] = at[s.tall ? 1 : 0], c = Math.cos(r) / z, n = Math.sin(r) / z, X = fx + off + dx * w * k, Y = fy + dy * w * k;
      return [c - 1, n, fx - c * X + n * Y, fy - n * X - c * Y];
    } };
}
