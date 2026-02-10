import { useState, useEffect, useCallback, useRef } from 'react';
import type { Level, GameState } from '../types';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '123456789';
const WORDS = [
  'apple', 'banana', 'cherry', 'date', 'elderberry', 'fig', 'grape', 'honeydew', 'kiwi', 'lemon', 'mango',
  'nectarine', 'orange', 'papaya', 'quince', 'raspberry', 'strawberry', 'tangerine', 'vanilla', 'watermelon',
  'time', 'person', 'year', 'way', 'day', 'thing', 'world', 'life', 'hand', 'part', 'child', 'eye', 'woman',
  'place', 'work', 'week', 'case', 'point', 'company', 'number', 'group', 'problem', 'fact', 'voice', 'state',
  'family', 'student', 'country', 'school', 'system', 'history', 'office', 'market', 'garden', 'window',
  'planet', 'summer', 'winter', 'spring', 'autumn', 'future', 'energy', 'method', 'letter', 'friend', 'memory',
  'minute', 'second', 'animal', 'forest', 'river', 'camera', 'signal', 'screen', 'button', 'circle', 'square',
  'castle', 'bridge', 'street', 'kitchen', 'laptop', 'coffee', 'pillow', 'travel', 'artist', 'writer', 'poetry',
  'doctor', 'engine', 'rocket', 'silver', 'golden', 'thunder', 'bright', 'smooth', 'gentle', 'silent', 'rapid',
  'wisdom', 'coding', 'typing', 'flight', 'sailor', 'island', 'meadow', 'valley', 'mountain', 'desert'
];

const SUBJECTS = ['People', 'Children', 'Writers', 'Students', 'Engineers', 'Teams', 'Artists', 'Travelers', 'Readers', 'Musicians'];
const VERBS = ['explore', 'build', 'create', 'improve', 'practice', 'learn', 'observe', 'share', 'discover', 'enjoy'];
const OBJECTS = ['new skills', 'better habits', 'fresh ideas', 'daily routines', 'clear goals', 'small projects', 'useful tools', 'great results', 'strong focus', 'new methods'];
const ENDINGS = ['every day.', 'with steady effort.', 'to stay consistent.', 'during quiet hours.', 'for long-term growth.', 'in simple ways.', 'without rushing.', 'as a team.', 'with careful planning.', 'for better outcomes.'];

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const pickDigit = (index: number): string => DIGITS[index % DIGITS.length];

const shouldAddDigit = (lvl: Level, index: number): boolean => {
  switch (lvl) {
    case 'keys':
      return (index + 1) % 5 === 0;
    case 'words':
      return (index + 2) % 4 === 0;
    case 'sentences':
      return (index + 1) % 3 === 0;
    case 'paragraphs':
      return (index + 1) % 4 === 0;
    case 'articles':
      return (index + 1) % 5 === 0;
    default:
      return false;
  }
};

const sentenceFromIndex = (index: number, withDigit = false): string => {
  const s = SUBJECTS[index % SUBJECTS.length];
  const v = VERBS[(index * 3 + 1) % VERBS.length];
  const o = OBJECTS[(index * 5 + 2) % OBJECTS.length];
  const e = ENDINGS[(index * 7 + 3) % ENDINGS.length];
  if (!withDigit) {
    return `${s} ${v} ${o} ${e}`;
  }

  const digit = pickDigit(index * 2 + 1);
  return `${s} ${v} ${digit} ${o} ${e}`;
};

const paragraphFromIndex = (index: number, withDigit = false): string => {
  const count = 3 + (index % 2);
  const digitSentence = withDigit ? index % count : -1;
  const parts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    parts.push(sentenceFromIndex(index * 4 + i, i === digitSentence));
  }
  return parts.join(' ');
};

const articleFromIndex = (index: number, withDigit = false): string => {
  const count = 2 + (index % 3);
  const digitParagraph = withDigit ? index % count : -1;
  const parts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    parts.push(paragraphFromIndex(index * 3 + i, i === digitParagraph));
  }
  return parts.join(' ');
};

