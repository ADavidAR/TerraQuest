BEGIN;
ALTER TABLE paquete_offline
    ADD COLUMN IF NOT EXISTS id_ruta UUID REFERENCES ruta (id_ruta);
CREATE UNIQUE INDEX IF NOT EXISTS idx_paquete_offline_ruta_tipo_version
    ON paquete_offline (id_ruta, tipo, version) WHERE id_ruta IS NOT NULL;
COMMIT;
