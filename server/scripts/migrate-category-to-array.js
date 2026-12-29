
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const DRY_RUN = process.argv.includes('--dry-run');

const report = {
  migration:  'migrate-category-to-array',
  startedAt:  new Date().toISOString(),
  dryRun:     DRY_RUN,
  steps:      [],
  changes:    { productsUpdated: 0 },
  finalState: {},
  outcome:    'UNKNOWN',
  finishedAt: null,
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

  const collection = mongoose.connection.db.collection('products');

  const staleCount = await collection.countDocuments({ category: { $exists: true } });
  step('Initial state captured', { staleCount });

  if (staleCount === 0) {
    step('No products reference the old `category` field — nothing to migrate.');
    report.outcome = 'NOTHING_TO_DO';
    return;
  }

  const staleDocs = await collection.find(
    { category: { $exists: true } },
    { projection: { category: 1, categories: 1 } }
  ).toArray();

  step(`Found ${staleDocs.length} product(s) with the old \`category\` field. Migrating…`);

  if (!DRY_RUN) {
    let modified = 0;
    for (const doc of staleDocs) {
      const categories = Array.isArray(doc.categories) && doc.categories.length > 0
        ? doc.categories
        : [doc.category];

      const res = await collection.updateOne(
        { _id: doc._id },
        { $set: { categories }, $unset: { category: '' } }
      );
      if (res.modifiedCount > 0) modified += 1;
    }
    report.changes.productsUpdated = modified;
    step('Products migrated', { modified });
  } else {
    step(`DRY-RUN: would migrate ${staleDocs.length} product(s)`, {
      sample: staleDocs.slice(0, 5).map((d) => ({ _id: d._id.toString(), category: d.category })),
    });
  }

  if (!DRY_RUN) {
    const remainingStale = await collection.countDocuments({ category: { $exists: true } });
    const withCategories = await collection.countDocuments({ categories: { $exists: true, $ne: [] } });

    report.finalState = { remainingStale, withCategories };
    step('Post-migration verification', report.finalState);

    if (remainingStale > 0) {
      throw new Error(`Verification failed: ${remainingStale} product(s) still have the old \`category\` field.`);
    }
    step('Verification passed ✓');
    report.outcome = 'SUCCESS';
  } else {
    report.outcome = 'DRY_RUN_WOULD_SUCCEED';
    step('DRY-RUN complete — no changes written. Re-run without --dry-run to apply.');
  }
}

(async () => {
  console.log('\n' + '─'.repeat(60));
  console.log('  HerbStore — category → categories Migration');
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
      const __dirname  = path.dirname(fileURLToPath(import.meta.url));
      const reportsDir = path.join(__dirname, '..', 'migrations', 'reports');
      fs.mkdirSync(reportsDir, { recursive: true });

      const ts         = new Date().toISOString().replace(/[:.]/g, '-');
      const mode       = DRY_RUN ? 'dry-run' : 'live';
      const reportFile = path.join(reportsDir, `${ts}_migrate-category-to-array_${mode}.json`);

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

    const ok = ['SUCCESS', 'NOTHING_TO_DO', 'DRY_RUN_WOULD_SUCCEED'].includes(report.outcome);
    if (!ok) process.exitCode = 1;
  }
})();
