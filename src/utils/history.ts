export const hasPreviousHistory = () => {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' ? idx > 0 : window.history.length > 1;
};
