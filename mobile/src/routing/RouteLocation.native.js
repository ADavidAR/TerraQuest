import { useCallback, useEffect, useState } from "react";
import { AppState, Image, Platform } from "react-native";
import { watchHeadingAsync } from "expo-location";
import { useFocusEffect } from "expo-router";
import {
  GeoJSONSource,
  Layer,
  LocationManager,
  Marker,
} from "@maplibre/maplibre-react-native";
import { currentRoutePosition, maxFixAgeMs } from "./proximity";

function HeadingMarker({ position, mapBearing }) {
  const [heading, setHeading] = useState(null);

  useEffect(() => {
    let mounted = true;
    let subscription;
    const clear = () => {
      if (mounted) setHeading(null);
    };
    async function start() {
      try {
        const listener = await watchHeadingAsync(({ trueHeading, magHeading }) => {
          if (!mounted) return;
          const bearing = Number.isFinite(trueHeading) && trueHeading >= 0
            ? trueHeading
            : magHeading;
          setHeading(Number.isFinite(bearing) && bearing >= 0 ? bearing : null);
        }, clear);
        if (mounted) subscription = listener;
        else listener.remove();
      } catch {
        clear();
      }
    }
    start();
    return () => {
      mounted = false;
      subscription?.remove();
    };
  }, []);

  if (heading === null) return null;
  return (
    <Marker id="ubicacion-rumbo" lngLat={position} pointerEvents="none">
      <Image
        source={require("../../assets/rumbo.png")}
        accessible={false}
        style={{
          width: 54,
          height: 54,
          transform: [{ rotate: `${heading - mapBearing}deg` }],
        }}
      />
    </Marker>
  );
}

export default function RouteLocation({ geometry, mapBearing }) {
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
    <>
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
      <HeadingMarker position={position} mapBearing={mapBearing} />
    </>
  );
}
