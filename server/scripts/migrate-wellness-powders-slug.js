
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

dotenv.config();

const FROM_SLUG = 'wellness-powders';
const TO_SLUG   = 'powders';
const DRY_RUN   = process.argv.includes('--dry-run');

function renameCategorySlug(fromSlug, toSlug) {
  return Product.updateMany(
    { categories: fromSlug },
    { $set: { 'categories.$[elem]': toSlug } },
    { arrayFilters: [{ elem: fromSlug }] }
  );
}

const report = {
  migration:   'migrate-wellness-powders-slug',
  startedAt:   new Date().toISOString(),
  dryRun:      DRY_RUN,
  fromSlug:    FROM_SLUG,
  toSlug:      TO_SLUG,
  initialState: {},
  steps:       [],
  changes:     { categorySlugUpdated: false, conflictResolved: false, productsUpdated: 0 },
  finalState:  {},
  outcome:     'UNKNOWN',
  finishedAt:  null,
};

function step(msg, data = {}) {
  const entry = { msg, ...data };
  report.steps.push(entry);
  const prefix = DRY_RUN ? '[DRY-RUN]' : '[migrate]';
  const extra  = Object.keys(data).length ? ' ' + JSON.stringify(data) : '';
  console.log(`${prefix} ${msg}${extra}`);
}

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is not set.');
  }

  step('Connecting to MongoDB…');
  await mongoose.connect(process.env.MONGO_URI);
  step('Connected', { host: mongoose.connection.host });

  const [sourceDoc, targetDoc] = await Promise.all([
    Category.findOne({ slug: FROM_SLUG }).lean(),
    Category.findOne({ slug: TO_SLUG   }).lean(),
  ]);

  const staleProductCount = await Product.countDocuments({ categories: FROM_SLUG });
  const targetProductCount = await Product.countDocuments({ categories: TO_SLUG  });

  report.initialState = {
    sourceCategory:    sourceDoc   ? { _id: sourceDoc._id.toString(),  slug: sourceDoc.slug,  name: sourceDoc.name  } : null,
    targetCategory:    targetDoc   ? { _id: targetDoc._id.toString(),   slug: targetDoc.slug,   name: targetDoc.name  } : null,
    staleProductCount,
    targetProductCount,
  };

  step('Initial state captured', report.initialState);

  if (!sourceDoc && !targetDoc) {
    step(`Neither "${FROM_SLUG}" nor "${TO_SLUG}" exists in Category collection.`);
    step('Nothing to migrate — this DB may have been seeded fresh after the fix.');
    report.outcome = 'NOTHING_TO_DO';
    return;
  }

  if (!sourceDoc && targetDoc) {
    step(`"${FROM_SLUG}" is gone; "${TO_SLUG}" already exists — migration was previously completed.`);
    if (staleProductCount > 0) {
      step(`WARNING: ${staleProductCount} product(s) still reference "${FROM_SLUG}". Cleaning up.`);
      if (!DRY_RUN) {
        const res = await renameCategorySlug(FROM_SLUG, TO_SLUG);
        step('Stale products cleaned', { modified: res.modifiedCount });
        report.changes.productsUpdated = res.modifiedCount;
      }
    }
    report.outcome = 'ALREADY_COMPLETE';
    return;
  }

  if (sourceDoc && targetDoc) {
    step(`CONFLICT: both "${FROM_SLUG}" (${sourceDoc._id}) and "${TO_SLUG}" (${targetDoc._id}) coexist.`);
    step('Strategy: re-point any products from old → new, then delete the orphan category.');

    if (!DRY_RUN) {
      if (staleProductCount > 0) {
        const res = await renameCategorySlug(FROM_SLUG, TO_SLUG);
        step('Products re-pointed', { matched: res.matchedCount, modified: res.modifiedCount });
        report.changes.productsUpdated = res.modifiedCount;
      } else {
        step('No products reference the old slug — nothing to re-point.');
      }

      await Category.deleteOne({ _id: sourceDoc._id });
      step(`Deleted orphan category "${FROM_SLUG}"`, { id: sourceDoc._id.toString() });
      report.changes.conflictResolved = true;
    } else {
      step(`DRY-RUN: would re-point ${staleProductCount} product(s) and delete category ${sourceDoc._id}`);
    }

    report.outcome = DRY_RUN ? 'DRY_RUN_CONFLICT_WOULD_RESOLVE' : 'CONFLICT_RESOLVED';
    return;
  }

  step(`Standard migration: "${FROM_SLUG}" → "${TO_SLUG}"`);

  if (staleProductCount > 0) {
    step(`Found ${staleProductCount} product(s) with category "${FROM_SLUG}". Updating…`);
    if (!DRY_RUN) {
      const res = await renameCategorySlug(FROM_SLUG, TO_SLUG);
      step('Products updated', { matched: res.matchedCount, modified: res.modifiedCount });
      report.changes.productsUpdated = res.modifiedCount;
    } else {
      step(`DRY-RUN: would update ${staleProductCount} product(s).`);
    }
  } else {
    step('No products reference the old slug (expected for this bug — enum prevented it).');
  }

  step(`Updating Category slug: "${FROM_SLUG}" → "${TO_SLUG}"`, { categoryId: sourceDoc._id.toString() });
  if (!DRY_RUN) {
    const res = await Category.updateOne({ _id: sourceDoc._id }, { $set: { slug: TO_SLUG } });
    if (res.modifiedCount !== 1) {
      throw new Error(`Expected 1 modified document, got ${res.modifiedCount}. Aborting.`);
    }
    step('Category slug updated', { modifiedCount: res.modifiedCount });
    report.changes.categorySlugUpdated = true;
  } else {
    step(`DRY-RUN: would set Category(${sourceDoc._id}).slug = "${TO_SLUG}"`);
  }

  if (!DRY_RUN) {
    const [verifyCategory, verifyStale] = await Promise.all([
      Category.findOne({ slug: TO_SLUG }).lean(),
      Product.countDocuments({ categories: FROM_SLUG }),
    ]);

    report.finalState = {
      targetCategoryExists:  !!verifyCategory,
      targetCategorySlug:    verifyCategory?.slug,
      targetCategoryName:    verifyCategory?.name,
      staleProductsRemaining: verifyStale,
    };

    step('Post-migration verification', report.finalState);

    if (!verifyCategory) {
      throw new Error(`Verification failed: Category with slug "${TO_SLUG}" not found after update.`);
    }
    if (verifyStale > 0) {
      throw new Error(`Verification failed: ${verifyStale} product(s) still reference "${FROM_SLUG}".`);
    }
    step('Verification passed ✓');
    report.outcome = 'SUCCESS';
  } else {
    report.outcome = 'DRY_RUN_WOULD_SUCCEED';
    step(`DRY-RUN complete — no changes written. Re-run without --dry-run to apply.`);
  }
}

