import assert from "node:assert/strict";
import test from "node:test";
import { valoresRegistro } from "./registros";

test("convierte los valores del reporte a tipos de PostgreSQL", () => {
  const valores = valoresRegistro({
    "Numero Consecutivo": "001",
    Item: "Mina",
    "Fecha Registro": "10/24/2026",
    "Fecha Salida": "2026-10-25",
    "Placa Vehiculo": "ABC",
    "Tipo Vehiculo": "Tipo",
    Propiedad: "Propia",
    "Nombre Conductor": "Conductor",
    "Hora Registro": "12:10:33",
    "Hora Salida": "15:55:28",
    "Peso Entrada": 38990,
    "Peso Salida": 11990,
    "Peso Neto": "1.234,56",
    "Sobre Peso": "Falso",
    Rango: "Rango",
    Tarifa: "$ 21.000",
    Facturacion: "$ 25.926.000",
  }, 0);
  assert.deepEqual(valores, [
    "001", "Mina", "2026-10-24", "2026-10-25", "ABC", "Tipo", "Propia",
    "Conductor", "12:10:33", "15:55:28", 38990, 11990, "1234.56",
    "Falso", null, "Rango", "21000", "25926000",
  ]);
});

test("rechaza datos inválidos indicando fila y campo", () => {
  assert.throws(() => valoresRegistro({ "Fecha Registro": "02/30/2026" }, 1), /Fila 2:.*Fecha Registro/);
  assert.throws(() => valoresRegistro({ "Hora Salida": "25:00" }, 0), /Hora Salida/);
  assert.throws(() => valoresRegistro({ Tarifa: "21abc" }, 0), /Tarifa/);
});
