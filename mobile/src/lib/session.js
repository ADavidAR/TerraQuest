import React, { createContext, useContext, useState, useEffect } from "react";

import { savedRoutes, syncRoutes } from "../routing/repository";
import { localTrails } from "../routing/localTrails";

export const forest = require("../../assets/field/forest.jpg");
export const volcano = require("../../assets/field/volcano.jpg");
export const portrait = require("../../assets/field/portrait.jpg");
export const trails = [
  {
    id: "celaque",
    name: "Cerro Las Minas",
    place: "Parque Nacional Celaque · Lempira",
    km: 22.4,
    gain: 1780,
    level: "Difícil",
    time: "8–10 h",
    photo: forest,
  },
  {
    id: "bejuco",
    name: "Sendero Cascada El Bejuco",
    place: "Pico Bonito · Atlántida",
    km: 7.5,
    gain: 450,
    level: "Moderado",
    time: "3–4 h",
    photo: forest,
  },
  {
    id: "tigra",
    name: "La Esperanza a El Rosario",
    place: "La Tigra · Francisco Morazán",
    km: 6,
    gain: 210,
    level: "Fácil",
    time: "2–3 h",
    photo: forest,
  },
  {
    id: "acatenango",
    name: "Volcán Acatenango",
    place: "Chimaltenango · Guatemala",
    km: 13.5,
    gain: 2620,
    level: "Difícil",
    time: "7 h 30",
    photo: volcano,
  },
  {
    id: "picacho",
    name: "Sendero del mirador de El Picacho",
    place: "Parque Naciones Unidas El Picacho · Tegucigalpa",
    km: 0.41,
    level: "Fácil",
    time: "15–20 min",
    photo: forest,
  },
  {
    id: "unah",
    name: "Paseo por Ciudad Universitaria UNAH",
    place: "Ciudad Universitaria José Trinidad Reyes · Tegucigalpa",
    km: 0.36,
    level: "Fácil",
    time: "10–15 min",
    photo: forest,
  },
].map((trail) => {
  const { coordinates, offlinePackageId } = localTrails[trail.id];
  return {
    ...trail,
    offlinePackageId,
    demoGeometry: true,
    geometry: { type: "LineString", coordinates },
    waypoints: [coordinates[0], coordinates[coordinates.length - 1]],
    maneuvers: [],
  };
});
export const badges = [
  {
    name: "Leyenda Andes",
    tier: "Oro",
    symbol: "◆",
    goal: "Completar diez expediciones de montaña.",
  },
  {
    name: "Cima 3,000 m",
    tier: "Plata",
    symbol: "▲",
    goal: "Alcanzar una cumbre de tres mil metros.",
  },
  {
    name: "Primeros 10K",
    tier: "Bronce",
    symbol: "✦",
    goal: "Recorrer diez kilómetros acumulados.",
  },
  {
    name: "Madrugador",
    tier: "Bronce",
    symbol: "☀",
    goal: "Iniciar una expedición antes del amanecer.",
  },
];
export const events = [
  {
    id: "volcan",
    name: "Asalto al Volcán Acatenango",
    trail: trails[3],
    date: "24 nov 2026",
    price: 19.99,
    seats: 16,
  },
  {
    id: "bosque",
    name: "Travesía del Bosque Nublado",
    trail: trails[0],
    date: "12 dic 2026",
    price: 24.99,
    seats: 32,
  },
  {
    id: "cascada",
    name: "Circuito de las Cascadas",
    trail: trails[1],
    date: "18 dic 2026",
    price: 0,
    seats: 20,
  },
];
const initial = {
  profile: {
    name: "Explorador",
    alias: "AndesWalker_99",
    specialty: "Senderismo",
    country: "Honduras",
  },
  routes: trails,
  events,
  trail: trails[0],
  event: events[0],
  raidTrail: trails[0],
  equipment: ["Primeros 10K"],
  entries: [],
  visits: [],
  activeTrailId: null,
  visitsTrailId: null,
  accessToken: null,
  plan: null,
  method: null,
  draft: {},
  mission: null,
};
const Context = createContext(null);
export function SessionProvider({ children }) {
  const [data, setData] = useState(initial);
  useEffect(() => {
    let active = true;
    function include(rows) {
      if (!active || !rows.length) return;
      setData((prev) => {
        const all = new Map(prev.routes.map((r) => [r.id, r]));
        rows.forEach((r) => all.set(r.id, { ...r, photo: forest }));
        return { ...prev, routes: [...all.values()] };
      });
    }
    async function hydrate() {
      try {
        include(await savedRoutes());
      } catch (e) {
        console.warn("No se pudo abrir el catálogo local", e.message);
      }
      try {
        include(await syncRoutes());
      } catch (e) {
        console.warn("Se conserva la copia local del catálogo", e.message);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);
  const update = (patch) =>
    setData((prev) => ({
      ...prev,
      ...(typeof patch === "function" ? patch(prev) : patch),
    }));
  return (
    <Context.Provider value={{ ...data, update }}>{children}</Context.Provider>
  );
}
export const useSession = () => useContext(Context);
export const money = (value) => "$" + Number(value).toFixed(2);
