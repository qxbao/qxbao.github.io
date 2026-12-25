import { createScene } from './scene.js';

let scene = null;
onmessage = ({ data }) => {
  if (data.sky) {
    scene = createScene(data.sky, data.petals, (w, h) => new OffscreenCanvas(w, h));
    return;
  }
  scene?.set(data);
};
postMessage('ready');
