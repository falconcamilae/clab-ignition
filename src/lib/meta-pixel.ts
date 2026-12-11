import { hasConsent, subscribeChange } from "./consent";

export const META_PIXEL_ID = "1639482124645794";
const PRODUCTION_HOSTS = new Set(["www.clabagency.com", "clabagency.com", "clab-elevate-digital.lovable.app"]);
const PATHS = new Set(["/", "/servicios", "/planes", "/nosotros", "/contacto", "/cookies", "/privacidad"]);

export function isMetaProduction(hostname: string): boolean {
  return PRODUCTION_HOSTS.has(hostname.toLowerCase());
}

export function safeMetaPath(pathname: string): string | null {
  return PATHS.has(pathname) ? pathname : null;
}

type PixelEvent = { name: "PageView" | "Lead"; path: string; id: string };
let frame: HTMLIFrameElement | null = null;
let ready = false;
let pending: PixelEvent[] = [];
let currentPath: string | null = null;
let pageSent = false;
let consentEpoch = 0;
let unsubscribe: (() => void) | null = null;
const completedLeads = new Set<string>();

export function metaAllowed(): boolean {
  return typeof window !== "undefined" && isMetaProduction(window.location.hostname) && hasConsent("marketing");
}

function destroyPixel(): void {
  consentEpoch += 1;
  pending = [];
  ready = false;
  frame?.remove();
  frame = null;
  // Remove identifiers on withdrawal; never read or forward them ourselves.
  if (typeof document !== "undefined") {
    for (const key of ["_fbp", "_fbc"]) {
      for (const domain of ["", `; domain=${window.location.hostname}`, "; domain=.clabagency.com"]) {
        document.cookie = `${key}=; Max-Age=0; path=/${domain}; SameSite=Lax; Secure`;
      }
    }
  }
}

function flush(): void {
  if (!ready || !frame?.contentWindow || !metaAllowed()) return;
  for (const event of pending) {
    frame.contentWindow.postMessage({ type: "clab:meta-event", ...event }, window.location.origin);
  }
  pending = [];
}

function ensurePixel(): void {
  if (!metaAllowed() || frame) return;
  frame = document.createElement("iframe");
  frame.hidden = true;
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.title = "Meta Pixel";
  frame.referrerPolicy = "no-referrer";
  frame.src = "/meta-pixel.html";
  document.body.appendChild(frame);
}

function emit(event: PixelEvent): void {
  if (!metaAllowed()) return;
  ensurePixel();
  pending.push(event);
  flush();
}

function sendCurrentPage(): void {
  if (!currentPath || pageSent || !metaAllowed()) return;
  pageSent = true;
  emit({ name: "PageView", path: currentPath, id: crypto.randomUUID() });
}

export function trackMetaPage(pathname: string): void {
  const path = safeMetaPath(pathname);
  if (path !== currentPath) {
    currentPath = path;
    pageSent = false;
  }
  sendCurrentPage();
}

export function startMetaPixel(): () => void {
  if (typeof window === "undefined" || !isMetaProduction(window.location.hostname)) return () => {};
  const onMessage = (event: MessageEvent) => {
    if (event.origin !== window.location.origin || event.source !== frame?.contentWindow || event.data?.type !== "clab:meta-ready") return;
    if (!metaAllowed()) { destroyPixel(); return; }
    ready = true;
    flush();
  };
  window.addEventListener("message", onMessage);
  unsubscribe?.();
  unsubscribe = subscribeChange(() => {
    if (!metaAllowed()) destroyPixel();
    else sendCurrentPage();
  });
  return () => {
    unsubscribe?.();
    unsubscribe = null;
    window.removeEventListener("message", onMessage);
    destroyPixel();
  };
}

export type LeadAttempt = { id: string; epoch: number; permitted: boolean; path: string | null };

export function beginMetaLead(): LeadAttempt {
  return {
    id: crypto.randomUUID(),
    epoch: consentEpoch,
    permitted: metaAllowed(),
    path: safeMetaPath(window.location.pathname),
  };
}

export function confirmMetaLead(attempt: LeadAttempt): void {
  if (completedLeads.has(attempt.id)) return;
  completedLeads.add(attempt.id);
  // A blocked outcome is consumed, never replayed after a later acceptance.
  if (!attempt.permitted || attempt.epoch !== consentEpoch || !metaAllowed() || !attempt.path) return;
  emit({ name: "Lead", path: attempt.path, id: attempt.id });
}