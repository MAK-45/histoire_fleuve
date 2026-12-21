const layers = ["sky", "lake", "pines", "road", "van"];
export default [
  {
    title: "La route du lac",
    text: "Le soleil glissait derrière les crêtes. Sur la route qui longeait le lac, le petit fourgon orange roulait encore, ses deux valises attachées sur le toit.",
    alt: "Un fourgon orange longe un lac de montagne au crépuscule.",
    assets: layers,
  },
  {
    title: "Les premières gouttes",
    text: "Une goutte frappa le pare-brise, puis une autre. Bientôt, le bruit de la pluie couvrit le ronronnement du moteur.",
    alt: "La pluie tombe sur la route du lac.",
    assets: [...layers, "rain"],
  },
];
