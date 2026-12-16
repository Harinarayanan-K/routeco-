import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentType, CSSProperties } from "react";
import { X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useTheme } from "./ThemeProvider";
import ChatMark from "./ChatMark";
import ChatRobotEntrance from "./ChatRobotEntrance";
import type { RobotArrival } from "./ChatRobotEntrance";
import useReducedMotionPreference from "./useReducedMotionPreference";
import { email } from "./siteContent";
import type { ChatPanelProps } from "./ChatPanel";
import "./chatWidget.css";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [Panel, setPanel] = useState<ComponentType<ChatPanelProps> | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hint, setHint] = useState<"waiting" | "visible" | "dismissed">("waiting");
  const [entrance, setEntrance] = useState<"waiting" | "walking" | "morphing" | "done">("waiting");
  const [arrival, setArrival] = useState<RobotArrival | null>(null);
  const [hidden, setHidden] = useState(document.hidden);
  const loading = useRef(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const orb = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotionPreference();
  const { pathname } = useLocation();
  const { privacyChoice, privacyRequested } = useTheme();
  const activeEntrance = entrance === "walking" || entrance === "morphing";
  const dockOffset = offset;
  const finishEntrance = useCallback((showHint = true) => {
    setEntrance("done");
    setHint(current => showHint ? current === "waiting" ? "visible" : current : "dismissed");
  }, []);
  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (privacyRequested) setOpen(false); }, [privacyRequested]);

  useEffect(() => {
    if (entrance !== "waiting") return;
    const root = document.documentElement;
    const ready = () => {
      if (!root.classList.contains("is-initial-loading")) {
        observer.disconnect();
        if (reduced) finishEntrance();
        else setEntrance("walking");
      }
    };
    const observer = new MutationObserver(ready);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    ready();
    return () => observer.disconnect();
  }, [entrance, reduced, finishEntrance]);

  useEffect(() => {
    if (reduced && activeEntrance) finishEntrance();
  }, [reduced, activeEntrance, finishEntrance]);

  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);

  useEffect(() => {
    if (hint !== "visible") return;
    const timer = window.setTimeout(() => setHint("dismissed"), 5200);
    return () => window.clearTimeout(timer);
  }, [hint]);

  useLayoutEffect(() => {
    const banner = document.querySelector<HTMLElement>(".privacy-banner");
    const position = () => {
      const bounds = banner?.getBoundingClientRect();
      const button = launcher.current?.getBoundingClientRect();
      setOffset(bounds && button && bounds.right > button.left && bounds.left < button.right
        ? Math.max(0, window.innerHeight - bounds.top + 2) : 0);
    };
    position();
    const observer = new ResizeObserver(position);
    if (banner) observer.observe(banner);
    if (launcher.current) observer.observe(launcher.current);
    window.addEventListener("resize", position);
    return () => { observer.disconnect(); window.removeEventListener("resize", position); };
  }, [privacyChoice, privacyRequested, entrance]);

  useLayoutEffect(() => {
    if (!activeEntrance) return;
    const position = () => {
      const bounds = orb.current?.getBoundingClientRect();
      if (!bounds) return;
      const scale = bounds.width / 64;
      const viewport = window.visualViewport;
      const floor = Math.min(window.innerHeight, viewport ? viewport.offsetTop + viewport.height : window.innerHeight) - 1;
      // Feet follow the viewport floor; the button height is used only for the final lift.
      const top = floor - 108 * scale;
      if (top < 8) { finishEntrance(); return; }
      const left = bounds.left - 16 * scale;
      const rise = (bounds.top - 48 * scale - top) / scale;
      setArrival({ left, top, scale, rise, start: -left - 100, duration: Math.min(5.4, Math.max(3.2, window.innerWidth / 280)) });
    };
    position();
    window.addEventListener("resize", position);
    window.visualViewport?.addEventListener("resize", position);
    window.visualViewport?.addEventListener("scroll", position);
    return () => {
      window.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("resize", position);
      window.visualViewport?.removeEventListener("scroll", position);
    };
  }, [activeEntrance, entrance, dockOffset, finishEntrance]);

  function load() {
    if (Panel || loading.current) return;
    loading.current = true;
    setLoadError(false);
    void import("./ChatPanel")
      .then(module => setPanel(() => module.default))
      .catch(() => setLoadError(true))
      .finally(() => { loading.current = false; });
  }

  return (
    <div className="routeco-chat-widget">
      {Panel && <Panel open={open} onClose={close} />}
      {activeEntrance && arrival && <ChatRobotEntrance phase={entrance} arrival={arrival} paused={hidden}
        onArrive={() => setEntrance("morphing")} onComplete={finishEntrance} />}
      {open && !Panel && (
        <div className="routeco-chat-loading" role="status">
          <ChatMark />
          <p>{loadError ? "Let’s connect directly." : "One moment. Let’s get moving."}</p>
          {loadError && <a href={`mailto:${email}`}>{email}</a>}
          <button type="button" onClick={() => close()} aria-label="Close chat"><X size={18} /></button>
        </div>
      )}
      <div className="routeco-chat-dock" data-entrance={entrance} style={{ "--chat-banner-offset": `${dockOffset}px` } as CSSProperties}>
        <button ref={launcher} type="button" className={`routeco-chat-launcher${open ? " is-open" : ""}`}
          aria-label={open ? "Close Routeco chat" : "Open Routeco chat"} aria-expanded={open}
          aria-controls={Panel ? "routeco-chat-panel" : undefined}
          onPointerEnter={load} onFocus={() => { if (entrance !== "done") finishEntrance(false); load(); }}
          onClick={() => { finishEntrance(false); if (open) close(); else { load(); setOpen(true); } }}>
          {hint === "visible" && <span className="chat-launcher-label" aria-hidden="true"><span>Ask Routeco</span><span>Freight concierge</span></span>}
          <span ref={orb} className="chat-launcher-orb">
            <span className="chat-launcher-core">{open ? <X size={22} strokeWidth={1.3} /> : <ChatMark />}</span>
          </span>
        </button>
      </div>
    </div>
  );
}
