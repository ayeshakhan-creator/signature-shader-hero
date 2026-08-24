import { useEffect, useRef } from "react";
import shaderSource from "../shaders/aurora.frag?raw";

const vertexShaderSource = `
  attribute vec2 a_position;

  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export default function ShaderHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    });

    if (!gl) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reduceMotion.matches;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Unable to create shader.");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);

      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(log || "Shader compilation failed.");
      }
      return shader;
    };

    const vertex = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
    const fragment = compileShader(gl.FRAGMENT_SHADER, shaderSource);

    const program = gl.createProgram();
    if (!program) throw new Error("Unable to create WebGL program.");

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || "Program linking failed.");
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const timeLocation = gl.getUniformLocation(program, "u_time");
    const resolutionLocation = gl.getUniformLocation(program, "u_resolution");
    const mouseLocation = gl.getUniformLocation(program, "u_mouse");

    let animationFrame = 0;
    let startTime = performance.now();
    let lastMouseX = 0.5;
    let lastMouseY = 0.5;

    const resize = () => {
      // Cap DPR at 2 so high-density displays do not multiply GPU work.
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolutionLocation, width, height);
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      lastMouseX = (event.clientX - rect.left) / rect.width;
      lastMouseY = 1 - (event.clientY - rect.top) / rect.height;
    };

    const renderStatic = () => {
      resize();
      gl.uniform1f(timeLocation, 0);
      gl.uniform2f(mouseLocation, lastMouseX, lastMouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const render = (now: number) => {
      resize();

      const seconds = (now - startTime) / 1000;
      gl.uniform1f(timeLocation, seconds);
      gl.uniform2f(mouseLocation, lastMouseX, lastMouseY);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!document.hidden && !reduced) {
        animationFrame = requestAnimationFrame(render);
      }
    };

    const startAnimation = () => {
      cancelAnimationFrame(animationFrame);
      if (reduced || document.hidden) {
        renderStatic();
        return;
      }
      startTime = performance.now();
      animationFrame = requestAnimationFrame(render);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(animationFrame);
        renderStatic();
      } else {
        startAnimation();
      }
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      startAnimation();
    };

    window.addEventListener("resize", resize);
    canvas.addEventListener("pointermove", onPointerMove);
    document.addEventListener("visibilitychange", onVisibilityChange);
    reduceMotion.addEventListener("change", onMotionChange);

    resize();
    startAnimation();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reduceMotion.removeEventListener("change", onMotionChange);

      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  return (
    <main className="hero">
      <canvas
        ref={canvasRef}
        className="shader-canvas"
        aria-hidden="true"
      />

      <div className="overlay" />

      <section className="hero-content">
        <p className="eyebrow">SIGNATURE SHADER · FRONTEND AI ENGINEERING</p>
        <h1>
          Ayesha Khan
          <span>AI & Frontend Developer</span>
        </h1>
        <p className="intro">
          Building intelligent, interactive web experiences where thoughtful
          design meets modern technology.
        </p>

        <div className="actions">
          <a href="#about" className="primary-button">Explore</a>
          <span className="hint">Move your cursor to shape the aurora</span>
        </div>
      </section>

      <div id="about" className="scroll-anchor" aria-hidden="true" />
    </main>
  );
}