'use strict';

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'heic', 'heif']);
const IMAGE_URL_KEYS = [
  'download_url', 'downloadUrl', 'origin_url', 'originUrl', 'original_url', 'originalUrl',
  'download_addr', 'downloadAddr', 'origin_image', 'originImage',
  'display_image', 'displayImage', 'image_url', 'imageUrl', 'url', 'src',
];
const IMAGE_URL_LIST_KEYS = [
  'download_url_list', 'downloadUrlList', 'url_list', 'urlList', 'UrlList',
  'origin_url_list', 'originUrlList', 'display_image_url_list', 'displayImageUrlList',
];
const IMAGE_CONTAINER_KEYS = new Set([
  'images', 'imageList', 'image_list', 'imageUrlList', 'image_url_list', 'imageUrls', 'image_urls',
  'imagePostInfo', 'image_post_info', 'imagesPost', 'images_post', 'imagePost', 'image_post',
  'slides', 'gallery',
]);
const KNOWN_IMAGE_HOST = /(?:^|\.)douyinpic\.com$|(?:^|\.)douyinstatic\.com$|(?:^|\.)iesdouyin\.com$|(?:^|\.)snssdk\.com$/i;
const VIDEO_URL = /\.(?:mp4|webm|mov|m4v|m3u8|mpd)(?:$|[?#])/i;

function imageUrlFromValue(value, depth = 0) {
  if (depth > 5) return '';
  if (typeof value === 'string') return isImageUrl(value) ? value : '';
  if (Array.isArray(value)) {
    for (const entry of value) {
      const url = imageUrlFromValue(entry, depth + 1);
      if (url) return url;
    }
    return '';
  }
  if (!value || typeof value !== 'object') return '';
  for (const key of [...IMAGE_URL_KEYS, ...IMAGE_URL_LIST_KEYS]) {
    const url = imageUrlFromValue(value[key], depth + 1);
    if (url) return url;
  }
  return '';
}

function isImageUrl(value) {
  let parsed;
  try {
    parsed = new URL(String(value || '').trim());
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' || !parsed.hostname || VIDEO_URL.test(parsed.pathname)) return false;
  const extension = parsed.pathname.match(/\.([a-z0-9]{2,8})$/i)?.[1]?.toLowerCase() || '';
  const imageHint = `${parsed.pathname} ${parsed.search}`;
  return KNOWN_IMAGE_HOST.test(parsed.hostname) || IMAGE_EXTENSIONS.has(extension) || /(?:image|img|pic|tplv)/i.test(imageHint);
}

function imageExtensionFromUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const pathExtension = parsed.pathname.match(/\.([a-z0-9]{2,8})$/i)?.[1]?.toLowerCase() || '';
    const queryExtension = String(parsed.searchParams.get('format') || parsed.searchParams.get('fmt') || '').toLowerCase();
    const extension = IMAGE_EXTENSIONS.has(pathExtension) ? pathExtension : queryExtension;
    if (extension === 'jpeg' || extension === 'heic' || extension === 'heif') return 'jpg';
    if (IMAGE_EXTENSIONS.has(extension)) return extension;
  } catch {
    // The downloader will still validate the response Content-Type.
  }
  return 'jpg';
}

function imageDimensions(value) {
  if (!value || typeof value !== 'object') return { width: null, height: null };
  const nested = value.display_image || value.displayImage || value.origin_image || value.originImage || {};
  const width = Number(value.width || value.Width || nested.width || nested.Width || 0);
  const height = Number(value.height || value.Height || nested.height || nested.Height || 0);
  return {
    width: Number.isFinite(width) && width > 0 ? Math.round(width) : null,
    height: Number.isFinite(height) && height > 0 ? Math.round(height) : null,
  };
}

function normalizeDouyinImageEntry(value, index = 0) {
  const url = imageUrlFromValue(value);
  if (!url) return null;
  const dimensions = imageDimensions(value);
  return {
    id: `image-${index + 1}`,
    assetType: 'image',
    assetRole: 'gallery',
    extension: imageExtensionFromUrl(url),
    url,
    width: dimensions.width,
    height: dimensions.height,
    name: `图片 ${index + 1}`,
  };
}

function normalizeDouyinImages(entries) {
  const seen = new Set();
  return (Array.isArray(entries) ? entries : [])
    .flatMap((entry) => Array.isArray(entry) ? entry : [entry])
    .map((entry) => normalizeDouyinImageEntry(entry))
    .filter((entry) => entry && !seen.has(entry.url) && seen.add(entry.url))
    .slice(0, 30)
    .map((entry, index) => ({ ...entry, id: `image-${index + 1}`, name: `图片 ${index + 1}` }));
}

function mergeDouyinImages(...groups) {
  return normalizeDouyinImages(groups.flat());
}

function collectDouyinImageEntries(value, depth = 0, seen = new WeakSet(), output = []) {
  if (!value || typeof value !== 'object' || depth > 6 || seen.has(value) || output.length >= 80) return output;
  seen.add(value);
  if (Array.isArray(value)) {
    value.slice(0, 80).forEach((entry) => collectDouyinImageEntries(entry, depth + 1, seen, output));
    return output;
  }
  for (const key of Object.keys(value).slice(0, 220)) {
    if (!IMAGE_CONTAINER_KEYS.has(key)) continue;
    let child;
    try { child = value[key]; } catch { continue; }
    if (Array.isArray(child)) output.push(...child.slice(0, 30));
    else collectDouyinImageEntries(child, depth + 1, seen, output);
    if (output.length >= 80) break;
  }
  return output;
}

function extractDouyinImages(value) {
  return normalizeDouyinImages(collectDouyinImageEntries(value));
}

module.exports = {
  collectDouyinImageEntries,
  extractDouyinImages,
  imageExtensionFromUrl,
  imageUrlFromValue,
  isImageUrl,
  mergeDouyinImages,
  normalizeDouyinImages,
};
