import { useState } from 'react';
import { AppShell } from '../../components/AppShell';
import { policies } from '../../data/policies';
import { milletReady } from '../../data/scenarios';
import { sources } from '../../data/sources';
import { matchEligibility } from '../../domain/eligibility';
import { buildDepartureCard } from '../../domain/departure';
import { buildTimeline } from '../../domain/timeline';
import type { DemoDocument, DepartureCard, DocumentEvaluation, EligibilityResult, TravelProfile } from '../../domain/types';
import { DepartureStep, DEPARTURE_CARD_STORAGE_KEY, readDepartureCard } from './DepartureStep';
import { DocumentsStep } from './DocumentsStep';
import { EligibilityStep } from './EligibilityStep';
import { ProfileStep } from './ProfileStep';
import { SensoryStep } from './SensoryStep';
import { TimelineStep } from './TimelineStep';

interface JourneyPageProps {
  initialProfile: TravelProfile;
}

type Stage = 'profile' | 'eligibility' | 'timeline' | 'sensory-preview' | 'document-precheck' | 'departure-card';

const stageIndex: Record<Stage, number> = {
  profile: 0,
  eligibility: 1,
  timeline: 2,
  'sensory-preview': 3,
  'document-precheck': 4,
  'departure-card': 5,
};
const timelineSources = sources.filter((source) => source.id === 'ec-pet-entry');
const demoDocuments: readonly DemoDocument[] = [
  { kind: 'microchip', petName: '米粒', microchipId: '985141000000271', issuedAt: '2026-08-18', confidence: 0.96 },
  { kind: 'rabies-vaccine', petName: '米粒', issuedAt: '2026-10-01', confidence: 0.62 },
  { kind: 'health-certificate', petName: '豆豆', issuedAt: '2027-02-10', confidence: 0.91 },
];

export function JourneyPage({ initialProfile }: JourneyPageProps) {
  const [departureCard, setDepartureCard] = useState<DepartureCard | null>(() => readDepartureCard());
  const [stage, setStage] = useState<Stage>(() => departureCard ? 'departure-card' : 'profile');
  const [profile, setProfile] = useState(initialProfile);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [demoLoaded, setDemoLoaded] = useState(false);
  const [documentEvaluations, setDocumentEvaluations] = useState<Record<number, DocumentEvaluation>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const eligibilitySourceIds = new Set([
    ...policies.filter((rule) => result?.appliedRuleIds.includes(rule.id)).map((rule) => rule.sourceId),
    ...(result?.issues.flatMap((issue) => issue.sourceIds) ?? []),
  ]);
  const eligibilitySources = sources.filter((source) => eligibilitySourceIds.has(source.id));

  const check = (nextProfile: TravelProfile) => {
    setProfile(nextProfile);
    setResult(matchEligibility(nextProfile, policies, '2026-09-07'));
    setDemoLoaded(false);
    setDocumentEvaluations({});
    setSaveError(null);
    setStage('eligibility');
  };

  const focusStage = (nextStage: Stage) => {
    setStage(nextStage);
    requestAnimationFrame(() => document.getElementById(nextStage)?.focus());
  };

  const createDepartureCard = () => {
    if (!result) return;
    const card = {
      ...buildDepartureCard(profile, result, new Date().toISOString()),
      unresolvedCount: result.issues.length + Object.values(documentEvaluations).filter((evaluation) => evaluation.status !== 'recognized').length,
      sourceIds: [...eligibilitySourceIds],
    };
    try {
      window.localStorage.setItem(DEPARTURE_CARD_STORAGE_KEY, JSON.stringify(card));
    } catch (error) {
      setSaveError(error instanceof DOMException && error.name === 'QuotaExceededError'
        ? '出发卡未保存：本设备存储空间不足。请释放浏览器存储空间后重试。当前材料结果仍保留在此页，请勿刷新。'
        : '出发卡未保存：浏览器未能保存本地数据。请检查是否允许此网站存储数据后重试。当前材料结果仍保留在此页，请勿刷新。');
      return;
    }
    setSaveError(null);
    setDepartureCard(card);
    focusStage('departure-card');
  };

  return (
    <AppShell activeStep={stageIndex[stage]} availableSteps={[stage]}>
      {stage === 'profile' && <ProfileStep profile={profile} onSubmit={check} />}
      {stage === 'eligibility' && result && (
        <EligibilityStep
          result={result}
          sourceRecords={eligibilitySources}
          carrier={profile.carrier}
          demoLoaded={demoLoaded}
          onUseDemo={() => { setProfile(milletReady); setDemoLoaded(true); }}
          onRecheck={() => check(profile)}
          onEdit={() => focusStage('profile')}
          onBuildTimeline={() => focusStage('timeline')}
        />
      )}
      {stage === 'timeline' && (
        <>
          <TimelineStep
            profile={profile}
            tasks={buildTimeline(profile)}
            sourceRecords={timelineSources}
            onBack={() => focusStage('eligibility')}
          />
          <div className="button-row journey-stage-actions">
            <button className="button button--primary motion-confirm" type="button" onClick={() => focusStage('sensory-preview')}>进入感官预演</button>
          </div>
        </>
      )}
      {stage === 'sensory-preview' && (
        <>
          <SensoryStep petName={profile.petName} />
          <div className="button-row journey-stage-actions">
            <button className="button button--tertiary" type="button" onClick={() => focusStage('timeline')}>返回准备时间线</button>
            <button className="button button--primary motion-confirm" type="button" onClick={() => focusStage('document-precheck')}>检查演示材料</button>
          </div>
        </>
      )}
      {stage === 'document-precheck' && (
        <DocumentsStep
          currentProfile={profile}
          demoDocuments={demoDocuments}
          onEvaluate={(index, evaluation) => setDocumentEvaluations((previous) => ({ ...previous, [index]: evaluation }))}
          saveError={saveError}
          onBack={() => focusStage('sensory-preview')}
          onContinue={createDepartureCard}
        />
      )}
      {stage === 'departure-card' && departureCard && (
        <DepartureStep
          card={departureCard}
          sourceRecords={sources.filter((source) => departureCard.sourceIds.includes(source.id))}
          onEdit={() => {
            setDocumentEvaluations({});
            setSaveError(null);
            focusStage('profile');
          }}
        />
      )}
    </AppShell>
  );
}
