import React, { useState } from "react";
import { View, Pressable } from "react-native";
import Svg, { Path, Polyline, Circle, Text as Label } from "react-native-svg";
const sample = [
  [0.12, 0.82],
  [0.49, 0.46],
  [0.83, 0.19],
];
export default function Terrain({
  points = sample,
  layer = "Relieve",
  onPoint,
  onAdd,
}) {
  const [width, resize] = useState(340),
    height = 252;
  const coords = points.map(([x, y]) => [x * width, y * height]);
  return (
    <View
      onLayout={(e) => resize(e.nativeEvent.layout.width)}
      style={{
        height,
        overflow: "hidden",
        borderRadius: 14,
        backgroundColor: layer === "Relieve" ? "#dce6d2" : "#d2e8e7",
      }}
    >
      <Svg width="100%" height={height}>
        {Array.from({ length: 16 }, (_, i) => (
          <Path
            key={i}
            d={
              "M -20 " +
              (i * 23 - 70) +
              " Q 70 " +
              (i * 19 + 33) +
              " 160 " +
              (i * 24 - 40) +
              " T 500 " +
              (i * 25 - 56)
            }
            fill="none"
            stroke="#9cab92"
            strokeWidth={i % 3 === 0 ? 1.4 : 0.6}
          />
        ))}
        <Polyline
          points={coords.map((p) => p.join(",")).join(" ")}
          fill="none"
          stroke="#aa550f"
          strokeWidth="4"
        />
        {coords.map(([x, y], i) => (
          <Circle
            key={i}
            cx={x}
            cy={y}
            r={7}
            fill="#f9f6dd"
            stroke="#295744"
            strokeWidth={3}
          />
        ))}
        <Label x="15" y="22" fontSize="11" fill="#385244">
          N ↑
        </Label>
      </Svg>
      {onAdd && (
        <Pressable
          accessibilityLabel="Añadir punto al trazado"
          style={{ position: "absolute", inset: 0 }}
          onPress={(e) =>
            onAdd([
              Math.max(0, Math.min(1, e.nativeEvent.locationX / width)),
              Math.max(0, Math.min(1, e.nativeEvent.locationY / height)),
            ])
          }
        />
      )}
      {onPoint &&
        coords.map(([x, y], i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={"Punto " + (i + 1)}
            style={{
              position: "absolute",
              left: x - 20,
              top: y - 20,
              width: 40,
              height: 40,
            }}
            onPress={() => onPoint(i)}
          />
        ))}
    </View>
  );
}
