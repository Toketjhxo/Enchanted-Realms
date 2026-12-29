import { useEffect, useState } from 'react';
import { total, shapes, tint, letters, type Save } from './data';
import { move, landing, fallTime, begin } from './rules';
export function Shape({ j }: { j: number }) {
  return (
    <span className="shape" title={letters[j]} style={{ color: tint[j] }}>
      {shapes[j].map((row, y) => (
        <span key={y}>
          {row.map((v, x) => (
            <em key={x} style={{ opacity: v }} />
          ))}
        </span>
      ))}
    </span>
  );
}
const commands: Record<string, string> = {
  ArrowUp: '↻',
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowDown: '↓',
  Space: '⤓',
  KeyC: 'C',
};
export function Puzzle({
  s,
  leave,
  fx,
  refresh,
  win,
}: {
  s: Save;
  leave: () => void;
  fx: (k: string) => void;
  refresh: () => void;
  win: () => void;
}) {
  const [paused, pause] = useState(false),
    [ready, start] = useState(false),
    [signal, show] = useState('');
  const r = s.round!;
  const act = (k: string) => {
    const old = s.round!;
    if (!ready || paused || old.over) return;
    const next = move(old, k);
    s.round = next;
    if (next.lines > old.lines) {
      fx('clear');
      show(
        '+' + (next.score - old.score) + '  ✦  ' + (next.combo > 1 ? 'Combo × ' + next.combo : 'Row cleared'),
      );
    } else if (old.b !== next.b) {
      show('');
      fx('lock');
    } else if (k === 'C') fx('pick');
    if (next.over) {
      s.best = Math.max(s.best, next.score);
      if (next.won) {
        s.wins++;
        win();
        return;
      }
      fx('miss');
    }
    refresh();
  };
  useEffect(() => {
    let blur = () => pause(true);
    function key(e: KeyboardEvent) {
      if (e.code === 'Escape') {
        pause((x) => !x);
        return;
      }
      const cmd = commands[e.code];
      if (cmd && ready && !paused) {
        e.preventDefault();
        if (!e.repeat || ['←', '→', '↓'].includes(cmd)) act(cmd);
      }
    }
    window.addEventListener('keydown', key);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('blur', blur);
    };
  });
  useEffect(() => {
    if (!ready || paused || r.over || s.settings.slow) return;
    const id = setInterval(() => act('↓'), r.delay ? 475 : fallTime(s.level, r.lines));
    return () => clearInterval(id);
  }, [ready, paused, s.settings.slow, r.delay, r.lines, r.over, r.b]);
  const ghost = r.over ? -1 : landing(r),
    left = r.q.length + (r.held < 0 ? 0 : 1);
  function reset() {
    s.round = begin(s);
    start(false);
    pause(false);
    show('');
    refresh();
  }
  return (
    <>
      <div className="cap">Woodland loom　 ✦　 {r.score} points</div>
      <h2>Moon Blocks</h2>
      <div className="loom">
        <div className="weave">
          {r.b.map((row, y) =>
            row.map((v, x) => {
              const live = !r.over && r.shape[y - r.y]?.[x - r.x],
                shadow = !r.over && r.shape[y - ghost]?.[x - r.x],
                k = live ? r.q[0] : v;
              return (
                <div
                  key={y * 8 + x}
                  className={k >= 0 ? 'tile' : shadow ? 'ghost' : ''}
                  style={{ background: tint[k] }}
                >
                  {k >= 0 ? letters[k] : ''}
                </div>
              );
            }),
          )}
        </div>
        <section>
          <strong>
            {total(s) - left} / {total(s)} placed
          </strong>
          <p>
            Rows　{r.lines} / {r.target}
            <br />
            Best score　{s.best}
          </p>
          {r.over ? (
            <>
              <b>{left ? 'The stack reached the top.' : 'Too few rows cleared.'}</b>
              <p>All {total(s)} blocks are ready for another try.</p>
            </>
          ) : paused ? (
            <button className="primary" onClick={() => pause(false)}>
              Resume
            </button>
          ) : (
            <>
              <small>Up next</small>
              <div className="queue">
                {r.q.slice(1, 4).map((j, i) => (
                  <Shape key={i} j={j} />
                ))}
              </div>
              {!ready ? (
                <>
                  <p>Place every block and clear at least {r.target} rows.</p>
                  <button className="primary" onClick={() => start(true)}>
                    Start puzzle
                  </button>
                </>
              ) : (
                <>
                  <button disabled={r.swapped || left === 1} onClick={() => act('C')}>
                    C · Hold {r.held >= 0 && <Shape j={r.held} />}
                  </button>
                  <div className="keys">
                    {['←', '↻', '→', '↓', '⤓'].map((k) => (
                      <button key={k} onClick={() => act(k)}>
                        {k}
                      </button>
                    ))}
                  </div>
                  <small>
                    Arrows · ↑ rotate
                    <br />
                    Space to drop
                  </small>
                  <p>{signal}</p>
                </>
              )}
            </>
          )}
        </section>
      </div>
      <footer>
        {ready && !r.over && !paused && <button onClick={() => pause(true)}>Pause</button>}
        <button onClick={reset}>Restart puzzle</button>
        <button
          onClick={() => {
            s.settings.slow = !s.settings.slow;
            refresh();
          }}
        >
          {s.settings.slow ? 'Step by step' : 'Gravity on'}
        </button>
        <button onClick={leave}>Back to the forest</button>
      </footer>
    </>
  );
}
