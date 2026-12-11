export function expeditionStats(history) {
  const trailIds = new Set(history.map((entry) => entry.trailId));
  const km = history.reduce((sum, entry) => sum + entry.km, 0);
  return { count: history.length, distinct: trailIds.size, km, trailIds };
}

export function missions(stats) {
  return [
    {
      name: "Primera expedición",
      goal: "Completa una ruta.",
      value: stats.count,
      target: 1,
    },
    {
      name: "Explorador de senderos",
      goal: "Completa tres rutas diferentes.",
      value: stats.distinct,
      target: 3,
    },
    {
      name: "Diez kilómetros",
      goal: "Acumula 10 km en rutas completadas.",
      value: stats.km,
      target: 10,
      unit: " km",
    },
    {
      name: "Mirador de El Picacho",
      goal: "Completa el sendero de El Picacho.",
      value: Number(stats.trailIds.has("picacho")),
      target: 1,
    },
    {
      name: "Paseo universitario",
      goal: "Completa la ruta de Ciudad Universitaria UNAH.",
      value: Number(stats.trailIds.has("unah")),
      target: 1,
    },
  ];
}
