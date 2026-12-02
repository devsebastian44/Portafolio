import type * as THREE from "three";

/**
 * Generates a lightweight dark cyber-studio equirectangular environment texture
 * with crisp softbox highlights and emerald bounce, avoiding heavy RoomEnvironment runtime cost.
 */
export function createStudioEnvTexture(
    THREEMod: typeof THREE,
    renderer: THREE.WebGLRenderer,
): THREE.Texture {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 64);
    skyGrad.addColorStop(0, "#12241c");
    skyGrad.addColorStop(0.48, "#050b08");
    skyGrad.addColorStop(0.55, "#030705");
    skyGrad.addColorStop(1, "#0c2d1d");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 128, 64);

    // Studio softbox highlights for crisp metallic speculars
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.fillRect(22, 6, 44, 10);
    ctx.fillStyle = "rgba(226, 232, 240, 0.68)";
    ctx.fillRect(82, 12, 28, 8);

    // Subtle emerald rim reflection bounce
    ctx.fillStyle = "rgba(68, 246, 136, 0.58)";
    ctx.fillRect(10, 42, 36, 8);
    ctx.fillRect(78, 38, 34, 8);

    const rawTex = new THREEMod.CanvasTexture(canvas);
    rawTex.mapping = THREEMod.EquirectangularReflectionMapping;
    rawTex.colorSpace = THREEMod.SRGBColorSpace;

    const pmrem = new THREEMod.PMREMGenerator(renderer);
    const rt = pmrem.fromEquirectangular(rawTex);
    rawTex.dispose();
    pmrem.dispose();
    return rt.texture;
}

/**
 * Computes PerspectiveCamera distance so a bounding sphere fits comfortably without clipping at any 360° angle.
 */
export function computeFitDistance(
    fovDeg: number,
    aspect: number,
    boundingRadius: number,
    padding = 1.06,
): number {
    const vHalfRad = (fovDeg * 0.5 * Math.PI) / 180;
    const hHalfRad = Math.atan(Math.tan(vHalfRad) * aspect);
    const minSin = Math.sin(Math.min(vHalfRad, hHalfRad));
    return (boundingRadius * padding) / minSin;
}
