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
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d")!;

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 128);
    skyGrad.addColorStop(0, "#1c362a");
    skyGrad.addColorStop(0.42, "#0c1813");
    skyGrad.addColorStop(0.55, "#060b09");
    skyGrad.addColorStop(1, "#123e28");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 256, 128);

    // Smooth overhead softboxes for crisp brushed-metal specular highlights
    const softbox1 = ctx.createLinearGradient(36, 10, 132, 34);
    softbox1.addColorStop(0, "rgba(255, 255, 255, 0.15)");
    softbox1.addColorStop(0.5, "rgba(255, 255, 255, 0.96)");
    softbox1.addColorStop(1, "rgba(255, 255, 255, 0.15)");
    ctx.fillStyle = softbox1;
    ctx.fillRect(36, 10, 96, 22);

    const softbox2 = ctx.createLinearGradient(160, 18, 228, 38);
    softbox2.addColorStop(0, "rgba(226, 232, 240, 0.1)");
    softbox2.addColorStop(0.5, "rgba(226, 232, 240, 0.8)");
    softbox2.addColorStop(1, "rgba(226, 232, 240, 0.1)");
    ctx.fillStyle = softbox2;
    ctx.fillRect(160, 18, 68, 18);

    // Horizon rim strips to define dark metallic bevels against black backgrounds
    ctx.fillStyle = "rgba(148, 163, 184, 0.34)";
    ctx.fillRect(0, 56, 256, 6);

    // Subtle emerald studio bounce
    ctx.fillStyle = "rgba(68, 246, 136, 0.56)";
    ctx.fillRect(20, 82, 72, 14);
    ctx.fillRect(156, 78, 72, 14);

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
