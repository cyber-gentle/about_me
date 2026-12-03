import { useState } from 'react';
import { Icon } from '@/components/Icon';

const PURPOSE_OPTIONS = ['clear', 'useful', 'human', 'bold'] as const;
const DETAILS_OPTIONS = ['considered', 'tactile', 'minimal', 'exact'] as const;

export function HeroPlayground({
  blueprint,
  onToggleBlueprint,
  onOpenPalette,
}: {
  blueprint: boolean;
  onToggleBlueprint: () => void;
  onOpenPalette: () => void;
}) {
  const [purposeIdx, setPurposeIdx] = useState(0);
  const [detailsIdx, setDetailsIdx] = useState(0);
  const [runCount, setRunCount] = useState(0);

  const purpose = PURPOSE_OPTIONS[purposeIdx];
  const details = DETAILS_OPTIONS[detailsIdx];

  const handleCyclePurpose = () => {
    setPurposeIdx((i) => (i + 1) % PURPOSE_OPTIONS.length);
    setRunCount((c) => c + 1);
  };

  const handleCycleDetails = () => {
    setDetailsIdx((i) => (i + 1) % DETAILS_OPTIONS.length);
    setRunCount((c) => c + 1);
  };

  const handleToggleBlueprint = () => {
    onToggleBlueprint();
    setRunCount((c) => c + 1);
  };

  const handleRun = () => {
    setRunCount((c) => c + 1);
  };

  return (
    <div className="hero-art" aria-label="Interactive code playground">
      <span className="art-orbit art-orbit-one" />
      <span className="art-orbit art-orbit-two" />
      <div className="code-card">
        <div className="code-card-top">
          <div className="window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="code-card-actions">
            <span>create.ts</span>
            <button
              type="button"
              className="code-run"
              onClick={handleRun}
              title="Run build(idea)"
            >
              <Icon name="play" size={9} />
              Run
            </button>
          </div>
        </div>

        <div className="code-lines">
          <p>
            <span className="c-purple">const</span>{' '}
            <span className="c-blue">idea</span> = {'{'}
          </p>
          <p className="indent">
            purpose:{' '}
            <button
              type="button"
              className="code-token c-green"
              onClick={handleCyclePurpose}
              title="Click to cycle trait"
            >
              &apos;{purpose}&apos;
            </button>
            ,
          </p>
          <p className="indent">
            details:{' '}
            <button
              type="button"
              className="code-token c-green"
              onClick={handleCycleDetails}
              title="Click to cycle craft"
            >
              &apos;{details}&apos;
            </button>
            ,
          </p>
          <p className="indent">
            blueprint:{' '}
            <button
              type="button"
              className="code-token c-purple"
              aria-pressed={blueprint}
              onClick={handleToggleBlueprint}
              title="Toggle page blueprint grid"
            >
              {String(blueprint)}
            </button>
            ,
          </p>
          <p className="indent">
            people: <span className="c-purple">true</span>
          </p>
          <p>{'}'}</p>
          <p className="code-gap">
            <span className="c-purple">return</span>{' '}
            <button
              type="button"
              className="code-token c-blue"
              onClick={handleRun}
              title="Run build(idea)"
            >
              build(idea)
            </button>
          </p>
        </div>

        <div className="code-output" aria-live="polite">
          {runCount > 0 ? (
            <span>
              &gt; {purpose} + {details}
              {blueprint ? ' · grid on' : ''}
            </span>
          ) : (
            <span className="code-hint">
              {'// click values or Run to inspect'}
            </span>
          )}
          <button
            type="button"
            className="code-palette-link"
            onClick={onOpenPalette}
            title="Open command palette"
          >
            ⌘K
          </button>
        </div>
      </div>
      <span className="floating-tag tag-react">React</span>
      <span className="floating-tag tag-ux">UX minded</span>
    </div>
  );
}
