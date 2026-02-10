export type Level = 'keys' | 'words' | 'sentences' | 'paragraphs' | 'articles';

export type GameState = 'splash' | 'welcome' | 'loading' | 'game' | 'passed';

export type TypingState = {
  content: string;
  typed: string;
  errors: number;
  startTime: number | null;
  wpm: number;
};
