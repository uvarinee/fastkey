type ProgressBarProps = {
  progress: number;
  className?: string;
};

export const ProgressBar = ({ progress, className }: ProgressBarProps) => {
  const clamped = Math.max(0, Math.min(10, progress));
  const isPassed = clamped >= 10;
  const headIndex = clamped - 1;

  return (
    <div className={`progress ${className ?? ''}`.trim()}>
      <div className="progress__segments">
        {Array.from({ length: 10 }).map((_, i) => {
          const isFilled = i < clamped;
          const isLast = i === 9;
          let segmentClass = 'progress__segment progress__segment--empty';
          let segmentStyle: { backgroundColor: string } | undefined;

          if (isPassed) {
            segmentClass = 'progress__segment progress__segment--accent';
          } else if (isFilled && isLast) {
            segmentClass = 'progress__segment progress__segment--accent';
          } else if (isFilled) {
            segmentClass = 'progress__segment progress__segment--filled';
            const distanceFromHead = Math.abs(headIndex - i);
            const alpha =
              distanceFromHead === 0 ? 1 :
              distanceFromHead === 1 ? 0.8 :
              distanceFromHead === 2 ? 0.62 : 0.5;
            segmentStyle = { backgroundColor: `rgba(255, 255, 255, ${alpha})` };
          } else if (isLast) {
            segmentClass = 'progress__segment progress__segment--accent';
          } else if (clamped > 0) {
            const distanceFromHead = i - headIndex;
            if (distanceFromHead === 1) {
              segmentStyle = { backgroundColor: 'rgba(113, 113, 113, 0.58)' };
            } else if (distanceFromHead === 2) {
              segmentStyle = { backgroundColor: 'rgba(113, 113, 113, 0.76)' };
            }
          }

          return <div key={i} className={segmentClass} style={segmentStyle} />;
        })}
      </div>
    </div>
  );
};
