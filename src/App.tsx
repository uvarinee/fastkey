import { useEffect, useRef, useState } from 'react';
import { useGame } from './hooks/useGame';
import { Layout } from './components/Layout';
import { GameCard } from './components/GameCard';
import { ProgressBar } from './components/ProgressBar';
import { NavButtons } from './components/NavButtons';
import { Logo } from './components/Logo';
import { NoiseBackground } from './components/NoiseBackground';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';

const LEVEL_LABEL: Record<string, string> = {
  keys: 'Key',
  words: 'Words',
  sentences: 'Sentences',
  paragraphs: 'Paragraphs',
  articles: 'Articles',
};

function App() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768);
  const {
    gameState,
    level,
    progress,
    content,
    typed,
    selectLevel,
    handleKey,
    setGameState
  } = useGame();

  const scrollRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (level === 'articles' && activeCharRef.current && scrollRef.current) {
      const container = scrollRef.current;
      const element = activeCharRef.current;
      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();

      const relativeTop = elementRect.top - containerRect.top;
      const scrollTop = container.scrollTop;
      const targetScroll = scrollTop + relativeTop - containerRect.height / 2;

      container.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  }, [typed.length, level]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (gameState === 'game') {
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          handleKey(e.key);
        }
      } else if (gameState === 'passed') {
        if (e.key === 'Enter') {
          selectLevel(level);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [gameState, handleKey, level, selectLevel]);

  const getHeaderText = () => {
    switch (gameState) {
      case 'splash':
        return 'Type faster, learn here';
      case 'welcome':
        return 'Welcome';
      case 'loading':
        return 'Loading...';
      case 'game':
      case 'passed':
        return `${LEVEL_LABEL[level]} level`;
      default:
        return '';
    }
  };

  const handleOnboarding = () => {
    setGameState('welcome');
  };

  if (isMobile) {
    return (
      <div className="mobile-root">
        <NoiseBackground />
        <div className="mobile-inner">
          <div className="mobile-logo">
            <Logo />
          </div>

          <div className="mobile-card">
            <span className="mobile-pin mobile-pin--tl" />
            <span className="mobile-pin mobile-pin--tr" />
            <span className="mobile-pin mobile-pin--bl" />
            <span className="mobile-pin mobile-pin--br" />

            <h2 className="mobile-title">fast.key only works on desktop devices</h2>
            <img src="/images/mobile-no-access.png" alt="No access visual" className="mobile-image" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout
      topSlot={(
        <motion.div
          className="screen-logo"
          animate={
            gameState === 'loading' || gameState === 'splash'
              ? { y: [0, -3, 0, 3, 0] }
              : { y: 0 }
          }
          transition={
            gameState === 'loading' || gameState === 'splash'
              ? { duration: 1, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }
              : { duration: 0.2 }
          }
        >
          <Logo />
        </motion.div>
      )}
    >
      <div className="screen-badge">{getHeaderText()}</div>
      <ProgressBar progress={progress} className="screen-progress" />

      <div className="screen-area">
        <GameCard>
          <AnimatePresence mode="wait">
            {gameState === 'splash' && (
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                src="/images/splash-user.png"
                alt="Splash visual"
                className="hero-image"
              />
            )}

            {gameState === 'loading' && (
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                src="/images/splash-user.png"
                alt="Loading visual"
                className="hero-image"
              />
            )}

            {gameState === 'welcome' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="welcome-content welcome-content--welcome"
              >
                <h1 className="welcome-title welcome-title--welcome">fast.key</h1>
                <p className="welcome-text">
                  Here you can learn the technique of blind printing. Choose levels or check
                  out how everything works here.
                </p>
              </motion.div>
            )}

            {gameState === 'game' && (
              <div
                className={clsx('typing-area', {
                  'typing-area--key': level === 'keys' || level === 'words',
                  'typing-area--sentence': level === 'sentences',
                  'typing-area--paragraph': level === 'paragraphs',
                  'typing-area--article': level === 'articles',
                })}
              >
                <div
                  ref={scrollRef}
                  className={clsx('typing-content no-scrollbar', {
                    'typing-content--article': level === 'articles',
                  })}
                >
                  {content.split('').map((char, i) => {
                    const typedChar = typed[i];
                    const isTyped = i < typed.length;
                    const isCurrent = i === typed.length;
                    const charClass = isTyped
                      ? typedChar === char
                        ? 'char-ok'
                        : 'char-error'
                      : 'char-pending';

                    return (
                      <span
                        key={i}
                        ref={isCurrent ? activeCharRef : null}
                        className={clsx('char', charClass, isCurrent && 'char-current')}
                      >
                        {char}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {gameState === 'passed' && (
              <motion.div
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="welcome-content welcome-content--passed"
              >
                <h1 className="welcome-title">The level is passed!</h1>
                <p className="welcome-text">
                  Go to the next level or complete the current level again.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </GameCard>
      </div>

      <div className="screen-controls">
        <NavButtons
          currentLevel={gameState === 'welcome' ? null : level}
          onSelectLevel={selectLevel}
          onOnboarding={handleOnboarding}
          disabled={gameState === 'splash' || gameState === 'loading'}
        />
      </div>
    </Layout>
  );
}

export default App
