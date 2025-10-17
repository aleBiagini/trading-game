import { useGame } from '../contexts/GameContext';
import { formatCurrency } from '../utils/gameLogic';

export default function Portfolio() {
  const { gameState, setSelectedStock } = useGame();

  if (gameState.portfolio.length === 0) {
    return (
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">My Portfolio</h2>
          <div className="text-center py-8 text-base-content opacity-50">
            No positions yet. Buy some stocks to get started!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">My Portfolio</h2>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Quantity</th>
                <th>Avg Cost</th>
                <th>Current Price</th>
                <th>Total Value</th>
                <th>P/L</th>
              </tr>
            </thead>
            <tbody>
              {gameState.portfolio.map(item => {
                const stock = gameState.stocks.find(s => s.symbol === item.symbol);
                if (!stock) return null;

                const currentValue = stock.currentPrice * item.quantity;
                const totalCost = item.averageCost * item.quantity;
                const profitLoss = currentValue - totalCost;
                const profitLossPercent = (profitLoss / totalCost) * 100;

                return (
                  <tr
                    key={item.symbol}
                    onClick={() => setSelectedStock(item.symbol)}
                    className="cursor-pointer hover:bg-base-200"
                  >
                    <td className="font-bold">{item.symbol}</td>
                    <td>{item.quantity}</td>
                    <td className="font-mono">{formatCurrency(item.averageCost)}</td>
                    <td className="font-mono">{formatCurrency(stock.currentPrice)}</td>
                    <td className="font-mono">{formatCurrency(currentValue)}</td>
                    <td>
                      <div className={profitLoss >= 0 ? 'text-success' : 'text-error'}>
                        <div className="font-semibold">{formatCurrency(profitLoss)}</div>
                        <div className="text-xs">
                          {profitLoss >= 0 ? '+' : ''}
                          {profitLossPercent.toFixed(2)}%
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

