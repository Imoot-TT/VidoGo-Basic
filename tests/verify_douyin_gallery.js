'use strict';

const assert = require('node:assert/strict');
const {
  extractDouyinImages,
  imageExtensionFromUrl,
  imageUrlFromValue,
  isImageUrl,
  mergeDouyinImages,
  normalizeDouyinImages,
} = require('../src/douyin-gallery');

const first = 'https://p3-sign.douyinpic.com/tos-cn-i-0813/gallery-1~tplv-dy-vqe4-sr-v3:1440:1920:q80.jpeg';
const second = 'https://p3-sign.douyinpic.com/tos-cn-i-0813/gallery-2~tplv-dy-vqe4-sr-v3:1440:1920:q80.heic';

const apiItem = {
  aweme_id: '7475222395431189227',
  aweme_type: 68,
  image_post_info: {
    images: [
      { url_list: [first], width: 1440, height: 1920 },
      { download_url_list: [second], width: 1440, height: 1920 },
      { url_list: [first] },
    ],
  },
};

const images = extractDouyinImages(apiItem);
assert.equal(images.length, 2, 'Douyin image_post_info.images should produce unique gallery assets');
assert.equal(images[0].url, first, 'Douyin gallery should prefer a valid image URL from url_list');
assert.equal(images[0].assetRole, 'gallery', 'Douyin images must be gallery assets');
assert.equal(images[0].width, 1440, 'Douyin image dimensions should be preserved');
assert.equal(images[1].extension, 'jpg', 'HEIC URLs should use the safe JPG output hint');

const legacyItem = {
  image_list: [
    { display_image: { url_list: ['https://p3.douyinpic.com/image-a.png'] } },
    { url_list: ['https://p3.douyinpic.com/image-b.webp'] },
  ],
};
assert.equal(extractDouyinImages(legacyItem).length, 2, 'Legacy image_list responses should be supported');
assert.equal(imageUrlFromValue({ download_addr: { url_list: [first] } }), first, 'Nested image download addresses should be supported');
assert.equal(imageExtensionFromUrl('https://p3.douyinpic.com/image.png'), 'png', 'PNG extension should be retained');
assert.equal(isImageUrl('https://v3-dy.douyinvod.com/video.mp4'), false, 'Video CDN URLs must not become gallery images');
assert.equal(normalizeDouyinImages([{ url: first }, { url: first }]).length, 1, 'Gallery image URLs should be deduplicated');
assert.equal(mergeDouyinImages([{ url: first }], [{ url: second }, { url: first }]).length, 2,
  'Gallery cache should retain images discovered across carousel transitions');

console.log('Douyin gallery helper checks passed.');
