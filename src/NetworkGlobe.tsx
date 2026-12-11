import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";

type Point = [number, number];
type Vector = [number, number, number];
const TAU = Math.PI * 2;
const radians = Math.PI / 180;
// Deliberately simplified land silhouettes, used only for the decorative globe.
const continents: Point[][] = [
  [
    [-168, 68],
    [-145, 70],
    [-128, 59],
    [-124, 49],
    [-124, 41],
    [-116, 31],
    [-105, 24],
    [-98, 16],
    [-87, 9],
    [-78, 9],
    [-84, 21],
    [-81, 25],
    [-80, 32],
    [-70, 44],
    [-56, 51],
    [-60, 59],
    [-82, 64],
    [-97, 74],
    [-125, 73],
  ],
  [
    [-73, 60],
    [-49, 59],
    [-23, 72],
    [-30, 82],
    [-58, 83],
  ],
  [
    [-81, 12],
    [-70, 10],
    [-60, 6],
    [-51, 4],
    [-35, -7],
    [-39, -19],
    [-49, -29],
    [-56, -35],
    [-65, -55],
    [-73, -51],
    [-76, -29],
    [-81, -8],
  ],
  [
    [-17, 35],
    [-2, 36],
    [11, 37],
    [32, 31],
    [43, 12],
    [51, 11],
    [43, -12],
    [35, -24],
    [20, -35],
    [12, -28],
    [10, -5],
    [-5, 4],
    [-17, 16],
  ],
  [
    [-10, 36],
    [-9, 43],
    [2, 51],
    [8, 56],
    [5, 62],
    [20, 71],
    [32, 68],
    [40, 58],
    [58, 55],
    [72, 70],
    [108, 76],
    [141, 71],
    [178, 65],
    [163, 53],
    [144, 47],
    [140, 34],
    [125, 25],
    [121, 9],
    [107, -5],
    [97, 6],
    [91, 22],
    [80, 9],
    [70, 23],
    [52, 28],
    [42, 12],
    [34, 30],
    [28, 41],
    [15, 45],
    [8, 42],
  ],
  [
    [112, -11],
    [133, -12],
    [145, -20],
    [154, -28],
    [146, -39],
    [129, -34],
    [115, -35],
  ],
  [
    [46, -13],
    [50, -16],
    [48, -25],
    [44, -25],
  ],
  [
    [130, -3],
    [141, -3],
    [150, -10],
    [137, -9],
  ],
  [
    [167, -35],
    [176, -38],
    [173, -46],
    [165, -46],
  ],
  [
    [-10, 51],
    [-4, 50],
    [1, 54],
    [-4, 59],
    [-7, 57],
  ],
  [
    [130, 31],
    [136, 35],
    [142, 43],
    [146, 44],
    [141, 35],
  ],
];
function contains([x, y]: Point, polygon: Point[]) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i],
      [xj, yj] = polygon[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}
function sphere(longitude: number, latitude: number): Vector {
  const lon = longitude * radians,
    lat = latitude * radians;
  return [
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon),
  ];
}
const land: Vector[] = [];
for (let latitude = -57; latitude <= 81; latitude += 2.8) {
  const step = 2.8 / Math.cos(latitude * radians);
  for (let longitude = -178; longitude < 180; longitude += step) {
    if (continents.some((polygon) => contains([longitude, latitude], polygon)))
      land.push(sphere(longitude, latitude));
  }
}
const graticules: Vector[][] = [];
for (let latitude = -60; latitude <= 60; latitude += 30)
  graticules.push(
    Array.from({ length: 181 }, (_, i) => sphere(i * 2, latitude)),
  );
for (let longitude = 0; longitude < 360; longitude += 30)
  graticules.push(
    Array.from({ length: 91 }, (_, i) => sphere(longitude, i * 2 - 90)),
  );

// Representative gateways illustrate each region rather than live shipment positions.
const dubai = sphere(55.3, 25.2);
const routeRegions: { focus: number; destinations: Point[] }[] = [
  { focus: 79.5, destinations: [[103.8, 1.3]] },
  { focus: 30, destinations: [[4.5, 51.9]] },
  { focus: 51, destinations: [[46.7, 24.7]] },
  {
    focus: -9.5,
    destinations: [
      [3.4, 6.5],
      [-74, 40.7],
    ],
  },
];
const regionRoutes = routeRegions.map(({ destinations }) =>
  destinations.map((location) => {
    const destination = sphere(...location);
    const dot = Math.max(
      -1,
      Math.min(
        1,
        dubai.reduce((sum, value, i) => sum + value * destination[i], 0),
      ),
    );
    const angle = Math.acos(dot),
      sine = Math.sin(angle);
    return Array.from({ length: 97 }, (_, i) => {
      const progress = i / 96;
      return dubai.map(
        (value, j) =>
          (Math.sin((1 - progress) * angle) * value +
            Math.sin(progress * angle) * destination[j]) /
          sine,
      ) as Vector;
    });
  }),
);

