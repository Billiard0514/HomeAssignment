import React, { useState } from 'react';
import axios from 'axios';
import './AssetForm.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

interface AssetFormProps {
  onAssetCreated: () => void;
}

const AssetForm: React.FC<AssetFormProps> = ({ onAssetCreated }) => {
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!symbol.trim()) {
      setError('Symbol is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await axios.post(`${API_BASE_URL}/assets`, {
        symbol: symbol.trim().toUpperCase(),
        name: name.trim() || undefined,
      });

      setSymbol('');
      setName('');
      onAssetCreated();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create asset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="asset-form-container">
      <h2>Add New Asset</h2>
      <form onSubmit={handleSubmit} className="asset-form">
        <div className="form-group">
          <label htmlFor="symbol">Symbol *</label>
          <input
            id="symbol"
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            placeholder="e.g., AAPL, BTC"
            required
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="name">Name (optional)</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Apple Inc."
            disabled={loading}
          />
        </div>

        {error && <div className="form-error">{error}</div>}

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? 'Adding...' : 'Add Asset'}
        </button>
      </form>
    </div>
  );
};

export default AssetForm;
