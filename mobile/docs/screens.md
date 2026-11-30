# Pantallas y posibles modales de TerraQuest

## Alcance

Se incluyen únicamente las vistas de la aplicación visibles en las exportaciones de Figma proporcionadas en `TerraQuest.zip`, junto con posibles modales para sus interacciones.

Las pantallas están verificadas en las imágenes. Los modales son propuestas: ninguno aparece abierto en las exportaciones revisadas. La landing pública y el encabezado reutilizable no se cuentan como pantallas de la aplicación.

## Pantallas existentes

### Acceso

| ID | Pantalla | Contenido principal | Archivo de referencia |
| --- | --- | --- | --- |
| APP-01 | Iniciar sesión | Credenciales, mostrar u ocultar contraseña y acceso al registro. | `Login.png` |
| APP-02 | Crear cuenta | Nombre, alias, correo, contraseña, especialidad y país. | `Registro.png` |

### Exploración y actividad

| ID | Pantalla | Contenido principal | Archivo de referencia |
| --- | --- | --- | --- |
| APP-03 | Explorar rutas | Buscador, filtros de dificultad, tarjetas de rutas y acceso a eventos y creación de raids. | `Buscador de Rutas y Altimetría.png` |
| APP-04 | Mapa y seguimiento de expedición | Mapa del recorrido, ubicación, capas, puntos de interés, métricas y progreso de la actividad. | `Mapa y Niebla de Guerra.png` |
| APP-05 | Centro de misiones y desafíos | Desafíos, progreso y accesos a actividades y raids comunitarias. | `Retos y Raids Comunitarias.png` |

### Perfil y logros

| ID | Pantalla | Contenido principal | Archivo de referencia |
| --- | --- | --- | --- |
| APP-06 | Insignias y logros | Colección de insignias, progreso de desbloqueo y agrupación por rareza. | `Insignias Pixelart y Logros.png` |
| APP-07 | Perfil del explorador | Foto, alias, especialidad, nivel, experiencia e insignias equipadas; acceso a planes y dorsales. | `Perfil de Usuario y Roles RPG.png` |

### Eventos e inscripción

| ID | Pantalla | Contenido principal | Archivo de referencia |
| --- | --- | --- | --- |
| APP-08 | Eventos y rutas destacadas | Ruta destacada, altimetría, acción de comenzar ruta y próximas salidas. | `Eventos.png` |
| APP-09 | Catálogo de eventos y raids | Búsqueda de eventos, campaña destacada, fechas, cupos, precios y acceso a inscripción. | `Pantalla principal eventos.png` |
| APP-10 | Resumen de inscripción | Evento seleccionado, recorrido, participante y total antes de continuar al pago. | `Inicio de pago.png` |
| APP-11 | Método de pago | Selección del medio de pago y confirmación de la compra. | `Flujo de pago.png` |
| APP-12 | Confirmación y dorsal | Confirmación de inscripción, datos del dorsal y acciones para compartirlo o acceder a la expedición. | `Dorsal.png` |

APP-08 y APP-09 se conservan como dos vistas exportadas del módulo de eventos. Pueden ser variantes del mismo destino; las imágenes no permiten confirmar su relación dentro del prototipo.

### Organización de eventos y rutas

| ID | Pantalla | Contenido principal | Archivo de referencia |
| --- | --- | --- | --- |
| APP-13 | Crear raid o campaña | Nombre del evento, modalidad, fechas, hora, cupos, precio, ruta y contacto de la organización. | `Crear Raid.png` |
| APP-14 | Seleccionar ruta | Búsqueda y selección de una ruta existente; acceso a crear o subir una ruta. | `Seleccion de ruta.png` |
| APP-15 | Crear y guardar ruta | Trazado del recorrido, título, descripción, distancia, duración, dificultad y visibilidad. | `Confirmacion de ruta.png` |
| APP-16 | Planes de organizador y facturación | Planes, suscripción, resumen financiero, métodos de cobro, datos fiscales e historial de facturas. | `Planes Organizador y Facturación.png` |

En APP-13, el encabezado del diseño dice “Crear Expedición”, aunque el formulario corresponde a un evento organizado. En APP-15, el contenido es un editor de ruta, pese al nombre del archivo.

Las secciones de APP-16 forman parte de una sola vista larga; no se cuentan como pantallas independientes.

## Posibles modales

Todos los siguientes modales son propuestas asociadas a las pantallas anteriores. Su inclusión no implica que estén diseñados ni que todas sus acciones estén implementadas.

### Acceso y perfil

