import React, { useState, useMemo } from 'react';

const PARTICIPANTS = ['J', 'B', 'G', 'Z'];

const ExpenseSplitter = () => {
  // Stati per la lista articoli e UI
  const [items, setItems] = useState([]);
  const [isFinished, setIsFinished] = useState(false);
  const [globalDiscount, setGlobalDiscount] = useState(0);

  // Stati per il form inserimento
  const [cost, setCost] = useState('');
  const [itemDiscount, setItemDiscount] = useState('');
  const [selectedParticipants, setSelectedParticipants] = useState(PARTICIPANTS);

  // Calcolo Totale Progressivo (Somma di tutti i netti degli articoli)
  const runningTotal = useMemo(() => {
    return items.reduce((acc, item) => acc + (item.cost - item.discount), 0);
  }, [items]);

  // Gestione aggiunta articolo
  const handleAddItem = (e) => {
    e.preventDefault();
    const c = parseFloat(cost) || 0;
    const d = parseFloat(itemDiscount) || 0;
    
    if (c > 0 && selectedParticipants.length > 0) {
      setItems([...items, { cost: c, discount: d, participants: [...selectedParticipants] }]);
      // Reset form
      setCost('');
      setItemDiscount('');
    }
  };

  // Calcolo ripartizione per persona (Prima dello sconto globale)
  const calculatePersonTotals = () => {
    const totals = { J: 0, B: 0, G: 0, Z: 0 };
    items.forEach(item => {
      const netPrice = item.cost - item.itemDiscount; // Errore corretto sotto
      const share = (item.cost - item.discount) / item.participants.length;
      item.participants.forEach(p => {
        totals[p] += share;
      });
    });
    return totals;
  };

  const personTotals = calculatePersonTotals();
  const finalTotal = Math.max(0, runningTotal - globalDiscount);

  return (
    <div className="max-w-md mx-auto p-6 bg-gray-50 min-h-screen font-sans">
      <h1 className="text-2xl font-bold mb-6 text-center text-blue-600">Split Spesa</h1>

      {/* HEADER: Totale Progressivo */}
      <div className="bg-blue-600 text-white p-4 rounded-xl shadow-lg mb-6 text-center">
        <p className="text-sm uppercase tracking-wide opacity-80">Totale Progressivo</p>
        <p className="text-4xl font-black">€ {runningTotal.toFixed(2)}</p>
      </div>

      {!isFinished ? (
        <div className="space-y-4 bg-white p-4 rounded-lg shadow">
          {/* Form Inserimento */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Costo Articolo (€)</label>
            <input 
              type="number" 
              value={cost} 
              onChange={(e) => setCost(e.target.value)}
              className="w-full border rounded p-2 mt-1"
              placeholder="0.00"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Sconto Articolo (€)</label>
            <input 
              type="number" 
              value={itemDiscount} 
              onChange={(e) => setItemDiscount(e.target.value)}
              className="w-full border rounded p-2 mt-1"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Partecipanti</label>
            <div className="flex justify-between">
              {PARTICIPANTS.map(p => (
                <label key={p} className="flex items-center space-x-1 bg-gray-100 p-2 rounded cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={selectedParticipants.includes(p)}
                    onChange={() => {
                      setSelectedParticipants(prev => 
                        prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]
                      );
                    }}
                  />
                  <span className="font-bold">{p}</span>
                </label>
              ))}
            </div>
          </div>

          <button 
            onClick={handleAddItem}
            className="w-full bg-green-500 text-white font-bold py-3 rounded-lg hover:bg-green-600 transition"
          >
            AGGIUNGI ARTICOLO
          </button>

          <button 
            onClick={() => setIsFinished(true)}
            className="w-full bg-gray-800 text-white font-bold py-2 rounded-lg mt-4 opacity-80"
          >
            FINE SPESA
          </button>
        </div>
      ) : (
        /* VISTA RIEPILOGO FINALE */
        <div className="space-y-6 bg-white p-6 rounded-lg shadow-xl animate-in fade-in">
          <h2 className="text-xl font-bold border-b pb-2">Riepilogo Finale</h2>
          
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-600 uppercase">Sconto Totale Scontrino (€)</label>
            <input 
              type="number" 
              value={globalDiscount} 
              onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
              className="w-full border-2 border-blue-200 rounded p-3 text-lg"
              placeholder="Es. 5.00"
            />
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-lg font-bold mb-3">Quote Ripartite:</p>
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500">
                  <th>CHI</th>
                  <th>LORDO</th>
                  <th className="text-right text-blue-600">NETTO</th>
                </tr>
              </thead>
              <tbody>
                {PARTICIPANTS.map(p => {
                  // Logica Proporzionale: (Totale Persona / Totale Lordo) * Totale Netto
                  const ratio = runningTotal > 0 ? personTotals[p] / runningTotal : 0;
                  const discountedShare = ratio * finalTotal;
                  
                  return (
                    <tr key={p} className="border-t">
                      <td className="py-2 font-bold">{p}</td>
                      <td className="py-2 text-gray-500">€ {personTotals[p].toFixed(2)}</td>
                      <td className="py-2 text-right font-black text-green-600">€ {discountedShare.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t pt-4 text-center">
            <p className="text-gray-600">Totale Finale Post Sconto</p>
            <p className="text-3xl font-black text-blue-700">€ {finalTotal.toFixed(2)}</p>
          </div>

          <button 
            onClick={() => { setIsFinished(false); setItems([]); setGlobalDiscount(0); }}
            className="w-full text-red-500 text-sm font-medium underline"
          >
            Nuova Spesa (Resetta tutto)
          </button>
        </div>
      )}
    </div>
  );
};

export default ExpenseSplitter;