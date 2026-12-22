export default {
  nom: 'Table de chevet',
  description: 'Petite table de nuit en bois sombre à dessus de marbre, un tiroir et une porte ; avec ou sans flacons de remèdes.',
  motsCles: ['chevet', 'table de nuit', 'table de chevet', 'meuble', 'chambre', 'marbre', 'tiroir', 'flacon', 'remède', 'médicament', 'fiole', 'malade', 'mobilier', 'ancien'],
  keywords: ['nightstand', 'bedside table', 'night table', 'bedroom', 'marble', 'drawer', 'medicine', 'bottle', 'vial', 'sick', 'furniture', 'antique'],
  dimensions: { l: 0.46, h: 0.74, p: 0.4 },
  vue: { az: 0.6, el: 0.35 },
  ancres: { dessus: [0, 0.74, 0] },
  params: {
    bois: { defaut: '#6b4430', role: 'Couleur du bois' },
    fioles: { defaut: false, role: 'Pose trois flacons de remèdes et un verre sur le marbre' },
  },
};
