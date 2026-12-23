export function safeUrl(value, image = false) {
  if (typeof value !== "string") return undefined;
  if (image && /^\/(image\/[\w./-]+|media\/[\w.-]+)$/.test(value)) return value;
  try {
    const url = new URL(value);
    const protocols = image ? ["https:"] : ["https:", "http:", "mailto:"];
    return protocols.includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
