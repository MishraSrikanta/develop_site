/**
 * Tiny bridge so in-canvas auth previews can "navigate" to another page of the
 * project (e.g. Login → Dashboard) inside the builder instead of doing a real
 * browser redirect. The editor registers a handler; exported components never
 * import this — they fall back to window.location.
 */
type Handler = (target: string) => void;
let handler: Handler | null = null;

export const setPreviewNav = (h: Handler | null) => { handler = h; };
export const previewNav = (target: string) => { handler?.(target); };
