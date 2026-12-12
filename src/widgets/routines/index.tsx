import { defineWidget } from '../../dashboard/types';
import { ROUTINES } from '../../data/mock';

const Routines = () => <>{ROUTINES.map((r) => <div key={r.name} className="row"><span>{r.ok ? '✓' : '!'} {r.name}</span><span className="muted">{r.when}</span></div>)}</>;
export default defineWidget({ id: 'routines', title: 'Routines', description: '예약 자동화 작업', category: 'productivity', defaultZone: 'right', component: Routines });
