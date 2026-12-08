import { saveProfile } from "../../backend-local/localAccounts";
import { localTransactions } from "../../backend-local/transactions.mjs";
import storage from "../../backend-local/storage";
import { profileStops } from "../../backend-local/profileStops.mjs";
import React, { createContext, useContext, useState, useEffect } from "react";

import { savedRoutes, syncRoutes } from "../routing/repository";
import { readCompletions, recordCompletion } from "../../backend-local/expeditions";
import elevations from "../../assets/field/elevations.json";
import { localTrails } from "../../backend-local/localTrails";

export const forest = require("../../assets/field/forest.jpg");
export const volcano = require("../../assets/field/volcano.jpg");
export const portrait = require("../../assets/field/portrait.jpg");
export const trails = [
  {
    id: "celaque",
    name: "Cerro Las Minas",
    place: "Parque Nacional Celaque · Lempira",
    level: "Difícil",
    photo: forest,
  },
  {
    id: "bejuco",
    name: "Sendero Cascada El Bejuco",
    place: "Pico Bonito · Atlántida",
    level: "Moderado",
    photo: forest,
  },
  {
    id: "tigra",
    name: "Jutiapa a El Rosario",
    place: "La Tigra · Francisco Morazán",
    level: "Fácil",
    photo: forest,
  },
  {
    id: "acatenango",
    name: "Camino de acceso al Acatenango",
    place: "Chimaltenango · Guatemala",
    level: "Difícil",
    photo: volcano,
  },
  {
    id: "picacho",
    name: "Sendero del mirador de El Picacho",
    place: "Parque Naciones Unidas El Picacho · Tegucigalpa",
    level: "Fácil",
    photo: forest,
  },
  {
    id: "unah",
    name: "Paseo por Ciudad Universitaria UNAH",
    place: "Ciudad Universitaria José Trinidad Reyes · Tegucigalpa",
    level: "Fácil",
    photo: forest,
  },
].map((trail) => {
  const { coordinates, offlinePackageId, km, seconds, maneuvers } =
    localTrails[trail.id];
  return {
    ...trail,
    offlinePackageId,
    bundled: true,
    elevation: elevations[trail.id],
    checkpoints: [coordinates[0], coordinates[coordinates.length - 1]],
    interestStops: profileStops(elevations[trail.id]),
    km,
    seconds,
    maneuvers,
    time: Math.max(1, Math.round(seconds / 60)) + " min",
    geometry: { type: "LineString", coordinates },
    waypoints: [coordinates[0], coordinates[coordinates.length - 1]],
  };
});
export const badges = [
  {
    name: "Leyenda Andes",
    tier: "Oro",
    artwork: require("../../assets/field/andes.png"),
    goal: "Completar diez expediciones de montaña.",
  },
  {
    name: "Cima 3,000 m",
    tier: "Plata",
    artwork: require("../../assets/field/cima.png"),
    goal: "Alcanzar una cumbre de tres mil metros.",
  },
  {
    name: "Primeros 10K",
    tier: "Bronce",
    artwork: require("../../assets/field/diez.png"),
    goal: "Recorrer diez kilómetros acumulados.",
  },
  {
    name: "Madrugador",
    tier: "Bronce",
    artwork: require("../../assets/field/sol.png"),
    goal: "Iniciar una expedición antes del amanecer.",
  },
];
export const events = [
  {
    id: "volcan",
    name: "Caminata de acceso al Acatenango",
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
const transactions = localTransactions(storage, events);
const initial = {
  invoices: [], gross: 0,
  signedIn: false,
  profile: {
    name: "Explorador",
    alias: "AndesWalker_99",
    specialty: "Senderismo",
    country: "Honduras",
  },
  routes: trails,
  events,
  trail: null,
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
  completions: [],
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
  async function enterSession(email, profile, catalogToken = null) {
    const completions = await readCompletions(email);
    let saved = await transactions(email, profile.role);
    // Recupera un cierre interrumpido después de escribir el historial de la cuenta.
    if (saved.expeditionId && completions.some(entry => entry.id === saved.expeditionId)) {
      saved = await transactions(email, profile.role, { type: "finish", id: saved.expeditionId });
    }
    setData((prev) => ({
      ...initial,
      ...saved,
      trail: saved.activeRoute,
      routes: prev.routes,
      signedIn: true,
      catalogToken,
      email,
      profile,
      completions,
    }));
  }
  async function transact(action) {
    const saved = await transactions(data.email, data.profile.role, action);
    setData(prev => prev.email === data.email ? {
      ...prev, ...saved,
      ...(action.type === "start" && { trail: saved.activeRoute }),
    } : prev);
  }
  async function editProfile(fields) {
    const edits = await saveProfile(data.email, fields);
    setData(prev => prev.signedIn && prev.email === data.email
      ? { ...prev, profile: { ...prev.profile, ...edits } }
      : prev);
  }
  function signOut() {
    setData((prev) => ({ ...initial, routes: prev.routes }));
  }
  async function finishExpedition(trail) {
    if (!data.expeditionId || data.activeTrailId !== trail.id) return;
    const completions = await recordCompletion(
      data.email,
      data.expeditionId,
      trail,
    );
    await transact({ type: "finish", id: data.expeditionId });
    setData((prev) =>
      prev.email !== data.email
        ? prev
        : {
            ...prev,
            completions,
            ...(prev.expeditionId === data.expeditionId && {
              activeTrailId: null,
              expeditionId: null,
            }),
          },
    );
  }
  const update = (patch) =>
    setData((prev) => {
      const changes = typeof patch === "function" ? patch(prev) : patch;
      return { ...prev, ...changes };
    });
  return (
    <Context.Provider
      value={{
        ...data,
        isOrganizer: data.profile.role === "organizador",
        update,
        enterSession,
        editProfile,
        signOut,
        finishExpedition,
        transact,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useSession = () => useContext(Context);
export const money = (value) => "$" + Number(value).toFixed(2);
