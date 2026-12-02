import { request } from "./route";

const configured = process.env.EXPO_PUBLIC_MAP_STYLE_URL;
// El estilo de demotiles tiene una plantilla de fuentes que aborta las descargas nativas.
export const tileStyle =
  configured && configured !== "https://demotiles.maplibre.org/style.json";
const base = {
  version: 8,
  sources: {
    world: {
      type: "geojson",
      data: require("../../assets/field/natural-earth-land-110m.json"),
      attribution: "Natural Earth",
    },
  },
  layers: [
    {
      id: "water",
      type: "background",
      paint: { "background-color": "#b8dce6" },
    },
    {
      id: "land",
      type: "fill",
      source: "world",
      paint: { "fill-color": "#dbe5d5", "fill-outline-color": "#91aa91" },
    },
  ],
};

export const mapStyle = tileStyle ? configured : base;
export const styleId = tileStyle ? configured : "natural-earth-110m-v1";

export async function offlineStyle(region) {
  const style = await request(configured);
  if (
    typeof style.glyphs === "string" &&
    new URL(style.glyphs, configured).hostname === "demotiles.maplibre.org"
  )
    throw new Error(
      "El estilo usa fuentes incompatibles con la descarga offline de MapLibre.",
    );
  return { ...region, mapStyle: configured };
}
