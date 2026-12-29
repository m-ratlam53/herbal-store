import asyncHandler from 'express-async-handler';
import cloudinary from '../config/cloudinary.js';
import Media from '../models/Media.js';

export const getMedia = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(60, parseInt(req.query.limit) || 24);
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.folder) filter.folder = req.query.folder;
  if (req.query.tag) filter.tags = req.query.tag;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const [items, total, folders] = await Promise.all([
    Media.find(filter)
      .populate('uploadedBy', 'name')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Media.countDocuments(filter),
    Media.distinct('folder'),
  ]);

  res.json({
    items,
    page,
    pages: Math.ceil(total / limit),
    total,
    folders,
  });
});

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const folder = req.body.folder || 'herbstore_cms';

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, transformation: [{ quality: 'auto', fetch_format: 'auto' }] },
      (err, data) => (err ? reject(err) : resolve(data))
    );
    stream.end(req.file.buffer);
  });

  const tagsRaw = req.body.tags || '';
  const tags = tagsRaw
    ? tagsRaw.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const media = await Media.create({
    publicId: result.public_id,
    url: result.secure_url,
    title: req.body.title || req.file.originalname.replace(/\.[^.]+$/, ''),
    alt: req.body.alt || '',
    folder,
    tags,
    uploadedBy: req.user._id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  });

  res.status(201).json(media);
});

export const updateMedia = asyncHandler(async (req, res) => {
  const media = await Media.findById(req.params.id);
  if (!media) {
    res.status(404);
    throw new Error('Media not found');
  }

  const { title, alt, tags } = req.body;
  if (title !== undefined) media.title = title;
  if (alt !== undefined) media.alt = alt;
  if (tags !== undefined) {
    media.tags = Array.isArray(tags)
      ? tags
      : tags.split(',').map((t) => t.trim()).filter(Boolean);
  }

  await media.save();
  res.json(media);
});

export const deleteMedia = asyncHandler(async (req, res) => {
  const publicId = req.params.public_id;
  if (!publicId) {
    res.status(400);
    throw new Error('No public_id provided');
  }

  await Promise.all([
    cloudinary.uploader.destroy(publicId),
    Media.findOneAndDelete({ publicId }),
  ]);

  res.json({ message: 'Media deleted' });
});
