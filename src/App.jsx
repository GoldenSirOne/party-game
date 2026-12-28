import { useMemo, useState } from "react";

const COLORS = ["#ff6b6b", "#4dabf7", "#51cf66", "#fcc419", "#b197fc"];
const INITIAL_PLAYERS = ["Du", "Spelare 2", "Spelare 3", "Spelare 4", "Spelare 5"].map((name, i) => ({ id: i, name, position: 1, color: COLORS[i] }));
const LADDERS = { 4: 14, 9: 31, 20: 38, 28: 46, 40: 59, 63: 81, 71: 91 };
const PITS = { 17: 7, 32: 12, 48: 26, 56: 36, ำน: 0, 87: 24, 95: 75 };
const SPECIAL = new Set([6, 13, 22, 35, 44, 53, 67, 76, 84, 93]);

function Board({ players }) {
  const cells = Array.from({ length: 99 }, (_, i) => i + 1);
  return <div className="board">{cells.map(n => {
    const number = Math.floor((n - 1) / 10);
    const row = 9 - number;
    const offset = number % 2 === 0 ? (n - 1) % 10 : 9 - ((n - 1) % 10);
    const position = players.filter(p => p.position === n);
    return <div key={n} className={`cell ${SPECIAL.has(n) ? "challenge-cell" : ""} ${LADDERS[n] ? "ladder-cell" : ""} ${PITS[n] ? "pit-cell" : ""}`} style={{gridColumn: offset + 1, gridRow: row + 1}}>
      <span className="cell-number">{n}</span>
      {LADDERS[n] && <span className="cell-symbol">↗</span>}
      {PITS[n] && <span className="cell-symbol">↘</span>}
      {SPECIAL.has(n) && <span className="cell-symbol">★</span>}
      <div className="pawns">{position.map(p => <i key={p.id} title={p.name} style={{background:p.color}} />)}</div>
    </div>;
  })}</div>;
}

export default function App() {
  const [players, setPlayers] = useState(INITIAL_PLAYERS);
  const [active, setActive] = useState(0);
  const [lastRoll, setLastRoll] = useState(null);
  const [message, setMessage] = useState("Välkommen! Det här är en första spelbrädeprototyp.");
  const [names, setNames] = useState(INITIAL_PLAYERS.map(p => p.name));
  const [screen, setScreen] = useState("home");
  const leaderboard = useMemo(() => [...players].sort((a,b) => b.position-a.position), [players]);

  function roll() {
    const value = Math.floor(Math.random() * 6) + 1;
    setLastRoll(value);
    setPlayers(old => old.map(p => {
      if (p.id !== active) return p;
      let next = Math.min(99, p.position + value);
      if (LADDERS[next]) { setMessage(`${p.name} slog ${value} och hittade en stege: ${next} → ${LADDERS[next]}!`); next = LADDERS[next]; }
      else if (PITS[next]) { setMessage(`${p.name} slog ${value} och föll i en fallgrop: ${next} → ${PITS[next]}.`); next = PITS[next]; }
      else { setMessage(`${p.name} slog ${value} och flyttade till ruta ${next}.`); }
      return { ...p, position: next };
    }));
    setActive(a => (a + 1) % players.length);
  }

  function startDemo() {
    const next = players.map((p, i) => ({...p, name: names[i].trim() || `Spelare ${i+1}`, position: 1}));
    setPlayers(next); setActive(0); setLastRoll(null); setMessage("Demoläge: turas om att slå tärningen. Multiplayer kopplar vi in i nästa steg."); setScreen("game");
  }

  return <main className="app">
    <header className="topbar"><div className="brand"><span className="brand-icon">✦</span> PARTY RACE</div><span className="top-tag">5 SPELARE · 99 RUTOR</span></header>
    {screen === "home" ? <section className="welcome">
      <div className="eyebrow">ETT SPEL OM ATT TÄNKA LIKA – OCH VÅGA MER</div>
      <h1>Vem tar sig<br/><em>hela vägen?</em></h1>
      <p className="intro">Svara som majoriteten, klara utmaningar och ta dig förbi stegar och fallgropar. Först till ruta 99 vinner.</p>
      <div className="setup-card"><h2>Vilka spelar?</h2><p>Skriv in fem namn för att testa spelbrädet.</p>
        <div className="name-grid">{names.map((name,i)=><label key={i}><span style={{background:COLORS[i]}} /> <input value={name} onChange={e=>setNames(old=>old.map((v,j)=>j===i?e.target.value:v))} aria-label={`Spelare ${i+1}`} /></label>)}</div>
        <button className="primary" onClick={startDemo}>Starta prototypen <b>→</b></button>
      </div>
      <p className="fineprint">Detta är första visuella prototypen. Spelet är ännu inte synkat mellan mobiler.</p>
    </section> : <section className="game-layout">
      <div className="game-head"><div><div className="eyebrow">SPELBRÄDE · DEMOLÄGE</div><h1>Mot ruta 99</h1></div><button className="quiet" onClick={()=>setScreen("home")}>Avsluta demo</button></div>
      <div className="game-columns"><div className="board-wrap"><Board players={players}/><div className="legend"><span>★ Utmaning</span><span>↗ Stege</span><span>↘ Fallgrop</span></div></div>
        <aside className="panel"><div className="turn-card"><span className="eyebrow">NÄSTA SPELARE</span><div className="active-name"><i style={{background:players[active].color}} />{players[active].name}</div><div className="dice">{lastRoll ?? "?"}</div><button className="primary" onClick={roll}>Slå tärningen</button><p className="status">{message}</p></div>
          <div className="score-card"><h2>Ställning</h2>{leaderboard.map((p,i)=><div className="score-row" key={p.id}><b>{i+1}</b><i style={{background:p.color}}/><span>{p.name}</span><strong>{p.position}</strong></div>)}</div>
        </aside></div>
    </section>}
    <footer>PARTY RACE <span>·</span> BYGGD FÖR FEM VÄNNER</footer>
  </main>;
}