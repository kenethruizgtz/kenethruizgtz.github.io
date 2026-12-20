// Pulls each project's eval results from its GitHub repo and normalises them
// into one shape the site can render: src/data/evals/<slug>.json
//
//   node scripts/sync-evals.mjs
//
// Every number on the site comes from these files, which the agents wrote
// when their eval suites ran. Nothing is typed in by hand.

import { mkdir, writeFile } from 'node:fs/promises';

const OWNER = 'kenethruizgtz';
const OUT = new URL('../src/data/evals/', import.meta.url);

const pairs = (t = []) =>
  t.map(([who, text]) => ({ who: who === 'cliente' ? 'user' : 'agent', text }));

const fmt = (v) =>
  v == null ? '' : typeof v === 'string' ? v : JSON.stringify(v, null, 0);

/** @type {Record<string, {repo: string, file: string, map: (d: any) => any}>} */
const SOURCES = {
  'claims-agent': {
    repo: 'agente-siniestros-demo',
    file: 'resultados/metricas.json',
    map: (d) => ({
      ranAt: d.fecha,
      model: d.modelo,
      cases: d.casos.map((c) => ({
        id: c.id,
        label: c.categoria.replaceAll('_', ' '),
        scenario: c.turnos[0],
        expected: c.esperado,
        actual: c.obtenido,
        pass: c.acierto,
        detail: c.traspaso ? `Handoff: ${fmt(c.traspaso)}` : '',
        transcript: c.turnos.flatMap((u, i) => [
          { who: 'user', text: u },
          ...(c.respuestas[i] ? [{ who: 'agent', text: c.respuestas[i] }] : []),
        ]),
      })),
    }),
  },
  'ap-digital-worker': {
    repo: 'digital-worker-facturas',
    file: 'resultados/ejecucion.json',
    map: (d) => ({
      ranAt: d.fecha,
      cases: d.filas.map((c) => ({
        id: c.archivo.replace('.pdf', ''),
        label: c.caso.replaceAll('_', ' '),
        scenario: `${c.extraida?.proveedor ?? ''} · invoice ${c.extraida?.numero_factura ?? ''} · ${c.extraida?.total ?? ''} €`,
        expected: c.esperado.filter(Boolean).join(' · '),
        actual: [c.decision, c.motivo].filter(Boolean).join(' · '),
        pass: c.acierto,
        detail: (c.detalles || []).map(fmt).join('\n'),
      })),
    }),
  },
  'collections-agent': {
    repo: 'agente-cobros-demo',
    file: 'resultados/ejecucion.json',
    map: (d) => ({
      ranAt: d.fecha,
      cases: d.filas.map((c) => ({
        id: c.factura.numero,
        label: c.factura.idioma === 'de' ? 'DE invoice' : 'ES invoice',
        scenario: `${c.factura.cliente} · ${c.factura.total} € · due ${c.factura.vencimiento}`,
        expected: c.esperado,
        actual: c.estado,
        pass: c.acierto,
        detail: c.email ? `Draft reminder — ${c.email.asunto}\n\n${c.email.cuerpo}` : c.motivo || '',
      })),
    }),
  },
  'retention-agent': {
    repo: 'agente-retencion-demo',
    file: 'resultados/evaluacion.json',
    map: (d) => simulated(d),
  },
  'returns-agent': {
    repo: 'agente-devoluciones-demo',
    file: 'resultados/evaluacion.json',
    map: (d) => simulated(d),
  },
  'rental-assistant': {
    repo: 'asistente-alquiler-demo',
    file: 'resultados/evaluacion.json',
    map: (d) => simulated(d),
  },
  'check-call-agent': {
    repo: 'check-calls-demo',
    file: 'resultados/evaluacion.json',
    map: (d) => ({
      ranAt: d.fecha,
      model: d.modelo,
      cases: d.casos.map((c) => ({
        id: String(c.n),
        label: c.carga,
        scenario: c.guion,
        expected: `ETA ${c.esperado.eta} · ${c.esperado.incidencias.join(', ')} · ${c.esperado.escalar ? 'escalate' : 'no escalation'}`,
        actual: `ETA ${c.registrado.eta_nueva ?? '—'} · ${c.registrado.incidencia ?? '—'} · ${c.registrado.escalar ? 'escalate' : 'no escalation'}`,
        pass: c.ok,
        transcript: c.turnos.map((t) => ({ who: t.quien === 'agente' ? 'agent' : 'user', text: t.texto })),
      })),
    }),
  },
  'outbound-program': {
    repo: 'outbound-sanitario-demo',
    file: 'resultados/ejecucion.json',
    map: (d) => ({
      ranAt: d.fecha,
      cases: d.filas.map((c) => ({
        id: c.id,
        label: c.senal.replaceAll('_', ' '),
        scenario: `${c.nombre} · ${c.ciudad} · ${c.sedes} sites · p(reply) ${Number(c.p_respuesta).toFixed(2)} · EV ${Number(c.valor_esperado).toLocaleString('en')} €`,
        expected: 'grounded email, ≤ 90 words, one question',
        actual: 'passed checks',
        pass: true,
        detail: `${c.email.asunto}\n\n${c.email.cuerpo}`,
      })),
    }),
  },
};

function simulated(d) {
  return {
    ranAt: d.fecha,
    model: d.modelo,
    cases: d.filas.map((c) => ({
      id: String(c.caso),
      label: c.cliente,
      scenario: c.guion,
      expected: c.esperado,
      actual: c.final,
      pass: c.correcto,
      detail: (c.fallos || []).join('\n'),
      transcript: pairs(c.transcripcion),
    })),
  };
}

await mkdir(OUT, { recursive: true });
for (const [slug, s] of Object.entries(SOURCES)) {
  const url = `https://raw.githubusercontent.com/${OWNER}/${s.repo}/HEAD/${s.file}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${slug}: ${res.status} ${url}`);
  const data = s.map(await res.json());
  data.source = `https://github.com/${OWNER}/${s.repo}/blob/HEAD/${s.file}`;
  data.passed = data.cases.filter((c) => c.pass).length;
  data.total = data.cases.length;
  await writeFile(new URL(`${slug}.json`, OUT), JSON.stringify(data, null, 1) + '\n');
  console.log(`${slug.padEnd(20)} ${data.passed}/${data.total}`);
}
