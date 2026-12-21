import encre from './encre/index.js';
import cinema from './cinema/index.js';
import argile from './argile/index.js';
import papier from './papier/index.js';
import facettes from './facettes/index.js';
import peinture from './peinture/index.js';

/** Styles proposés. Une fois le choix validé, seul le style retenu reste ici. */
export const STYLES = { encre, cinema, argile, papier, facettes, peinture };
export const LISTE_STYLES = Object.values(STYLES);
