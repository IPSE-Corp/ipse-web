const all = import.meta.glob<{ default: ImageMetadata }>('../assets/{art,people,slate,news,video,photo}/*.{jpg,png}', { eager: true });
export const img = (path: string): ImageMetadata => {
  const m = all[`../assets/${path}.jpg`];
  if (!m) throw new Error(`Missing image: ${path}`);
  return m.default;
};
