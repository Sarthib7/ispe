import { exportScene } from "@excalidraw/utils";

window.renderExcalidrawScene = async () => {
  const scene = window.SCENE;
  const svg = await exportScene({
    type: "svg",
    data: {
      elements: scene.elements,
      appState: scene.appState || {},
      files: scene.files || null,
    },
    config: {
      padding: 28,
      embedScene: false,
      skipInliningFonts: true,
      scale: 1,
    },
  });
  document.body.appendChild(svg);
  window.__EXCALIDRAW_SVG__ = svg.outerHTML;
  return window.__EXCALIDRAW_SVG__;
};
