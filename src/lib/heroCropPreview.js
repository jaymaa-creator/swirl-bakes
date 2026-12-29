export function getCropPreview(url) {
  if (!["localhost", "127.0.0.1", "test-swirl-girl.jaemcd95.workers.dev"].includes(url.hostname)) return null;
  const crop = url.searchParams.get("crop");
  if (!crop || !/^\d{1,3}$/.test(crop) || Number(crop) > 100) return null;
  return { position: Number(crop), overlay: url.searchParams.get("caption") === "overlay" };
}
