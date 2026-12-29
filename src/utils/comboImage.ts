export const pickFallbackImage = (items: { image?: string | null; removed?: boolean }[]) =>
  items.find(({ image, removed }) => image && !removed)?.image ?? null;
