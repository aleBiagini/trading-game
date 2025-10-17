import { useGame } from '../contexts/GameContext';
import { formatGameTime } from '../utils/marketHours';
import { calculateMarketSentiment, getSentimentColor, getSentimentLabel } from '../utils/marketSentiment';

export default function MarketStatus() {
  const { gameState, setTimeSpeed } = useGame();
  const sentiment = calculateMarketSentiment(gameState.stocks);

  const speeds = [
    { value: 1, label: '1x' },
    { value: 5, label: '5x' },
    { value: 10, label: '10x' }
  ];

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-xs opacity-70">Market Status</div>
              <div className="flex items-center gap-2">
                <span className={`badge ${gameState.marketStatus === 'open' ? 'badge-success' : 'badge-error'}`}>
                  {gameState.marketStatus === 'open' ? 'OPEN' : 'CLOSED'}
                </span>
                <span className="font-mono text-sm">{formatGameTime(gameState.gameTime)}</span>
              </div>
            </div>

            <div className="divider divider-horizontal mx-0" />

            <div>
              <div className="text-xs opacity-70">Market Sentiment</div>
              <div className="flex items-center gap-2">
                <span className={`badge badge-${getSentimentColor(sentiment.level)}`}>
                  {getSentimentLabel(sentiment.level)}
                </span>
                <span className="text-sm font-semibold">{sentiment.score.toFixed(0)}/100</span>
              </div>
            </div>

            <div className="divider divider-horizontal mx-0" />

            <div>
              <div className="text-xs opacity-70">Time Speed</div>
              <div className="btn-group">
                {speeds.map(speed => (
                  <button
                    key={speed.value}
                    onClick={() => setTimeSpeed(speed.value)}
                    className={`btn btn-xs ${gameState.timeSpeed === speed.value ? 'btn-active' : ''}`}
                  >
                    {speed.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-xs opacity-70 max-w-md">
            {sentiment.description}
          </div>
        </div>
      </div>
    </div>
  );
}

