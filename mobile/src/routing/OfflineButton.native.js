import { useEffect, useRef, useState } from "react";
import { OfflineManager } from "@maplibre/maplibre-react-native";
import { Button, Txt } from "../components/ui";
import { offlineStyle, styleId, tileStyle } from "./mapStyle.native";
import { savedPackage, storePackage } from "./repository";
import { localPackage, resolvePackage } from "./offlinePackages";

const apiRoot = process.env.EXPO_PUBLIC_OFFLINE_API_URL;
const pending = new Map();

async function routePacks(route) {
  return (await OfflineManager.getPacks()).filter(
    (p) => p.metadata.routeId === route.id && p.metadata.style === styleId,
  );
}

function packageSignature(metadata) {
  return [metadata.id_paquete, metadata.version, metadata.checksum].join("/");
}

function matchesPack(pack, signature, region) {
  if (pack.metadata.signature) return pack.metadata.signature === signature;
  // Los paquetes anteriores usaban estos niveles y solo guardaban la cobertura.
  return (
    region.minZoom === 10 &&
    region.maxZoom === 15 &&
    region.bounds.every((value, i) => Math.abs(value - pack.bounds?.[i]) < 1e-6)
  );
}

function obtainPack(route, { region, metadata }) {
  const signature = packageSignature(metadata);
  const key = JSON.stringify([route.id, styleId, signature]);
  if (!pending.has(key)) {
    const task = routePacks(route).then(
      async (packs) =>
        packs.find((p) => matchesPack(p, signature, region)) ||
        OfflineManager.createPack(
          {
            ...(await offlineStyle(region)),
            metadata: {
              routeId: route.id,
              style: styleId,
              signature,
              createdAt: Date.now(),
            },
          },
          () => {},
          () => {},
        ),
    );
    pending.set(
      key,
      task.finally(() => pending.delete(key)),
    );
  }
  return pending.get(key);
}

export default function OfflineButton({ route, accessToken }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(true);
  const [available, setAvailable] = useState(false);
  const start = useRef(null);
  useEffect(() => {
    let alive = true,
      locked = true,
      watched;
    function progress(pack, status) {
      if (!alive) return;
      const complete = status.state === "complete";
      setAvailable(complete);
      locked = status.state === "active";
      setBusy(locked);
      setMessage(
        complete
          ? "Mapa disponible sin conexión"
          : Math.floor(status.percentage) + " % descargado",
      );
    }
    function failure(pack, error) {
      if (!alive) return;
      locked = false;
      setBusy(false);
      setMessage(error.message || "Error al descargar el mapa.");
    }
    async function observe(pack, resume) {
      if (!alive) return;
      if (watched) OfflineManager.removeListener(watched.id);
      watched = pack;
      await OfflineManager.addListener(pack.id, progress, failure);
      const status = await pack.status();
      if (!alive) return;
      if (resume && status.state === "inactive") {
        await pack.resume();
        if (alive) progress(pack, await pack.status());
      } else progress(pack, status);
    }
    async function restore() {
      if (!tileStyle) {
        const cached = await savedPackage(route);
        if (!alive) return;
        setAvailable(!!cached);
        setMessage(cached ? "Ruta y mapa base disponibles sin conexión" : "");
        locked = false;
        setBusy(false);
        return;
      }
      let packs = await routePacks(route);
      if (!alive) return;
      const descriptor = apiRoot && route.offlinePackageId
        ? await savedPackage(route)
        : localPackage(route);
      if (!alive) return;
      if (descriptor) {
        const { region, metadata } = descriptor;
        const signature = packageSignature(metadata);
        packs = packs.filter((pack) => matchesPack(pack, signature, region));
      }
      else packs = [];
      // También reconoce descargas de la versión anterior, sin firma ni fecha.
      const latest = packs.sort(
        (a, b) => (b.metadata.createdAt || 0) - (a.metadata.createdAt || 0),
      )[0];
      if (latest) await observe(latest, false);
      else {
        locked = false;
        setBusy(false);
      }
    }
    start.current = async () => {
      if (locked) return;
      locked = true;
      setBusy(true);
      try {
        const descriptor = await resolvePackage(route, {
          apiRoot,
          accessToken,
        });
        await storePackage(route, descriptor);
        if (!alive) return;
        if (tileStyle) await observe(await obtainPack(route, descriptor), true);
        else {
          locked = false;
          setBusy(false);
          setAvailable(true);
          setMessage("Ruta y mapa base disponibles sin conexión");
        }
      } catch (error) {
        failure(null, error);
      }
    };
    restore().catch((error) => failure(null, error));
    return () => {
      alive = false;
      start.current = null;
      if (watched) OfflineManager.removeListener(watched.id);
    };
  }, [route, accessToken]);
  let label = tileStyle ? "Descargar mapa sin conexión" : "Guardar ruta sin conexión";
  if (available) {
    label = tileStyle ? "Mapa descargado" : "Ruta guardada";
    if (apiRoot && route.offlinePackageId) label = "Buscar actualización";
  }
  return (
    <>
      <Button
        secondary
        disabled={busy || (available && !(apiRoot && route.offlinePackageId))}
        onPress={() => start.current?.()}
      >
        {label}
      </Button>
      {!!message && <Txt>{message}</Txt>}
    </>
  );
}
