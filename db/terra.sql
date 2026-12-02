BEGIN;

CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE moneda (
    id_moneda     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    simbolo       CHAR(1)          NOT NULL,
    factor_dolar  DOUBLE PRECISION NOT NULL
);

CREATE TABLE pais (
    id_pais              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    geometria            geometry(MultiPolygon, 4326),
    codigo_iso2          CHAR(2)  NOT NULL UNIQUE,
    codigo_iso_numerico  CHAR(3)  NOT NULL UNIQUE,
    nombre               VARCHAR  NOT NULL,
    id_moneda            UUID     NOT NULL REFERENCES moneda (id_moneda)
);

CREATE TABLE especialidad (
    id_especialidad  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre           VARCHAR NOT NULL,
    descripcion      VARCHAR
);

CREATE TABLE rareza (
    id_rareza  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    etiqueta   VARCHAR NOT NULL UNIQUE
);

CREATE TABLE dificultad (
    id_dificultad  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    etiqueta       VARCHAR NOT NULL UNIQUE
);

CREATE TABLE rol (
    id_rol      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_rol  VARCHAR NOT NULL UNIQUE,
    editable    BOOLEAN NOT NULL
);

CREATE TABLE modulo (
    id_modulo    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    descripcion  TEXT
);

CREATE TABLE permiso (
    id_permiso    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_modulo     BIGINT NOT NULL REFERENCES modulo (id_modulo) ON DELETE CASCADE,
    endpoint_url  TEXT   NOT NULL
);

CREATE TABLE modulo_x_rol (
    id_rol        UUID    NOT NULL REFERENCES rol (id_rol)       ON DELETE CASCADE,
    id_modulo     BIGINT  NOT NULL REFERENCES modulo (id_modulo) ON DELETE CASCADE,
    acceso        BOOLEAN NOT NULL,
    modificacion  BOOLEAN NOT NULL,
    eliminacion   BOOLEAN NOT NULL,
    creacion      BOOLEAN NOT NULL,
    PRIMARY KEY (id_rol, id_modulo)
);

