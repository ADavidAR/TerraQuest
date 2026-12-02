import {
  Map as VectorMap,
  Camera,
  GeoJSONSource,
  Layer,
  Marker,
} from "@maplibre/maplibre-react-native";
import { Text } from "react-native";
import { bounds } from "./route";
import { mapStyle } from "./mapStyle.native";
import RouteLocation from "./RouteLocation.native";

export default function RouteMap({
  geometry,
  active = false,
  points = [],
  onAdd,
  onPoint,
  center = [-88.68, 14.55],
}) {
  const initial = geometry
    ? {
        bounds: bounds(geometry.coordinates),
        padding: { top: 28, right: 28, bottom: 28, left: 28 },
      }
    : { center, zoom: 11 };
  return (
    <VectorMap
      style={{ height: 310 }}
      mapStyle={mapStyle}
      onPress={onAdd ? (e) => onAdd(e.nativeEvent.lngLat) : undefined}
    >
      <Camera initialViewState={initial} />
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
      {active && geometry && <RouteLocation geometry={geometry} />}
    </VectorMap>
  );
}