export default function NetworkGlobe({
  region,
  regionName,
}: {
  region: number;
  regionName: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const movement = useRef({
    selected: -1,
    rotation: -0.65,
    from: -0.65,
    target: -0.65,
    focusElapsed: 0,
    routeElapsed: 0,
  });
  const reduced = useReducedMotionPreference();
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: true });
    if (!canvas || !ctx) return;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const still = !!reduced || !!connection?.saveData;
    const state = movement.current;
    const selected = Math.max(0, Math.min(routeRegions.length - 1, region));
    if (state.selected !== selected) {
      state.selected = selected;
      state.from = state.rotation;
      // Take the shortest turn to bring the selected route onto the front hemisphere.
      const target = -routeRegions[selected].focus * radians;
      const difference = Math.atan2(
        Math.sin(target - state.rotation),
        Math.cos(target - state.rotation),
      );
      state.target = state.rotation + difference;
      state.focusElapsed = 0;
      state.routeElapsed = 0;
      if (still) {
        state.rotation = state.target;
        state.focusElapsed = 1.6;
        state.routeElapsed = 1.6;
      }
    }
    if (reduced || connection?.saveData) {
      state.rotation = state.target;
      state.focusElapsed = 1.6;
      state.routeElapsed = Math.max(1.6, state.routeElapsed);
    }
    const routes = regionRoutes[selected];
    let inView = false;
    let frame = 0,
      previous = 0;
    canvas.dataset.renderer = "canvas2d";
    canvas.dataset.material = "rotating-globe";
    canvas.dataset.motion = still ? "paused" : "running";
    function draw(now: number) {
      if (!ctx || !canvas) return;
      const delta =
        !still && previous ? Math.min((now - previous) / 1000, 0.1) : 0;
      previous = now;
      elapsed.current += delta;
      state.routeElapsed += delta;
      if (state.focusElapsed < 1.6) {
        state.focusElapsed = Math.min(1.6, state.focusElapsed + delta);
        const ease = 1 - (1 - state.focusElapsed / 1.6) ** 3;
        state.rotation = state.from + (state.target - state.from) * ease;
      } else {
        state.rotation += delta * 0.027;
      }
      const t = elapsed.current;
      const width = canvas.clientWidth,
        height = canvas.clientHeight;
      const ratio = canvas.width / width;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const scale = Math.min(width / 800, height / 590);
      ctx.translate(width / 2, height / 2);
      ctx.scale(scale, scale);
      ctx.translate(-400, -285);
      const cx = 400,
        cy = 280,
        radius = 225;
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, TAU);
      ctx.stroke();
      // Orthographic projection gives the earth true depth as the land turns.
      const rotation = state.rotation;
      const sin = Math.sin(rotation),
        cos = Math.cos(rotation),
        tilt = 0.14;
      const project = ([x, y, z]: Vector): Vector => {
        const px = x * cos + z * sin,
          pz = z * cos - x * sin;
        return [
          cx + (px * Math.cos(tilt) - y * Math.sin(tilt)) * radius,
          cy - (y * Math.cos(tilt) + px * Math.sin(tilt)) * radius,
          pz,
        ];
      };
      ctx.lineWidth = 0.65;
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      graticules.forEach((points) => {
        ctx.beginPath();
        let visible = false;
        for (const point of points) {
          const [x, y, z] = project(point);
          if (z > 0) {
            if (visible) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          visible = z > 0;
        }
        ctx.stroke();
      });
      // Batch land dots by depth, keeping the silhouette soft at the horizon.
      for (let band = 0; band < 3; band++) {
        ctx.beginPath();
        land.forEach((point) => {
          const [x, y, z] = project(point);
          if (z <= 0.04 || Math.min(2, Math.floor(z * 3)) !== band) return;
          const size = 0.85 + z * 0.8;
          ctx.moveTo(x + size, y);
          ctx.arc(x, y, size, 0, TAU);
        });
        ctx.fillStyle = `rgba(255,255,255,${0.35 + band * 0.2})`;
        ctx.fill();
      }
      // Draw the selected trade lane from Dubai, then carry a small marker along it.
      const progress = Math.min(1, state.routeElapsed / 1.5);
      const revealed = 1 - (1 - progress) ** 3;
      const mark = (point: Vector, size: number, opacity: number) => {
        const [x, y, z] = project(point);
        if (z <= 0.04) return;
        ctx.fillStyle = `rgba(255,255,255,${opacity})`;
        ctx.strokeStyle = `rgba(255,255,255,${opacity * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, size + 4, 0, TAU);
        ctx.stroke();
      };
      routes.forEach((points) => {
        const count = Math.max(1, Math.ceil(revealed * (points.length - 1)));
        ctx.beginPath();
        let visible = false;
        for (const point of points.slice(0, count + 1)) {
          const [x, y, z] = project(point);
          if (z > 0.02) {
            if (visible) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          visible = z > 0.02;
        }
        ctx.strokeStyle = "rgba(70,70,70,0.7)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,0.95)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        mark(points[count], 2.5, 0.95);
        if (progress === 1) {
          const index = Math.floor(
            (((state.routeElapsed - 1.5) / 9) % 1) * (points.length - 1),
          );
          const [x, y, z] = project(points[index]);
          if (z > 0.02) {
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x, y, 2.8, 0, TAU);
            ctx.fill();
          }
        }
      });
      mark(dubai, 3.5, 1);
      canvas.dataset.region = String(selected);
      canvas.dataset.routeCount = String(routes.length);
      canvas.dataset.routeProgress = progress.toFixed(3);
      canvas.dataset.time = t.toFixed(3);
      if (!still && !document.hidden && inView)
        frame = requestAnimationFrame(draw);
    }
    function resize() {
      if (!canvas) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      cancelAnimationFrame(frame);
      previous = 0;
      draw(performance.now());
    }
    function visibility() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!document.hidden) draw(performance.now());
    }
    // Stop painting when the section is outside the viewport.
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        cancelAnimationFrame(frame);
        previous = 0;
        if (inView) draw(performance.now());
      },
      { rootMargin: "80px" },
    );
    observer.observe(canvas);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [reduced, region]);
  return (
    <div
      className="rotating-network route-globe"
      role="img"
      aria-label={`Rotating illustrative globe with routes from Dubai to ${regionName}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
