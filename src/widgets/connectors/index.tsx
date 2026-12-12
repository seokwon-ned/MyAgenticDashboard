import { useState } from 'react';
import { defineWidget } from '../../dashboard/types';
import { CONNECTORS } from '../../data/mock';

function Connectors() {
  const [conns, setConns] = useState(CONNECTORS);
  return (
    <>
      {conns.map((c, i) => (
        <label key={c.name} className="row toggle">
          <span>{c.name}</span>
          <input type="checkbox" checked={c.on} onChange={() => setConns(conns.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} />
          <span className="sw" />
        </label>
      ))}
    </>
  );
}
export default defineWidget({ id: 'connectors', title: 'Connectors · MCP', description: '외부 도구 연결 on/off', category: 'system', defaultZone: 'left', component: Connectors });
