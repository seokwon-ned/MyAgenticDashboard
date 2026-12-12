import { defineWidget } from '../../dashboard/types';
import { SCHEDULE } from '../../data/mock';

const Schedule = () => <>{SCHEDULE.map((s) => <div key={s.time} className="row"><span className="accent">{s.time}</span><span>{s.title}</span></div>)}</>;
export default defineWidget({ id: 'schedule', title: 'Schedule', description: '오늘 일정', category: 'productivity', defaultZone: 'right', component: Schedule });
