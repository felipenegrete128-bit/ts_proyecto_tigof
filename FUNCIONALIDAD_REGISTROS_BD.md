# Funcionalidad de Registros de Base de Datos

## Descripción
Se ha creado una nueva funcionalidad que trae los datos de la tabla `registros_placas_propias` desde la base de datos mediante un método GET y los muestra en una tercera tabla en la interfaz de usuario.

## Cambios realizados

### 1. Ruta API GET - `/app/api/registros/route.ts`
Se agregó una nueva función `GET()` que:
- Conecta a la base de datos usando el pool de conexiones
- Ejecuta una consulta SQL para obtener todos los registros de `registros_placas_propias`
- Ordena los registros por fecha y hora de registro (más recientes primero)
- Retorna un JSON con los registros y el total

**Campos retornados:**
- numero_consecutivo
- item
- fecha_registro
- fecha_salida
- placa_vehiculo
- tipo_vehiculo
- propiedad
- nombre_conductor
- hora_registro
- hora_salida
- peso_entrada
- peso_salida
- peso_neto
- sobre_peso
- sobre_peso_ton
- rango
- tarifa
- facturacion

**Respuesta exitosa:**
```json
{
  "registros": [...],
  "total": 123
}
```

### 2. Componente ReporteBascula - `/app/ReporteBascula.tsx`
Se realizaron los siguientes cambios:

#### Importaciones
- Se agregó `useEffect` a las importaciones de React

#### Estados
- Nuevo estado `datosBaseDatos` para almacenar los registros traídos de la BD

#### Efectos
- Se agregó un `useEffect` que llama a `cargarRegistrosBaseDatos()` al montar el componente
- Esta función hace una petición GET a `/api/registros` para cargar los datos

#### Tipos de pestañas
- Se actualizó el tipo de `pestana` de `"propias" | "revision"` a `"propias" | "revision" | "basedatos"`

#### Lógica de visualización
- Se agregó la variable `enBaseDatos` para identificar cuando se está en la tercera pestaña
- Se actualizó `filasPestana` para incluir los datos de base de datos cuando corresponde
- Se actualizó `columnaFecha` para usar el nombre correcto de la columna según la pestaña

#### UI - Pestañas
Se agregó una tercera pestaña llamada "Registros en base de datos" que muestra:
- El nombre de la pestaña
- El total de registros en la base de datos
- Los mismos filtros de búsqueda y por fecha

#### UI - Tabla
Se agregó la lógica para mostrar la tabla correcta:
- Si está en "Revisión manual": muestra columnas dinámicas con opción de editar
- Si está en "Base de datos": muestra todas las columnas finales sin opción de editar
- Si está en "Placas nuestras": mantiene el comportamiento original

## Uso

1. Cuando el usuario accede a la aplicación, automáticamente se cargan los registros de la base de datos
2. El usuario puede cambiar entre las tres pestañas:
   - **Registros placas nuestras**: Registros cargados desde CSV y listos para guardar
   - **Revisión manual**: Registros que necesitan revisión antes de guardar
   - **Registros en base de datos**: Todos los registros guardados en la base de datos
3. En la pestaña de base de datos, puede:
   - Buscar registros usando el campo de búsqueda
   - Filtrar por fecha usando el dropdown

## Notas técnicas

- La función GET solo lectura, no modifica ningún dato
- Los datos se cargan automáticamente al iniciar la aplicación con `useEffect`
- Se mantiene la compatibilidad con las pestañas existentes
- Se reutiliza el componente `TablaReporte` para mostrar los datos
- Las columnas se muestran en el mismo formato que `COLUMNAS_FINALES`

## Testing

Para probar la funcionalidad:

1. Asegúrate de que hay registros en la tabla `registros_placas_propias`
2. Accede a la aplicación
3. Verifica que la tercera pestaña "Registros en base de datos" muestre los datos
4. Prueba los filtros de búsqueda y por fecha
