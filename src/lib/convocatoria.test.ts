import assert from "node:assert/strict";
import { CONVOCATORIA_PLAZAS_RESTANTES, isConvocatoriaActive } from "./convocatoria";

assert.equal(CONVOCATORIA_PLAZAS_RESTANTES, 8, "mantiene 8 plazas disponibles como valor inicial");
assert.equal(
  isConvocatoriaActive(new Date("2026-12-20T22:59:59.999Z")),
  false,
  "no está activa antes del 21 de diciembre a las 00:00 en Madrid",
);
assert.equal(
  isConvocatoriaActive(new Date("2026-12-20T23:00:00.000Z")),
  true,
  "se activa exactamente el 21 de diciembre a las 00:00 en Madrid",
);
assert.equal(
  isConvocatoriaActive(new Date("2027-01-21T22:59:59.999Z")),
  true,
  "sigue activa el 21 de enero a las 23:59 en Madrid",
);
assert.equal(
  isConvocatoriaActive(new Date("2027-01-21T23:00:00.000Z")),
  false,
  "se cierra exactamente el 22 de enero a las 00:00 en Madrid",
);
