import process from 'node:process';
import { atelier } from '../../../../scripts/atelier.js';

const [scene, plan, gauche, droite, temps = '0,1,2,3'] = process.argv.slice(2);
const instants = temps.split(',').map(Number);
if (
  !scene ||
  !plan ||
  ![gauche, droite].every((n) => /^\d+$/.test(n)) ||
  Number(gauche) === Number(droite) ||
  temps.split(',').some((s) => !s.trim()) ||
  instants.some((t, i) => !Number.isFinite(t) || t < 0 || t <= instants[i - 1])
) {
  throw new Error('Donner la scène, le plan, deux indices distincts et les secondes en ordre croissant. Syntaxe : SCENE PLAN 0 1 0,1,2,3');
}

const A = await atelier();
try {
  if (!A.scenes.includes(scene)) throw new Error('Scène inconnue : ' + scene);
  const prise = (await A.lireScene(scene)).plans.find((p) => p.id === plan);
  if (!prise) throw new Error('Plan inconnu : ' + plan);
  const p = await A.monter(scene, prise);
  try {
    let avant = 0;
    for (const t of instants) {
      A.avancer(p, avant, t);
      avant = t;
      const [a, b] = [Number(gauche), Number(droite)];
      for (const i of [a, b]) {
        let objet = p.acteurs[i]?.objet;
        while (objet && objet.visible && objet !== p.scene) objet = objet.parent;
        if (objet !== p.scene) throw new Error(`À ${t} s, acteur ${i} absent du plateau ou masqué.`);
      }
      for (const [de, vers] of [
        [a, b],
        [b, a],
      ]) {
        if (p.acteurs[de].cible?.qui !== p.acteurs[vers]) {
          throw new Error(`À ${t} s, l’acteur ${de} ne vise pas les yeux de l’acteur ${vers}. Vérifier regarder(partenaire).`);
        }
      }
    }
    console.log(`${scene} / ${plan} — cibles réciproques à ${temps} s. Vérifier les angles et les images.`);
  } finally {
    p.liberer();
  }
} finally {
  await A.fermer();
}
