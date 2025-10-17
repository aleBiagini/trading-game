import { useGame } from '../contexts/GameContext';
import { formatCurrency } from '../utils/gameLogic';

export default function StockList() {
  const { gameState, selectedStock, setSelectedStock } = useGame();

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Available Stocks</h2>
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Company</th>
                <th>Sector</th>
                <th>Price</th>
                <th>Change</th>
                <th>Dividend</th>
              </tr>
            </thead>
            <tbody>
              {gameState.stocks.map(stock => {
                const previousPrice = stock.priceHistory[stock.priceHistory.length - 2] || stock.currentPrice;
                const priceChange = stock.currentPrice - previousPrice;
                const percentChange = (priceChange / previousPrice) * 100;
                const isSelected = selectedStock === stock.symbol;

                return (
                  <tr
                    key={stock.symbol}
                    onClick={() => setSelectedStock(stock.symbol)}
                    className={`cursor-pointer hover:bg-base-200 ${isSelected ? 'bg-primary bg-opacity-20' : ''}`}
                  >
                    <td className="font-bold">{stock.symbol}</td>
                    <td>{stock.name}</td>
                    <td>
                      <span className="badge badge-outline badge-sm">{stock.sector}</span>
                    </td>
                    <td className="font-mono">{formatCurrency(stock.currentPrice)}</td>
                    <td>
                      <span className={`badge ${priceChange >= 0 ? 'badge-success' : 'badge-error'}`}>
                        {priceChange >= 0 ? '+' : ''}
                        {percentChange.toFixed(2)}%
                      </span>
                    </td>
                    <td className="text-xs opacity-70">
                      {(stock.dividendYield * 100).toFixed(2)}%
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

