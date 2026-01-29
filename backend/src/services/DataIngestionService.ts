import { AssetRepository } from '../db/repositories/AssetRepository';
import { PriceRepository } from '../db/repositories/PriceRepository';
import { PriceUpdate } from '../types';

/**
 * Service responsible for continuously ingesting market data
 * This runs independently of API request handling
 */
export class DataIngestionService {
  private intervalId: NodeJS.Timeout | null = null;
  private isRunning = false;
  private updateCallbacks: Set<(update: PriceUpdate) => void> = new Set();

  constructor(
    private assetRepo: AssetRepository,
    private priceRepo: PriceRepository,
    private updateIntervalMs: number = 2000 // Update every 2 seconds
  ) {}

  /**
   * Start the data ingestion process
   */
  start(): void {
    if (this.isRunning) {
      console.log('Data ingestion already running');
      return;
    }

    this.isRunning = true;
    console.log(`Starting data ingestion service (interval: ${this.updateIntervalMs}ms)`);
    
    // Initial update
    this.ingestData();

    // Schedule periodic updates
    this.intervalId = setInterval(() => {
      this.ingestData();
    }, this.updateIntervalMs);
  }

  /**
   * Stop the data ingestion process
   */
  stop(): void {
    if (!this.isRunning) {
      return;
    }

    this.isRunning = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    console.log('Data ingestion service stopped');
  }

  /**
   * Subscribe to price updates
   */
  onPriceUpdate(callback: (update: PriceUpdate) => void): () => void {
    this.updateCallbacks.add(callback);
    return () => {
      this.updateCallbacks.delete(callback);
    };
  }

  /**
   * Generate and persist price data for all tracked assets
   */
  private async ingestData(): Promise<void> {
    try {
      const assets = await this.assetRepo.findAll();
      
      if (assets.length === 0) {
        return; // No assets to track
      }

      const updates: PriceUpdate[] = [];

      for (const asset of assets) {
        // Generate realistic price data (simulating market volatility)
        const basePrice = this.getBasePrice(asset.symbol);
        const volatility = 0.02; // 2% volatility
        const change = (Math.random() - 0.5) * 2 * volatility;
        const newPrice = basePrice * (1 + change);

        // Persist to database
        const timestamp = new Date();
        await this.priceRepo.create(asset.id, newPrice, timestamp);

        updates.push({
          symbol: asset.symbol,
          price: newPrice,
          timestamp,
        });
      }

      // Notify all subscribers
      updates.forEach((update) => {
        this.updateCallbacks.forEach((callback) => {
          try {
            callback(update);
          } catch (error) {
            console.error('Error in price update callback:', error);
          }
        });
      });
    } catch (error) {
      console.error('Error ingesting data:', error);
    }
  }

  /**
   * Get a base price for a symbol (deterministic for consistency)
   * In production, this would fetch from an external API
   */
  private getBasePrice(symbol: string): number {
    // Simple hash function to get consistent base price per symbol
    let hash = 0;
    for (let i = 0; i < symbol.length; i++) {
      hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
    }
    // Return price between $10 and $1000
    return 10 + (Math.abs(hash) % 990);
  }
}
