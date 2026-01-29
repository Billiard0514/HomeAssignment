import { Router } from 'express';
import { AssetController } from '../controllers/AssetController';
import { AssetService } from '../services/AssetService';
import { AssetRepository } from '../db/repositories/AssetRepository';
import { PriceRepository } from '../db/repositories/PriceRepository';

const router = Router();

// Initialize dependencies
const assetRepo = new AssetRepository();
const priceRepo = new PriceRepository();
const assetService = new AssetService(assetRepo, priceRepo);
const assetController = new AssetController(assetService);

// Routes
router.get('/', (req, res) => assetController.getAllAssets(req, res));
router.get('/:id', (req, res) => assetController.getAssetById(req, res));
router.post('/', (req, res) => assetController.createAsset(req, res));
router.delete('/:id', (req, res) => assetController.deleteAsset(req, res));

export default router;
