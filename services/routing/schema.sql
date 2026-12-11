-- Shared planning catalogue. Only routes explicitly published by the planner belong here.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE TABLE IF NOT EXISTS ruta_planificada (
  id text PRIMARY KEY,
  geom geometry(LineString,4326) NOT NULL,
  propiedades jsonb NOT NULL,
  creada_en timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ruta_planificada_geom_idx ON ruta_planificada USING gist(geom);
