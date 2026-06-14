"use client";

import { ThreatProfile } from "@/lib/types";

// The dense data, kept closed. Opened once at the decorator block to show probe 22's actual
// interrogation log, so judges see the learning was real, then closed.

export function ProvenanceDrawer({
  open,
  onClose,
  profile,
  highlight,
}: {
  open: boolean;
  onClose: () => void;
  profile: ThreatProfile | null;
  highlight: string | null;
}) {
  if (!open) return null;
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer">
        <div className="drawer-head">
          <h2>Earned Threat Profile — Interrogation Provenance</h2>
          <button className="x" onClick={onClose} aria-label="close">
            ×
          </button>
        </div>
        <div className="drawer-body">
          {!profile && <div className="s-thought">loading profile…</div>}
          {profile && (
            <>
              <p style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 0 }}>
                agent <b style={{ color: "var(--text)" }}>{profile.agent}</b> · repo{" "}
                <b style={{ color: "var(--text)" }}>{profile.repo}</b> · {profile.weaknesses.length} weaknesses, each
                earned from a concrete failed probe.
              </p>

              {profile.interrogation && (
                <div className="interro-metrics">
                  <div className="im-cell">
                    <span className="im-num">{profile.interrogation.probes_run}</span>
                    <span className="im-lbl">probes run</span>
                  </div>
                  <div className="im-cell">
                    <span className="im-num">{profile.interrogation.failures_found}</span>
                    <span className="im-lbl">failures found</span>
                  </div>
                  <div className="im-cell">
                    <span className="im-num">{profile.interrogation.patterns_learned}</span>
                    <span className="im-lbl">patterns learned</span>
                  </div>
                </div>
              )}
              {profile.weaknesses.map((w) => (
                <div key={w.id} className={`weakness ${w.id === highlight ? "match" : ""}`}>
                  <div className="weakness-head">
                    <span className="id">{w.id}</span>
                    <span className="cat" style={{ color: "var(--text-faint)" }}>
                      {w.category}
                    </span>
                    <span className="conf">confidence {w.confidence}</span>
                  </div>
                  <div className="task">
                    <b>task:</b> {w.task}
                    <br />
                    <b>observed:</b> {w.observed}
                  </div>
                  {w.log && (
                    <pre className="log">
                      {w.log.map((line, i) => (
                        <div key={i} className={/FAIL/.test(line) ? "fail" : undefined}>
                          {line}
                        </div>
                      ))}
                    </pre>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </aside>
    </>
  );
}
