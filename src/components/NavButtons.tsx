import clsx from 'clsx';
import type { Level } from '../types';

type NavButtonsProps = {
  currentLevel: Level | null;
  onSelectLevel: (level: Level) => void;
  onOnboarding: () => void;
  disabled?: boolean;
};

const levels: { id: Level; label: string }[] = [
  { id: 'keys', label: 'Key' },
  { id: 'words', label: 'Words' },
  { id: 'sentences', label: 'Sentences' },
  { id: 'paragraphs', label: 'Paragraphs' },
  { id: 'articles', label: 'Articles' },
];

export const NavButtons = ({ currentLevel, onSelectLevel, onOnboarding, disabled }: NavButtonsProps) => {
  const firstRowLevels = levels.slice(0, 3);
  const secondRowLevels = levels.slice(3);

  const renderLevelButton = (lvl: { id: Level; label: string }) => (
    <button
      key={lvl.id}
      onClick={() => !disabled && onSelectLevel(lvl.id)}
      disabled={disabled}
      className={clsx(
        'control-button control-button--level',
        disabled && 'control-button--disabled',
        currentLevel === lvl.id && !disabled
          ? 'control-button--active'
          : 'control-button--default'
      )}
    >
      {lvl.label}
    </button>
  );

  return (
    <div className="controls">
      <div className="controls__row controls__row--top">
        <button
          onClick={() => !disabled && onOnboarding()}
          disabled={disabled}
          className={clsx(
            'control-button control-button--onboarding',
            disabled && 'control-button--disabled'
          )}
        >
          Onboarding
        </button>
        {firstRowLevels.map(renderLevelButton)}
      </div>

      <div className="controls__row controls__row--bottom">
        {secondRowLevels.map(renderLevelButton)}
      </div>
    </div>
  );
};
