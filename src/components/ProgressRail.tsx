const stages = [
  { label: '建立条件', anchor: 'profile' },
  { label: '匹配资格', anchor: 'eligibility' },
  { label: '准备时间线', anchor: 'timeline' },
  { label: '感官预演', anchor: 'sensory-preview' },
  { label: '材料预检', anchor: 'document-precheck' },
  { label: '离线出发卡', anchor: 'departure-card' },
] as const;

export type ProgressStep = (typeof stages)[number]['anchor'];

interface ProgressRailProps {
  activeStep: number;
  availableSteps?: readonly ProgressStep[];
}

export function ProgressRail({ activeStep, availableSteps = [] }: ProgressRailProps) {
  return (
    <nav className="progress-rail" aria-label="出行准备进度">
      <ol>
        {stages.map((stage, index) => {
          const isComplete = index < activeStep;
          const content = (
            <>
              <span className="progress-rail__number" aria-hidden="true">{index + 1}</span>
              <span className="progress-rail__label">
                <span>{stage.label}</span>
                {isComplete && <small>已完成</small>}
              </span>
            </>
          );

          return (
            <li
              key={stage.anchor}
              aria-current={index === activeStep ? 'step' : undefined}
              aria-label={isComplete ? `${stage.label}，已完成` : undefined}
              data-complete={isComplete}
            >
              {availableSteps.includes(stage.anchor) ? (
                <a className="progress-rail__stage motion-signal" href={`#${stage.anchor}`}>
                  {content}
                </a>
              ) : (
                <span className="progress-rail__stage">
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
