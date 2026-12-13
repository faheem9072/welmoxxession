/**
 * Optimize oversized camera/DSLR images in the browser before upload so pages stay fast,
 * while preserving transparency for PNG/WebP and falling back cleanly if needed.
 */
export async function optimizeImageForUpload(file, { maxDimension = 1600, quality = 0.88 } = {}) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please select an image file.");
  }

  // Keep SVG or small (< 400 KB) PNG/WebP untouched
  if (file.type === "image/svg+xml" || (file.size < 400 * 1024 && file.type !== "image/bmp")) {
    return file;
  }

  try {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });

    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Invalid image"));
      el.src = dataUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const outputMime = file.type === "image/png" ? "image/png" : "image/webp";
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, outputMime, quality));
    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "");
    const ext = outputMime === "image/png" ? "png" : "webp";
    return new File([blob], `${baseName}.${ext}`, { type: outputMime });
  } catch {
    return file;
  }
}

export async function uploadProductPhoto(file) {
  const prepared = await optimizeImageForUpload(file);
  const formData = new FormData();
  formData.append("file", prepared);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Upload failed");
  }
  return data;
}