export const useGame = () => {
  const usedRef = useRef<Record<Level, Set<string>>>({
    keys: new Set<string>(),
    words: new Set<string>(),
    sentences: new Set<string>(),
    paragraphs: new Set<string>(),
    articles: new Set<string>(),
  });
  const counterRef = useRef<Record<Level, number>>({
    keys: 0,
    words: 0,
    sentences: 0,
    paragraphs: 0,
    articles: 0,
  });
  const keyPoolRef = useRef<string[]>(shuffle(ALPHABET.split('')));
  const keyLetterCounterRef = useRef(0);

  const [gameState, setGameState] = useState<GameState>('splash');
  const [level, setLevel] = useState<Level>('keys');
  const [progress, setProgress] = useState(0);
  const [content, setContent] = useState('');
  const [typed, setTyped] = useState('');
  const [errors, setErrors] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [lastInputCorrect, setLastInputCorrect] = useState<boolean | null>(null);

  const getTargetScore = (lvl: Level) => {
    switch (lvl) {
      case 'keys':
        return 25;
      case 'words':
        return 50;
      case 'sentences':
        return 100;
      case 'paragraphs':
        return 150;
      case 'articles':
        return 300;
      default:
        return 50;
    }
  };

  const getUniqueContent = useCallback((lvl: Level): string => {
    if (lvl === 'keys') {
      const keyIndex = counterRef.current.keys;
      counterRef.current.keys += 1;

      if (shouldAddDigit('keys', keyIndex)) {
        return pickDigit(keyIndex + 2);
      }

      if (keyLetterCounterRef.current >= keyPoolRef.current.length) {
        keyPoolRef.current = shuffle(ALPHABET.split(''));
        keyLetterCounterRef.current = 0;
      }
      const keyCandidate = keyPoolRef.current[keyLetterCounterRef.current];
      keyLetterCounterRef.current += 1;
      return keyCandidate;
    }

    if (lvl === 'sentences') {
      const sentenceIndex = counterRef.current.sentences;
      const sentenceCandidate = sentenceFromIndex(
        sentenceIndex,
        shouldAddDigit('sentences', sentenceIndex),
      );
      counterRef.current.sentences += 1;
      return sentenceCandidate;
    }

    const used = usedRef.current[lvl];
    let tries = 0;

    while (tries < 500) {
      let candidate = '';

      if (lvl === 'words') {
        const wordIndex = counterRef.current.words;
        const baseWord = WORDS[wordIndex % WORDS.length];
        if (shouldAddDigit('words', wordIndex)) {
          const digit = pickDigit(wordIndex + 3);
          // Word indices with digits follow a step of 4, so use a slower counter
          // to alternate placement and avoid "digit only at start".
          const digitAtStart = Math.floor(wordIndex / 4) % 2 === 0;
          candidate = digitAtStart ? `${digit} ${baseWord}` : `${baseWord} ${digit}`;
        } else {
          candidate = baseWord;
        }
        counterRef.current.words += 1;
      } else if (lvl === 'paragraphs') {
        const paragraphIndex = counterRef.current.paragraphs;
        candidate = paragraphFromIndex(
          paragraphIndex,
          shouldAddDigit('paragraphs', paragraphIndex),
        );
        counterRef.current.paragraphs += 1;
      } else {
        const articleIndex = counterRef.current.articles;
        candidate = articleFromIndex(
          articleIndex,
          shouldAddDigit('articles', articleIndex),
        );
        counterRef.current.articles += 1;
      }

      if (!used.has(candidate)) {
        used.add(candidate);
        return candidate;
      }
      tries += 1;
    }

    const fallback = `session-${lvl}-${counterRef.current[lvl]++}`;
    used.add(fallback);
    return fallback;
  }, []);

  const initGame = useCallback(() => {
    setContent(getUniqueContent(level));
    setTyped('');
    setErrors(0);
    setCorrectCount(0);
    setProgress(0);
    setLastInputCorrect(null);
  }, [getUniqueContent, level]);

  useEffect(() => {
    if (gameState === 'splash') {
      let p = 0;
      const interval = setInterval(() => {
        p += 1;
        setProgress(Math.floor(p / 2));
        if (p >= 20) {
          clearInterval(interval);
          setGameState('welcome');
          setProgress(0);
        }
      }, 100);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'loading') {
      let p = 0;
      const interval = setInterval(() => {
        p += 1;
        setProgress(Math.floor(p / 1));
        if (p >= 10) {
          clearInterval(interval);
          setGameState('game');
          initGame();
        }
      }, 100);
      return () => clearInterval(interval);
    }
    return undefined;
  }, [gameState, initGame]);

  const selectLevel = (lvl: Level) => {
    setLevel(lvl);
    setGameState('loading');
    setProgress(0);
  };

  const handleKey = useCallback((key: string) => {
    if (gameState !== 'game') return;
    if (key.length !== 1) return;

    const targetChar = content[typed.length];
    if (key === targetChar) {
      setTyped((prev) => prev + key);
      setCorrectCount((prev) => prev + 1);
      setLastInputCorrect(true);
    } else {
      setTyped((prev) => prev + key);
      setErrors((prev) => prev + 1);
      setLastInputCorrect(false);
    }

    if (typed.length + 1 >= content.length) {
      setTimeout(() => {
        setContent(getUniqueContent(level));
        setTyped('');
      }, 50);
    }
  }, [gameState, content, typed, level, getUniqueContent]);

  useEffect(() => {
    if (gameState === 'game') {
      const target = getTargetScore(level);
      const p = Math.min(10, Math.floor((correctCount / target) * 10));
      setProgress(p);

      if (correctCount >= target) {
        setGameState('passed');
        setProgress(10);
      }
    }
  }, [correctCount, level, gameState]);

  return {
    gameState,
    level,
    progress,
    content,
    typed,
    lastInputCorrect,
    selectLevel,
    handleKey,
    setGameState,
    errors
  };
};