CREATE TABLE usuario (
    id_usuario       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_completo  VARCHAR NOT NULL,
    id_pais          UUID    NOT NULL REFERENCES pais (id_pais),
    correo           VARCHAR NOT NULL UNIQUE,
    password_hash    VARCHAR NOT NULL,
    activo           BOOLEAN NOT NULL DEFAULT TRUE,
    id_rol           UUID    NOT NULL REFERENCES rol (id_rol),
    CONSTRAINT ck_usuario_correo_formato
        CHECK (correo ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

CREATE OR REPLACE FUNCTION fn_usuario_id_pais_inmutable()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.id_pais IS DISTINCT FROM OLD.id_pais THEN
        RAISE EXCEPTION 'usuario.id_pais no puede modificarse una vez creado el usuario';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_usuario_id_pais_inmutable
    BEFORE UPDATE OF id_pais ON usuario
    FOR EACH ROW EXECUTE FUNCTION fn_usuario_id_pais_inmutable();

CREATE TABLE perfil_usuario (
    id_perfil           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario          UUID NOT NULL UNIQUE REFERENCES usuario (id_usuario),
    alias               VARCHAR,
    foto_perfil         VARCHAR,
    id_especialidad     UUID REFERENCES especialidad (id_especialidad),
    nivel_actual        INT NOT NULL DEFAULT 1 CHECK (nivel_actual >= 0),
    experiencia_actual  INT NOT NULL DEFAULT 0 CHECK (experiencia_actual >= 0),
    experiencia_total   INT NOT NULL DEFAULT 0 CHECK (experiencia_total >= 0),
    fecha               TIMESTAMP NOT NULL DEFAULT now(),
    estadisticas        JSONB
);

CREATE TABLE tipo_suscripcion (
    id_tipo_suscripcion  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre               VARCHAR NOT NULL,
    precio_dolar         INT     NOT NULL CHECK (precio_dolar >= 0),
    periodicidad         VARCHAR NOT NULL,
    cantidad_eventos     INT     CHECK (cantidad_eventos >= 0),
    descripcion          VARCHAR
);

CREATE TABLE suscripcion (
    id_suscripcion       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tipo_suscripcion  UUID      NOT NULL REFERENCES tipo_suscripcion (id_tipo_suscripcion),
    id_usuario           UUID      NOT NULL REFERENCES usuario (id_usuario),
    estado               BOOLEAN   NOT NULL,
    fecha_inicio         TIMESTAMP NOT NULL,
    fecha_expiracion     TIMESTAMP NOT NULL,
    fecha_cancelacion    TIMESTAMP NULL,
    CONSTRAINT ck_suscripcion_fechas CHECK (fecha_expiracion > fecha_inicio)
);

CREATE TABLE ruta (
    id_ruta                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_dificultad             UUID NOT NULL REFERENCES dificultad (id_dificultad),
    id_creador                UUID NOT NULL REFERENCES usuario (id_usuario),
    id_propietario            UUID NOT NULL REFERENCES usuario (id_usuario),
    titulo                    VARCHAR NOT NULL,
    descripcion               VARCHAR,
    geometria                 geometry(LineStringZ, 4326) NOT NULL,
    miniatura                 VARCHAR,
    tiempo_estimado           INT CHECK (tiempo_estimado >= 0),
    recompensa_experiencia    INT NOT NULL DEFAULT 0 CHECK (recompensa_experiencia >= 0),
    desnivel_positivo_metros  DOUBLE PRECISION,
    desnivel_negativo_metros  DOUBLE PRECISION,
    altitud_maxima_metros     DOUBLE PRECISION,
    altitud_minima_metros     DOUBLE PRECISION,
    pendiente_maxima          DOUBLE PRECISION,
    fecha_actualizacion       TIMESTAMP NOT NULL DEFAULT now(),
    fecha_creacion            TIMESTAMP NOT NULL DEFAULT now(),
    distancia_metros          DOUBLE PRECISION CHECK (distancia_metros >= 0),
    activa                    BOOLEAN NOT NULL DEFAULT TRUE,
    publica                   BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE ruta_x_pais (
    id_ruta  UUID NOT NULL REFERENCES ruta (id_ruta) ON DELETE CASCADE,
    id_pais  UUID NOT NULL REFERENCES pais (id_pais),
    PRIMARY KEY (id_ruta, id_pais)
);

CREATE TABLE punto_interes (
    id_punto    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre      VARCHAR NOT NULL,
    geometria   geometry(PointZ, 4326) NOT NULL UNIQUE
);

CREATE TABLE checkpoint (
    id_checkpoint               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_ruta                     UUID NOT NULL REFERENCES ruta (id_ruta),
    id_punto                    UUID NOT NULL REFERENCES punto_interes (id_punto),
    caracteristicas             JSONB,
    orden                       INT  NOT NULL,
    distancia_acumulada_metros  DOUBLE PRECISION,
    CONSTRAINT uq_checkpoint_ruta_punto UNIQUE (id_ruta, id_punto)
);

CREATE TABLE registro_checkpoint (
    id_registro_checkpoint  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_checkpoint           UUID NOT NULL REFERENCES checkpoint (id_checkpoint),
    id_usuario              UUID NOT NULL REFERENCES usuario (id_usuario),
    fecha_visita            TIMESTAMP,
    estado_validacion       INT NOT NULL DEFAULT 0,
    CONSTRAINT ck_registro_checkpoint_estado CHECK (estado_validacion IN (0, 1))
);

CREATE TABLE expedicion (
    id_expedicion              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario                 UUID NOT NULL REFERENCES usuario (id_usuario),
    id_ruta                    UUID NOT NULL REFERENCES ruta (id_ruta),
    fecha_inicio               TIMESTAMP NOT NULL DEFAULT now(),
    fecha_finalizacion         TIMESTAMP,
    distancia_recorrida_metro  DOUBLE PRECISION,
    desnivel_acumulado_metro   DOUBLE PRECISION,
    geometria_recorrida        geometry(LineStringZ, 4326),
    estado                     INT NOT NULL DEFAULT 0,
    CONSTRAINT ck_expedicion_estado CHECK (estado IN (0, 1))
);

CREATE TABLE mision (
    id_mision               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_dificultad           UUID NOT NULL REFERENCES dificultad (id_dificultad),
    nombre                  VARCHAR NOT NULL,
    id_ruta                 UUID NULL REFERENCES ruta (id_ruta),
    estadistica             JSONB,
    miniatura               VARCHAR NULL,
    descripcion             VARCHAR,
    es_campana              BOOLEAN NOT NULL DEFAULT FALSE,
    recompensa_experiencia  INT NOT NULL DEFAULT 0 CHECK (recompensa_experiencia >= 0)
);

CREATE TABLE progreso_mision (
    id_mision         UUID NOT NULL REFERENCES mision (id_mision),
    id_usuario        UUID NOT NULL REFERENCES usuario (id_usuario),
    progreso_actual   DOUBLE PRECISION NOT NULL DEFAULT 0,
    fecha_completado  DATE NULL,
    estado            INT NOT NULL DEFAULT 0,

    CONSTRAINT ck_progreso_mision_estado CHECK (estado BETWEEN 0 AND 4),
    PRIMARY KEY (id_mision, id_usuario)
);

CREATE TABLE requisitos_mision (
    id_mision_principal  UUID NOT NULL REFERENCES mision (id_mision) ON DELETE CASCADE,
    id_requisito         UUID NOT NULL REFERENCES mision (id_mision) ON DELETE CASCADE,
    PRIMARY KEY (id_mision_principal, id_requisito),
    CONSTRAINT ck_requisitos_mision_distinta CHECK (id_mision_principal <> id_requisito)
);

CREATE TABLE campana (
    id_campana                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_mision                 UUID NOT NULL UNIQUE REFERENCES mision (id_mision),
    id_organizador            UUID NOT NULL REFERENCES usuario (id_usuario),
    cupos                     INT  NOT NULL CHECK (cupos >= 0),
    fecha_inicio              TIMESTAMP NOT NULL,
    fecha_fin                 TIMESTAMP NOT NULL,
    precio_inscripcion_dolar  INT  NOT NULL DEFAULT 0 CHECK (precio_inscripcion_dolar >= 0),
    CONSTRAINT ck_campana_fechas CHECK (fecha_fin > fecha_inicio)
);

CREATE TABLE insignia (
    id_insignia    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_mision      UUID NOT NULL REFERENCES mision (id_mision),
    titulo         VARCHAR NOT NULL,
    id_rareza      UUID NOT NULL REFERENCES rareza (id_rareza),
    url_img        VARCHAR,
    url_thumbnail  VARCHAR
);

CREATE TABLE usuario_x_insignia (
    id_insignia        UUID NOT NULL REFERENCES insignia (id_insignia),
    id_usuario         UUID NOT NULL REFERENCES usuario (id_usuario),
    equipada           BOOLEAN NOT NULL DEFAULT FALSE,
    posicion_equipada  SMALLINT,
    PRIMARY KEY (id_insignia, id_usuario)
);

CREATE TABLE facturas (
    id_factura    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario    UUID NOT NULL REFERENCES usuario (id_usuario),
    fecha_compra  TIMESTAMP NOT NULL DEFAULT now(),
    total         INT NOT NULL CHECK (total >= 0),
    impuesto      INT NOT NULL DEFAULT 0 CHECK (impuesto >= 0)
);

CREATE TABLE detalle_factura (
    id_factura       UUID NOT NULL REFERENCES facturas (id_factura),
    id_detalle       UUID NOT NULL,
    tipo_detalle     VARCHAR NOT NULL,
    precio_unitario  INT NOT NULL CHECK (precio_unitario >= 0),
    cantidad         INT NOT NULL CHECK (cantidad > 0),
    subtotal         INT NOT NULL CHECK (subtotal >= 0),
    PRIMARY KEY (id_factura, id_detalle)
);

CREATE TABLE pago (
    id_pago     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_factura  UUID NOT NULL REFERENCES facturas (id_factura),
    monto       INT  NOT NULL CHECK (monto >= 0),
    estado      INT  NOT NULL DEFAULT 0,
    fecha       TIMESTAMP NOT NULL DEFAULT now(),
    CONSTRAINT ck_pago_estado CHECK (estado IN (0, 1))
);

CREATE TABLE usuarios_x_campana (
    id_campana  UUID NOT NULL REFERENCES campana (id_campana),
    id_usuario  UUID NOT NULL REFERENCES usuario (id_usuario),
    id_factura  UUID REFERENCES facturas (id_factura),
    asistencia  BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id_campana, id_usuario)
);

CREATE TABLE metodo_cobro (
    id_metodo_cobro  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario       UUID NOT NULL REFERENCES usuario (id_usuario),
    numero_tarjeta   VARCHAR NOT NULL
);

CREATE TABLE liquidacion (
    id_liquidacion     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_campana         UUID NOT NULL REFERENCES campana (id_campana),
    monto_bruto        INT  NOT NULL CHECK (monto_bruto >= 0),
    monto_comision     INT  NOT NULL CHECK (monto_comision >= 0),
    monto_organizador  INT  NOT NULL CHECK (monto_organizador >= 0),
    estado             VARCHAR NOT NULL,
    fecha_liquidacion  TIMESTAMP,
    id_metodo_cobro    UUID NOT NULL REFERENCES metodo_cobro (id_metodo_cobro)
);

CREATE TABLE dorsal (
    id_dorsal            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_campana           UUID NOT NULL REFERENCES campana (id_campana),
    id_usuario           UUID NOT NULL REFERENCES usuario (id_usuario),
    codigo_dorsal        VARCHAR NOT NULL,
    codigo_verificacion  VARCHAR NOT NULL UNIQUE,
    categoria            VARCHAR,
    fecha_emision        TIMESTAMPTZ NOT NULL DEFAULT now(),
    estado               VARCHAR NOT NULL
);

CREATE TABLE dispositivo_sync (
    id_dispositivo         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario             UUID NOT NULL REFERENCES usuario (id_usuario),
    ultima_sincronizacion  TIMESTAMPTZ,
    cursor_sincronizacion  VARCHAR,
    fecha_registro         TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE paquete_offline (
    id_paquete        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_ruta           UUID REFERENCES ruta (id_ruta),
    version           VARCHAR NOT NULL,
    tipo              VARCHAR NOT NULL,
    url_descarga      TEXT    NOT NULL,
    tamano_bytes      BIGINT  NOT NULL CHECK (tamano_bytes >= 0),
    checksum          VARCHAR NOT NULL,
    fecha_generacion  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX idx_paquete_offline_ruta_tipo_version
    ON paquete_offline (id_ruta, tipo, version) WHERE id_ruta IS NOT NULL;

CREATE INDEX idx_pais_geometria                ON pais        USING GIST (geometria);
CREATE INDEX idx_ruta_geometria                ON ruta        USING GIST (geometria);
CREATE INDEX idx_punto_interes_geometria       ON punto_interes USING GIST (geometria);
CREATE INDEX idx_expedicion_geometria_recorrida ON expedicion USING GIST (geometria_recorrida);

CREATE INDEX idx_pais_moneda               ON pais (id_moneda);
CREATE INDEX idx_permiso_modulo            ON permiso (id_modulo);
CREATE INDEX idx_modulo_x_rol_modulo       ON modulo_x_rol (id_modulo);
CREATE INDEX idx_usuario_pais              ON usuario (id_pais);
CREATE INDEX idx_usuario_rol               ON usuario (id_rol);
CREATE INDEX idx_perfil_usuario_especialidad ON perfil_usuario (id_especialidad);
CREATE INDEX idx_suscripcion_usuario       ON suscripcion (id_usuario);
CREATE INDEX idx_suscripcion_tipo          ON suscripcion (id_tipo_suscripcion);
CREATE INDEX idx_ruta_dificultad           ON ruta (id_dificultad);
CREATE INDEX idx_ruta_creador              ON ruta (id_creador);
CREATE INDEX idx_ruta_propietario          ON ruta (id_propietario);
CREATE INDEX idx_ruta_x_pais_pais          ON ruta_x_pais (id_pais);
CREATE INDEX idx_checkpoint_punto          ON checkpoint (id_punto);
CREATE INDEX idx_registro_checkpoint_chk   ON registro_checkpoint (id_checkpoint);
CREATE INDEX idx_registro_checkpoint_usr   ON registro_checkpoint (id_usuario);
CREATE INDEX idx_expedicion_usuario        ON expedicion (id_usuario);
CREATE INDEX idx_expedicion_ruta           ON expedicion (id_ruta);
CREATE INDEX idx_mision_dificultad         ON mision (id_dificultad);
CREATE INDEX idx_mision_ruta               ON mision (id_ruta);
CREATE INDEX idx_progreso_mision_usuario   ON progreso_mision (id_usuario);
CREATE INDEX idx_requisitos_mision_req     ON requisitos_mision (id_requisito);
CREATE INDEX idx_campana_organizador       ON campana (id_organizador);
CREATE INDEX idx_insignia_mision           ON insignia (id_mision);
CREATE INDEX idx_insignia_rareza           ON insignia (id_rareza);
CREATE INDEX idx_usuario_x_insignia_usuario ON usuario_x_insignia (id_usuario);
CREATE INDEX idx_facturas_usuario          ON facturas (id_usuario);
CREATE INDEX idx_pago_factura              ON pago (id_factura);
CREATE INDEX idx_usuarios_x_campana_usuario ON usuarios_x_campana (id_usuario);
CREATE INDEX idx_usuarios_x_campana_factura ON usuarios_x_campana (id_factura);
CREATE INDEX idx_metodo_cobro_usuario      ON metodo_cobro (id_usuario);
CREATE INDEX idx_liquidacion_campana       ON liquidacion (id_campana);
CREATE INDEX idx_liquidacion_metodo_cobro  ON liquidacion (id_metodo_cobro);
CREATE INDEX idx_dorsal_campana            ON dorsal (id_campana);
CREATE INDEX idx_dorsal_usuario            ON dorsal (id_usuario);
CREATE INDEX idx_dispositivo_sync_usuario  ON dispositivo_sync (id_usuario);

COMMIT;
