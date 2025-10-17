import { useGame } from '../contexts/GameContext';
import type { Difficulty } from '../types/game';

export default function DifficultySelector() {
  const { gameState, startGame } = useGame();

  const difficulties: { value: Difficulty; label: string; description: string }[] = [
    { value: 'easy', label: 'Easy', description: '$50,000 - Low Volatility' },
    { value: 'medium', label: 'Medium', description: '$25,000 - Medium Volatility' },
    { value: 'hard', label: 'Hard', description: '$10,000 - High Volatility' },
  ];

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="font-semibold text-sm">Difficulty:</span>
      {difficulties.map(diff => (
        <button
          key={diff.value}
          onClick={() => startGame(diff.value)}
          className={`btn btn-sm ${
            gameState.difficulty === diff.value ? 'btn-primary' : 'btn-ghost'
          }`}
        >
          <div className="text-left">
            <div className="font-semibold">{diff.label}</div>
            <div className="text-xs opacity-70">{diff.description}</div>
          </div>
        </button>
      ))}
    </div>
  );
}

