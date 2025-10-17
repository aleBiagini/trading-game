export type ScenarioType = 'none' | 'bull_market' | 'bear_market' | 'crash_recovery';

export interface ScenarioGoal {
  type: 'reach_value' | 'profit_percentage' | 'survive';
  targetValue?: number;
  targetPercentage?: number;
  description: string;
}

export interface Scenario {
  type: ScenarioType;
  name: string;
  description: string;
  driftMultiplier: number;
  volatilityMultiplier: number;
  duration: number;
  goal: ScenarioGoal;
  timeLimit?: number;
}

export interface ScenarioProgress {
  active: boolean;
  scenario: Scenario | null;
  startTime: number;
  completed: boolean;
  goalMet: boolean;
}

