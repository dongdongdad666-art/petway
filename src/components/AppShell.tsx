import type { ReactNode } from 'react';
import { ProgressRail, type ProgressStep } from './ProgressRail';

interface AppShellProps {
  activeStep: number;
  availableSteps?: readonly ProgressStep[];
  children: ReactNode;
}

export function AppShell({ activeStep, availableSteps, children }: AppShellProps) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">跳到主要内容</a>
      <header className="app-header">
        <div className="app-header__inner">
          <a className="brand motion-signal" href="/">PETWAY <span>同行计划</span></a>
          <p className="app-header__context">为谨慎出发的人和动物整理复杂条件</p>
        </div>
      </header>
      <main className="app-main" id="main-content">
        <ProgressRail activeStep={activeStep} availableSteps={availableSteps} />
        {children}
      </main>
      <footer className="app-footer">
        <div className="app-footer__inner">
          <p>PETWAY 提供信息整理与演示，不构成官方批准、兽医建议或已签发文件。</p>
        </div>
      </footer>
    </div>
  );
}