(async () => {
  console.log('\n' + '─'.repeat(60));
  console.log(`  HerbStore — Category Slug Migration`);
  console.log(`  "${FROM_SLUG}" → "${TO_SLUG}"`);
  console.log(`  Mode: ${DRY_RUN ? 'DRY-RUN (no changes will be written)' : 'LIVE'}`);
  console.log('─'.repeat(60) + '\n');

  try {
    await run();
  } catch (err) {
    step(`FATAL ERROR: ${err.message}`);
    report.outcome = 'ERROR';
    report.error   = err.message;
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    report.finishedAt = new Date().toISOString();

    try {
      const __dirname   = path.dirname(fileURLToPath(import.meta.url));
      const reportsDir  = path.join(__dirname, '..', 'migrations', 'reports');
      fs.mkdirSync(reportsDir, { recursive: true });

      const ts          = new Date().toISOString().replace(/[:.]/g, '-');
      const mode        = DRY_RUN ? 'dry-run' : 'live';
      const reportFile  = path.join(reportsDir, `${ts}_migrate-category-slug_${mode}.json`);

      fs.writeFileSync(reportFile, JSON.stringify(report, null, 2), 'utf8');
      console.log(`\n[migrate] Report written to: ${reportFile}`);
    } catch (writeErr) {
      console.error('[migrate] Could not write report file:', writeErr.message);
    }

    console.log('\n' + '═'.repeat(60));
    console.log('  MIGRATION REPORT');
    console.log('═'.repeat(60));
    console.log(JSON.stringify(report, null, 2));
    console.log('═'.repeat(60) + '\n');

    const ok = ['SUCCESS', 'ALREADY_COMPLETE', 'NOTHING_TO_DO',
                 'CONFLICT_RESOLVED', 'DRY_RUN_WOULD_SUCCEED',
                 'DRY_RUN_CONFLICT_WOULD_RESOLVE'].includes(report.outcome);

    if (!ok) process.exitCode = 1;
  }
})();
