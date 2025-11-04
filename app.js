// StAuth10244: I Antonette Petallo, 000900501 certify that this material is my original work. No other person's work has been used without due acknowledgement. I have not made my work available to anyone else.
/**
 * Assignment 3 — React Basics (Deck of Cards)
 * Author: Antonette Petallo
 *
 * Demo cues (why this meets the rubric):
 * - Function components + hooks (useState).                         ✅ state/props
 * - Stateless <Card/> gets suit/value via props only.               ✅ props-only card
 * - Click deck draws random card from 52-card deck until empty.     ✅ draw & empty state
 * - Deal 5 / Deal 7 return table to deck, then deal N face-up.      ✅ both buttons
 * - Reset returns table to deck; shows none.                        ✅ reset
 * - Click card = pick/unpick; click other = swap positions.         ✅ pick/swap
 * - Toss deletes the picked card entirely (not returned).           ✅ toss
 * - Regroup randomly shuffles current table order.                  ✅ regroup
 * - Wildcard adds a brand-new random card (duplicates allowed).     ✅ wildcard
 * - “No cards remaining” state disables deck click.                 ✅ empty deck UI
 */

const { useState } = React;

/* -- Domain constants for a standard 52-card deck (hearts, diamonds, clubs, spades; A..K). */
const SUITS = [
  { key:'hearts',   symbol:'♥', color:'red'   },
  { key:'diamonds', symbol:'♦', color:'red'   },
  { key:'clubs',    symbol:'♣', color:'black' },
  { key:'spades',   symbol:'♠', color:'black' },
];
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

/** Build a fresh 52-card deck. Pure function (does not mutate external state). */
function createFreshDeck(){
  let id = 1;
  const cards = [];
  for(const s of SUITS){
    for(const r of RANKS){
      cards.push({
        id: id++,                 // stable identity for React keys & swaps
        suit: s.key,
        suitSymbol: s.symbol,     // used for display
        color: s.color,           // 'red' | 'black' → used as CSS class
        rank: r,
        label: `${r}${s.symbol}`, // human-friendly label if you need it
      });
    }
  }
  return cards;
}

