import { useGame } from '../contexts/GameContext';
import {
  calculatePortfolioValue,
  calculateTotalValue,
  calculateProfitLoss,
  formatCurrency,
  formatPercentage,
} from '../utils/gameLogic';

export default function PlayerStats() {
  const { gameState } = useGame();

  const portfolioValue = calculatePortfolioValue(gameState.portfolio, gameState.stocks);
  const totalValue = calculateTotalValue(gameState.cash, portfolioValue);
  const profitLoss = calculateProfitLoss(totalValue, gameState.initialCash);

  return (
    <div className="stats stats-vertical lg:stats-horizontal shadow w-full">
      <div className="stat">
        <div className="stat-title">Cash</div>
        <div className="stat-value text-2xl">{formatCurrency(gameState.cash)}</div>
        <div className="stat-desc">Available for trading</div>
      </div>

      <div className="stat">
        <div className="stat-title">Portfolio Value</div>
        <div className="stat-value text-2xl">{formatCurrency(portfolioValue)}</div>
        <div className="stat-desc">Current holdings</div>
      </div>

      <div className="stat">
        <div className="stat-title">Total Value</div>
        <div className="stat-value text-2xl">{formatCurrency(totalValue)}</div>
        <div className="stat-desc">Cash + Portfolio</div>
      </div>

      <div className="stat">
        <div className="stat-title">Profit/Loss</div>
        <div className={`stat-value text-2xl ${profitLoss.amount >= 0 ? 'text-success' : 'text-error'}`}>
          {formatCurrency(profitLoss.amount)}
        </div>
        <div className={`stat-desc ${profitLoss.percentage >= 0 ? 'text-success' : 'text-error'}`}>
          {formatPercentage(profitLoss.percentage)}
        </div>
      </div>
    </div>
  );
}

