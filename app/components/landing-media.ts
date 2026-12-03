export const HERO_CLIPS = {
  entrance: "/hero/farm-entrance-transparent.webp",
  grazing: "/hero/farm-grazing-transparent.webp",
};

export const CONTACT_VIDEO = "/hero/contact-farmer-entrance.webm";

const downloads = new Map<string, Promise<Blob>>();

export function loadLandingMedia(path: string): Promise<Blob> {
  const existing = downloads.get(path);
  if (existing) return existing;

  const download = fetch(path).then((response) => {
    if (!response.ok) throw new Error(`Could not load ${path}`);
    return response.blob();
  }).catch((error: unknown) => {
    downloads.delete(path);
    throw error;
  });
  downloads.set(path, download);
  return download;
}
