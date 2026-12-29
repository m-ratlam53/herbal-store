export function imgUrl(url, w) {
  if (!url) return url;
  const cloudinaryRe = /^https?:\/\/res\.cloudinary\.com\//;
  if (!cloudinaryRe.test(url)) return url;

  const transforms = ['f_auto', 'q_auto', ...(w ? [`w_${w}`] : [])].join(',');
  return url.replace('/upload/', `/upload/${transforms}/`);
}

export function imgSrcSet(url, widths = [300, 400, 600, 800]) {
  if (!url) return '';
  if (!/^https?:\/\/res\.cloudinary\.com\//.test(url)) return '';
  return widths
    .map((w) => `${url.replace('/upload/', `/upload/f_webp,q_auto,w_${w}/`)} ${w}w`)
    .join(', ');
}
