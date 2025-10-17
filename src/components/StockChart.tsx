import { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import { calculateSMA, calculateRSI } from '../utils/technicalIndicators';

export default function StockChart() {
  const { gameState, selectedStock } = useGame();
  const [showMA, setShowMA] = useState(true);
  const [showRSI, setShowRSI] = useState(true);
  const [showVolume, setShowVolume] = useState(true);

  const stock = gameState.stocks.find(s => s.symbol === selectedStock);

  if (!stock) {
    return (
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title">Price Chart</h2>
          <div className="text-center py-8 text-base-content opacity-50">
            Select a stock to view its price chart
          </div>
        </div>
      </div>
    );
  }

  const prices = stock.priceHistory;
  const volumes = stock.volumeHistory;
  const ma20 = calculateSMA(prices, 20);
  const rsi = calculateRSI(prices, 14);

  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;
  const padding = priceRange * 0.1;

  const chartMin = minPrice - padding;
  const chartMax = maxPrice + padding;
  const chartRange = chartMax - chartMin;

  const width = 800;
  const priceChartHeight = 200;
  const rsiChartHeight = 60;
  const volumeChartHeight = 60;
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 10;
  const spacing = 10;

  let totalHeight = priceChartHeight + paddingTop + paddingBottom;
  if (showRSI) totalHeight += rsiChartHeight + spacing;
  if (showVolume) totalHeight += volumeChartHeight + spacing;

  const chartWidth = width - paddingLeft - paddingRight;

  const pricePoints = prices.map((price, index) => {
    const x = paddingLeft + (index / (prices.length - 1)) * chartWidth;
    const y = paddingTop + priceChartHeight - ((price - chartMin) / chartRange) * priceChartHeight;
    return `${x},${y}`;
  }).join(' ');

  const ma20Points = showMA ? ma20.map((ma, index) => {
    if (isNaN(ma)) return null;
    const x = paddingLeft + (index / (prices.length - 1)) * chartWidth;
    const y = paddingTop + priceChartHeight - ((ma - chartMin) / chartRange) * priceChartHeight;
    return `${x},${y}`;
  }).filter(p => p !== null).join(' ') : '';

  const currentPrice = prices[prices.length - 1];
  const startPrice = prices[0];
  const priceChange = currentPrice - startPrice;
  const isPositive = priceChange >= 0;

  const gridLines = 5;
  const yAxisLabels = Array.from({ length: gridLines }, (_, i) => {
    const value = chartMin + (chartRange / (gridLines - 1)) * i;
    const y = paddingTop + priceChartHeight - ((value - chartMin) / chartRange) * priceChartHeight;
    return { value, y };
  }).reverse();

  let currentYOffset = paddingTop + priceChartHeight + paddingBottom + spacing;

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h2 className="card-title">{stock.symbol} - {stock.name}</h2>
            <div className="text-sm opacity-70">{stock.sector}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-mono font-bold">${currentPrice.toFixed(2)}</div>
            <div className={`text-sm ${isPositive ? 'text-success' : 'text-error'}`}>
              {isPositive ? '+' : ''}{priceChange.toFixed(2)} ({((priceChange / startPrice) * 100).toFixed(2)}%)
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-2">
          <button
            onClick={() => setShowMA(!showMA)}
            className={`btn btn-xs ${showMA ? 'btn-primary' : 'btn-ghost'}`}
          >
            MA20
          </button>
          <button
            onClick={() => setShowRSI(!showRSI)}
            className={`btn btn-xs ${showRSI ? 'btn-primary' : 'btn-ghost'}`}
          >
            RSI
          </button>
          <button
            onClick={() => setShowVolume(!showVolume)}
            className={`btn btn-xs ${showVolume ? 'btn-primary' : 'btn-ghost'}`}
          >
            Volume
          </button>
        </div>

        <div className="overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${totalHeight}`} className="w-full h-auto">
            <defs>
              <linearGradient id={`gradient-${stock.symbol}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0.3" />
                <stop offset="100%" stopColor={isPositive ? '#10b981' : '#ef4444'} stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {yAxisLabels.map((label, i) => (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={label.y}
                  x2={width - paddingRight}
                  y2={label.y}
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 10}
                  y={label.y + 4}
                  textAnchor="end"
                  fontSize="12"
                  fill="currentColor"
                  opacity="0.6"
                >
                  ${label.value.toFixed(0)}
                </text>
              </g>
            ))}

            <polyline
              points={`${paddingLeft},${paddingTop + priceChartHeight} ${pricePoints} ${width - paddingRight},${paddingTop + priceChartHeight}`}
              fill={`url(#gradient-${stock.symbol})`}
              strokeWidth="0"
            />

            <polyline
              points={pricePoints}
              fill="none"
              stroke={isPositive ? '#10b981' : '#ef4444'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {showMA && ma20Points && (
              <polyline
                points={ma20Points}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeDasharray="3,3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            <line
              x1={paddingLeft}
              y1={paddingTop + priceChartHeight}
              x2={width - paddingRight}
              y2={paddingTop + priceChartHeight}
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="2"
            />
            <line
              x1={paddingLeft}
              y1={paddingTop}
              x2={paddingLeft}
              y2={paddingTop + priceChartHeight}
              stroke="currentColor"
              strokeOpacity="0.3"
              strokeWidth="2"
            />

            {showRSI && (
              <g>
                <text
                  x={paddingLeft}
                  y={currentYOffset - 5}
                  fontSize="12"
                  fill="currentColor"
                  opacity="0.7"
                >
                  RSI (14)
                </text>
                <line
                  x1={paddingLeft}
                  y1={currentYOffset}
                  x2={width - paddingRight}
                  y2={currentYOffset}
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="1"
                />
                <line
                  x1={paddingLeft}
                  y1={currentYOffset + rsiChartHeight * 0.3}
                  x2={width - paddingRight}
                  y2={currentYOffset + rsiChartHeight * 0.3}
                  stroke="#ef4444"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <line
                  x1={paddingLeft}
                  y1={currentYOffset + rsiChartHeight * 0.7}
                  x2={width - paddingRight}
                  y2={currentYOffset + rsiChartHeight * 0.7}
                  stroke="#10b981"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                  strokeDasharray="2,2"
                />
                <polyline
                  points={rsi.map((value, index) => {
                    if (isNaN(value)) return null;
                    const x = paddingLeft + (index / (rsi.length - 1)) * chartWidth;
                    const y = currentYOffset + rsiChartHeight - (value / 100) * rsiChartHeight;
                    return `${x},${y}`;
                  }).filter(p => p !== null).join(' ')}
                  fill="none"
                  stroke="#9333ea"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}

            {showVolume && (
              <g>
                {(() => {
                  const volumeYOffset = showRSI ? currentYOffset + rsiChartHeight + spacing : currentYOffset;
                  const maxVolume = Math.max(...volumes);
                  return (
                    <>
                      <text
                        x={paddingLeft}
                        y={volumeYOffset - 5}
                        fontSize="12"
                        fill="currentColor"
                        opacity="0.7"
                      >
                        Volume
                      </text>
                      {volumes.map((volume, index) => {
                        const x = paddingLeft + (index / (volumes.length - 1)) * chartWidth;
                        const barHeight = (volume / maxVolume) * volumeChartHeight;
                        const y = volumeYOffset + volumeChartHeight - barHeight;
                        const barWidth = chartWidth / volumes.length;
                        return (
                          <rect
                            key={index}
                            x={x - barWidth / 2}
                            y={y}
                            width={barWidth}
                            height={barHeight}
                            fill="currentColor"
                            opacity="0.3"
                          />
                        );
                      })}
                    </>
                  );
                })()}
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
