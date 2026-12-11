import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionOff } from './useMotionOff';

export type RunStep = { kind: string; title: string; tool: string; event: string };
export type Run = { title: string; steps: RunStep[] };

const STEP_MS = 1000;
const HOLD_MS = 1700;

type LogLine = { id: number; time: string; event: string };

const clock = () => new Date().toLocaleTimeString('en-GB', { hour12: false });

export default function RunPlayer({ runs }: { runs: Run[] }) {
  const motionOff = useMotionOff();
  const rootRef = useRef<HTMLDivElement>(null);
  const lineId = useRef(0);
  const [visible, setVisible] = useState(true);
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState(-1);
  const [log, setLog] = useState<LogLine[]>([]);

  const run = runs[index];
  const count = run.steps.length;

  // Play only while the box is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Step through the current automation, then move to the next one.
  useEffect(() => {
    if (motionOff || !visible) return;
    const done = step >= count;
    const timer = window.setTimeout(
      () => {
        if (done) {
          setLog([]);
          setStep(-1);
          setIndex((i) => (i + 1) % runs.length);
        } else {
          setStep((s) => s + 1);
        }
      },
      done ? HOLD_MS : step < 0 ? 600 : STEP_MS,
    );
    return () => window.clearTimeout(timer);
  }, [step, count, motionOff, visible, runs.length]);

  useEffect(() => {
    if (step < 0 || step >= count) return;
    lineId.current += 1;
    const line = { id: lineId.current, time: clock(), event: run.steps[step].event };
    setLog((prev) => [...prev.slice(-2), line]);
    // run changes only together with a step reset, so step is the one trigger needed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const jump = (i: number) => {
    setLog([]);
    setStep(-1);
    setIndex(i);
  };

  const shown = motionOff ? count : step;
  const complete = shown >= count;

  return (
    <div className="rp" ref={rootRef}>
      <div className="rp-head">
        <div className="rp-heading">
          <p className="rp-count">
            Automation {index + 1} of {runs.length}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              className="rp-title"
              key={run.title}
              initial={motionOff ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={motionOff ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {run.title}
            </motion.p>
          </AnimatePresence>
        </div>
        <p className="rp-state" data-complete={complete}>
          {complete ? 'Run complete' : 'Running'}
        </p>
      </div>

      <div className="rp-progress" aria-hidden="true">
        <span style={{ transform: `scaleX(${Math.max(0, Math.min(1, shown / count))})` }} />
      </div>

      <div className="rp-body">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ol
            className="rp-list"
            key={run.title}
            initial={motionOff ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={motionOff ? undefined : { opacity: 0, x: -28 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {run.steps.map((node, i) => {
              const state = shown > i ? 'done' : shown === i ? 'active' : 'idle';
              return (
                <li className="rp-item" key={node.title}>
                  <div className="rp-node" data-state={state}>
                    {state === 'active' && (
                      <motion.span
                        className="rp-cursor"
                        layoutId="rp-cursor"
                        transition={{ type: 'spring', stiffness: 420, damping: 38 }}
                      />
                    )}
                    <span className="rp-kind">{node.kind}</span>
                    <span className="rp-text">
                      <strong>{node.title}</strong>
                      <span>{node.tool}</span>
                    </span>
                    <span className="rp-mark" aria-hidden="true">
                      <svg viewBox="0 0 16 16" width="16" height="16">
                        <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                  {i < count - 1 && (
                    <span className="rp-edge" data-filled={shown > i} aria-hidden="true">
                      <span />
                    </span>
                  )}
                </li>
              );
            })}
          </motion.ol>
        </AnimatePresence>
      </div>

      <div className="rp-log" aria-hidden="true">
        <AnimatePresence initial={false}>
          {(motionOff ? [] : log).map((line) => (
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

      <div className="rp-tabs" role="group" aria-label="Choose an automation">
        {runs.map((item, i) => (
          <button
            type="button"
            key={item.title}
            className="rp-tab"
            aria-pressed={i === index}
            aria-label={`Show ${item.title}`}
            onClick={() => jump(i)}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  );
}
