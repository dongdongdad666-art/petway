import { useEffect, useState } from 'react';
import './pawmemo.css';

const objects = [
  { name: '一枚爪印', left: '31%', top: '59%', note: '接它回家的那天，印泥沾到了袖口。那件白衬衫，后来也一直没舍得扔。' },
  { name: '一缕绒毛', left: '42%', top: '48%', note: '从旅行毯上梳下的一小缕毛，装进纸袋，写上那次旅行的地名。' },
  { name: '一本相册', left: '65%', top: '46%', note: '照片背面写着「第一晚」。新买的窝空着，它把下巴搁在了我的鞋上。' },
];
const collection = [
  {
    phase: '出门', title: '随行名牌', file: 12, label: 'NFC COLLAR',
    alt: '橄榄绿织带项圈与金属名牌的设计效果图',
    story: '每次听见扣环咔哒一响，它就知道要出门了。',
    idea: '旅途中，名牌朝外的一面只留必要的联络方式。回家后，取下旧名牌，正好嵌进纪念盒的凹槽。私人的信和相片始终分开放。',
    detail: 'NFC 为设计设想，本页没有定位、写入或联络功能。',
  },
  {
    phase: '归来', title: '旅行小袋', file: 16, label: 'TRAVEL POUCH',
    alt: '带有 PAWMEMO 标识的帆布袋、纸品与随身用品',
    story: '车票只写了两站之间的距离，没写我们在河边坐了多久。',
    idea: '给随行布袋添一个可拆的小口袋。每趟回来，挑一张票根和一张同行笺一起放进袋里，按地点收进相册。',
    detail: '票根可以隐去姓名和票号，只留下想记住的地点。',
  },
  {
    phase: '想念', title: '声纹小灯', file: 13, label: 'SOUNDWAVE LIGHT',
    alt: '刻着声音波形的暖光小灯与圆形挂件',
    story: '钥匙刚碰到门锁，熟悉的脚步声就从屋里跑过来。',
    idea: '把一段自己留下的录音做成灯上的细线。可以是呼噜声，也可以是爪子敲在地板上的节奏。只想安静坐一会儿，就让它亮着。',
    detail: '这里展示灯具概念图，不会采集声音或自动播放录音。',
  },
  {
    phase: '告别', title: '新芽纪念盒', file: 14, label: 'LIVING MEMORY',
    alt: '小苗、纪念吊坠、信封与浅绿色礼盒',
    story: '你最爱晒太阳的那扇窗，今天长出了第一片新叶。',
    idea: '想为离开的它做点什么时，可以在窗边种下一株小苗，把写给它的信折好，放在花盆旁。也可以只收好旧物，等想打开时再打开。',
    detail: '纪念由你主动选择。没有倒计时、打卡或周年提醒。',
  },
];
const papers = [
  { id: 19, name: '爪印', alt: '指尖与爪印的光影海报' },
  { id: 17, name: '声纹', alt: '人与小狗的剪影和细细的声波曲线' },
  { id: 18, name: '新芽', alt: '两株幼苗与向上延伸的爪印' },
];
const examples = [
  { pet: '米粒', place: '法兰克福 · 抵达的第一晚', message: '你先闻了闻那条从家里带来的旧毯子，踩了三圈，终于在我脚边睡着了。' },
  { pet: '小满', place: '家里 · 靠南的窗台', message: '春天又来了。我给你留的那个位置，下午三点，阳光正好。' },
];
const art = (id: number) => '/media/pawmemo/' + id + '.png';

function Box() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <figure className="pm-box" onKeyDown={event => { if (event.key === 'Escape') setOpen(null); }}>
      <div className="pm-photo">
        <img src={art(10)} alt="打开的亚麻纪念盒，依次放着爪印、绒毛、布袋和相册" width="1920" height="1088" fetchPriority="high" />
        {objects.map((item, i) => (
          <button key={item.name} type="button" className="pm-pin" style={{ left: item.left, top: item.top }}
            aria-label={item.name} aria-pressed={open === i} aria-controls="pm-story"
            onClick={() => setOpen(open === i ? null : i)}>
            <span aria-hidden="true">{open === i ? '−' : '+'}</span>
          </button>
        ))}
      </div>
      <figcaption id="pm-story" aria-live="polite">
        {open === null ? <><span>盒中物</span>轻触盒中的 ＋，读一段小故事</>
          : <><span>{objects[open].name}</span>{objects[open].note}</>}
      </figcaption>
    </figure>
  );
}

function Collection() {
  const [index, setIndex] = useState(0);
  const item = collection[index];
  return (
    <section className="pm-collection" id="collection" aria-labelledby="pm-collection-title">
      <div className="pm-wrap">
        <div className="pm-section-head">
          <div><p className="pm-label">THE COLLECTION</p><h2 id="pm-collection-title">陪伴，留在四件小物里。</h2></div>
          <div className="pm-choices" role="group" aria-label="选择纪念物">
            {collection.map((piece, i) => (
              <button type="button" key={piece.phase} aria-pressed={i === index} onClick={() => setIndex(i)}>
                <small>0{i + 1}</small>{piece.phase}
              </button>
            ))}
          </div>
        </div>
        <div className="pm-feature" aria-live="polite" aria-atomic="true">
          <img src={art(item.file)} alt={item.alt} width="1920" height="1088" loading="lazy" />
          <div>
            <p className="pm-label">{item.label}</p>
            <h3>{item.title}</h3>
            <p className="pm-quote">{item.story}</p>
            <p>{item.idea}</p>
            <small>{item.detail}</small>
          </div>
        </div>
      </div>
    </section>
  );
}

