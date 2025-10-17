import { useGame } from '../contexts/GameContext';
import { formatCurrency } from '../utils/gameLogic';
import { getTimeUntilDividend } from '../utils/dividends';

export default function DividendTracker() {
  const { gameState } = useGame();

  const portfolioWithDividends = gameState.portfolio.map(item => {
    const stock = gameState.stocks.find(s => s.symbol === item.symbol);
    return { item, stock };
  }).filter(({ stock }) => stock !== undefined);

  const recentDividends = gameState.transactions
    .filter(t => t.type === 'dividend')
    .slice(0, 5);

  if (portfolioWithDividends.length === 0 && recentDividends.length === 0) {
    return null;
  }

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Dividend Tracker</h2>

        {portfolioWithDividends.length > 0 && (
          <div>
            <h3 className="font-semibold text-sm mb-2">Upcoming Dividends</h3>
            <div className="overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Shares</th>
                    <th>Yield</th>
                    <th>Next Payout</th>
                    <th>Est. Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolioWithDividends.map(({ item, stock }) => {
                    if (!stock) return null;
                    const annualDividend = stock.currentPrice * stock.dividendYield;
                    const quarterlyDividend = (annualDividend / 4) * item.quantity;

                    return (
                      <tr key={item.symbol}>
                        <td className="font-bold">{item.symbol}</td>
                        <td>{item.quantity}</td>
                        <td>{(stock.dividendYield * 100).toFixed(2)}%</td>
                        <td className="text-xs">
                          {getTimeUntilDividend(stock.nextDividendDate, gameState.gameTime)}
                        </td>
                        <td className="font-mono">{formatCurrency(quarterlyDividend)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {recentDividends.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold text-sm mb-2">Recent Dividends</h3>
            <div className="space-y-2">
              {recentDividends.map(dividend => (
                <div key={dividend.id} className="flex justify-between items-center text-sm bg-base-200 p-2 rounded">
                  <div>
                    <span className="font-bold">{dividend.symbol}</span>
                    <span className="opacity-70 ml-2">{dividend.quantity} shares</span>
                  </div>
                  <span className="font-mono text-success font-semibold">
                    +{formatCurrency(dividend.price * dividend.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

