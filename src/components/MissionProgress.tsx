import { useGame } from '../contexts/GameContext';
import { calculatePortfolioValue, calculateTotalValue, formatCurrency, formatPercentage } from '../utils/gameLogic';

export default function MissionProgress() {
  const { scenarioProgress, gameState } = useGame();

  if (!scenarioProgress.active || !scenarioProgress.scenario) {
    return null;
  }

  const portfolioValue = calculatePortfolioValue(gameState.portfolio, gameState.stocks);
  const totalValue = calculateTotalValue(gameState.cash, portfolioValue);
  const profitAmount = totalValue - gameState.initialCash;
  const profitPercentage = (profitAmount / gameState.initialCash) * 100;

  const elapsed = gameState.gameTime - scenarioProgress.startTime;
  const timeLimit = scenarioProgress.scenario.timeLimit || 0;
  const timeRemaining = Math.max(0, timeLimit - elapsed);
  const timeRemainingSeconds = Math.floor(timeRemaining / 1000);
  const minutes = Math.floor(timeRemainingSeconds / 60);
  const seconds = timeRemainingSeconds % 60;

  const goal = scenarioProgress.scenario.goal;
  let progressPercentage = 0;
  let currentProgress = '';
  let targetProgress = '';

  if (goal.type === 'profit_percentage' && goal.targetPercentage) {
    progressPercentage = Math.min(100, (profitPercentage / goal.targetPercentage) * 100);
    currentProgress = formatPercentage(profitPercentage);
    targetProgress = formatPercentage(goal.targetPercentage);
  } else if (goal.type === 'reach_value' && goal.targetValue) {
    progressPercentage = Math.min(100, (totalValue / goal.targetValue) * 100);
    currentProgress = formatCurrency(totalValue);
    targetProgress = formatCurrency(goal.targetValue);
  } else if (goal.type === 'survive' && goal.targetPercentage) {
    const lossLimit = goal.targetPercentage;
    if (profitPercentage >= lossLimit) {
      progressPercentage = 100;
    } else {
      progressPercentage = ((profitPercentage - lossLimit) / Math.abs(lossLimit)) * 100;
    }
    currentProgress = formatPercentage(profitPercentage);
    targetProgress = `>${formatPercentage(lossLimit)}`;
  }

  return (
    <div className="alert shadow-lg">
      <div className="w-full">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h3 className="font-bold">{scenarioProgress.scenario.name}</h3>
            <div className="text-sm opacity-70">{goal.description}</div>
          </div>
          {scenarioProgress.completed && (
            <span className={`badge ${scenarioProgress.goalMet ? 'badge-success' : 'badge-error'} badge-lg`}>
              {scenarioProgress.goalMet ? 'SUCCESS' : 'FAILED'}
            </span>
          )}
          {!scenarioProgress.completed && timeLimit > 0 && (
            <div className="text-right">
              <div className="text-xs opacity-70">Time Remaining</div>
              <div className="font-mono font-bold">
                {minutes}:{seconds.toString().padStart(2, '0')}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1">
            <progress
              className={`progress ${
                scenarioProgress.completed
                  ? scenarioProgress.goalMet
                    ? 'progress-success'
                    : 'progress-error'
                  : 'progress-primary'
              } w-full`}
              value={progressPercentage}
              max="100"
            />
          </div>
          <div className="text-sm font-semibold whitespace-nowrap">
            {currentProgress} / {targetProgress}
          </div>
        </div>
      </div>
    </div>
  );
}

