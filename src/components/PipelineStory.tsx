import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useMotionOff } from './useMotionOff';

// ​ lets long tool names wrap cleanly on narrow screens.
const COLS = [
  {
    label: 'Capture',
    nodes: [
      { id: 'typeform', title: 'Quiz', tool: 'Typeform' },
      { id: 'form', title: 'Funnel form', tool: 'GoHigh​Level' },
      { id: 'chat', title: 'Site chat', tool: 'Crisp' },
    ],
  },
  {
    label: 'Intake',
    nodes: [
      { id: 'webhook', title: 'Catch webhook', tool: 'n8n' },
      { id: 'enrich', title: 'Enrich lead', tool: 'Apollo.io' },
    ],
  },
  {
    label: 'Score',
    nodes: [{ id: 'score', title: 'Score the lead', tool: 'Weighted logic in n8n' }],
  },
  {
    label: 'Route',
    nodes: [
      { id: 'calendly', title: 'Book a call', tool: 'Calendly' },
      { id: 'nurture', title: 'Nurture', tool: 'GoHigh​Level' },
      { id: 'drip', title: 'Long sequence', tool: 'Active​Campaign' },
    ],
  },
  {
    label: 'Record',
    nodes: [
      { id: 'slack', title: 'Alert a rep', tool: 'Slack' },
      { id: 'capi', title: 'Send conversion', tool: 'Meta Conversions API' },
      { id: 'airtable', title: 'Save record', tool: 'Airtable' },
    ],
  },
];

const EDGES: [string, string][] = [
  ['typeform', 'webhook'],
  ['form', 'webhook'],
  ['chat', 'webhook'],
  ['webhook', 'enrich'],
  ['enrich', 'score'],
  ['score', 'calendly'],
  ['score', 'nurture'],
  ['score', 'drip'],
  ['calendly', 'slack'],
  ['calendly', 'capi'],
  ['calendly', 'airtable'],
  ['nurture', 'airtable'],
  ['drip', 'airtable'],
];

const RUNS = [
  { source: 'typeform', route: 'calendly', tier: 4, ends: ['slack', 'capi', 'airtable'] },
  { source: 'form', route: 'nurture', tier: 2, ends: ['airtable'] },
  { source: 'chat', route: 'drip', tier: 0, ends: ['airtable'] },
];

const STEPS = [
  { title: 'Capture', body: 'Leads arrive from a quiz, a funnel form or site chat. Nobody copies them by hand.' },
  { title: 'Intake', body: 'One n8n webhook catches every lead. Apollo.io adds the company and contact details.' },
  { title: 'Score', body: 'Weighted logic gives each lead a tier from S0 to S4.' },
  {
    title: 'Route',
    body: 'High intent gets a Calendly booking link. Mid tier enters a GoHighLevel nurture. The rest join a longer ActiveCampaign sequence.',
  },
  {
    title: 'Record',
    body: 'Every lead lands in Airtable. A booked call alerts a rep in Slack and sends a conversion back to Meta.',
  },
];

const TIERS = ['S0', 'S1', 'S2', 'S3', 'S4'];
const LAST = STEPS.length - 1;
const COL_OF: Record<string, number> = {};
COLS.forEach((col, i) => col.nodes.forEach((node) => (COL_OF[node.id] = i)));

type Box = { l: number; t: number; r: number; b: number; cx: number; cy: number; w: number; h: number };
type Side = 'l' | 'r' | 't' | 'b';

const key = (a: string, b: string) => `${a}>${b}`;
const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

