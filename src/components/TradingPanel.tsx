import { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import { formatCurrency } from '../utils/gameLogic';
import type { OrderType } from '../types/game';

type OrderMode = 'market' | 'limit' | 'stop_loss';

export default function TradingPanel() {
  const { gameState, selectedStock, buyStock, sellStock, placeLimitOrder } = useGame();
  const [orderMode, setOrderMode] = useState<OrderMode>('market');
  const [quantity, setQuantity] = useState(1);
  const [targetPrice, setTargetPrice] = useState('');
  const [action, setAction] = useState<'buy' | 'sell'>('buy');
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const stock = gameState.stocks.find(s => s.symbol === selectedStock);
  const portfolioItem = gameState.portfolio.find(p => p.symbol === selectedStock);

  const handleMarketOrder = (orderAction: 'buy' | 'sell') => {
    if (!stock) return;

    const success = orderAction === 'buy' 
      ? buyStock(stock.symbol, quantity)
      : sellStock(stock.symbol, quantity);

    if (success) {
      setMessage({ 
        text: `Successfully ${orderAction === 'buy' ? 'bought' : 'sold'} ${quantity} shares of ${stock.symbol}`, 
        type: 'success' 
      });
      setQuantity(1);
    } else {
      setMessage({ 
        text: orderAction === 'buy' 
          ? 'Insufficient funds to complete purchase' 
          : 'Insufficient shares to complete sale', 
        type: 'error' 
      });
    }

    setTimeout(() => setMessage(null), 3000);
  };

  const handleAdvancedOrder = () => {
    if (!stock || !targetPrice) return;

    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) {
      setMessage({ text: 'Please enter a valid price', type: 'error' });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    const orderType: OrderType = orderMode === 'limit' ? 'limit' : 'stop_loss';
    const orderAction = orderMode === 'stop_loss' ? 'sell' : action;
    
    const success = placeLimitOrder(orderAction, stock.symbol, quantity, price, orderType);
    if (success) {
      setMessage({ 
        text: `${orderMode === 'limit' ? 'Limit' : 'Stop-loss'} order placed successfully`, 
        type: 'success' 
      });
      setQuantity(1);
      setTargetPrice('');
    } else {
      setMessage({ text: 'Failed to place order. Check your balance/shares.', type: 'error' });
    }

    setTimeout(() => setMessage(null), 3000);
  };

  if (!stock) {
    return (
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Trading Panel</h2>
          <div className="text-center py-8 text-base-content opacity-50">
            Select a stock to start trading
          </div>
        </div>
      </div>
    );
  }

  const totalCost = stock.currentPrice * quantity;
  const canAfford = gameState.cash >= totalCost;
  const canSellQuantity = portfolioItem ? portfolioItem.quantity >= quantity : false;
  const isMarketClosed = gameState.marketStatus === 'closed';

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Trading Panel</h2>

        <div className="bg-base-200 p-4 rounded-lg">
          <div className="text-lg font-bold">{stock.symbol}</div>
          <div className="text-sm opacity-70">{stock.name}</div>
          <div className="text-2xl font-mono mt-2">{formatCurrency(stock.currentPrice)}</div>
        </div>

        {message && (
          <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'} alert-sm`}>
            <span className="text-sm">{message.text}</span>
          </div>
        )}

        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold">Order Type</span>
          </label>
          <div className="tabs tabs-boxed">
            <button
              className={`tab flex-1 ${orderMode === 'market' ? 'tab-active' : ''}`}
              onClick={() => setOrderMode('market')}
            >
              Market
            </button>
            <button
              className={`tab flex-1 ${orderMode === 'limit' ? 'tab-active' : ''}`}
              onClick={() => setOrderMode('limit')}
            >
              Limit
            </button>
            <button
              className={`tab flex-1 ${orderMode === 'stop_loss' ? 'tab-active' : ''}`}
              onClick={() => setOrderMode('stop_loss')}
            >
              Stop-Loss
            </button>
          </div>
          <label className="label">
            <span className="label-text-alt text-xs opacity-70">
              {orderMode === 'market' && 'Execute immediately at current market price'}
              {orderMode === 'limit' && 'Execute when price reaches your target price'}
              {orderMode === 'stop_loss' && 'Auto-sell when price drops below target'}
            </span>
          </label>
        </div>

        {orderMode !== 'market' && (
          <div className="form-control">
            <label className="label">
              <span className="label-text">Action</span>
            </label>
            <div className="btn-group w-full">
              <button
                onClick={() => setAction('buy')}
                className={`btn btn-sm flex-1 ${action === 'buy' ? 'btn-active btn-success' : ''}`}
                disabled={orderMode === 'stop_loss'}
              >
                Buy
              </button>
              <button
                onClick={() => setAction('sell')}
                className={`btn btn-sm flex-1 ${action === 'sell' ? 'btn-active btn-error' : ''}`}
              >
                Sell
              </button>
            </div>
          </div>
        )}

        <div className="form-control">
          <label className="label">
            <span className="label-text">Quantity</span>
          </label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
            className="input input-bordered"
          />
        </div>

        {orderMode !== 'market' && (
          <div className="form-control">
            <label className="label">
              <span className="label-text">
                {orderMode === 'limit' ? 'Target Price' : 'Stop Price'}
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={targetPrice}
              onChange={e => setTargetPrice(e.target.value)}
              placeholder={formatCurrency(stock.currentPrice)}
              className="input input-bordered"
            />
          </div>
        )}

        <div className="bg-base-200 p-3 rounded">
          <div className="flex justify-between text-sm">
            <span>
              {orderMode === 'market' ? 'Total Cost:' : 'Estimated Cost:'}
            </span>
            <span className="font-mono font-semibold">
              {orderMode === 'market' 
                ? formatCurrency(totalCost)
                : targetPrice 
                  ? formatCurrency(parseFloat(targetPrice) * quantity)
                  : formatCurrency(totalCost)
              }
            </span>
          </div>
          {portfolioItem && (
            <div className="flex justify-between text-sm mt-1">
              <span>Owned Shares:</span>
              <span className="font-semibold">{portfolioItem.quantity}</span>
            </div>
          )}
        </div>

        {orderMode === 'market' ? (
          <>
            {isMarketClosed && (
              <div className="alert alert-warning alert-sm">
                <span className="text-xs">Market is closed - Use limit orders instead</span>
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => handleMarketOrder('buy')}
                disabled={!canAfford || isMarketClosed}
                className="btn btn-success flex-1"
              >
                Buy {quantity}
              </button>
              <button
                onClick={() => handleMarketOrder('sell')}
                disabled={!portfolioItem || !canSellQuantity || isMarketClosed}
                className="btn btn-error flex-1"
              >
                Sell {quantity}
              </button>
            </div>
            {!canAfford && !isMarketClosed && (
              <div className="text-sm text-error">Insufficient funds for this purchase</div>
            )}
            {portfolioItem && !canSellQuantity && !isMarketClosed && (
              <div className="text-sm text-error">Not enough shares to sell</div>
            )}
          </>
        ) : (
          <>
            <button
              onClick={handleAdvancedOrder}
              disabled={!targetPrice}
              className={`btn w-full ${
                orderMode === 'stop_loss' || action === 'sell' 
                  ? 'btn-error' 
                  : 'btn-success'
              }`}
            >
              Place {orderMode === 'limit' ? 'Limit' : 'Stop-Loss'} Order
              {orderMode === 'limit' && ` (${action === 'buy' ? 'Buy' : 'Sell'} ${quantity})`}
              {orderMode === 'stop_loss' && ` (Sell ${quantity})`}
            </button>
            {!targetPrice && (
              <div className="text-sm text-warning">Enter a target price to place order</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
