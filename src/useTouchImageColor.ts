import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent, RefObject } from "react";

/** Touch equivalent of the editorial photo hover, without losing its link. */
export function useTouchImageColor<T extends HTMLElement>(
  target: RefObject<T | null>,
  imageKey: string,
) {
  const [revealed, setRevealed] = useState(false);
  const [opensPage, setOpensPage] = useState(false);
  const pointerType = useRef("");

  useEffect(() => {
    setRevealed(false);
  }, [imageKey]);

  useEffect(() => {
    if (!revealed) return;
    function dismiss(event: globalThis.PointerEvent) {
      if (!target.current?.contains(event.target as Node)) setRevealed(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [revealed, target]);

  function onPointerDown(event: PointerEvent<T>) {
    pointerType.current = event.pointerType;
  }

  function onPointerCancel() {
    pointerType.current = "";
  }

  function onClickCapture(event: MouseEvent<T>) {
    const type = pointerType.current;
    pointerType.current = "";
    // Keyboard and mouse activation keep their normal single-click behavior.
    if (event.detail === 0 || (type !== "touch" && type !== "pen")) return;
    const actionable = Boolean(target.current?.closest("a[href], button"));
    setOpensPage(actionable);
    if (!revealed) {
      setRevealed(true);
      if (actionable) {
        event.preventDefault();
        event.stopPropagation();
      }
    } else if (!actionable) {
      setRevealed(false);
    }
  }

  return {
    revealed,
    hint: revealed
      ? opensPage ? "Tap again to open" : "Tap for black & white"
      : "Tap for color",
    handlers: { onPointerDown, onPointerCancel, onClickCapture },
  };
}
