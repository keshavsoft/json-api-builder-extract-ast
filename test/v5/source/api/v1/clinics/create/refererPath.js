/** Extracts a safe same-origin pathname from the Referer header, falling back to "/". */
export function getSafeRefererPath(c, fallback = "/") {
  const referer = c.req.header("referer");
  if (!referer) return fallback;
  try {
    return new URL(referer).pathname || fallback;
  } catch {
    return fallback;
  }
}
