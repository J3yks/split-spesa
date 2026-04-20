import React, { useState, useMemo } from 'react';

const PARTICIPANTS = ['B', 'G', 'J', 'Z'];

const ExpenseSplitter = () => {
  const [items, setItems] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const [globalDiscount, setGlobalDiscount] = useState(''); // Stato come stringa per evitare lo 0 iniziale

  const [cost, setCost] = useState('');
  const [itemDiscount, setItemDiscount] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState(PARTICIPANTS);

  // Calcoli logici
  const runningTotal = useMemo(() => {
    return items.reduce((acc, item) => acc + (item.cost - item.discount), 0);
  }, [items]);

  const lastItem = items.length > 0 ? items[items.length - 1] : null;

  const handleAddItem = (e) => {
    e.preventDefault();
    const c = parseFloat(cost.replace(',', '.')) || 0;
    const d = parseFloat(itemDiscount.replace(',', '.')) || 0;
    
    if (c > 0 && selectedParticipants.length > 0) {
      setItems([...items, { 
        cost: c, 
        discount: d, 
        participants: [...selectedParticipants],
        id: Date.now() 
      }]);
      setCost('');
      setItemDiscount('');
    }
  };

  const handleDeleteLast = () => {
    setItems(prev => prev.slice(0, -1));
  };

  const personTotals = useMemo(() => {
    const totals = { J: 0, B: 0, G: 0, Z: 0 };
    items.forEach(item => {
      const netItemPrice = item.cost - item.discount;
      const share = netItemPrice / item.participants.length;
      item.participants.forEach(p => {
        totals[p] += share;
      });
    });
    return totals;
  }, [items]);

  const numericGlobalDiscount = parseFloat(globalDiscount) || 0;
  const finalTotal = Math.max(0, runningTotal - numericGlobalDiscount);

  const handleNumericChange = (setter) => (e) => {
    // Prende il valore e sostituisce la virgola col punto
    let value = e.target.value.replace(',', '.');
    
    // Questa Regex dice: accetta solo numeri e al massimo un punto decimale
    if (/^[0-9]*\.?[0-9]*$/.test(value)) {
      setter(value);
    }
  };

  return (
    <div className="app-container">
      <style>{`
        .app-container { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; background: #f0f2f5; min-height: 100vh; color: #1c1e21; }
        .card { background: white; border-radius: 20px; padding: 20px; box-shadow: 0 8px 24px rgba(0,0,0,0.08); margin-bottom: 20px; }
        .header-card { background: linear-gradient(135deg, #2563eb, #1d4ed8); color: white; text-align: center; padding: 30px; border-radius: 24px; }
        .total-label { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1.5px; opacity: 0.8; margin-bottom: 8px; font-weight: 700; }
        .total-amount { font-size: 3rem; font-weight: 900; margin: 0; letter-spacing: -1px; }
        .last-item-detail { font-size: 0.85rem; margin-top: 15px; background: rgba(255,255,255,0.15); padding: 8px 16px; border-radius: 30px; display: inline-block; border: 1px solid rgba(255,255,255,0.2); }
        
        .input-group { margin-bottom: 20px; }
        label { display: block; font-size: 0.9rem; font-weight: 700; color: #4b5563; margin-bottom: 8px; }
        input { width: 100%; padding: 14px; border: 2px solid #e5e7eb; border-radius: 12px; font-size: 1.1rem; box-sizing: border-box; transition: all 0.2s; -webkit-appearance: none; }
        input:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1); }
        
        .checkbox-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 8px; }
        .check-item { cursor: pointer; text-align: center; padding: 15px 5px; border-radius: 14px; border: 2px solid #e5e7eb; font-weight: 800; font-size: 1.2rem; transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1); background: #f9fafb; color: #9ca3af; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .check-item.active { background: #eff6ff; color: #2563eb; border-color: #2563eb; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15); }
        .check-item.active::after { content: "✓"; position: absolute; top: -8px; right: -8px; background: #2563eb; color: white; width: 20px; height: 20px; border-radius: 50%; font-size: 0.7rem; display: flex; align-items: center; justify-content: center; border: 2px solid white; }
        .check-item input { display: none; }

        .btn { width: 100%; padding: 18px; border: none; border-radius: 16px; font-size: 1.1rem; font-weight: 800; cursor: pointer; transition: all 0.2s; margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .btn:active { transform: scale(0.96); }
        .btn-primary { background: #10b981; color: white; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3); }
        .btn-secondary { background: #fee2e2; color: #ef4444; padding: 12px; font-size: 0.9rem; }
        .btn-finish { background: #1f2937; color: white; margin-top: 15px; }
        
        .summary-table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
        .summary-table td { padding: 15px; background: #f8fafc; }
        .summary-table td:first-child { border-radius: 12px 0 0 12px; }
        .summary-table td:last-child { border-radius: 0 12px 12px 0; }

        .history-list { margin-top: 30px; border-top: 2px dashed #e5e7eb; pt: 20px; }
        .history-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #eee; font-size: 0.9rem; }
        .history-participants { font-size: 0.7rem; color: #666; background: #eee; padding: 2px 6px; border-radius: 4px; margin-left: 8px; }
      `}</style>

      {/* HEADER */}
      <div className="card header-card">
        <div className="total-label">Totale Spesa Parziale</div>
        <h1 className="total-amount">€ {runningTotal.toFixed(2)}</h1>
        {lastItem && (
          <div className="last-item-detail">
            Ultimo: €{lastItem.cost.toFixed(2)} {lastItem.discount > 0 ? `(-€${lastItem.discount.toFixed(2)})` : ''} per {lastItem.participants.join(', ')}
          </div>
        )}
      </div>

      {!isFinished ? (
        <div className="card">
          <div className="input-group">
            <label>Costo Articolo (€)</label>
            <input 
              type="text"           
              inputMode="decimal"   
              value={cost} 
              onChange={handleNumericChange(setCost)}
              placeholder="0.00"
            />
          </div>
          
          <div className="input-group">
            <label>Sconto dedicato (€)</label>
            <input 
            type="text"
            inputMode="decimal"
            value={itemDiscount} 
            onChange={handleNumericChange(setItemDiscount)}
            placeholder="0.00"
            />
          </div>

          <div className="input-group">
            <label>Chi partecipa?</label>
            <div className="checkbox-grid">
              {PARTICIPANTS.map(p => (
                <label key={p} className={`check-item ${selectedParticipants.includes(p) ? 'active' : ''}`}>
                  <input 
                    type="checkbox" 
                    checked={selectedParticipants.includes(p)}
                    onChange={() => {
                      setSelectedParticipants(prev => 
                        prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
                      );
                    }}
                  />
                  {p}
                </label>
              ))}
            </div>
          </div>

          <button onClick={handleAddItem} className="btn btn-primary">
            AGGIUNGI ARTICOLO
          </button>

          {items.length > 0 && (
            <button onClick={handleDeleteLast} className="btn btn-secondary">
              ✕ ANNULLA ULTIMO ARTICOLO
            </button>
          )}

          <button onClick={() => setIsFinished(true)} className="btn btn-finish">
            TERMINA SPESA
          </button>
        </div>
      ) : (
        <div className="card">
          <h2 style={{marginTop: 0, fontSize: '1.5rem'}}>Riepilogo Finale</h2>
          
          <div className="input-group">
            <label>Sconto Totale Scontrino (€)</label>
            <input 
              type="text"
              inputMode="decimal"
              value={globalDiscount} 
              onChange={handleNumericChange(setGlobalDiscount)}
              placeholder="0.00"
              style={{fontSize: '1.5rem', fontWeight: 'bold', border: '2px solid #2563eb', color: '#2563eb'}}
            />
          </div>

          <table className="summary-table">
            <thead>
              <tr style={{fontSize: '0.75rem', color: '#999', textTransform: 'uppercase'}}>
                <th style={{textAlign: 'left', paddingLeft: '15px'}}>Chi</th>
                <th style={{textAlign: 'left'}}>Lordo</th>
                <th style={{textAlign: 'right', paddingRight: '15px'}}>Netto</th>
              </tr>
            </thead>
            <tbody>
              {PARTICIPANTS.map(p => {
                const ratio = runningTotal > 0 ? personTotals[p] / runningTotal : 0;
                const discountedShare = ratio * finalTotal;
                return (
                  <tr key={p}>
                    <td style={{fontWeight: '800', fontSize: '1.2rem'}}>{p}</td>
                    <td style={{color: '#666'}}>€ {personTotals[p].toFixed(2)}</td>
                    <td style={{textAlign: 'right', fontWeight: '900', color: '#10b981', fontSize: '1.2rem'}}>€ {discountedShare.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div style={{marginTop: '20px', padding: '20px', background: '#f0f9ff', borderRadius: '16px', textAlign: 'center', border: '2px solid #bae6fd'}}>
            <div className="total-label" style={{color: '#0369a1'}}>Totale Netto Scontrino</div>
            <div style={{fontSize: '2.2rem', fontWeight: '900', color: '#0c4a6e'}}>€ {finalTotal.toFixed(2)}</div>
          </div>

          <button 
            onClick={() => { setIsFinished(false); setItems([]); setGlobalDiscount(''); }}
            className="btn" 
            style={{background: '#fee2e2', color: '#ef4444', marginTop: '20px', fontSize: '0.9rem'}}
          >
            NUOVA SPESA (RESETTA TUTTO)
          </button>

          {/* STORICO ARTICOLI */}
          <div className="history-list">
            <h3 style={{fontSize: '0.9rem', color: '#999', textTransform: 'uppercase', marginBottom: '15px'}}>Dettaglio Articoli Inseriti</h3>
            {items.map((item, idx) => (
              <div key={item.id} className="history-item">
                <div>
                  <span style={{fontWeight: 'bold'}}>Art. {idx + 1}: € {item.cost.toFixed(2)}</span>
                  {item.discount > 0 && <span style={{color: '#ef4444', marginLeft: '5px'}}>(-€{item.discount.toFixed(2)})</span>}
                  <span className="history-participants">{item.participants.join(', ')}</span>
                </div>
                <div style={{fontWeight: '600'}}>€ {(item.cost - item.discount).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseSplitter;