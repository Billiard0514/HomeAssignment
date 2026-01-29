import { AssetRepository } from '../db/repositories/AssetRepository';
import { PriceRepository } from '../db/repositories/PriceRepository';
import { TrackedAsset, CreateAssetRequest, AssetWithLatestPrice } from '../types';

export class AssetService {
  constructor(
    private assetRepo: AssetRepository,
    private priceRepo: PriceRepository
  ) {}

  async getAllAssets(): Promise<AssetWithLatestPrice[]> {
    const assets = await this.assetRepo.findAll();
    
    if (assets.length === 0) {
      return [];
    }

    const assetIds = assets.map((a) => a.id);
    const latestPrices = await this.priceRepo.getLatestPricesForAssets(assetIds);

    return assets.map((asset) => {
      const priceData = latestPrices.get(asset.id);
      return {
        ...asset,
        latest_price: priceData?.price || null,
        latest_price_timestamp: priceData?.timestamp || null,
      };
    });
  }

  async getAssetById(id: number): Promise<AssetWithLatestPrice | null> {
    const asset = await this.assetRepo.findById(id);
    if (!asset) {
      return null;
    }

    const latestPrice = await this.priceRepo.getLatestPrice(asset.id);
    return {
      ...asset,
      latest_price: latestPrice?.price || null,
      latest_price_timestamp: latestPrice?.timestamp || null,
    };
  }

  async createAsset(data: CreateAssetRequest): Promise<TrackedAsset> {
    // Check if asset already exists
    const existing = await this.assetRepo.findBySymbol(data.symbol);
    if (existing) {
      throw new Error(`Asset with symbol ${data.symbol} already exists`);
    }

    return await this.assetRepo.create(data);
  }

  async deleteAsset(id: number): Promise<boolean> {
    return await this.assetRepo.delete(id);
  }

  async deleteAssetBySymbol(symbol: string): Promise<boolean> {
    return await this.assetRepo.deleteBySymbol(symbol);
  }
}
