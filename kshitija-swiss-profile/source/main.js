// Page contract: ?f=h|v
import { setup, render, DUR, events } from './film.js';
const Q = new URLSearchParams(location.search);
await Promise.all(['300', '400', '500', '600', '700', '800'].map(w => document.fonts.load(`${w} 40px Archivo`, 'Kshitija 0123')));
setup(document.getElementById('c'), Q.get('f') || 'h');
window.DUR = DUR; window.EV = events(); window.render = render; window.READY = true;