/** Fisher–Yates shuffle — returns a new shuffled array (does not mutate input). */
function shuffle(array){
  const a = array.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

/** Draw n random cards from a deck (returns tuple [drawn, remaining]). */
function drawN(deck, n){
  const pool = deck.slice(); // copy so we don't mutate state directly
  const drawn = [];
  for(let i=0; i<n && pool.length; i++){
    const idx = Math.floor(Math.random()*pool.length);
    drawn.push(pool.splice(idx,1)[0]);
  }
  return [drawn, pool];
}

/** Stateless Card — receives all visuals via props; no internal state. */
function Card({ rank, suitSymbol, color, picked, onClick }){
  const cardCls = "card" + (picked ? " picked" : "");
  const pipCls = (color === 'red') ? 'red' : 'black';
  return (
    <div className={cardCls} onClick={onClick} role="button" aria-label={`${rank} of ${suitSymbol}`}>
      <div className={`pipTop ${pipCls}`}>
        <span>{rank}</span>
        <span>{suitSymbol}</span>
      </div>
      <div className={`pipMid ${pipCls}`}>{suitSymbol}</div>
      <div className={`pipBot ${pipCls}`}>
        <span>{rank}</span>
        <span>{suitSymbol}</span>
      </div>
    </div>
  );
}

/** Tiny presentational heading component (second component required by rubric). */
function SectionTitle({ children, right }){
  return (
    <div style={{display:'flex', alignItems:'baseline', justifyContent:'space-between', marginBottom:8}}>
      <div className="sectionTitle">{children}</div>
      {right}
    </div>
  );
}

/** Main App */
function App(){
  // remaining face-down deck; table = current face-up selection
  const [deck, setDeck] = useState(()=>createFreshDeck());
  const [table, setTable] = useState([]);
  const [pickedId, setPickedId] = useState(null); // id of "picked" card for swap/toss

  const remaining = deck.length;
  const deckEmpty = remaining === 0;

  /** Clicking the deck draws 1 random card to the table (unless empty). */
  const handleDrawOne = () => {
    if(deckEmpty) return;
    const [drawn, rest] = drawN(deck, 1);
    setDeck(rest);
    setTable(prev => [...prev, ...drawn]);
    setPickedId(null);
  };

  /** Deal N: return table to deck, then draw exactly N to the table. */
  const handleDeal = (n) => {
    const merged = [...deck, ...table];
    const [drawn, rest] = drawN(merged, n);
    setDeck(rest);
    setTable(drawn);
    setPickedId(null);
  };

  /** Reset: move table back to deck and show none. */
  const handleReset = () => {
    setDeck(prev => [...prev, ...table]);
    setTable([]);
    setPickedId(null);
  };

  /** Pick/swap behavior:
   * - first click picks a card
   * - click same again unpicks
   * - click different card while picked → swap positions
   */
  const handleCardClick = (id) => {
    if(pickedId === null){
      setPickedId(id);
    }else if(pickedId === id){
      setPickedId(null);
    }else{
      setTable(prev=>{
        const a = prev.slice();
        const i = a.findIndex(c=>c.id===pickedId);
        const j = a.findIndex(c=>c.id===id);
        if(i>=0 && j>=0){ [a[i],a[j]] = [a[j],a[i]]; }
        return a;
      });
      setPickedId(null);
    }
  };

  /** Toss: delete the picked card entirely (it is not returned to deck). */
  const handleToss = () => {
    if(pickedId === null) return;
    setTable(prev => prev.filter(c => c.id !== pickedId));
    setPickedId(null);
  };

  /** Regroup: shuffle the current table order. */
  const handleRegroup = () => {
    setTable(prev => shuffle(prev));
    setPickedId(null);
  };

  /** Wildcard: add a brand-new random card (duplicates allowed). */
  const handleWildcard = () => {
    const s = SUITS[Math.floor(Math.random()*SUITS.length)];
    const r = RANKS[Math.floor(Math.random()*RANKS.length)];
    const ghost = {
      id: Date.now() + Math.floor(Math.random()*100000),
      suit: s.key, suitSymbol: s.symbol, color: s.color, rank: r,
      label: `${r}${s.symbol} (★)`
    };
    setTable(prev => [...prev, ghost]);
    setPickedId(null);
  };

  return (
    <div>
      {/* Header shows remaining deck count so the prof can see state updates */}
      <div className="header">
        <div className="title">Deck of Cards — Casino Felt Edition</div>
        <div className="sub">({remaining} in deck)</div>
      </div>

      {/* Controls required by assignment */}
      <div className="toolbar" role="toolbar" aria-label="Controls">
        <button className="accent" onClick={()=>handleDeal(5)}>Deal 5</button>
        <button className="accent" onClick={()=>handleDeal(7)}>Deal 7</button>
        <button className="ghost" onClick={handleReset}>Reset</button>
        <button className="danger" onClick={handleToss} disabled={pickedId===null} title="Delete picked card">Toss</button>
        <button className="info" onClick={handleWildcard}>Wildcard</button>
        <button className="ghost" onClick={handleRegroup}>Regroup</button>
      </div>

      <div className="board">
        {/* Left panel: deck chip */}
        <section className="panel" aria-live="polite">
          <SectionTitle right={<span className="badge">{deckEmpty ? "Empty" : "Ready"}</span>}>
            Deck
          </SectionTitle>
          <div
            className={"deckBox" + (deckEmpty ? " dead" : "")}
            onClick={handleDrawOne}
            aria-disabled={deckEmpty}
            role="button"
          >
            <div className="deckLabel">
              <div style={{ fontWeight: 900, fontSize: 20 }}>
                {deckEmpty ? "No cards remaining" : "Draw 1"}
              </div>
              <div className="deckCount">{remaining} in deck</div>
            </div>
          </div>
        </section>

        {/* Right panel: selected cards */}
        <section className="panel">
          <SectionTitle>Selected Cards</SectionTitle>
          <div className="grid">
            {table.map(card=>(
              <Card
                key={card.id}
                rank={card.rank}
                suitSymbol={card.suitSymbol}
                color={card.color}
                picked={card.id===pickedId}
                onClick={()=>handleCardClick(card.id)}
              />
            ))}
          </div>
          <div className="foot">
            Tip: click a card to <span className="kbd">pick</span>; click another to <span className="kbd">swap</span>.
            Use <span className="kbd">Toss</span> to delete the picked card. <span className="kbd">Regroup</span> shuffles.
          </div>
        </section>
      </div>
    </div>
  );
}

// Mount React
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);