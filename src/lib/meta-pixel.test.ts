import assert from "node:assert/strict";
import { getConsent, hasConsent, saveConsent } from "./consent";
import { beginMetaLead, confirmMetaLead, isMetaProduction, safeMetaPath, startMetaPixel, trackMetaPage } from "./meta-pixel";

const storage = new Map<string, string>();
const bus = new EventTarget();
const sent: Array<{ name: string; path: string; id: string }> = [];
let created = 0;
let removed = 0;
const child = { postMessage: (data: { name: string; path: string; id: string }) => sent.push(data) };
const fakeWindow = {
  location: { hostname: "www.clabagency.com", pathname: "/", origin: "https://www.clabagency.com" },
  localStorage: { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => storage.set(key, value) },
  addEventListener: bus.addEventListener.bind(bus),
  removeEventListener: bus.removeEventListener.bind(bus),
  dispatchEvent: bus.dispatchEvent.bind(bus),
};
Object.defineProperty(globalThis, "window", { value: fakeWindow, configurable: true });
Object.defineProperty(globalThis, "document", { value: {
  cookie: "",
  createElement: () => { created++; return { contentWindow: child, setAttribute: () => {}, remove: () => { removed++; } }; },
  body: { appendChild: () => {} },
}, configurable: true });
Object.defineProperty(globalThis, "navigator", { value: { globalPrivacyControl: false }, configurable: true });

const ready = () => {
  const message = new Event("message");
  Object.assign(message, { origin: fakeWindow.location.origin, source: child, data: { type: "clab:meta-ready" } });
  bus.dispatchEvent(message);
};

assert.equal(isMetaProduction("www.clabagency.com"), true);
for (const host of ["localhost", "id-preview--anything.lovable.app", "www.clabagency.com.evil.test"]) assert.equal(isMetaProduction(host), false);
assert.equal(safeMetaPath("/contacto?email=private@test.invalid"), null);
assert.equal(safeMetaPath("/private@test.invalid"), null);
assert.equal(hasConsent("marketing"), false, "denegado sin respuesta");
storage.set("clab-cookie-consent", JSON.stringify({ version: 1, marketing: true, analytics: true, ts: Date.now() }));
assert.equal(getConsent(), null, "el consentimiento previo al aviso Meta no vale");
storage.set("clab-cookie-consent", JSON.stringify({ version: 2, marketing: "true", analytics: true, ts: Date.now() }));
assert.equal(hasConsent("marketing"), false, "solo booleano explícito");
storage.clear();
const stop = startMetaPixel();
trackMetaPage("/");
assert.equal(created, 0);
saveConsent({ analytics: true, marketing: false });
assert.equal(created, 0, "analítica no concede marketing");
const blocked = beginMetaLead();
confirmMetaLead(blocked);
saveConsent({ analytics: false, marketing: true });
assert.equal(created, 1);
ready();
assert.equal(sent.filter(e => e.name === "PageView").length, 1);
trackMetaPage("/");
assert.equal(sent.length, 1, "sin duplicados por render/idioma");
confirmMetaLead(blocked);
assert.equal(sent.length, 1, "no reproduce Lead bloqueado al aceptar después");
trackMetaPage("/contacto");
fakeWindow.location.pathname = "/contacto";
assert.equal(sent.length, 2, "un PageView por cambio real de ruta");
const success = beginMetaLead();
confirmMetaLead(success);
confirmMetaLead(success);
assert.equal(sent.filter(e => e.name === "Lead").length, 1, "un Lead por confirmación");
const withdrawn = beginMetaLead();
saveConsent({ analytics: false, marketing: false });
assert.ok(removed > 0);
saveConsent({ analytics: false, marketing: true });
confirmMetaLead(withdrawn);
assert.equal(sent.filter(e => e.name === "Lead").length, 1, "retirada durante envío impide replay");
trackMetaPage("/planes");
saveConsent({ analytics: false, marketing: false });
ready();
assert.equal(sent.length, 3, "retirada descarta eventos pendientes");
storage.set("clab-cookie-consent", JSON.stringify({ version: 2, marketing: false, analytics: false, ts: Date.now() }));
const crossTab = new Event("storage");
Object.assign(crossTab, { key: "clab-cookie-consent" });
bus.dispatchEvent(crossTab);
assert.equal(hasConsent("marketing"), false);
Object.defineProperty(globalThis, "navigator", { value: { globalPrivacyControl: true }, configurable: true });
saveConsent({ analytics: false, marketing: true });
assert.equal(hasConsent("marketing"), false, "GPC bloquea incluso aceptación guardada");
assert.ok(sent.every(e => Object.keys(e).sort().join(",") === "id,name,path,type"));
stop();
console.log("OK: consentimiento, exclusión de preview, rutas, Lead único, retirada, pendientes y ausencia de datos personales");