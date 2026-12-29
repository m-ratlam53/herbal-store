import './load-env.js';
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import cron from 'node-cron';
import logger from './utils/logger.js';
import { connectDB } from './config/db.js';
import { expirePendingOrders } from './jobs/expirePendingOrders.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { requireXhrHeader } from './middleware/csrfGuard.js';
import { apiLimiter, newsletterLimiter } from './middleware/rateLimiter.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import searchRoutes from './routes/searchRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import { getSiteContent } from './controllers/siteContentController.js';
import { getSettings } from './controllers/settingsController.js';
import { getAboutContent } from './controllers/aboutContentController.js';
import Product from './models/Product.js';
import Blog from './models/Blog.js';

dotenv.config();

let Sentry = null;
if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
  try {
    const sentryModule = await import('@sentry/node');
    Sentry = sentryModule;
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.1,
    });
    logger.info('Sentry error tracking initialised');
  } catch {
    logger.warn('Sentry module not installed — skipping error tracking');
  }
}

const app = express();

app.set('trust proxy', 1);


app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc:  [
        "'self'",
        'https://checkout.razorpay.com',
        'https://www.googletagmanager.com',
        'https://www.clarity.ms',
        'https://c.bing.com',
      ],
      styleSrc:   ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc:    ["'self'", 'https://fonts.gstatic.com'],
      imgSrc:     [
        "'self'",
        'data:',
        'https://res.cloudinary.com',
        'https://images.unsplash.com',
        'https://www.google-analytics.com',
        'https://www.clarity.ms',
      ],
      connectSrc: [
        "'self'",
        'https://api.razorpay.com',
        'https://lumberjack.razorpay.com',
        'https://www.google-analytics.com',
        'https://analytics.google.com',
        'https://www.google.com',
        'https://www.clarity.ms',
      ],
      frameSrc:   ['https://api.razorpay.com', 'https://checkout.razorpay.com'],
    },
  },
}));

const clientUrl      = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173';
const extraOrigins   = (process.env.CORS_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
const allowedOrigins = new Set([clientUrl, ...extraOrigins]);
const devLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      if (process.env.NODE_ENV !== 'production' && devLocalOrigin.test(origin)) {
        return callback(null, true);
      }
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use('/api/payment/webhook', express.raw({ type: 'application/json' }));

app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

app.use((req, res, next) => {
  const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  const isWebhook  = req.path === '/api/payment/webhook';
  if (!req.path.startsWith('/api/') || !isMutating || isWebhook) return next();
  requireXhrHeader(req, res, next);
});

app.use(
  morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev', {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

app.use('/api/', apiLimiter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/site-content', getSiteContent);
app.get('/api/settings', getSettings);
app.get('/api/about-content', getAboutContent);

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain');
  res.send(
    [
      'User-agent: *',
      'Disallow: /admin',
      'Disallow: /checkout',
      'Disallow: /cart',
      'Disallow: /account',
      'Disallow: /order-success',
      'Disallow: /api/',
      '',
      `Sitemap: ${process.env.FRONTEND_URL || process.env.CLIENT_URL || 'https://www.example.com'}/sitemap.xml`,
    ].join('\n')
  );
});

const xmlEscape = (str) =>
  String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&apos;');

app.get('/api/sitemap.xml', async (req, res) => {
  try {
    const [products, posts] = await Promise.all([
      Product.find({ status: 'active' }).select('slug updatedAt categories'),
      Blog.find({ published: true }).select('slug updatedAt'),
    ]);

    const baseUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'https://www.example.com';
    const today = new Date().toISOString().split('T')[0];

    const url = (loc, { lastmod = today, changefreq = 'monthly', priority = '0.5' } = {}) =>
      `  <url>\n    <loc>${xmlEscape(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

    const categories = [...new Set(products.flatMap((p) => p.categories || []).filter(Boolean))];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
      '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
      url(baseUrl,                          { changefreq: 'weekly',  priority: '1.0' }),
      url(`${baseUrl}/shop`,                { changefreq: 'daily',   priority: '0.9' }),
      url(`${baseUrl}/blog`,                { changefreq: 'weekly',  priority: '0.8' }),
      url(`${baseUrl}/about`,               { changefreq: 'monthly', priority: '0.6' }),
      url(`${baseUrl}/contact`,             { changefreq: 'monthly', priority: '0.5' }),
      ...categories.map((cat) =>
        url(`${baseUrl}/shop?category=${cat}`, { changefreq: 'weekly', priority: '0.8' })
      ),
      ...products.map((p) =>
        url(`${baseUrl}/product/${p.slug}`, {
          lastmod: p.updatedAt.toISOString().split('T')[0],
          changefreq: 'weekly',
          priority: '0.9',
        })
      ),
      ...posts.map((p) =>
        url(`${baseUrl}/blog/${p.slug}`, {
          lastmod: p.updatedAt.toISOString().split('T')[0],
          changefreq: 'monthly',
          priority: '0.7',
        })
      ),
      '</urlset>',
    ].join('\n');

    res.header('Content-Type', 'application/xml');
    res.header('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  } catch (err) {
    logger.error(`Sitemap generation failed: ${err.message}`);
    res.status(500).send('Sitemap generation failed');
  }
});

app.get('/sitemap.xml', (req, res) => res.redirect(301, '/api/sitemap.xml'));

app.use('/api/auth',       authRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/reviews',    reviewRoutes);
app.use('/api/orders',     orderRoutes);
app.use('/api/payment',    paymentRoutes);
app.use('/api/coupons',    couponRoutes);
app.use('/api/blog',       blogRoutes);
app.use('/api/admin',      adminRoutes);
app.use('/api/newsletter', newsletterLimiter, newsletterRoutes);
app.use('/api/contact',    contactRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/search',     searchRoutes);
app.use('/api/wishlist',   wishlistRoutes);
app.use('/api/cart',      cartRoutes);

if (process.env.NODE_ENV !== 'production' && process.env.ENABLE_TEST_ENDPOINTS === 'true') {
  const { default: testOnlyRoutes } = await import('./routes/testOnlyRoutes.js');
  app.use('/api/__test__', testOnlyRoutes);
  logger.warn('Test-only endpoints mounted at /api/__test__ (ENABLE_TEST_ENDPOINTS=true)');
}

if (Sentry && typeof Sentry.setupExpressErrorHandler === 'function') {
  Sentry.setupExpressErrorHandler(app);
}
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
  connectDB()
    .then(() => {
      app.listen(PORT, () =>
        logger.info(`🌿 HerbStore server running on port ${PORT}`)
      );

      cron.schedule('*/15 * * * *', () => {
        expirePendingOrders().catch((err) =>
          logger.error(`[expirePendingOrders] Scheduled run failed: ${err.message}`)
        );
      });
    })
    .catch((err) => {
      logger.error(`Database connection failed: ${err.message}`);
      process.exit(1);
    });
}

export default app;
