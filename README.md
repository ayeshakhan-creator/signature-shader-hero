# Signature Shader Hero

A personalized fullscreen GLSL fragment shader hero created for the FlyRank Frontend AI Engineering Week 8 assignment: **Signature Hero: A Fullscreen Shader**.

## Features

- Custom GLSL fragment shader with an aurora-inspired palette.
- Uses `u_time`, `u_resolution`, and `u_mouse`.
- Mouse movement gently influences the flow.
- Fullscreen hero with readable content layered above the shader.
- Device pixel ratio capped at `2`.
- Animation pauses while the browser tab is hidden.
- `prefers-reduced-motion` renders a static frame instead of animating.
- Responsive layout for desktop and mobile.
- Shader source includes comments explaining each major block.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite.

## Build

```bash
npm run build
```

## Reduced-motion / performance fallback

Reduced-motion users receive a static shader frame, while the renderer caps devicePixelRatio at 2 and pauses animation when the tab is hidden to reduce unnecessary GPU work.

## Shader explanation

- `u_time`: drives the moving wave functions.
- `u_resolution`: keeps the shader aspect-correct across screen sizes.
- `u_mouse`: gently offsets the flow toward the pointer.
- `auroraWave()`: creates layered sine waves.
- Exponential bands turn those waves into glowing aurora ribbons.
- The final grain and vignette add subtle texture and improve visual focus.

## Submission

Live URL: add the Vercel deployment URL here after deployment.
Repository: add the GitHub repository URL here after pushing.
