import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionOff } from './useMotionOff';

const SOURCES = [
  { id: 'typeform', name: 'Typeform', sub: 'Quiz answers' },
  { id: 'apollo', name: 'Apollo.io', sub: 'New prospect' },
  { id: 'webhook', name: 'Webhook', sub: 'Site form' },
];

const DESTS = [
  { id: 'calendly', name: 'Calendly', sub: 'Call booked' },
  { id: 'gohighlevel', name: 'GoHigh\u200bLevel', sub: 'Nurture started' },
  { id: 'airtable', name: 'Airtable', sub: 'Record saved' },
];

const STAGES = ['Enrich', 'Score', 'Route'];
const IDLE = 'Waiting for a lead';

type Wires = { src: string[]; dst: string[]; alert: string };
type Hit = { src?: number; dst?: number; alert?: boolean };
type LogLine = { id: number; time: string; event: string };
type Box = { l: number; t: number; r: number; b: number; cx: number; cy: number; w: number; h: number };

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const clock = () => new Date().toLocaleTimeString('en-GB', { hour12: false });

function stageState(stage: number, failed: boolean, i: number) {
  if (failed && i === 0) return 'failed';
  if (stage > i) return 'done';
  if (stage === i) return 'active';
  return 'idle';
}

export default function SignalGraph() {
  const motionOff = useMotionOff();

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  const slackRef = useRef<HTMLDivElement>(null);
  const srcRefs = useRef<(HTMLLIElement | null)[]>([]);
  const dstRefs = useRef<(HTMLLIElement | null)[]>([]);
  const srcPaths = useRef<(SVGPathElement | null)[]>([]);
  const dstPaths = useRef<(SVGPathElement | null)[]>([]);
  const alertPath = useRef<SVGPathElement>(null);
  const packetRef = useRef<SVGGElement>(null);
  const alertPacketRef = useRef<SVGGElement>(null);

  const visibleRef = useRef(true);
  const queueRef = useRef(0);
  const armedRef = useRef(false);
  const lineId = useRef(0);

  const [wires, setWires] = useState<Wires>({ src: [], dst: [], alert: '' });
  const [stage, setStage] = useState(-1);
  const [failed, setFailed] = useState(false);
  const [hit, setHit] = useState<Hit>({});
  const [status, setStatus] = useState(IDLE);
  const [log, setLog] = useState<LogLine[]>([]);
  const [armed, setArmed] = useState(false);

  // Draw the wires between the real positions of the nodes, in any layout.
  const measure = useCallback(() => {
    const stageEl = stageRef.current;
    const hubEl = hubRef.current;
    const slackEl = slackRef.current;
    if (!stageEl || !hubEl || !slackEl) return;

    const base = stageEl.getBoundingClientRect();
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      const l = r.left - base.left;
      const t = r.top - base.top;
      return { l, t, r: l + r.width, b: t + r.height, cx: l + r.width / 2, cy: t + r.height / 2, w: r.width, h: r.height };
    };

    const hub = box(hubEl);
    const slack = box(slackEl);
    const sources = srcRefs.current.filter(Boolean).map((el) => box(el as Element));
    const dests = dstRefs.current.filter(Boolean).map((el) => box(el as Element));
    if (!sources.length || !dests.length) return;

    const vertical = hub.t >= sources[0].b - 1;
    const spread = (i: number, n: number) => (i + 1) / (n + 1);

    const src = sources.map((a, i) => {
      if (vertical) {
        const x2 = hub.l + hub.w * spread(i, sources.length);
        const k = (hub.t - a.b) / 2;
        return `M${a.cx} ${a.b}C${a.cx} ${a.b + k} ${x2} ${hub.t - k} ${x2} ${hub.t}`;
      }
      const y2 = hub.t + hub.h * spread(i, sources.length);
      const k = (hub.l - a.r) / 2;
      return `M${a.r} ${a.cy}C${a.r + k} ${a.cy} ${hub.l - k} ${y2} ${hub.l} ${y2}`;
    });

    const dst = dests.map((b, i) => {
      if (vertical) {
        const x1 = hub.l + hub.w * spread(i, dests.length);
        const k = (b.t - hub.b) / 2;
        return `M${x1} ${hub.b}C${x1} ${hub.b + k} ${b.cx} ${b.t - k} ${b.cx} ${b.t}`;
      }
      const y1 = hub.t + hub.h * spread(i, dests.length);
      const k = (b.l - hub.r) / 2;
      return `M${hub.r} ${y1}C${hub.r + k} ${y1} ${b.l - k} ${b.cy} ${b.l} ${b.cy}`;
    });

    const sideways = Math.abs(slack.cx - hub.cx) > Math.abs(slack.cy - hub.cy);
    const alert = sideways
      ? `M${hub.r} ${hub.cy}L${slack.l} ${slack.cy}`
      : `M${hub.cx} ${hub.b}L${slack.cx} ${slack.t}`;

    setWires({ src, dst, alert });
  }, []);

  useEffect(() => {
    measure();
    const stageEl = stageRef.current;
    if (!stageEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(stageEl);
    document.fonts?.ready.then(() => measure());
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => (visibleRef.current = entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (motionOff) {
      setStage(-1);
      setFailed(false);
      setHit({});
      setStatus(IDLE);
      setLog([]);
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

    const tween = (ms: number, draw: (p: number) => void) =>
      new Promise<void>((resolve) => {
        const start = performance.now();
        const tick = (now: number) => {
          if (!alive) return resolve();
          const p = Math.min(1, (now - start) / ms);
          draw(p);
          if (p < 1) raf = requestAnimationFrame(tick);
          else resolve();
        };
        raf = requestAnimationFrame(tick);
      });

    const along = (path: SVGPathElement, el: SVGGElement, p: number) => {
      const point = path.getPointAtLength(path.getTotalLength() * ease(p));
      el.setAttribute('transform', `translate(${point.x} ${point.y})`);
    };

    const say = (event: string) => {
      if (!alive) return;
      lineId.current += 1;
      const line = { id: lineId.current, time: clock(), event };
      setLog((prev) => [...prev.slice(-2), line]);
    };

    const runOnce = async (n: number) => {
      const s = n % SOURCES.length;
      const d = (n + Math.floor(n / SOURCES.length)) % DESTS.length;
      const packet = packetRef.current;
      const pathIn = srcPaths.current[s];
      const pathOut = dstPaths.current[d];
      if (!packet || !pathIn || !pathOut) {
        await sleep(400);
        return;
      }

      const fail = armedRef.current;
      if (fail) {
        armedRef.current = false;
        setArmed(false);
      }

      setHit({ src: s });
      setStatus('Lead received');
      say(`lead.received ${SOURCES[s].id}`);
      packet.dataset.kind = 'raw';
      along(pathIn, packet, 0);
      packet.style.opacity = '1';
      await tween(950, (p) => along(pathIn, packet, p));
      packet.style.opacity = '0';
      if (!alive) return;

      setStage(0);
      setStatus('Enriching');
      await sleep(430);

      if (fail && alive) {
        setFailed(true);
        setStatus('Enrich failed. Retry 1 of 2');
        say('enrich.failed');
        const alertPacket = alertPacketRef.current;
        const pathAlert = alertPath.current;
        if (alertPacket && pathAlert) {
          along(pathAlert, alertPacket, 0);
          alertPacket.style.opacity = '1';
          await tween(650, (p) => along(pathAlert, alertPacket, p));
          alertPacket.style.opacity = '0';
        }
        if (!alive) return;
        setHit({ src: s, alert: true });
        say('slack.alert_sent');
        await sleep(650);
        setFailed(false);
        setStatus('Retry worked');
        say('retry.1.ok');
        await sleep(450);
      }
      if (!alive) return;

      setStage(1);
      setStatus('Scoring');
      await sleep(430);
      setStage(2);
      setStatus('Routing');
      await sleep(430);
      if (!alive) return;
      setStage(3);

      packet.dataset.kind = 'done';
      along(pathOut, packet, 0);
      packet.style.opacity = '1';
      await tween(950, (p) => along(pathOut, packet, p));
      packet.style.opacity = '0';
      if (!alive) return;

      setHit({ dst: d, alert: fail });
      setStatus(DESTS[d].sub);
      say(`routed.${DESTS[d].id}`);
      await sleep(1000);
      if (!alive) return;

      setHit({});
      setStage(-1);
      setStatus(IDLE);
    };

    const loop = async () => {
      let n = 0;
      await sleep(700);
      while (alive) {
        if (!visibleRef.current && queueRef.current === 0) {
          await sleep(300);
          continue;
        }
        if (queueRef.current > 0) queueRef.current -= 1;
        await runOnce(n);
        n += 1;
        for (let i = 0; i < 12 && alive && queueRef.current === 0; i += 1) await sleep(100);
      }
    };

    loop();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      if (packetRef.current) packetRef.current.style.opacity = '0';
      if (alertPacketRef.current) alertPacketRef.current.style.opacity = '0';
    };
  }, [motionOff]);

  const sendLead = () => {
    queueRef.current = Math.min(3, queueRef.current + 1);
  };

  const toggleBreak = () => {
    armedRef.current = !armedRef.current;
    setArmed(armedRef.current);
  };

  return (
    <div className="sg" ref={rootRef}>
      <div className="sg-head">
        <p className="sg-title">Lead in, booked call out</p>
        <p className="sg-status" data-failed={failed}>
          {status}
        </p>
      </div>

      <div className="sg-stage" ref={stageRef}>
        <svg className="sg-wires" aria-hidden="true">
          {wires.src.map((d, i) => (
            <path key={`s${i}`} d={d} className="sg-wire" data-on={hit.src === i} ref={(el) => void (srcPaths.current[i] = el)} />
          ))}
          {wires.dst.map((d, i) => (
            <path key={`d${i}`} d={d} className="sg-wire" data-on={hit.dst === i} ref={(el) => void (dstPaths.current[i] = el)} />
          ))}
          <path d={wires.alert} className="sg-wire sg-wire-alert" data-on={Boolean(hit.alert)} ref={alertPath} />
          <g className="sg-packet" ref={packetRef} style={{ opacity: 0 }}>
            <rect x="-6.5" y="-6.5" width="13" height="13" />
          </g>
          <g className="sg-packet sg-packet-alert" ref={alertPacketRef} style={{ opacity: 0 }}>
            <rect x="-5.5" y="-5.5" width="11" height="11" />
          </g>
        </svg>

        <ul className="sg-col sg-sources" aria-label="Triggers">
          {SOURCES.map((node, i) => (
            <li className="sg-node" key={node.id} data-hit={hit.src === i} ref={(el) => void (srcRefs.current[i] = el)}>
              <strong>{node.name}</strong>
              <span>{node.sub}</span>
            </li>
          ))}
        </ul>

        <div className="sg-mid">
          <div className="sg-hub" ref={hubRef}>
            <p className="sg-hub-title">n8n workflow</p>
            <ol className="sg-stages">
              {STAGES.map((name, i) => (
                <li key={name} data-state={stageState(stage, failed, i)}>
                  {name}
                </li>
              ))}
            </ol>
          </div>
          <div className="sg-node sg-alert" ref={slackRef} data-hit={Boolean(hit.alert)}>
            <strong>Slack</strong>
            <span>Alert on failure</span>
          </div>
        </div>

        <ul className="sg-col sg-dests" aria-label="Outcomes">
          {DESTS.map((node, i) => (
            <li className="sg-node" key={node.id} data-hit={hit.dst === i} ref={(el) => void (dstRefs.current[i] = el)}>
              <strong>{node.name}</strong>
              <span>{node.sub}</span>
            </li>
          ))}
        </ul>
      </div>

      {!motionOff && (
        <>
          <div className="sg-controls">
            <button type="button" className="btn btn-ghost sg-btn" onClick={sendLead}>
              Send a test lead
            </button>
            <button type="button" className="btn btn-ghost sg-btn" aria-pressed={armed} onClick={toggleBreak}>
              {armed ? 'Next run will fail' : 'Break the next run'}
            </button>
          </div>

          <div className="sg-log" aria-hidden="true">
            <AnimatePresence initial={false}>
              {log.map((line) => (
                <motion.p
                  key={line.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <span>{line.time}</span> {line.event}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        </>
      )}

      <p className="sg-note">Illustration built from tools in my stack. Break a run to see the retry and the alert.</p>
    </div>
  );
}
