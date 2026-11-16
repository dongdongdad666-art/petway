interface SensoryStepProps {
  petName: string;
}

const stimuli = [
  {
    kind: 'noise',
    title: '噪声较高',
    detail: '67 dB · 示意值',
    note: '不是实时测量',
  },
  {
    kind: 'light',
    title: '灯光变化',
    detail: '玻璃反射与顶灯可能形成明暗切换',
  },
  {
    kind: 'crowd',
    title: '人流增加',
    detail: '候机通道可能出现短时遮挡',
  },
] as const;

export function SensoryStep({ petName }: SensoryStepProps) {
  return (
    <section className="journey-step sensory-step" id="sensory-preview" tabIndex={-1} aria-labelledby="sensory-title">
      <header className="journey-step__header">
        <p className="journey-step__kicker">感官预演</p>
        <h1 id="sensory-title">先从{petName}的高度看一遍</h1>
        <p>把可能出现的声光与人流变化提前变成可准备的动作。</p>
      </header>

      <div className="sensory-disclosure" role="note" aria-label="影像性质说明">
        <strong>影像与感官信息说明</strong>
        <p>以下噪声、灯光与人流描述由 PETWAY 编写，不是现场监测数据，也不代表当前机场状态。</p>
      </div>

      <figure className="sensory-scene">
        <div className="sensory-scene__media">
          <img
            src="/media/generated/millet-airport-preview.webp"
            alt={`${petName}在深青色软质运输包旁观察模拟候机环境`}
            width="1920"
            height="1080"
          />
          <p className="sensory-viewpoint">宠物高度视角 · 约 25 cm</p>
          <ol className="sensory-overlays" aria-label="情境刺激示意">
            {stimuli.map((stimulus) => (
              <li key={stimulus.kind} data-stimulus={stimulus.kind}>
                <strong>{stimulus.title}</strong>
                <span>{stimulus.detail}</span>
                {'note' in stimulus && <small>{stimulus.note}</small>}
              </li>
            ))}
          </ol>
        </div>
        <figcaption className="sensory-image-caption">
          <strong>情境预演 · 非现场事实影像</strong>
          <span>机场候机区预演</span>
        </figcaption>
      </figure>

      <div className="sensory-preparation">
        <div>
          <p className="sensory-preparation__label">到达前练习</p>
          <h2>为{petName}提前准备</h2>
          <ul>
            <li>提前播放相似环境声，从较低音量开始。</li>
            <li>寻找较安静的候机区域，保留与人流的距离。</li>
            <li>准备透气遮光布，只遮挡运输包一部分并保持通风。</li>
          </ul>
        </div>

        <figure className="sensory-arrival">
          <img
            src="/media/generated/millet-hotel-preview.webp"
            alt={`${petName}从深青色软质运输包走入模拟酒店房间`}
            width="1920"
            height="1080"
            loading="lazy"
          />
          <figcaption className="sensory-image-caption">
            <strong>情境预演 · 非现场事实影像</strong>
            <span>酒店抵达预演 · 先留出安静探索空间</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
