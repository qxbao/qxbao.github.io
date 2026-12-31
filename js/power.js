// How much of the graphics card the visitor lets this place use. The engine guesses by itself, and guesses wrong on some machines, so a choice made by hand wins over it.
// Each choice is a step of the engine (see STEPS in gl/engine.js); 'film' draws nothing and plays the worlds back as they were filmed.
export const LEVELS = { light: 0, mid: 2, high: 4, max: 6 };
export function power() { try { const v = localStorage.getItem('power'); return v === 'film' || Object.hasOwn(LEVELS, v ?? '') ? v : 'auto'; } catch { return 'auto'; } }
export function setPower(v) { try { if (v === 'auto') localStorage.removeItem('power'); else localStorage.setItem('power', v); return true; } catch { return false; /* private window: it holds until the page is left */ } }
export const filmed = () => /[?&]film/.test(location.search) || power() === 'film';