| ID | Modal propuesto | Pantalla asociada | Finalidad |
| --- | --- | --- | --- |
| MOD-01 | Recuperar contraseña | APP-01 | Solicitar el correo y mostrar la confirmación de envío de instrucciones. Requiere añadir un acceso desde el inicio de sesión. |
| MOD-02 | Consultar protocolos y condiciones | APP-01 | Mostrar el contenido enlazado desde la casilla de aceptación. Puede ser una hoja deslizable con texto desplazable. |
| MOD-03 | Editar perfil | APP-07 | Cambiar alias, foto y especialidad desde el acceso de edición del perfil. |
| MOD-04 | Detalle de insignia | APP-06, APP-07 | Mostrar imagen, nombre, rareza y condición de obtención. |
| MOD-05 | Gestionar insignias equipadas | APP-07 | Elegir una insignia obtenida, equiparla, desequiparla o cambiar su posición. |

### Rutas, mapa y desafíos

| ID | Modal propuesto | Pantalla asociada | Finalidad |
| --- | --- | --- | --- |
| MOD-06 | Filtros de rutas | APP-03 | Seleccionar dificultad, distancia, país u otros criterios que se definan para el catálogo. |
| MOD-07 | Capas del mapa | APP-04, APP-15 | Elegir las capas cartográficas disponibles. |
| MOD-08 | Detalle de punto de interés o checkpoint | APP-04 | Consultar nombre, ubicación y datos del punto seleccionado en el mapa. |
| MOD-09 | Confirmar inicio de expedición | APP-08 | Confirmar la ruta antes de comenzar el seguimiento. |
| MOD-10 | Confirmar finalización de expedición | APP-04 | Confirmar el cierre de la actividad y el guardado del recorrido. |
| MOD-11 | Registrar visita a checkpoint | APP-04 | Confirmar el registro de una visita y mostrar si queda pendiente de validación. Puede ser automático si así se define el seguimiento. |
| MOD-12 | Filtrar desafíos | APP-05 | Seleccionar la dificultad de los desafíos mostrados. |

### Eventos y pago

| ID | Modal propuesto | Pantalla asociada | Finalidad |
| --- | --- | --- | --- |
| MOD-13 | Filtros de eventos | APP-08, APP-09 | Filtrar las salidas por fechas y criterios disponibles. |
| MOD-14 | Confirmar salida del proceso de compra | APP-10, APP-11 | Avisar que se abandonará el proceso antes de completar el pago. |
| MOD-15 | Compartir dorsal | APP-12 | Abrir la hoja nativa del dispositivo para compartir el dorsal. No requiere un modal personalizado. |

El resumen de APP-10 y el botón final de APP-11 ya cumplen funciones de revisión y confirmación. No se propone una confirmación adicional de pago por defecto.

### Creación de rutas y campañas

| ID | Modal propuesto | Pantalla asociada | Finalidad |
| --- | --- | --- | --- |
| MOD-16 | Confirmar publicación de raid | APP-13 | Revisar nombre, fechas, cupos, precio y ruta antes de publicar. |
| MOD-17 | Elegir cómo agregar una ruta | APP-14 | Ofrecer crear un trazado manual o importar un archivo, si se habilita la importación. |
| MOD-18 | Limpiar trazado | APP-15 | Confirmar que se borrarán los puntos dibujados en el borrador. |
| MOD-19 | Salir sin guardar | APP-13, APP-15 | Confirmar el descarte de cambios al abandonar un formulario modificado. |

### Planes y facturación

| ID | Modal propuesto | Pantalla asociada | Finalidad |
| --- | --- | --- | --- |
| MOD-20 | Confirmar selección de plan | APP-16 | Mostrar el plan, precio y periodicidad antes de continuar a su compra. |
| MOD-21 | Configurar método de cobro | APP-16 | Agregar o gestionar el método con el que el organizador recibe sus liquidaciones. La captura depende del proveedor elegido. |

## Criterios de implementación

- Los selectores de país, fecha y hora pueden usar controles nativos. No se cuentan como modales personalizados adicionales.
- Los mensajes de carga, validación, éxito, error, falta de conexión o pago pendiente son estados de las pantallas; no necesitan convertirse en modales por defecto.
- El inventario describe lo visible en el diseño. La importación de rutas, los filtros y las opciones de pago o cobro requieren confirmar su soporte antes de implementarlos.
- No se incluyen pantallas nuevas deducidas del API, paneles web adicionales ni destinos cuyo diseño no aparece en las exportaciones.

## Resumen

- **16 vistas de la aplicación verificadas**, incluidas dos vistas relacionadas del módulo de eventos.
- **21 posibles modales**, uno de los cuales corresponde a la hoja nativa para compartir.
- **Ningún modal confirmado visualmente** en las exportaciones.

