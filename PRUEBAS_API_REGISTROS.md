# Guía de Pruebas: API GET de Registros

## Preparación para Pruebas

### Requisitos Previos
1. Base de datos Neon conectada y funcional
2. Al menos un registro en la tabla `registros_placas_propias`
3. Servidor Next.js ejecutándose (`npm run dev`)
4. Usuario autenticado en la aplicación

## Pruebas Manuales desde la UI

### Prueba 1: Carga Automática al Iniciar
**Pasos:**
1. Abre la aplicación en http://localhost:3000
2. Inicia sesión con tus credenciales
3. Observa la interfaz de ReporteBascula

**Resultado Esperado:**
- Se muestran 3 pestañas
- La tercera pestaña "Registros en base de datos" muestra el número total de registros
- Si hay registros en BD, se ven reflejados en el contador

### Prueba 2: Búsqueda en Registros de BD
**Pasos:**
1. Haz clic en la pestaña "Registros en base de datos"
2. En el campo de búsqueda, escribe parte de una placa (ej: "ABC-123")
3. Observa cómo la tabla se filtra en tiempo real

**Resultado Esperado:**
- Solo se muestran registros que coincidan con la búsqueda
- El contador se actualiza mostrando cuántos de N registros se muestran
- La búsqueda funciona en todos los campos

### Prueba 3: Filtro por Fecha
**Pasos:**
1. Estando en la pestaña "Registros en base de datos"
2. Haz clic en el dropdown "Todas las fechas"
3. Selecciona una fecha específica
4. Observa los cambios en la tabla

**Resultado Esperado:**
- Solo se muestran registros de la fecha seleccionada
- El contador se actualiza
- Combinado con búsqueda: ambos filtros funcionan juntos

### Prueba 4: Combinación de Filtros
**Pasos:**
1. En la pestaña "Registros en base de datos"
2. Busca por placa: "ABC"
3. Filtra por una fecha específica
4. Ambos filtros están activos simultáneamente

**Resultado Esperado:**
- Se muestran solo registros que cumplen AMBAS condiciones
- El contador refleja el resultado de ambos filtros

### Prueba 5: Cambio de Pestañas
**Pasos:**
1. Navega entre las tres pestañas
2. Los filtros de búsqueda se limpian al cambiar pestaña
3. El estado de edición se limpia

**Resultado Esperado:**
- Cada pestaña mantiene sus propios datos
- Los filtros no persisten entre pestañas
- Puedes cambiar libremente entre pestañas

## Pruebas con cURL (desde terminal)

**Requisito previo:** Obtener una cookie de sesión válida

### Paso 1: Obtener Token de Sesión
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"usuario":"tu_usuario","clave":"tu_clave"}' \
  -v
```

Del response, copia el valor de la cookie `sesion` (en headers de response Set-Cookie)

### Paso 2: Usar la Cookie para GET
```bash
curl -X GET http://localhost:3000/api/registros \
  -H "Cookie: sesion=TU_COOKIE_AQUI" \
  -H "Content-Type: application/json"
```

**Resultado Esperado:**
```json
{
  "registros": [
    {
      "numero_consecutivo": "123",
      "item": "Mina A",
      "fecha_registro": "2024-11-16",
      "placa_vehiculo": "ABC-123",
      ...
    },
    ...
  ],
  "total": 45
}
```

### Paso 3: Verificar Autenticación (Prueba Negativa)
```bash
curl -X GET http://localhost:3000/api/registros
```

**Resultado Esperado:**
```json
{
  "error": "No autenticado."
}
```
**Status:** 401 Unauthorized

## Pruebas de Rendimiento

### Verificar Tiempo de Respuesta

Cuando hay muchos registros (ej: 1000+), mide el tiempo:

```bash
time curl -X GET http://localhost:3000/api/registros \
  -H "Cookie: sesion=TU_COOKIE_AQUI"
```

**Métricas a considerar:**
- Tiempo total de respuesta (deseable: < 2 segundos)
- Tamaño de respuesta (en bytes)
- Número de registros retornados

**Si es lento:**
- Considerar agregar LIMIT en la consulta
- Implementar paginación
- Verificar índices en la base de datos

## Casos de Prueba Edge

### Caso 1: Sin Registros en BD
**Acción:** Limpiar la tabla `registros_placas_propias`
**Resultado esperado:**
- Pestaña "Registros en base de datos" muestra: (0)
- Tabla muestra mensaje: "No hay registros en la base de datos."

### Caso 2: Registros Duplicados
**Acción:** Intentar POST el mismo registro dos veces
**Resultado esperado:**
- El GET devuelve solo una copia (ON CONFLICT maneja esto)
- No duplicados en la respuesta

### Caso 3: Cambio de Contraseña
**Acción:** Cambiar contraseña y luego llamar GET
**Resultado esperado:**
- Se requiere cambio de contraseña (error 403)
- El GET no funciona hasta cambiar contraseña
- Después de cambiar, el GET funciona normalmente

### Caso 4: Sesión Expirada
**Acción:** Dejar pasar tiempo y luego usar cookie vieja
**Resultado esperado:**
- GET devuelve 401 "No autenticado"
- Usuario es redirigido a login

## Validación de Datos

### Verificar que todos los campos se retornan
```bash
# Después de hacer GET, verifica en la respuesta:
grep -E "numero_consecutivo|item|fecha_registro|placa_vehiculo|peso_neto|tarifa|facturacion" response.json
```

**Campos que DEBEN estar presentes:**
- ✓ numero_consecutivo
- ✓ item
- ✓ fecha_registro
- ✓ fecha_salida
- ✓ placa_vehiculo
- ✓ tipo_vehiculo
- ✓ propiedad
- ✓ nombre_conductor
- ✓ hora_registro
- ✓ hora_salida
- ✓ peso_entrada
- ✓ peso_salida
- ✓ peso_neto
- ✓ sobre_peso
- ✓ sobre_peso_ton
- ✓ rango
- ✓ tarifa
- ✓ facturacion

## Checklist de Validación

- [ ] GET `/api/registros` retorna 200 OK con sesión válida
- [ ] GET `/api/registros` retorna 401 sin sesión
- [ ] Los registros se cargan automáticamente al abrir la app
- [ ] La tercera pestaña muestra los datos correctamente
- [ ] Los filtros de búsqueda funcionan en la pestaña BD
- [ ] Los filtros de fecha funcionan en la pestaña BD
- [ ] El contador de registros es correcto
- [ ] Los datos coinciden con los guardados en BD
- [ ] No hay registros duplicados en la respuesta
- [ ] Los campos están en el formato correcto (fechas, números, etc.)
- [ ] El tiempo de respuesta es aceptable (< 2 segundos)
- [ ] No hay errores en la consola del navegador
- [ ] No hay errores en los logs del servidor
