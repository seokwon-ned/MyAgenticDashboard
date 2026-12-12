import { useEffect, useState } from 'react';
import { defineWidget } from '../../dashboard/types';

function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const p = (n: number) => String(n).padStart(2, '0');
  return (
    <>
      <div className="clock">{p(now.getHours())}:{p(now.getMinutes())}<small>{p(now.getSeconds())}</small></div>
      <div className="muted">{now.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}</div>
    </>
  );
}
export default defineWidget({ id: 'clock', title: 'Today', description: '현재 시각과 날짜', category: 'system', defaultZone: 'left', component: Clock });
