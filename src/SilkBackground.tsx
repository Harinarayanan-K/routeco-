import { useEffect, useRef } from "react";
import useReducedMotionPreference from "./useReducedMotionPreference";
import { useTheme } from "./ThemeProvider";
import {
  createLiquidPalette,
  fragmentSource,
  liquidSettings,
  vertexSource,
} from "./liquidMaterial";

export default function SilkBackground() {
  const { theme } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      canvas.dataset.renderer = "fallback";
      return;
    }
    function compile(type: number, source: string) {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(shader);
        return null;
      }
      return shader;
    }
    const vertex = compile(gl.VERTEX_SHADER, vertexSource);
    const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      canvas.dataset.renderer = "fallback";
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      canvas.dataset.renderer = "fallback";
      return;
    }
    const buffer = gl.createBuffer();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const palette = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, palette);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1024,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      createLiquidPalette(theme),
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(gl.getUniformLocation(program, "u_palette"), 0);
    gl.uniform1f(gl.getUniformLocation(program, "u_seed"), liquidSettings.seed);
    gl.uniform1f(
      gl.getUniformLocation(program, "u_speed"),
      liquidSettings.speed,
    );
    gl.uniform1f(
      gl.getUniformLocation(program, "u_turbFreq"),
      liquidSettings.turbulence,
    );
    const resolution = gl.getUniformLocation(program, "u_resolution");
    const viewport = gl.getUniformLocation(program, "u_viewport");
    const time = gl.getUniformLocation(program, "u_time");
    const scroll = gl.getUniformLocation(program, "u_scroll");
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    const still = !!reduced || !!connection?.saveData;
    let frame = 0,
      scrollFrame = 0,
      lastTick = 0;
    let lost = false;
    canvas.dataset.renderer = "webgl";
    canvas.dataset.material = "liquid-gradient";
    canvas.dataset.mapping = "document";
    canvas.dataset.pageHeight = String(liquidSettings.pageHeight);
    canvas.dataset.motion = still ? "paused" : "running";

    function draw(now: number) {
      if (!gl || lost) return;
      if (!still && lastTick)
        elapsed.current += Math.min((now - lastTick) / 1000, 0.1);
      lastTick = now;
      gl.uniform2f(resolution, canvas!.width, canvas!.height);
      gl.uniform2f(viewport, window.innerWidth, window.innerHeight);
      gl.uniform1f(time, elapsed.current);
      gl.uniform1f(scroll, window.scrollY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas!.dataset.time = elapsed.current.toFixed(3);
      canvas!.dataset.scroll = String(window.scrollY);
      if (!still && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas!.width = Math.round(window.innerWidth * ratio);
      canvas!.height = Math.round(window.innerHeight * ratio);
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      cancelAnimationFrame(frame);
      lastTick = 0;
      draw(performance.now());
    }
    // The animation can pause while its document-anchored texture still scrolls naturally.
    function scrollStillFrame() {
      if (!still || scrollFrame) return;
      scrollFrame = requestAnimationFrame((now) => {
        scrollFrame = 0;
        draw(now);
      });
    }
    function visibility() {
      cancelAnimationFrame(frame);
      lastTick = 0;
      if (!document.hidden) draw(performance.now());
    }
    function contextLost(e: Event) {
      e.preventDefault();
      lost = true;
      cancelAnimationFrame(frame);
      canvas!.dataset.renderer = "fallback";
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", scrollStillFrame, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", contextLost);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scrollStillFrame);
      document.removeEventListener("visibilitychange", visibility);
      canvas.removeEventListener("webglcontextlost", contextLost);
      gl.deleteTexture(palette);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, [reduced, theme]);

  return (
    <div className="silk-background" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
