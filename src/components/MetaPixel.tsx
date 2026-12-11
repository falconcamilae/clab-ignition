import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { startMetaPixel, trackMetaPage } from "@/lib/meta-pixel";

export function MetaPixel() {
  const pathname = useLocation({ select: (location) => location.pathname });
  useEffect(() => startMetaPixel(), []);
  useEffect(() => { trackMetaPage(pathname); }, [pathname]);
  return null;
}