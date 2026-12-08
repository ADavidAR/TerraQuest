import { distances } from "./elevation";
import { distanceTicks } from "./profileMetrics.mjs";
import {
  Map as VectorMap,
  Camera,
  GeoJSONSource,
  Layer,
  Marker,
  ImageSource,
} from "@maplibre/maplibre-react-native";
import { useCallback, useMemo, useRef, useState } from "react";
import { sheets } from "./topographicSheets";
import { Text, View, Pressable } from "react-native";
import { bounds } from "./route";
import { mapStyle, tileStyle } from "./mapStyle.native";
import RouteLocation from "./RouteLocation.native";

export default function RouteMap({
  geometry,
  active = false,
  onMapTouch,
  points = [],
  onAdd,
  onPoint,
  center = [-88.68, 14.55],
}) {
  const map = useRef(null),
    camera = useRef(null);
  const [mapBearing, setMapBearing] = useState(0);
  const distanceMarkers = useMemo(() => {
    if (!geometry) return [];
    const coords = geometry.coordinates;
    const meters = distances(coords);
    const total = meters.at(-1);
    return distanceTicks(total).filter(d => d > 0 && d < total).map(d => {
      const end = meters.findIndex(m => m >= d);
      const f = (d - meters[end - 1]) / (meters[end] - meters[end - 1]);
      const start = coords[end - 1];
      const position = start.map((value, i) => value + f * (coords[end][i] - value));
      return { position, label: total < 1000 ? d + " m" : d / 1000 + " km" };
    });
  }, [geometry]);
  const readBearing = useCallback(({ nativeEvent }) => {
    if (Number.isFinite(nativeEvent.bearing)) setMapBearing(nativeEvent.bearing);
  }, []);
  async function zoom(step) {
    const current = await map.current?.getZoom();
    if (Number.isFinite(current))
      camera.current?.zoomTo(Math.min(20, Math.max(1, current + step)), {
        duration: 180,
      });
  }
  const initial = geometry
    ? {
        bounds: bounds(geometry.coordinates),
        padding: { top: 28, right: 28, bottom: 28, left: 28 },
      }
    : { center, zoom: 11 };
  return (
    <View>
      <View
        onTouchStart={() => onMapTouch?.(true)}
        onTouchEnd={(e) => {
          if (!e.nativeEvent.touches.length) onMapTouch?.(false);
        }}
        onTouchCancel={() => onMapTouch?.(false)}
      >
        <VectorMap
          ref={map}
          dragPan
          touchZoom
          doubleTapZoom
          style={{ height: 360, overflow: "hidden" }}
          mapStyle={mapStyle}
          onRegionIsChanging={readBearing}
          onRegionDidChange={readBearing}
          onPress={onAdd ? (e) => onAdd(e.nativeEvent.lngLat) : undefined}
        >
          <Camera ref={camera} initialViewState={initial} />
          {!tileStyle &&
            sheets.map((sheet) => (
              <ImageSource
                key={sheet.id}
                id={"sheet-" + sheet.id}
                url={sheet.image}
                coordinates={sheet.coordinates}
              >
                <Layer
                  id={"relief-" + sheet.id}
                  type="raster"
                  beforeId="topography"
                />
              </ImageSource>
            ))}
          {geometry && (
            <GeoJSONSource
              id="trail"
              data={{ type: "Feature", properties: {}, geometry }}
            >
              <Layer
                id="trail-line"
                type="line"
                paint={{ "line-color": "#a14c0c", "line-width": 5 }}
              />
            </GeoJSONSource>
          )}
          {distanceMarkers.map(({ position, label }) => (
            <Marker key={label} lngLat={position}>
              <Text style={{ color: "#18352e", backgroundColor: "#fff", paddingHorizontal: 4, borderRadius: 4, fontSize: 11 }}>
                {label}
              </Text>
            </Marker>
          ))}
          {points.map((p, i) => (
            <Marker
              key={i}
              lngLat={p}
              onPress={onPoint ? () => onPoint(i) : undefined}
            >
              <Text
                style={{
                  color: "white",
                  backgroundColor: "#254c40",
                  padding: 5,
                  borderRadius: 10,
                }}
              >
                {i + 1}
              </Text>
            </Marker>
          ))}
          {active && geometry && <RouteLocation geometry={geometry} mapBearing={mapBearing} />}
        </VectorMap>
      </View>
      <View style={{ position: "absolute", top: 8, right: 8, gap: 3 }}>
        {[1, -1].map((step) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={step === 1 ? "Acercar mapa" : "Alejar mapa"}
            key={step}
            onPress={() => zoom(step)}
            style={({ pressed }) => ({
              borderWidth: 1,
              borderColor: "#637c72",
              backgroundColor: pressed ? "#e8f2f6" : "white",
              borderRadius: 6,
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <Text style={{ fontSize: 24, color: "#254c40" }}>
              {step === 1 ? "+" : "−"}
            </Text>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: "#254c40", marginTop: 4 }}>
        ━ Recorrido · ① {onAdd ? "Punto de trazado" : "Checkpoint"} · <Text style={{ color: "#075bd5" }}>●</Text> Ubicación actual
      </Text>
      {!tileStyle && (
        <Text style={{ fontSize: 11 }}>
          Curvas de nivel en metros · © OpenTopoMap (CC BY-SA 3.0),
          OpenStreetMap, SRTM
        </Text>
      )}
    </View>
  );
}
