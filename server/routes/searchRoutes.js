import express from 'express';
import { getSearchSettings, resolveSearch } from '../controllers/searchController.js';

const router = express.Router();

router.get('/settings', getSearchSettings);
router.get('/', resolveSearch);

export default router;
