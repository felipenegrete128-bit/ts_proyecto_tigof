# Arquitectura: Función GET para Registros de Base de Datos

## Flujo de datos

```
┌─────────────────────────────────────────────────────────────────┐
│                         ReporteBascula.tsx                      │
│                        (Componente Cliente)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. useEffect se ejecuta al montar                             │
│     ↓                                                           │
│  2. Llama cargarRegistrosBaseDatos()                           │
│     ↓                                                           │
│  3. fetch("/api/registros", { method: "GET" })                │
│     ↓                                                           │
│  4. Almacena respuesta en datosBaseDatos                      │
│     ↓                                                           │
│  5. UI muestra tercera pestaña "Registros en base de datos"   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                        (Petición HTTP)
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   /api/registros/route.ts                       │
│                      (Función GET)                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Validar autenticación (middleware)                         │
│     ↓                                                           │
│  2. Conectar a la base de datos                               │
│     ↓                                                           │
│  3. Ejecutar consulta SELECT en registros_placas_propias      │
│     ↓                                                           │
│  4. Ordenar por fecha DESC, hora DESC                         │
│     ↓                                                           │
│  5. Retornar JSON { registros: [...], total: N }             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              ↓
                      (Conexión Neon)
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   Neon PostgreSQL Database                      │
│                                                                 │
│          Tabla: registros_placas_propias                       │
│          ┌─────────────────────────────────────┐              │
│          │ Campos:                             │              │
│          │ - numero_consecutivo (PK)           │              │
│          │ - item                              │              │
│          │ - fecha_registro                    │              │
│          │ - fecha_salida                      │              │
│          │ - placa_vehiculo                    │              │
│          │ - tipo_vehiculo                     │              │
│          │ - propiedad                         │              │
│          │ - nombre_conductor                  │              │
│          │ - hora_registro                     │              │
│          │ - hora_salida                       │              │
│          │ - peso_entrada                      │              │
│          │ - peso_salida                       │              │
│          │ - peso_neto                         │              │
│          │ - sobre_peso                        │              │
│          │ - sobre_peso_ton                    │              │
│          │ - rango                             │              │
│          │ - tarifa                            │              │
│          │ - facturacion                       │              │
│          └─────────────────────────────────────┘              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Componentes de la UI

### Tres Pestañas Disponibles

1. **Registros placas nuestras**
   - Datos: `datosAAnalizar` (desde CSV)
   - Columnas: `COLUMNAS_FINALES`
   - Acción: Guardar en BD
   - Botón Editar: No

2. **Revisión manual**
   - Datos: `datosARevisar` (registros que necesitan validación)
   - Columnas: `columnas` (dinámicas según encabezado)
   - Acción: Editar/mover a placas propias
   - Botón Editar: Sí

3. **Registros en base de datos** (NUEVA)
   - Datos: `datosBaseDatos` (desde BD con GET)
   - Columnas: `COLUMNAS_FINALES`
   - Acción: Ver datos guardados
   - Botón Editar: No

### Funcionalidades Comunes en Todas las Pestañas

- Búsqueda de texto en tiempo real
- Filtro por fecha de registro
- Contador de registros mostrados vs. total
- Paginación implícita (todos los registros visibles en tabla)

## Flujo de Usuario

1. Usuario abre la aplicación (ReporteBascula)
2. Se autentica con sus credenciales
3. Se ejecuta `useEffect` que llama `GET /api/registros`
4. Los datos se cargan en `datosBaseDatos`
5. Usuario puede:
   - Cargar un nuevo CSV (genera `datosAAnalizar` y `datosARevisar`)
   - Cambiar a pestaña "Registros en base de datos" para ver histórico
   - Buscar y filtrar en cualquier pestaña
   - Guardar nuevos registros (POST a `/api/registros`)

## Seguridad

- Autenticación requerida: Sí (middleware en proxy.ts)
- Validación de sesión: Sí (middleware valida token JWT)
- Cambio de contraseña requerido: Se verifica antes de acceder
- Método GET: Solo lectura, no modifica datos
- Conexión a BD: Pool de conexiones seguro con Neon

## Performance

- Consulta sin límite (retorna todos los registros)
- Ordenamiento en BD: `ORDER BY fecha_registro DESC, hora_registro DESC`
- Tiempo de carga: Depende del número de registros en la tabla
- Recomendación: Si hay miles de registros, considerar paginación

## Mantenimiento Futuro

Para mejorar en el futuro:
1. Agregar paginación (LIMIT y OFFSET en la consulta)
2. Agregar filtros por fecha en la consulta GET
3. Agregar exportación a CSV de registros en BD
4. Agregar sincronización automática de datos
5. Agregar caché con invalidación temporal
