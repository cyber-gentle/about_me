import { type ReactNode, useRef, useState } from 'react';

export function CaseVisualCompare({
  toneIndex,
  children,
}: {
  toneIndex: number;
  children: ReactNode;
}) {
  const [split, setSplit] = useState(38);
  const frameRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.round(Math.min(100, Math.max(0, pct))));
  };

  return (
    <div
      ref={frameRef}
      className="case-compare"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        updateFromClientX(e.clientX);
        const target = e.currentTarget;
        target.setPointerCapture?.(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.buttons !== 1) return;
        updateFromClientX(e.clientX);
      }}
    >
      <div className={`project-visual tone-${toneIndex} case-visual case-compare-live`}>
        {children}
      </div>

      <div
        className="project-visual case-visual case-compare-wire"
        style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        aria-hidden="true"
      >
        {children}
      </div>

      <div
        className="case-compare-divider"
        style={{ left: `${split}%` }}
        aria-hidden="true"
      >
        <span className="case-compare-handle">
          <i />
          <i />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        className="case-compare-range"
        aria-label="Compare wireframe structure and live UI"
      />

      <div className="case-compare-pills">
        <button
          type="button"
          className={split > 50 ? 'active' : undefined}
          onClick={() => setSplit(100)}
        >
          Wireframe
        </button>
        <button
          type="button"
          className={split < 50 ? 'active' : undefined}
          onClick={() => setSplit(0)}
        >
          Live UI
        </button>
      </div>
    </div>
  );
}
