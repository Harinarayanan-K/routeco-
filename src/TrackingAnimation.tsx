import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import "./trackingAnimation.css";

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const motionPreference = () => window.matchMedia(motionQuery).matches;

export default function TrackingAnimation() {
  const figure = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    motionPreference,
    () => false,
  );
  const saveData = !!(
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection?.saveData;
  const still = reduced || saveData || !inView || hidden;
  const id = `delivery-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  useEffect(() => {
    const node = figure.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (entry.isIntersecting) setSeen(true);
    });
    observer.observe(node);
    const visibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    if (still) {
      node.pauseAnimations();
      if (reduced || saveData) node.setCurrentTime(3.2);
    } else node.unpauseAnimations();
  }, [still, reduced, saveData]);

  return (
    <figure
      className="delivery-illustration"
      ref={figure}
      data-motion={still ? "paused" : "running"}
      data-seen={seen}
      data-reduced={reduced || saveData}
    >
      <svg
        ref={svg}
        className="delivery-scene"
        viewBox="110 30 410 360"
        role="img"
        aria-labelledby={`${id}-title`}
      >
        <title id={`${id}-title`}>
          Delivery illustration with a Routeco truck, parcels, and a phone map
        </title>
        <defs>
          <clipPath id={`${id}-screen`}>
            <rect x="181" y="58" width="140" height="280" rx="12" />
          </clipPath>
          <linearGradient id={`${id}-phone`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#bdbdbd" />
            <stop offset="0.5" stopColor="#7d7d7d" />
            <stop offset="1" stopColor="#d0d0d0" />
          </linearGradient>
          <linearGradient id={`${id}-cab`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#9b9b9b" />
            <stop offset="1" stopColor="#606060" />
          </linearGradient>
        </defs>
        <circle cx="300" cy="228" r="153" fill="#ffffff07" stroke="#ffffff10" />
        <path d="M128 359H505" stroke="#c5c5c53b" strokeWidth="1" />
        <ellipse cx="340" cy="357" rx="158" ry="8" fill="#18181855" />

        <g className="delivery-phone">
          <rect
            x="170"
            y="46"
            width="162"
            height="304"
            rx="21"
            fill={`url(#${id}-phone)`}
            stroke="#e1e1e1"
            strokeWidth="1.3"
          />
          <rect
            x="176"
            y="52"
            width="150"
            height="292"
            rx="16"
            fill="#2a2a2a"
          />
          <g clipPath={`url(#${id}-screen)`}>
            <rect x="181" y="58" width="140" height="280" fill="#555555" />
            <g fill="#626262" stroke="#777777" strokeWidth="0.7">
              <path d="M193 75H229V111H187Z M244 75H307V105L251 117Z M187 131L233 124V158H185Z" />
              <path d="M254 134L313 121V165L252 175Z M187 185L229 177V226H185Z M254 196L316 185V234L252 227Z" />
              <path d="M186 254L229 249V290H185Z M254 250L317 260V309H249Z M185 309H230V338H183Z" />
            </g>
            <g fill="none" stroke="#b5b5b5" strokeWidth="3" opacity="0.8">
              <path d="M238 65V338 M185 117L323 103 M183 172L322 181 M184 240L321 247 M183 301L321 322" />
              <path
                d="M204 58L187 118 M300 58L285 111 M317 219L287 243"
                strokeWidth="1.5"
              />
            </g>
            <path
              d="M199 316L214 246L237 245L251 190L275 188L300 118"
              fill="none"
              stroke="#2d2d2d"
              strokeWidth="5"
            />
            <path
              className="delivery-route"
              d="M199 316L214 246L237 245L251 190L275 188L300 118"
              fill="none"
              stroke="#f2f2f2"
              strokeWidth="1.8"
              strokeDasharray="5 5"
            />
            <circle
              cx="199"
              cy="316"
              r="4"
              fill="#f2f2f2"
              stroke="#464646"
              strokeWidth="2"
            />
            <circle
              className="delivery-route-marker"
              r="3.5"
              fill="#fff"
              stroke="#464646"
              strokeWidth="1.5"
            >
              <animateMotion
                dur="8s"
                repeatCount="indefinite"
                path="M199 316L214 246L237 245L251 190L275 188L300 118"
              />
            </circle>
            <g className="delivery-pin">
              <path
                d="M300 91C289 91 281 99 281 109C281 122 300 139 300 139S319 122 319 109C319 99 311 91 300 91Z"
                fill="#e5e5e5"
                stroke="#343434"
                strokeWidth="1.5"
              />
              <circle cx="300" cy="109" r="6" fill="#585858" />
            </g>
          </g>
          <path
            d="M230 61H272"
            stroke="#2a2a2a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M230 338H271"
            stroke="#b2b2b2"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        <g className="delivery-truck">
          <g className="delivery-parcel delivery-parcel-one">
            <path d="M268 259H314V294H268Z" fill="#a4a4a4" stroke="#e0e0e0" />
            <path d="M286 259H296V274L291 271L286 274Z" fill="#e3e3e3" />
            <path d="M275 284H284" stroke="#5d5d5d" strokeWidth="1.5" />
          </g>
          <g className="delivery-parcel delivery-parcel-two">
            <path d="M316 259H367V294H316Z" fill="#bdbdbd" stroke="#ececec" />
            <path d="M336 259H346V273L341 270L336 273Z" fill="#e9e9e9" />
            <path
              d="M354 282V287M352 284L354 282L356 284"
              fill="none"
              stroke="#666"
            />
          </g>
          <g className="delivery-parcel delivery-parcel-three">
            <path d="M294 226H338V258H294Z" fill="#9c9c9c" stroke="#e0e0e0" />
            <path d="M311 226H321V240L316 237L311 240Z" fill="#e5e5e5" />
          </g>
          <path
            d="M253 293H397V333H253Z"
            fill="#585858"
            stroke="#d3d3d3"
            strokeWidth="1.1"
          />
          <path
            d="M396 256H438Q447 256 452 268L471 301V333H396Z"
            fill={`url(#${id}-cab)`}
            stroke="#d7d7d7"
            strokeWidth="1.2"
          />
          <path
            d="M407 267H436Q440 267 444 275L453 293H407Z"
            fill="#333"
            stroke="#c7c7c7"
          />
          <path
            d="M413 269L433 290M426 269L446 290"
            stroke="#a0a0a0"
            opacity="0.3"
          />
          <path
            d="M403 301V323M408 305H417"
            fill="none"
            stroke="#ddd"
            strokeWidth="1.1"
          />
          <path d="M459 308H471V315H460Z" fill="#e5e5e5" />
          <path d="M251 327H474V336H251Z" fill="#383838" stroke="#ababab" />
          <path d="M253 302H258V309H253Z" fill="#ddd" />
          <image
            className="delivery-livery"
            href="/images/routeco-wordmark.png"
            x="273"
            y="301"
            width="103"
            height="22"
          />
          {[289, 439].map((cx) => (
            <g key={cx}>
              <circle
                cx={cx}
                cy="333"
                r="22"
                fill="#242424"
                stroke="#b7b7b7"
                strokeWidth="1.3"
              />
              <circle
                cx={cx}
                cy="333"
                r="15"
                fill="#535353"
                stroke="#c6c6c6"
                strokeWidth="1"
              />
              <g
                className="delivery-wheel"
                style={{ transformOrigin: `${cx}px 333px` }}
              >
                {[0, 60, 120].map((angle) => (
                  <path
                    key={angle}
                    d={`M${cx - 11} 333H${cx + 11}`}
                    transform={`rotate(${angle} ${cx} 333)`}
                    stroke="#bcbcbc"
                    strokeWidth="1.5"
                  />
                ))}
              </g>
              <circle cx={cx} cy="333" r="4" fill="#bdbdbd" />
            </g>
          ))}
        </g>
      </svg>
      <figcaption className="delivery-caption">
        <span>Handled with care. Connected to you.</span>
      </figcaption>
    </figure>
  );
}
