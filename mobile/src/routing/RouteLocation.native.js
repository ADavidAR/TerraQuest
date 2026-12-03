import { useCallback, useState } from "react";
import { AppState, Platform } from "react-native";
import { useFocusEffect } from "expo-router";
import {
  GeoJSONSource,
  Layer,
  LocationManager,
} from "@maplibre/maplibre-react-native";
import { currentRoutePosition, maxFixAgeMs } from "./proximity";

export default function RouteLocation({ geometry }) {
  const [position, setPosition] = useState(null);
  useFocusEffect(
    useCallback(() => {
      let focused = true,
        listening = false,
        requesting = false,
        expiry;
      function receive({ coords, timestamp }) {
        if (!listening) return;
        clearTimeout(expiry);
        // Core Location devuelve segundos y Android devuelve milisegundos.
        const age = Date.now() - timestamp * (Platform.OS === "ios" ? 1000 : 1);
        const point = currentRoutePosition(coords, age, geometry);
        setPosition(point);
        if (point)
          expiry = setTimeout(() => setPosition(null), maxFixAgeMs - age);
      }
      function stop() {
        if (listening) LocationManager.removeListener(receive);
        listening = false;
        clearTimeout(expiry);
        setPosition(null);
      }
      async function sync(state) {
        if (state !== "active") {
          stop();
          return;
        }
        if (listening || requesting) return;
        requesting = true;
        try {
          const granted = await LocationManager.requestPermissions();
          if (focused && AppState.currentState === "active" && granted) {
            listening = true;
            LocationManager.addListener(receive);
          }
        } catch {
          if (focused) stop();
        } finally {
          requesting = false;
        }
      }
      const subscription = AppState.addEventListener("change", sync);
      sync(AppState.currentState);
      return () => {
        focused = false;
        subscription.remove();
        stop();
      };
    }, [geometry]),
  );

  if (!position) return null;
  return (
    <GeoJSONSource
      id="ubicacion"
      data={{ type: "Point", coordinates: position }}
    >
      <Layer
        id="ubicacion-halo"
        type="circle"
        paint={{
          "circle-radius": 18,
          "circle-color": "rgba(18, 100, 225, 0.22)",
          "circle-stroke-width": 1,
          "circle-stroke-color": "rgba(7, 70, 150, 0.55)",
        }}
      />
      <Layer
        id="ubicacion-actual"
        type="circle"
        paint={{
          "circle-radius": 10,
          "circle-color": "#075bd5",
          "circle-stroke-width": 3,
          "circle-stroke-color": "#ffffff",
        }}
      />
    </GeoJSONSource>
  );
}
