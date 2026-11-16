import { SourceStamp } from '../../components/SourceStamp';
import type { SourceRecord, TimelineTask, TravelProfile } from '../../domain/types';

interface TimelineStepProps {
  profile: TravelProfile;
  tasks: TimelineTask[];
  sourceRecords: SourceRecord[];
  onBack: () => void;
}

const whyCopy: Record<string, string> = {
  'chip-verification': '用于确认目的地是否要求可读取的身份识别信息。请按路线确认是否适用。',
  'rabies-vaccine-check': '狂犬病疫苗与抗体检测的要求会因路线而异。请向目的地主管机构确认是否适用。',
  'health-certificate': '健康证明的签发窗口会因路线而异。请确认是否适用，再安排办理时间。',
  'original-document-packing': '把原件放在随身可取的位置，便于承运方或入境机构要求时出示。',
};

const statusDisplay: Record<TimelineTask['status'], { mark: string; label: string }> = {
  complete: { mark: '✓', label: '已完成' },
  upcoming: { mark: '○', label: '待准备' },
  blocked: { mark: '!', label: '暂时受阻' },
};

const daysBetween = (from: string, to: string) => Math.round(
  (Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000,
);

const formatDate = (date: string) => new Intl.DateTimeFormat('zh-CN', {
  dateStyle: 'long',
  timeZone: 'UTC',
}).format(new Date(`${date}T12:00:00Z`));

export function TimelineStep({ profile, tasks, sourceRecords, onBack }: TimelineStepProps) {
  return (
    <section className="journey-step" id="timeline" tabIndex={-1} aria-labelledby="timeline-title">
      <header className="journey-step__header">
        <p className="journey-step__kicker">准备时间线</p>
        <h1 id="timeline-title">按时间核对{profile.petName}的准备事项</h1>
        <p>日期由出发日倒推。每项要求都需按实际路线确认是否适用。</p>
      </header>

      <ol className="timeline-list">
        {tasks.map((task) => {
          const taskSources = sourceRecords.filter((source) => task.sourceIds.includes(source.id));
          const status = statusDisplay[task.status];
          return (
            <li key={task.id} aria-label={task.title}>
              <div className="timeline-task__date">
                <strong>出发前 {daysBetween(task.dueDate, profile.departureDate)} 天</strong>
                <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
              </div>
              <div className="timeline-task__body">
                <p className="timeline-task__status"><span aria-hidden="true">{status.mark}</span> {status.label}</p>
                <h2>{task.title}</h2>
                <details>
                  <summary>为何需要</summary>
                  <p>{whyCopy[task.id]}</p>
                </details>
                {taskSources.length > 0 ? taskSources.map((source) => (
                  <SourceStamp
                    key={source.id}
                    source={source}
                    effectiveLabel="页面未提供单独生效日期"
                    appliesTo="从非欧盟国家携带猫、犬或雪貂进入欧盟；具体条件请按路线确认"
                  />
                )) : <p className="timeline-task__source">来源：PETWAY 行程整理建议，不是政策要求。</p>}
              </div>
            </li>
          );
        })}
      </ol>

      <button className="button button--tertiary" type="button" onClick={onBack}>返回检查结果</button>
    </section>
  );
}
