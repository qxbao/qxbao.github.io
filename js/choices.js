// What the visitor chose, kept in this browser and nowhere else, and read back to them at the end.
const KEY = 'answers';
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
export const save = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch { /* private window: it lasts as long as the page */ } };

/* Guesses the next key from what followed the last four, three, two and one keys before.
   People asked to be random are mostly not. It commits to a guess before the key is pressed. */
export function createOracle() {
  const seen = new Map(); let past = '', hits = 0, n = 0;
  const guess = () => { for (let k = Math.min(4, past.length); k >= 0; k--) { const c = seen.get(`${k}|${past.slice(past.length - k)}`); if (c && c[0] !== c[1]) return c[0] > c[1] ? 0 : 1; } return past.endsWith('0') ? 1 : 0; };
  let next = guess();
  return {
    press(v) {
      const said = next; n++; if (said === v) hits++;
      for (let k = 0; k <= Math.min(4, past.length); k++) { const id = `${k}|${past.slice(past.length - k)}`, c = seen.get(id) || [0, 0]; c[v] = c[v] * .92 + 1; c[1 - v] *= .92; seen.set(id, c); }
      past = (past + v).slice(-8); next = guess();
      return { said, right: said === v, hits, n };
    },
  };
}