export default function PipelineStory() {
  const motionOff = useMotionOff();

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const packetRefs = useRef<(SVGGElement | null)[]>([]);
  const visibleRef = useRef(false);

  const [paths, setPaths] = useState<Record<string, string>>({});
  const [lit, setLit] = useState<string[]>([]);
  const [hotEdges, setHotEdges] = useState<string[]>([]);
  const [tier, setTier] = useState<number | null>(null);
  const [roomy, setRoomy] = useState(false);
  const [progressStep, setProgressStep] = useState(0);

  // Wires follow the real node positions, so one layout works at every width.
  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = canvas.getBoundingClientRect();
    const boxes: Record<string, Box> = {};
    for (const [id, el] of Object.entries(nodeRefs.current)) {
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const l = r.left - base.left;
      const t = r.top - base.top;
      boxes[id] = { l, t, r: l + r.width, b: t + r.height, cx: l + r.width / 2, cy: t + r.height / 2, w: r.width, h: r.height };
    }
    if (!boxes.typeform || !boxes.webhook) return;

    // Stacked means the stages run top to bottom (phone), otherwise left to right.
    const stacked = boxes.webhook.t >= boxes.typeform.b - 1;

    const plan = EDGES.map(([from, to]) => {
      const a = boxes[from];
      const b = boxes[to];
      const cross = COL_OF[from] !== COL_OF[to];
      const sideways = stacked ? !cross : cross;
      const aSide: Side = sideways ? (b.cx >= a.cx ? 'r' : 'l') : b.cy >= a.cy ? 'b' : 't';
      const bSide: Side = sideways ? (b.cx >= a.cx ? 'l' : 'r') : b.cy >= a.cy ? 't' : 'b';
      return { from, to, a, b, sideways, aSide, bSide };
    });

    // Spread the wires that share one side of a node, ordered so they do not cross.
    const slots: Record<string, { edge: number; end: 'a' | 'b'; sort: number }[]> = {};
    plan.forEach((e, i) => {
      (slots[`${e.from}:${e.aSide}`] ||= []).push({ edge: i, end: 'a', sort: e.sideways ? e.b.cy : e.b.cx });
      (slots[`${e.to}:${e.bSide}`] ||= []).push({ edge: i, end: 'b', sort: e.sideways ? e.a.cy : e.a.cx });
    });
    const frac: Record<string, number> = {};
    Object.values(slots).forEach((list) => {
      list.sort((x, y) => x.sort - y.sort);
      list.forEach((slot, i) => (frac[`${slot.edge}:${slot.end}`] = (i + 1) / (list.length + 1)));
    });

    const point = (box: Box, side: Side, f: number) => {
      if (side === 'l') return { x: box.l, y: box.t + box.h * f };
      if (side === 'r') return { x: box.r, y: box.t + box.h * f };
      if (side === 't') return { x: box.l + box.w * f, y: box.t };
      return { x: box.l + box.w * f, y: box.b };
    };

    const next: Record<string, string> = {};
    plan.forEach((e, i) => {
      const p1 = point(e.a, e.aSide, frac[`${i}:a`]);
      const p2 = point(e.b, e.bSide, frac[`${i}:b`]);
      if (e.sideways) {
        const k = (p2.x - p1.x) / 2;
        next[key(e.from, e.to)] = `M${p1.x} ${p1.y}C${p1.x + k} ${p1.y} ${p2.x - k} ${p2.y} ${p2.x} ${p2.y}`;
      } else {
        const k = (p2.y - p1.y) / 2;
        next[key(e.from, e.to)] = `M${p1.x} ${p1.y}C${p1.x} ${p1.y + k} ${p2.x} ${p2.y - k} ${p2.x} ${p2.y}`;
      }
    });
    setPaths(next);
  }, []);

  useEffect(() => {
    measure();
    const canvas = canvasRef.current;
    if (!canvas || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(canvas);
    document.fonts?.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => (visibleRef.current = entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 960px) and (min-height: 700px)');
    const read = () => setRoomy(mq.matches);
    read();
    mq.addEventListener('change', read);
    return () => mq.removeEventListener('change', read);
  }, []);

  // Leads keep flowing through the canvas while it is on screen.
  useEffect(() => {
    if (motionOff) {
      setLit([]);
      setHotEdges([]);
      setTier(null);
      return;
    }

    let alive = true;
    let raf = 0;
    const timers = new Set<number>();

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => {
          timers.delete(id);
          resolve();
        }, ms);
        timers.add(id);
      });

    const travel = (slot: number, edge: string, ms: number, kind: string) =>
      new Promise<void>((resolve) => {
        const packet = packetRefs.current[slot];
        const path = pathRefs.current[edge];
        if (!packet || !path) return resolve();
        const length = path.getTotalLength();
        const start = performance.now();
        packet.dataset.kind = kind;
        packet.style.opacity = '1';
        setHotEdges((prev) => [...prev, edge]);
        const tick = (now: number) => {
          if (!alive) return resolve();
          const p = Math.min(1, (now - start) / ms);
          const at = path.getPointAtLength(length * ease(p));
          packet.setAttribute('transform', `translate(${at.x} ${at.y})`);
          if (p < 1) {
            raf = requestAnimationFrame(tick);
          } else {
            packet.style.opacity = '0';
            resolve();
          }
        };
        raf = requestAnimationFrame(tick);
      });

    const light = (id: string) => alive && setLit((prev) => (prev.includes(id) ? prev : [...prev, id]));

    const runOnce = async (n: number) => {
      const run = RUNS[n % RUNS.length];
      light(run.source);
      await travel(0, key(run.source, 'webhook'), 720, 'raw');
      light('webhook');
      await travel(0, key('webhook', 'enrich'), 480, 'raw');
      light('enrich');
      await sleep(260);
      await travel(0, key('enrich', 'score'), 620, 'rich');
      light('score');
      if (!alive) return;
      setTier(run.tier);
      await sleep(520);
      await travel(0, key('score', run.route), 720, 'scored');
      light(run.route);
      await sleep(220);
      await Promise.all(
        run.ends.map(async (end, i) => {
          await travel(i, key(run.route, end), 760, 'scored');
          light(end);
        }),
      );
      await sleep(1100);
      if (!alive) return;
      setLit([]);
      setHotEdges([]);
      setTier(null);
    };

    const loop = async () => {
      let n = 0;
      await sleep(500);
      while (alive) {
        if (!visibleRef.current) {
          await sleep(300);
          continue;
        }
        await runOnce(n);
        n += 1;
        await sleep(500);
      }
    };

    loop();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      packetRefs.current.forEach((packet) => packet && (packet.style.opacity = '0'));
    };
  }, [motionOff]);

  const pinned = roomy && !motionOff;

  const { scrollYProgress } = useScroll({ target: rootRef, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setProgressStep(Math.min(LAST, Math.max(0, Math.floor(v * STEPS.length))));
  });

  const focus = pinned ? progressStep : -1;

  return (
    <div className="pl" id="system" data-pinned={pinned} ref={rootRef}>
      <div className="pl-sticky">
        <div className="wrap pl-inner">
          <div className="pl-head">
            <p className="kicker">System blueprint</p>
            <h2>From first click to booked call</h2>
            <p className="pl-lede">The tools I work with, wired into one pipeline. Leads flow through it live below.</p>
          </div>

          <div className="pl-canvas" ref={canvasRef}>
            <svg className="pl-wires" aria-hidden="true">
              {EDGES.map(([from, to]) => {
                const id = key(from, to);
                return (
                  <path
                    key={id}
                    d={paths[id] ?? ''}
                    className="pl-wire"
                    data-on={hotEdges.includes(id)}
                    ref={(el) => void (pathRefs.current[id] = el)}
                  />
                );
              })}
              {[0, 1, 2].map((slot) => (
                <g className="pl-packet" key={slot} style={{ opacity: 0 }} ref={(el) => void (packetRefs.current[slot] = el)}>
                  <rect x="-6.5" y="-6.5" width="13" height="13" />
                </g>
              ))}
            </svg>

            {COLS.map((col, c) => (
              <div className="pl-col" key={col.label} data-dim={focus >= 0 && focus !== c} data-count={col.nodes.length}>
                <p className="pl-col-label">{col.label}</p>
                <ul>
                  {col.nodes.map((node) => (
                    <li
                      className="pl-node"
                      key={node.id}
                      data-hit={lit.includes(node.id)}
                      ref={(el) => void (nodeRefs.current[node.id] = el)}
                    >
                      <strong>{node.title}</strong>
                      <span>{node.tool}</span>
                      {node.id === 'score' && (
                        <span className="pl-tiers" aria-hidden="true">
                          {TIERS.map((name, i) => (
                            <i key={name} data-on={tier === i}>
                              {name}
                            </i>
                          ))}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pl-foot">
            <ol className="pl-steps">
              {STEPS.map((s, i) => (
                <li className="pl-step" key={s.title} data-active={!pinned || progressStep === i}>
                  <p className="pl-step-count">
                    Stage {i + 1} of {STEPS.length}
                  </p>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>

            <div className="pl-result">
              {pinned && (
                <div className="pl-progress" aria-hidden="true">
                  <motion.span style={{ scaleX: scrollYProgress }} />
                </div>
              )}
              <p className="pl-result-figure">
                <s>2 days</s> Under 4 hours
              </p>
              <p className="pl-result-note">
                Time to booking after I built the scoring and routing stages for a real estate team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
