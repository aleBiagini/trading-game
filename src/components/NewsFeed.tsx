import { useGame } from '../contexts/GameContext';
import { formatGameTime } from '../utils/marketHours';

export default function NewsFeed() {
  const { activeNews, gameState } = useGame();

  const recentNews = activeNews.filter(news => 
    gameState.gameTime < news.expiresAt
  ).slice(0, 5);

  if (recentNews.length === 0) {
    return (
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Market News</h2>
          <div className="text-center py-4 text-base-content opacity-50">
            No recent news. Check back soon!
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Market News</h2>
        <div className="space-y-3">
          {recentNews.map(news => (
            <div key={news.id} className="border-l-4 border-primary pl-3 py-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-sm">{news.headline}</h3>
                <div className="flex gap-1">
                  <span className={`badge badge-xs ${
                    news.sentiment === 'positive' ? 'badge-success' :
                    news.sentiment === 'negative' ? 'badge-error' : 'badge-neutral'
                  }`}>
                    {news.sentiment}
                  </span>
                  <span className={`badge badge-xs badge-outline`}>
                    {news.impact}
                  </span>
                </div>
              </div>
              <p className="text-xs opacity-70 mt-1">{news.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs opacity-50">{formatGameTime(news.timestamp)}</span>
                {news.affectedSymbols.length > 0 && (
                  <div className="flex gap-1">
                    {news.affectedSymbols.slice(0, 3).map(symbol => (
                      <span key={symbol} className="badge badge-xs">{symbol}</span>
                    ))}
                    {news.affectedSymbols.length > 3 && (
                      <span className="badge badge-xs">+{news.affectedSymbols.length - 3}</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

