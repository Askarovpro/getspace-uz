const MANAGED_UPLOAD_PREFIX = "/uploads/venues/";

export function isManagedUploadUrl(url: string) {
  return url.startsWith(MANAGED_UPLOAD_PREFIX);
}

export function isHttpUrl(url: string) {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSupportedVenueImageUrl(url: string) {
  return isManagedUploadUrl(url) || isHttpUrl(url);
}

export function getManagedOriginalUrl(url: string) {
  if (!isManagedUploadUrl(url)) {
    return url;
  }

  return url.replace(/\.thumb\.webp$/i, ".webp");
}

export function getManagedThumbnailUrl(url: string) {
  if (!isManagedUploadUrl(url)) {
    return url;
  }

  return getManagedOriginalUrl(url).replace(/\.webp$/i, ".thumb.webp");
}

export function getManagedUploadVariants(url: string) {
  if (!isManagedUploadUrl(url)) {
    return [url];
  }

  const originalUrl = getManagedOriginalUrl(url);

  return [originalUrl, getManagedThumbnailUrl(originalUrl)];
}
