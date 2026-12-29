# ATLAS 3D · Estúdio Aurora

**Standalone simulation · v0.1.0.** ATLAS visualizes fictional multi-agent work as a 3D studio. Nothing in the scene represents a real person, job, AI account, or live service.

## Open the demo

1. Download `ATLAS-3D-Demo.html` from the [release](../../releases/latest) or extract the source ZIP and open the HTML file directly in a modern browser. GitHub's file viewer shows the source instead of running the demo.
2. Select Lume, Íris, Nexo, or Vésper on the map or in the **Estações** list.
3. Click **Iniciar** for the eight-step workflow or use **Avançar etapa** to inspect states at your own pace. **Repor simulação** restores the starting state. Once there are five events, use **Ver histórico completo** to review earlier steps without restarting.

Drag horizontally to rotate. The camera toolbar works with touch and keyboard. When the canvas has focus, use Left/Right for rotation, Plus/Minus for zoom, and 1–4 to select a station. All station information and scenario actions are also available as normal HTML controls.

## Scope

- One HTML file, built with original Canvas 2D perspective projection of 3D geometry. No Three.js, WebGL requirement, package install, build, server, or external assets in this preview.
- No network calls, telemetry, storage, accounts, API integrations, or real task execution. A strict content security policy includes `connect-src 'none'`.
- Fictional stages are deterministic: research → design → assembly → review. Idle, working, and completed states have text labels.
- This is not a port of the original ATLAS workspace and does not include its assets or integrations. The public repo contains only this simulation. It is not a hosted app.

## Browser checks

GitHub Actions opens the HTML directly in Chromium with the network disabled. Tests cover rendering pixels, camera movement, keyboard navigation, the mission timeline, and a narrow viewport. To repeat them locally with Node.js 24:

```sh
npm install --no-save --no-package-lock @playwright/test@1.58.2
npx playwright install chromium
npx playwright test --reporter=line
```

[MIT](LICENSE).
