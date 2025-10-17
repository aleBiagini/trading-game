import { useGame } from '../contexts/GameContext';
import { formatCurrency } from '../utils/gameLogic';

export default function PendingOrders() {
  const { gameState, cancelOrder } = useGame();

  if (gameState.pendingOrders.length === 0) {
    return null;
  }

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body p-4">
        <h3 className="font-semibold text-sm flex items-center justify-between">
          <span>Pending Orders ({gameState.pendingOrders.length})</span>
        </h3>
        <div className="space-y-2">
          {gameState.pendingOrders.map(order => {
            const stock = gameState.stocks.find(s => s.symbol === order.symbol);
            const currentPrice = stock?.currentPrice || 0;
            const priceDiff = currentPrice - order.targetPrice;
            const diffPercent = (priceDiff / order.targetPrice) * 100;

            return (
              <div key={order.id} className="bg-base-200 p-3 rounded-lg">
                <div className="flex justify-between items-start mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{order.symbol}</span>
                    <span className={`badge badge-xs ${
                      order.orderType === 'limit' ? 'badge-primary' : 'badge-warning'
                    }`}>
                      {order.orderType === 'limit' ? 'Limit' : 'Stop'}
                    </span>
                    <span className={`badge badge-xs ${
                      order.action === 'buy' ? 'badge-success' : 'badge-error'
                    }`}>
                      {order.action.toUpperCase()}
                    </span>
                  </div>
                  <button
                    onClick={() => cancelOrder(order.id)}
                    className="btn btn-ghost btn-xs"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <div className="opacity-70">Quantity</div>
                    <div className="font-semibold">{order.quantity}</div>
                  </div>
                  <div>
                    <div className="opacity-70">Target</div>
                    <div className="font-mono font-semibold">{formatCurrency(order.targetPrice)}</div>
                  </div>
                  <div>
                    <div className="opacity-70">Current</div>
                    <div className="font-mono">{formatCurrency(currentPrice)}</div>
                  </div>
                  <div>
                    <div className="opacity-70">Difference</div>
                    <div className={`font-semibold ${
                      (order.action === 'buy' && priceDiff > 0) || (order.action === 'sell' && priceDiff < 0)
                        ? 'text-error'
                        : 'text-success'
                    }`}>
                      {priceDiff >= 0 ? '+' : ''}{diffPercent.toFixed(1)}%
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
