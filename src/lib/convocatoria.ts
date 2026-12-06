// Cambia este número para actualizar las plazas disponibles en toda la convocatoria.
export const CONVOCATORIA_PLAZAS_RESTANTES = 8;
export const CONVOCATORIA_PLAZAS_TOTALES = 10;

// Activación temporal desde el 06/12/2026 a las 00:00 para revisión; cierre el 07/01/2027 a las 23:59:59.999 en Madrid (CET, UTC+1).
const INICIO = Date.parse("2026-12-05T23:00:00.000Z");
const FIN_EXCLUSIVO = Date.parse("2027-01-07T23:00:00.000Z");

export function isConvocatoriaActive(now: Date | number = Date.now()): boolean {
  const timestamp = typeof now === "number" ? now : now.getTime();
  return timestamp >= INICIO && timestamp < FIN_EXCLUSIVO;
}
