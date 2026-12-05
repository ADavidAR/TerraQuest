# Catálogo local de rutas planificadas

Este servicio de desarrollo escucha en 127.0.0.1:4310. Guarda únicamente las rutas que el usuario decide compartir. Las rutas privadas se conservan en SQLite en el teléfono. La tabla de planificación guarda líneas 2D y las indicaciones por tramo. La tabla de negocio `ruta` exige usuario, propietario, dificultad y geometría con elevación y conserva su esquema.

1. Configura `DATABASE_URL` para una base de desarrollo con PostGIS y aplica `psql "$env:DATABASE_URL" -f schema.sql` desde esta carpeta en PowerShell.
2. Ejecuta `npm ci` y `npm start`. El catálogo ofrece GET y POST en `/routes` y GET en `/routes/:id`. La lectura es pública. Para publicar, el servicio verifica la credencial Bearer de la cuenta organizadora del mock local. Para exposición pública se requiere integrarlo con el backend autenticado del proyecto.
3. En `mobile/.env.local`, configura `EXPO_PUBLIC_VALHALLA_URL` con la raíz de tu instancia de Valhalla con datos peatonales de la zona. Configura `EXPO_PUBLIC_MAP_STYLE_URL` con un estilo de senderismo que permita descargar teselas y `EXPO_PUBLIC_ROUTE_API_URL` con la raíz del catálogo. Usa HTTPS para servicios remotos. En desarrollo Android puedes usar `adb reverse tcp:4310 tcp:4310` con la dirección `http://127.0.0.1:4310` en un build que permita HTTP local.
4. Desde `mobile`, ejecuta `npx expo prebuild --platform android` y `npx expo run:android` para incorporar MapLibre y SQLite. El cálculo requiere conexión a Valhalla. Una ruta guardada conserva geometría, métricas e indicaciones al cerrar la aplicación. El botón de descarga guarda las teselas para la zona de esa ruta en el dispositivo.

## Paquetes offline

Por defecto, el mapa base viene incluido en la aplicación. «Guardar ruta sin conexión» conserva en SQLite el trazado, las paradas, las indicaciones y el descriptor del paquete. Este flujo funciona incluso en el primer arranque sin red. Las cuatro fichas de muestra incluyen trazados sintéticos.

El mapa base muestra las masas terrestres a escala 1:110 millones. Para obtener detalle de senderos, configura un estilo vectorial en `EXPO_PUBLIC_MAP_STYLE_URL` cuyo proveedor permita descargas offline. En ese modo, MapLibre descarga las teselas de la región y conserva su estado en la base nativa. El tamaño y SHA-256 del catálogo corresponden al descriptor. [Cartografía de Natural Earth](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson) · [Dominio público](https://www.naturalearthdata.com/about/terms-of-use/)

Para probar el contrato HTTP en Android, ejecuta `npm run offline:serve` desde `mobile`, conecta el dispositivo con `adb reverse tcp:4311 tcp:4311` y configura `EXPO_PUBLIC_OFFLINE_API_URL=http://127.0.0.1:4311/api` en `mobile/.env.local`. Reinicia Metro. El script sirve el listado paginado, los metadatos por UUID y los descriptores de las mismas cuatro regiones que usa la app localmente.

Para conectar el backend, cambia esa variable por su raíz HTTPS con `/api`. El catálogo de rutas entrega `properties.offlinePackageId` con el UUID del paquete asociado a la ruta. La app consulta `GET /api/offline-packages/{packageId}`, pasa el JWT de sesión cuando está disponible y descarga el descriptor desde `url_descarga`. El tipo definido para esta integración es `maplibre-region-v1`, con `bounds` en orden oeste, sur, este, norte, `minZoom` y `maxZoom`. El checksum usa el prefijo `sha256:` y 64 dígitos hexadecimales. Las rutas privadas generan su región localmente. La autenticación del backend deberá suministrar `accessToken` a la sesión móvil.

En una base existente, aplica `db/migrations/001_paquete_offline_ruta.sql` para asociar paquetes a rutas y versionarlos por tipo. En una base nueva la relación ya forma parte de `db/terra.sql`.
