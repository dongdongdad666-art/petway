import { useState, type FormEvent } from 'react';
import type { TravelProfile } from '../../domain/types';

interface ProfileStepProps {
  profile: TravelProfile;
  onSubmit: (profile: TravelProfile) => void;
}

type ProfileDraft = Omit<TravelProfile, 'combinedWeightKg' | 'carrierSizeCm'> & {
  combinedWeightKg: string;
  carrierLength: string;
  carrierWidth: string;
  carrierHeight: string;
};

const toDraft = (profile: TravelProfile): ProfileDraft => ({
  ...profile,
  combinedWeightKg: String(profile.combinedWeightKg),
  carrierLength: profile.carrierSizeCm ? String(profile.carrierSizeCm.length) : '',
  carrierWidth: profile.carrierSizeCm ? String(profile.carrierSizeCm.width) : '',
  carrierHeight: profile.carrierSizeCm ? String(profile.carrierSizeCm.height) : '',
});

export function ProfileStep({ profile, onSubmit }: ProfileStepProps) {
  const [draft, setDraft] = useState(() => toDraft(profile));
  const [sizeError, setSizeError] = useState('');

  const update = <Key extends keyof ProfileDraft>(key: Key, value: ProfileDraft[Key]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === 'carrierLength' || key === 'carrierWidth' || key === 'carrierHeight') setSizeError('');
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const dimensions = [
      { id: 'carrier-length', value: draft.carrierLength },
      { id: 'carrier-width', value: draft.carrierWidth },
      { id: 'carrier-height', value: draft.carrierHeight },
    ];
    const hasAnyDimension = dimensions.some(({ value }) => Boolean(value));
    const firstMissingDimension = dimensions.find(({ value }) => !value);
    if (hasAnyDimension && firstMissingDimension) {
      setSizeError('运输包尺寸还不完整。请填写长度、宽度和高度，或将 3 项全部留空。');
      document.getElementById(firstMissingDimension.id)?.focus();
      return;
    }

    onSubmit({
      origin: draft.origin.trim(),
      destination: draft.destination.trim(),
      departureDate: draft.departureDate,
      carrier: draft.carrier.trim(),
      species: draft.species,
      petName: draft.petName.trim(),
      combinedWeightKg: Number(draft.combinedWeightKg),
      carrierSizeCm: hasAnyDimension ? {
        length: Number(draft.carrierLength),
        width: Number(draft.carrierWidth),
        height: Number(draft.carrierHeight),
      } : undefined,
      transportMode: draft.transportMode,
    });
  };

  return (
    <section className="journey-step" id="profile" tabIndex={-1} aria-labelledby="profile-title">
      <header className="journey-step__header">
        <p className="journey-step__kicker">建立条件</p>
        <h1 id="profile-title">先建立{draft.petName || '宠物'}的旅行条件</h1>
        <p>填写已知信息后再检查。结论只在你选择检查时更新。</p>
      </header>

      <form className="profile-form" onSubmit={submit}>
        <fieldset>
          <legend>行程</legend>
          <div className="field">
            <label htmlFor="origin">出发地</label>
            <input id="origin" name="origin" autoComplete="address-level2" required value={draft.origin} onChange={(event) => update('origin', event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="destination">目的地</label>
            <input id="destination" name="destination" autoComplete="address-level2" required value={draft.destination} onChange={(event) => update('destination', event.target.value)} />
          </div>
          <div className="field field--compact">
            <label htmlFor="departure-date">出发日期</label>
            <input id="departure-date" name="departureDate" type="date" required value={draft.departureDate} onChange={(event) => update('departureDate', event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="carrier">承运航司</label>
            <input id="carrier" name="carrier" autoComplete="organization" required value={draft.carrier} onChange={(event) => update('carrier', event.target.value)} />
          </div>
        </fieldset>

        <fieldset>
          <legend>同行动物</legend>
          <div className="field">
            <label htmlFor="pet-name">宠物名字</label>
            <input id="pet-name" name="petName" autoComplete="off" required value={draft.petName} onChange={(event) => update('petName', event.target.value)} />
          </div>
          <fieldset className="choice-group">
            <legend>动物类型</legend>
            {([['cat', '猫'], ['dog', '犬'], ['other', '其他动物']] as const).map(([value, label]) => (
              <label key={value}><input type="radio" name="species" value={value} checked={draft.species === value} onChange={() => update('species', value)} /> {label}</label>
            ))}
          </fieldset>
        </fieldset>

        <fieldset>
          <legend>运输条件</legend>
          <fieldset className="choice-group">
            <legend>运输方式</legend>
            <label><input type="radio" name="transportMode" value="cabin" checked={draft.transportMode === 'cabin'} onChange={() => update('transportMode', 'cabin')} /> 客舱随行</label>
            <label><input type="radio" name="transportMode" value="hold" checked={draft.transportMode === 'hold'} onChange={() => update('transportMode', 'hold')} /> 货舱运输</label>
          </fieldset>
          <div className="field field--compact">
            <label htmlFor="combined-weight">宠物与运输包合计重量（千克）</label>
            <input id="combined-weight" name="combinedWeightKg" type="number" inputMode="decimal" min="0.1" step="0.1" required value={draft.combinedWeightKg} onChange={(event) => update('combinedWeightKg', event.target.value)} />
          </div>
          <div className="dimension-group" aria-describedby={sizeError ? 'carrier-size-error' : undefined}>
            <p className="field-hint" id="carrier-size-hint">运输包尺寸可稍后补充。填写时请提供全部 3 项。</p>
            <div className="field field--compact">
              <label htmlFor="carrier-length">运输包长度（厘米）</label>
              <input id="carrier-length" name="carrierLength" type="number" inputMode="decimal" min="0.1" step="0.1" aria-invalid={Boolean(sizeError)} aria-describedby={sizeError ? 'carrier-size-hint carrier-size-error' : 'carrier-size-hint'} value={draft.carrierLength} onChange={(event) => update('carrierLength', event.target.value)} />
            </div>
            <div className="field field--compact">
              <label htmlFor="carrier-width">运输包宽度（厘米）</label>
              <input id="carrier-width" name="carrierWidth" type="number" inputMode="decimal" min="0.1" step="0.1" aria-invalid={Boolean(sizeError)} aria-describedby={sizeError ? 'carrier-size-hint carrier-size-error' : 'carrier-size-hint'} value={draft.carrierWidth} onChange={(event) => update('carrierWidth', event.target.value)} />
            </div>
            <div className="field field--compact">
              <label htmlFor="carrier-height">运输包高度（厘米）</label>
              <input id="carrier-height" name="carrierHeight" type="number" inputMode="decimal" min="0.1" step="0.1" aria-invalid={Boolean(sizeError)} aria-describedby={sizeError ? 'carrier-size-hint carrier-size-error' : 'carrier-size-hint'} value={draft.carrierHeight} onChange={(event) => update('carrierHeight', event.target.value)} />
            </div>
            {sizeError && <p className="field-error" id="carrier-size-error" role="alert">{sizeError}</p>}
          </div>
        </fieldset>

        <button className="button button--primary motion-confirm" type="submit">检查旅行条件</button>
      </form>
    </section>
  );
}
