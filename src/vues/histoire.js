import { h } from './dom.js';
export function monter(zone) {
  zone.append(h('p.attente', {}, 'Histoire : à venir.'));
}
