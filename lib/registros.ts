type Fila = Record<string, unknown>;

const campos = [
  ["Numero Consecutivo", "texto"],
  ["Item", "texto"],
  ["Fecha Registro", "fecha"],
  ["Fecha Salida", "fecha"],
  ["Placa Vehiculo", "texto"],
  ["Tipo Vehiculo", "texto"],
  ["Propiedad", "texto"],
  ["Nombre Conductor", "texto"],
  ["Hora Registro", "hora"],
  ["Hora Salida", "hora"],
  ["Peso Entrada", "numero"],
  ["Peso Salida", "numero"],
  ["Peso Neto", "numero"],
  ["Sobre Peso", "texto"],
  ["Sobre Peso Ton", "numero"],
  ["Rango", "texto"],
  ["Tarifa", "numero"],
  ["Facturacion", "numero"],
] as const;

function convertir(valor: unknown, tipo: (typeof campos)[number][1]): string | number | null {
  if (valor === null || valor === undefined || valor === "") return null;
  if (typeof valor !== "string" && typeof valor !== "number") throw new Error();
  const texto = String(valor).trim();
  if (!texto) return null;
  if (tipo === "texto") return texto;
  if (tipo === "numero") {
    if (typeof valor === "number") {
      if (!Number.isFinite(valor)) throw new Error();
      return valor;
    }
    const limpio = texto.replace(/[$\s]/g, "");
    const numero = /^[+-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?$/.test(limpio)
      ? limpio.replace(/\./g, "").replace(",", ".")
      : limpio.replace(",", ".");
    if (!/^[+-]?\d+(?:\.\d+)?$/.test(numero)) throw new Error();
    return numero;
  }
  if (tipo === "fecha") {
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    const excel = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(texto);
    if (!iso && !excel) throw new Error();
    const anio = Number(iso ? iso[1] : excel![3]);
    const mes = Number(iso ? iso[2] : excel![1]);
    const dia = Number(iso ? iso[3] : excel![2]);
    const fecha = new Date(Date.UTC(anio, mes - 1, dia));
    if (anio < 100 || fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) {
      throw new Error();
    }
    return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
  }
  if (!/^(?:[01]?\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?$/.test(texto)) {
    throw new Error();
  }
  return texto;
}

export function valoresRegistro(fila: Fila, indice: number): (string | number | null)[] {
  return campos.map(([campo, tipo]) => {
    try {
      return convertir(fila[campo], tipo);
    } catch {
      throw new Error(`Fila ${indice + 1}: valor inválido en ${campo}.`);
    }
  });
}
