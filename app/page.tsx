"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Side = "blue" | "red";
type Game = { blueName: string; redName: string; blueScore: number; redScore: number; blueSets: number; redSets: number; seconds: number; running: boolean; setTarget: number; bestOf: number; serving: Side | null; finished: boolean };
const initial: Game = { blueName: "LOCAL", redName: "VISITANTE", blueScore: 0, redScore: 0, blueSets: 0, redSets: 0, seconds: 0, running: false, setTarget: 25, bestOf: 5, serving: null, finished: false };

function timeLabel(seconds: number) { return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }

export default function Home() {
  const [game, setGame] = useState<Game>(initial);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try { const stored = localStorage.getItem("punto-de-partido"); if (stored) setGame({ ...initial, ...JSON.parse(stored) }); } catch { /* Use a fresh scoreboard if saved data is malformed. */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem("punto-de-partido", JSON.stringify(game)); }, [game, loaded]);
  useEffect(() => {
    if (game.running && !game.finished) timer.current = setInterval(() => setGame((g) => ({ ...g, seconds: g.seconds + 1 })), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [game.running, game.finished]);

  const scorePoint = useCallback((side: Side, delta: number) => {
    setGame((g) => {
      if (g.finished) return g;
      const key = side === "blue" ? "blueScore" : "redScore";
      const score = Math.max(0, g[key] + delta);
      const updated = { ...g, [key]: score, serving: delta > 0 ? side : g.serving };
      const other = side === "blue" ? g.redScore : g.blueScore;
      const winner = score >= g.setTarget && score - other >= 2;
      if (!winner) return updated;
      const setKey = side === "blue" ? "blueSets" : "redSets";
      const sets = g[setKey] + 1;
      const matchWon = sets >= Math.ceil(g.bestOf / 2);
      return { ...updated, [setKey]: sets, blueScore: 0, redScore: 0, finished: matchWon, running: matchWon ? false : g.running };
    });
  }, []);

  const saveMatch = async () => {
    setSaved("saving");
    try {
      const response = await fetch("/api/matches", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(game) });
      if (!response.ok) throw new Error("No se pudo guardar");
      setSaved("saved"); setTimeout(() => setSaved("idle"), 2500);
    } catch { setSaved("error"); setTimeout(() => setSaved("idle"), 3500); }
  };

  const reset = () => { if (timer.current) clearInterval(timer.current); setGame({ ...initial, blueName: game.blueName, redName: game.redName, setTarget: game.setTarget, bestOf: game.bestOf }); };
  const updateName = (side: Side, name: string) => setGame((g) => ({ ...g, [side === "blue" ? "blueName" : "redName"]: name.toUpperCase() }));

  return <main className="page-shell">
    <header className="topbar">
      <a className="brand" href="#inicio" aria-label="Punto de Partido, inicio"><span className="brand-mark"><i /><i /><i /><i /></span><span>PUNTO<span className="brand-light"> DE PARTIDO</span></span></a>
      <div className="live-indicator"><span className={game.running ? "pulse active" : "pulse"} />{game.running ? "PARTIDO EN CURSO" : game.finished ? "PARTIDO FINALIZADO" : "LISTO PARA JUGAR"}</div>
    </header>

    <section className="intro" id="inicio"><div className="eyebrow"><span /> VOLEIBOL · MARCADOR DIGITAL</div><h1>El juego, <span>en tus manos.</span></h1><p>Un marcador claro para cada punto que cuenta.</p></section>

    <section className="scoreboard" aria-label="Marcador de voleibol">
      <div className="score-head"><div className="side-heading blue-heading"><span className="team-dot" /><input aria-label="Nombre del equipo azul" maxLength={16} value={game.blueName} onChange={(e) => updateName("blue", e.target.value)} /><span className="side-label">LOCAL</span></div><div className="center-heading"><span>SET</span><strong>{game.blueSets + game.redSets + 1}</strong></div><div className="side-heading red-heading"><span className="side-label">VISITANTE</span><input aria-label="Nombre del equipo rojo" maxLength={16} value={game.redName} onChange={(e) => updateName("red", e.target.value)} /><span className="team-dot" /></div></div>
      <div className="score-body"><div className="team-score blue-score"><div className="set-pips" aria-label={`${game.blueSets} sets ganados`}>{Array.from({ length: game.bestOf }, (_, i) => <i key={i} className={i < game.blueSets ? "won" : ""} />)}</div><strong>{String(game.blueScore).padStart(2, "0")}</strong><div className="serve-status">{game.serving === "blue" && <><span /> AL SAQUE</>}</div></div><div className="score-divider"><span>:</span><small>VS</small><span>:</span></div><div className="team-score red-score"><div className="set-pips" aria-label={`${game.redSets} sets ganados`}>{Array.from({ length: game.bestOf }, (_, i) => <i key={i} className={i < game.redSets ? "won" : ""} />)}</div><strong>{String(game.redScore).padStart(2, "0")}</strong><div className="serve-status">{game.serving === "red" && <><span /> AL SAQUE</>}</div></div></div>
      <div className="score-foot"><span className="foot-line" /><div className="clock"><span className={game.running ? "clock-dot ticking" : "clock-dot"} />{timeLabel(game.seconds)}</div><span className="period-label">TIEMPO DE JUEGO</span><span className="foot-line" /></div>
      {game.finished && <div className="winner-banner">{game.blueSets > game.redSets ? game.blueName : game.redName} GANA EL PARTIDO</div>}
    </section>

    <section className="controls"><div className="point-controls"><div className="point-team"><div className="control-title"><span className="control-dot blue-dot" /><span>{game.blueName || "AZUL"}</span><small>SUMAR PUNTO</small></div><div className="button-row"><button className="minus-button" onClick={() => scorePoint("blue", -1)} aria-label="Restar punto azul" disabled={game.blueScore === 0}>−</button><button className="point-button blue-button" onClick={() => scorePoint("blue", 1)} disabled={game.finished}><span>+</span> PUNTO</button></div></div><div className="controls-split" /><div className="point-team"><div className="control-title"><span className="control-dot red-dot" /><span>{game.redName || "ROJO"}</span><small>SUMAR PUNTO</small></div><div className="button-row"><button className="minus-button" onClick={() => scorePoint("red", -1)} aria-label="Restar punto rojo" disabled={game.redScore === 0}>−</button><button className="point-button red-button" onClick={() => scorePoint("red", 1)} disabled={game.finished}><span>+</span> PUNTO</button></div></div></div>
      <div className="utility-controls"><div className="match-settings"><label>SETS<span><select value={game.bestOf} onChange={(e) => setGame((g) => ({ ...g, bestOf: Number(e.target.value) as 3 | 5 }))}><option value={3}>AL MEJOR DE 3</option><option value={5}>AL MEJOR DE 5</option></select></span></label><label>PUNTOS POR SET<span><select value={game.setTarget} onChange={(e) => setGame((g) => ({ ...g, setTarget: Number(e.target.value) }))}><option value={15}>15 PUNTOS</option><option value={21}>21 PUNTOS</option><option value={25}>25 PUNTOS</option></select></span></label></div><div className="action-buttons"><button className="timer-button" onClick={() => setGame((g) => ({ ...g, running: !g.running }))} disabled={game.finished}><span className="play-icon">{game.running ? "Ⅱ" : "▶"}</span>{game.running ? "PAUSAR" : "INICIAR"}</button><button className="reset-button" onClick={reset}><span>↺</span> NUEVO PARTIDO</button><button className="save-button" onClick={saveMatch}><span>↥</span>{saved === "saving" ? "GUARDANDO" : saved === "saved" ? "GUARDADO" : saved === "error" ? "CONFIGURA NEON" : "GUARDAR"}</button></div></div></section>
    <footer className="page-footer"><span>HECHO PARA EL JUEGO <b>·</b> HECHO PARA TI</span><span className="footer-right">PUNTO DE PARTIDO <b>© 2026</b></span></footer>
  </main>;
}