function Letter() {
  const [mode, setMode] = useState(0);
  const [drafts, setDrafts] = useState(examples);
  const [paperIds, setPaperIds] = useState([0, 2]);
  const draft = drafts[mode];
  const paper = papers[paperIds[mode]];
  const update = (key: keyof typeof draft, value: string) => {
    setDrafts(prev => prev.map((d, i) => i === mode ? { ...d, [key]: value } : d));
  };
  return (
    <section id="letter" className="pm-letter pm-wrap" aria-labelledby="pm-letter-title">
      <div className="pm-editor">
        <p className="pm-label">A NOTE TO YOU</p>
        <h2 id="pm-letter-title">写一张同行笺。</h2>
        <div className="pm-choices" role="group" aria-label="选择书写主题">
          {['记下旅途', '写给离开的它'].map((label, i) => (
            <button type="button" key={label} aria-pressed={mode === i} onClick={() => setMode(i)}>{label}</button>
          ))}
        </div>
        <p className="pm-prompt">{mode ? '可以只写一句平常的话，就像它还在旁边听。' : '想一想，哪件小事是你们这趟旅行独有的？'}</p>
        <div className="pm-fields">
          <label>写给<input value={draft.pet} maxLength={12} placeholder="它的名字" autoComplete="off" onChange={e => update('pet', e.target.value)} /></label>
          <label>时间或地点（选填）<input value={draft.place} maxLength={28} placeholder="记忆里的某个地方" autoComplete="off" onChange={e => update('place', e.target.value)} /></label>
        </div>
        <label>想说的话<textarea rows={3} value={draft.message} maxLength={90} placeholder="把想留下的那一刻写在这里" onChange={e => update('message', e.target.value)} /></label>
        <div className="pm-row"><small>虚构示例可直接改写</small><small>{draft.message.length} / 90</small></div>
        <div className="pm-paper" role="group" aria-label="选择笺面">
          {papers.map((p, i) => (
            <button type="button" aria-pressed={paper.id === p.id} key={p.id}
              onClick={() => setPaperIds(prev => prev.map((n, k) => k === mode ? i : n))}>{p.name}</button>
          ))}
        </div>
      </div>
      <div className="pm-desk">
        <article className="pm-card" aria-label="同行笺预览">
          <img src={art(paper.id)} alt={paper.alt} loading="lazy" width="1024" height="1536" />
          <div>
            <p className="pm-label">PAWMEMO</p>
            <h3>致 {draft.pet.trim() || '亲爱的你'}</h3>
            <p className="pm-message">{draft.message}</p>
            <p className="pm-place">{draft.place}</p>
          </div>
        </article>
        <div className="pm-print">
          <button type="button" className="pm-button" disabled={!draft.message.trim()} onClick={() => window.print()}>打印或另存为 PDF</button>
          <small>只在本页预览，离开后不保留。打印时可选择保存为 PDF。</small>
        </div>
      </div>
    </section>
  );
}

export function PawMemoPage() {
  useEffect(() => { document.title = 'PAWMEMO 同行留念 | PETWAY 同行计划'; }, []);
  return (
    <div className="pm-page">
      <a className="skip-link" href="#pm-main">跳到主要内容</a>
      <header className="pm-header pm-wrap">
        <a href="/case-study" className="pm-brand">PETWAY <span>同行计划</span></a>
        <nav aria-label="同行留念导航">
          <a href="#collection">纪念物集</a>
          <a href="#letter">同行笺</a>
          <a href="/case-study">返回案例</a>
        </nav>
      </header>
      <main id="pm-main" tabIndex={-1}>
        <section className="pm-hero pm-wrap" aria-labelledby="pm-title">
          <div className="pm-intro">
            <p className="pm-label"><span>PAWMEMO</span> 同行留念</p>
            <h1 id="pm-title">把一起走过的路，<br />收进一只盒子。</h1>
            <p>出发前，PETWAY 帮你理好行程。回家后，把票根、爪印和那天的小事留在这里。等想它的时候，再打开。</p>
            <a href="#letter" className="pm-button">写一张同行笺 <span aria-hidden="true">↘</span></a>
          </div>
          <Box />
        </section>
        <Collection />
        <Letter />
      </main>
      <footer className="pm-footer"><div className="pm-wrap">
        <p><strong>PAWMEMO</strong>　同行留念</p>
        <p>由 PAWMEMO 宠物纪念设计衍生的独立概念。图为原设计稿，故事均为虚构。未提供实物定制或购买服务。</p>
        <a href="/case-study">返回 PETWAY 案例 ↑</a>
      </div></footer>
    </div>
  );
}
