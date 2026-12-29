import multer from 'multer';

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

const SIGNATURES = [
  { mime: 'image/jpeg', bytes: [0xff, 0xd8, 0xff] },
  { mime: 'image/png',  bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { mime: 'image/gif',  bytes: [0x47, 0x49, 0x46, 0x38] },
];

const matchesSignature = (buf, sig) =>
  sig.bytes.every((byte, i) => buf[i] === byte);

const isWebp = (buf) =>
  buf.length >= 12 &&
  buf.toString('ascii', 0, 4) === 'RIFF' &&
  buf.toString('ascii', 8, 12) === 'WEBP';

const detectImageMime = (buf) => {
  if (!buf || buf.length < 12) return null;
  if (isWebp(buf)) return 'image/webp';
  const hit = SIGNATURES.find((sig) => matchesSignature(buf, sig));
  return hit ? hit.mime : null;
};

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Invalid file type "${file.mimetype}". Allowed: ${ALLOWED_MIME_TYPES.join(', ')}`
        ),
        false
      );
    }
  },
});

export const verifyFileContent = (req, res, next) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) return next();

  for (const file of files) {
    const detected = detectImageMime(file.buffer);
    if (!detected || !ALLOWED_MIME_TYPES.includes(detected)) {
      res.status(400);
      return next(
        new Error(
          `File "${file.originalname}" failed content verification — its actual content does not match an allowed image type.`
        )
      );
    }
  }
  next();
};
