const MAX_LENGTH = 2048;

/**
 * True for an absolute https URL. Used by forms and API routes for avatars and
 * project images. Plain http is refused: browsers block it on an https page.
 */
export function isImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > MAX_LENGTH) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export const IMAGE_URL_ERROR = "Enter a valid image link that starts with https://";
