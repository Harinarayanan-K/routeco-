import { useId, useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";
import ChatMark from "./ChatMark";

export type RobotArrival = { left: number; top: number; scale: number; start: number; duration: number; rise: number };

function RobotLeg({ x, side, paint }: { x: number; side: "left" | "right"; paint: string }) {
  return (
    <g className={`chat-walk-leg chat-walk-leg-${side}`} style={{ "--chat-joint-x": `${x}px` } as CSSProperties}>
      <circle cx={x} cy="83" r="4.7" fill="#747476" />
      <rect x={x - 4} y="83" width="8" height="12" rx="4" fill={paint} />
      <g className="chat-walk-knee">
        <rect x={x - 3.5} y="94" width="7" height="12" rx="3.5" fill={paint} />
        <path d={`M${x - 1} 97V102`} stroke="#ededed" strokeOpacity="0.5" strokeLinecap="round" />
        <g className="chat-walk-foot">
          <path d={`M${x - 4} 103H${x + 5}Q${x + 12} 103 ${x + 13} 108Q${x + 5} 110 ${x - 4} 108Z`} fill={paint} />
          <path className="chat-walk-sole" d={`M${x - 3} 108H${x + 11}`} stroke="#505054" strokeWidth="1.3" />
        </g>
      </g>
      <circle cx={x} cy="94" r="3.4" fill="#69696b" stroke="#d5d5d5" />
      <circle cx={x} cy="94" r="1.1" fill="#d5d5d5" stroke="none" />
    </g>
  );
}

function RobotArm({ x, side, paint }: { x: number; side: "left" | "right"; paint: string }) {
  return (
    <g className={`chat-walk-arm chat-walk-arm-${side}`} style={{ "--chat-joint-x": `${x}px` } as CSSProperties}>
      <rect x={x - 3.5} y="64" width="7" height="13" rx="3.5" fill={paint} />
      <g transform={`rotate(-14 ${x} 76)`}>
        <rect x={x - 3} y="75" width="6" height="11" rx="3" fill={paint} />
        <circle cx={x} cy="85" r="4" fill="#bdbdbd" />
      </g>
      <circle cx={x} cy="76" r="2.7" fill="#79797b" />
    </g>
  );
}

export default function ChatRobotEntrance({ phase, arrival, paused, onArrive, onComplete }: {
  phase: "walking" | "morphing";
  arrival: RobotArrival;
  paused: boolean;
  onArrive: () => void;
  onComplete: () => void;
}) {
  const silver = `chat-walker-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const character = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = character.current;
    if (!node || phase !== "walking" || paused) return;
    const soles = Array.from(node.querySelectorAll<SVGPathElement>(".chat-walk-sole"));
    let shift = Number.parseFloat(node.style.getPropertyValue("--chat-ground-shift")) || 0;
    let frame = 0;
    const ground = () => {
      const viewport = window.visualViewport;
      const floor = Math.min(window.innerHeight, viewport ? viewport.offsetTop + viewport.height : window.innerHeight) - 1;
      const lowestSole = Math.max(...soles.map(sole => sole.getBoundingClientRect().bottom));
      // Plant whichever foot is supporting the gait at the visible screen edge.
      shift += (floor - lowestSole) / arrival.scale;
      node.style.setProperty("--chat-ground-shift", `${shift}px`);
      frame = requestAnimationFrame(ground);
    };
    ground();
    return () => cancelAnimationFrame(frame);
  }, [phase, paused, arrival.scale]);

  return (
    <div className="chat-walk-overlay" aria-hidden="true" data-phase={phase} data-paused={paused}
      onAnimationEnd={event => {
        if (event.animationName === "chat-robot-arrive") onArrive();
        if (event.animationName === "chat-robot-capsule") onComplete();
      }}>
      <div className="chat-walk-stage" style={{
        left: arrival.left, top: arrival.top,
        "--chat-walk-start": `${arrival.start}px`, "--chat-walk-duration": `${arrival.duration}s`,
        "--chat-dock-rise": `${arrival.rise}px`,
      } as CSSProperties}>
        <div className="chat-walk-traveller">
          <div className="chat-walk-figure" style={{ transform: `scale(${arrival.scale})` }}>
            <div className="chat-walk-elevation">
            <div className="chat-walk-shell"><span className="chat-launcher-core" /></div>
            <div ref={character} className="chat-walk-character">
            <svg className="chat-walk-body" viewBox="0 0 96 112" fill="none">
              <defs>
                <linearGradient id={silver} x1="27" y1="57" x2="65" y2="106" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#f0f0f0" /><stop offset="0.45" stopColor="#bcbcbc" /><stop offset="1" stopColor="#737373" />
                </linearGradient>
              </defs>
              <g className="chat-walk-limbs" stroke="#e1e1e1" strokeWidth="0.8">
                <ellipse className="chat-walk-shadow" cx="48" cy="109" rx="25" ry="2.5" fill="#151515" opacity="0.24" stroke="none" />
                <g opacity="0.7"><RobotArm x={53} side="right" paint={`url(#${silver})`} /><RobotLeg x={52} side="right" paint={`url(#${silver})`} /></g>
                <g className="chat-walk-torso">
                  <rect x="42" y="52" width="12" height="12" rx="5" fill="#a7a7a7" />
                  <path d="M34 65Q34 59 47 59H52Q63 60 63 67L60 79Q58 87 47 87Q36 87 36 79Z" fill={`url(#${silver})`} />
                  <path d="M36 64Q47 67 60 63M56 68L54 77" stroke="#fff" strokeOpacity="0.6" />
                  <path d="M34 67L38 79Q39 83 44 85" stroke="#737375" strokeWidth="2.6" strokeOpacity="0.45" />
                  <circle cx="57" cy="72" r="2.4" fill="#4b4b4d" stroke="#cfcfcf" />
                </g>
                <RobotLeg x={44} side="left" paint={`url(#${silver})`} />
                <RobotArm x={43} side="left" paint={`url(#${silver})`} />
              </g>
            </svg>
            <span className="chat-walk-head">
              <svg className="chat-walk-profile" viewBox="0 0 64 64" fill="none">
                <defs><linearGradient id={`${silver}-profile`} x1="17" y1="18" x2="53" y2="54" gradientUnits="userSpaceOnUse"><stop stopColor="#fafafa" /><stop offset="0.5" stopColor="#c8c8c8" /><stop offset="1" stopColor="#858585" /></linearGradient></defs>
                <path d="M30 13V20" stroke="#d7d7d7" strokeWidth="1.8" strokeLinecap="round" />
                <circle cx="30" cy="10.5" r="2.8" fill="#ededed" />
                <path d="M21 19H37Q49 19 52 29L56 35V42Q56 54 42 54H23Q12 53 12 41V32Q12 19 21 19Z" fill={`url(#${silver}-profile)`} stroke="#ededed" strokeWidth="0.9" />
                <path d="M36 27H49Q54 28 55 35V41H40Q34 41 34 35V31Q34 28 36 27Z" fill="#242426" stroke="#ffffff30" strokeWidth="0.7" />
                <rect x="45" y="31" width="4" height="6" rx="2" fill="#f2f2ee" />
                <circle cx="17" cy="35" r="7" fill="#929294" stroke="#e7e7e7" />
                <circle cx="17" cy="35" r="3.5" fill="#bcbcbc" stroke="#727274" strokeWidth="0.8" />
                <path d="M23 23H36M43 47H49" stroke="#f7f7f7" strokeWidth="1.1" strokeLinecap="round" />
              </svg>
              <span className="chat-walk-front"><ChatMark /></span>
            </span>
            </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
