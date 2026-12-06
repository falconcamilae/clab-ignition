import assert from "node:assert/strict";
import {
  CONVOCATORIA_PLAZAS_RESTANTES,
  CONVOCATORIA_PLAZAS_TOTALES,
  isConvocatoriaActive,
} from "./convocatoria";

assert.equal(CONVOCATORIA_PLAZAS_RESTANTES, 8, "mantiene 8 plazas disponibles como valor inicial");
assert.equal(CONVOCATORIA_PLAZAS_TOTALES, 10, "mantiene 10 plazas en total");
assert.equal(
  isConvocatoriaActive(new Date("2026-12-05T22:59:59.999Z")),
  false,
  "no está activa antes del 6 de diciembre a las 00:00 en Madrid",
);
assert.equal(
  isConvocatoriaActive(new Date("2026-12-05T23:00:00.000Z")),
  true,
  "se activa exactamente el 6 de diciembre a las 00:00 en Madrid",
);
assert.equal(
  isConvocatoriaActive(new Date("2027-01-07T22:59:59.999Z")),
  true,
  "sigue activa el 7 de enero a las 23:59 en Madrid",
);
assert.equal(
  isConvocatoriaActive(new Date("2027-01-07T23:00:00.000Z")),
  false,
  "se cierra exactamente el 8 de enero a las 00:00 en Madrid",
);
