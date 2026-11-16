import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { adminViews, routes, type AdminView } from '../../app/routes';
import { AigcReviewView, aigcRejectedCount } from './AigcReviewView';
import { ExceptionQueueView } from './ExceptionQueueView';
import { PolicyUpdateView } from './PolicyUpdateView';

const tabs: ReadonlyArray<{ id: AdminView; label: string }> = [
  { id: 'policy', label: '政策更新' },
  { id: 'aigc', label: 'AIGC 审核' },
  { id: 'exceptions', label: '异常队列' },
];

interface AdminPageProps {
  initialView: AdminView;
}

export function AdminPage({ initialView }: AdminPageProps) {
  const [activeView, setActiveView] = useState<AdminView>(initialView);
  const [policyApproved, setPolicyApproved] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectView = (view: AdminView, focus = false) => {
    setActiveView(view);
    const url = new URL(window.location.href);
    url.pathname = routes.admin;
    url.searchParams.set('view', view);
    const destination = `${url.pathname}${url.search}${url.hash}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== destination) {
      window.history.pushState(window.history.state, '', destination);
    }
    if (focus) tabRefs.current[adminViews.indexOf(view)]?.focus();
  };

  useEffect(() => {
    const syncViewFromLocation = () => {
      if (window.location.pathname !== routes.admin) return;
      const requestedView = new URLSearchParams(window.location.search).get('view');
      const nextView: AdminView = adminViews.includes(requestedView as AdminView)
        ? requestedView as AdminView
        : 'policy';
      if (requestedView !== nextView) {
        const url = new URL(window.location.href);
        url.searchParams.set('view', nextView);
        window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
      }
      setActiveView(nextView);
    };

    syncViewFromLocation();
    window.addEventListener('popstate', syncViewFromLocation);
    return () => window.removeEventListener('popstate', syncViewFromLocation);
  }, []);

  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    selectView(tabs[nextIndex].id, true);
  };

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-content">跳到主要内容</a>
      <header className="admin-header">
        <div>
          <a className="brand motion-signal" href="/">PETWAY <span>治理台</span></a>
          <p>公开依据与演示记录的运营工作区</p>
        </div>
        <p className="admin-header__mode"><span aria-hidden="true" /> 本地演示模式</p>
      </header>

      <main className="admin-main" id="admin-content">
        <section className="admin-title" aria-labelledby="admin-heading">
          <div>
            <p className="admin-kicker">运营指挥台</p>
            <h1 id="admin-heading">现在要处理什么，依据在哪里</h1>
          </div>
          <p>所有动作仅改变当前页面演示状态，不会发布政策、批准出行或修改真实资产。</p>
        </section>

        <dl className="admin-status-strip" aria-label="工作区状态摘要" tabIndex={0}>
          <div className="admin-status-strip__primary"><dt>待处理异常</dt><dd>6</dd></div>
          <div><dt>政策待审核</dt><dd>{policyApproved ? 0 : 1}</dd></div>
          <div><dt>AIGC 已淘汰</dt><dd>{aigcRejectedCount}</dd></div>
          <div><dt>数据范围</dt><dd>本地夹具</dd></div>
        </dl>

        <div className="admin-tabs" role="tablist" aria-label="治理工作区">
          {tabs.map((tab, index) => (
            <button
              aria-controls={`admin-panel-${tab.id}`}
              aria-selected={activeView === tab.id}
              id={`admin-tab-${tab.id}`}
              key={tab.id}
              onClick={() => selectView(tab.id)}
              onKeyDown={(event) => handleTabKey(event, index)}
              ref={(element) => { tabRefs.current[index] = element; }}
              role="tab"
              tabIndex={activeView === tab.id ? 0 : -1}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section
          aria-labelledby={`admin-tab-${activeView}`}
          className="admin-tabpanel"
          id={`admin-panel-${activeView}`}
          role="tabpanel"
          tabIndex={0}
        >
          {activeView === 'policy' && <PolicyUpdateView approved={policyApproved} onApprove={() => setPolicyApproved(true)} />}
          {activeView === 'aigc' && <AigcReviewView />}
          {activeView === 'exceptions' && <ExceptionQueueView />}
        </section>
      </main>

      <footer className="admin-footer">
        <p>PETWAY 治理台只演示可追溯的本地审核流程，不连接真实发布系统。</p>
      </footer>
    </div>
  );
}
