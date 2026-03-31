import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

const rawVocab = [
  { id: 1, verb: "zufrieden sein", preps: ["mit"] },
  { id: 2, verb: "sich konzentrieren", preps: ["auf"] },
  { id: 3, verb: "warten", preps: ["auf"] },
  { id: 4, verb: "träumen", preps: ["von"] },
  { id: 5, verb: "erzählen", preps: ["von"] },
  { id: 6, verb: "sich kümmern", preps: ["um"] },
  { id: 7, verb: "sich interessieren", preps: ["für"] },
  { id: 8, verb: "sich freuen", preps: ["auf", "über"] },
  { id: 9, verb: "sich ärgern", preps: ["über"] },
  { id: 10, verb: "achten", preps: ["auf"] },
  { id: 11, verb: "Lust haben", preps: ["auf"] },
  { id: 12, verb: "Angst haben", preps: ["vor"] },
  { id: 13, verb: "enttäuscht sein", preps: ["von"] },
  { id: 14, verb: "sprechen", preps: ["mit", "über"] },
  { id: 15, verb: "sich erinnern", preps: ["an"] }
];

const allPreps = ["mit", "auf", "von", "um", "für", "über", "vor", "an"];

function shuffleArray(array) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function App() {
  const [deck, setDeck] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedCorrect, setSelectedCorrect] = useState([]);
  const [wrongGuesses, setWrongGuesses] = useState([]);
  const [score, setScore] = useState(0);
  const [hasGuessedWrong, setHasGuessedWrong] = useState(false);
  const [gameState, setGameState] = useState('start');
  const [initials, setInitials] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    try {
      const q = query(collection(db, 'leaderboard'), orderBy('score', 'desc'), limit(10));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const scores = [];
        snapshot.forEach((doc) => {
          scores.push({ id: doc.id, ...doc.data() });
        });
        setLeaderboard(scores);
      }, (error) => {
        console.error("Error cargando leaderboard de Firebase:", error);
      });
      return () => unsubscribe();
    } catch (e) {
      console.error("Configuración de Firebase incompleta:", e);
    }
  }, []);

  const startGame = () => {
    setDeck(shuffleArray(rawVocab));
    setCurrentIndex(0);
    setScore(0);
    setInitials('');
    resetCardState();
    setGameState('playing');
  };

  const resetCardState = () => {
    setSelectedCorrect([]);
    setWrongGuesses([]);
    setHasGuessedWrong(false);
  };

  const currentCard = deck[currentIndex];
  const isCardComplete = currentCard && selectedCorrect.length === currentCard.preps.length;

  const handlePrepClick = (prep) => {
    if (isCardComplete || gameState !== 'playing') return;

    if (currentCard.preps.includes(prep)) {
      if (!selectedCorrect.includes(prep)) {
        const newCorrect = [...selectedCorrect, prep];
        setSelectedCorrect(newCorrect);
        
        if (newCorrect.length === currentCard.preps.length) {
          if (!hasGuessedWrong) setScore(prev => prev + 1);
          setTimeout(() => handleNextCard(), 1500);
        }
      }
    } else {
      if (!wrongGuesses.includes(prep)) {
        setWrongGuesses([...wrongGuesses, prep]);
        setHasGuessedWrong(true);
      }
    }
  };

  const handleNextCard = () => {
    if (currentIndex < deck.length - 1) {
      setCurrentIndex(prev => prev + 1);
      resetCardState();
    } else {
      setGameState('finished');
    }
  };

  const getPrepStyles = (prep) => {
    if (selectedCorrect.includes(prep)) {
      return "bg-green-400 text-white scale-105 shadow-md rotate-0 cursor-default ring-4 ring-green-200";
    }
    if (wrongGuesses.includes(prep)) {
      return "bg-red-400 text-white scale-95 opacity-50 rotate-2 cursor-default";
    }
    return "bg-yellow-300 text-gray-800 hover:scale-110 hover:shadow-xl hover:-rotate-2 cursor-pointer transition-all duration-200 shadow-md";
  };

  const handleSaveScore = async () => {
    if (!initials.trim() || isSaving) return;
    
    const newEntry = {
      initials: initials.trim().toUpperCase().slice(0, 3),
      score: score,
      date: new Date().toISOString()
    };
    
    setIsSaving(true);
    try {
      await addDoc(collection(db, 'leaderboard'), newEntry);
      setGameState('ranking');
    } catch (e) {
      console.error("Error al guardar en Firebase:", e);
      alert("Error al guardar. ¿Has configurado tus credenciales en src/firebase.js?");
      // Mostramos el ranking de todos modos
      setGameState('ranking');
    } finally {
      setIsSaving(false);
    }
  };

  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="max-w-md text-center space-y-6">
          <h1 className="text-4xl font-bold text-slate-800 tracking-tight">Verben mit Präpositionen</h1>
          <p className="text-lg text-slate-600">Lerne die Vokabeln von deinem Spiegel!</p>
          <div className="flex flex-col space-y-4 pt-4">
            <button 
              onClick={startGame}
              className="px-8 py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-full font-bold text-lg shadow-lg transition-transform hover:scale-105"
            >
              Spiel Starten
            </button>
            <button 
              onClick={() => setGameState('ranking')}
              className="px-8 py-3 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-full font-bold shadow-sm transition-transform hover:scale-105"
            >
              Ranking Global
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameState === 'finished') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-sm w-full text-center space-y-6">
          <h2 className="text-3xl font-bold text-slate-800">Fertig! 🎉</h2>
          <p className="text-xl text-slate-600">Dein Resultado:</p>
          <div className="text-6xl font-black text-blue-500">
            {score} <span className="text-3xl text-slate-400">/ {deck.length}</span>
          </div>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-4">
            <label className="block text-sm font-bold text-slate-700 mb-2">Trage deine Initialen ein:</label>
            <div className="flex space-x-2">
              <input 
                type="text" 
                maxLength={3}
                value={initials}
                onChange={(e) => setInitials(e.target.value.toUpperCase())}
                placeholder="AAA"
                className="flex-1 w-full text-center text-2xl font-bold p-3 border-2 border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none uppercase"
              />
              <button 
                onClick={handleSaveScore}
                disabled={!initials.trim() || isSaving}
                className="px-6 bg-green-500 hover:bg-green-600 disabled:bg-slate-300 text-white rounded-lg font-bold shadow-md transition-colors whitespace-nowrap"
              >
                {isSaving ? '...' : 'Subir'}
              </button>
            </div>
          </div>

          <button 
            onClick={startGame}
            className="w-full py-4 mt-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl font-bold text-lg shadow-md transition-colors"
          >
            Jugar de nuevo
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'ranking') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center space-y-6">
          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
            🌍 Global Top 10
          </h2>
          
          <div className="bg-slate-50 rounded-xl overflow-hidden border border-slate-100 shadow-inner min-h-[300px]">
            {leaderboard.length === 0 ? (
              <div className="flex items-center justify-center h-full p-8 text-slate-400 italic text-sm">
                Sin puntuaciones o falta configurar Firebase.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {leaderboard.map((entry, idx) => (
                  <div key={idx} className="flex justify-between items-center p-4 py-3 hover:bg-white transition-colors">
                    <div className="flex items-center space-x-4">
                      <span className={`font-bold w-6 text-left ${idx === 0 ? 'text-yellow-500 text-xl' : idx === 1 ? 'text-slate-400 text-lg' : idx === 2 ? 'text-orange-400 text-lg' : 'text-slate-500'}`}>
                        {idx + 1}.
                      </span>
                      <span className="text-xl font-black tracking-widest text-slate-800">
                        {entry.initials}
                      </span>
                    </div>
                    <div className="font-bold text-blue-500 text-xl">
                      {entry.score} <span className="text-sm text-slate-400 font-normal pt-1">Pts</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col space-y-3 pt-4">
            <button 
              onClick={startGame}
              className="w-full py-4 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-bold text-lg shadow-md transition-colors"
            >
              Neues Spiel starten
            </button>
            <button 
              onClick={() => setGameState('start')}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold shadow-sm transition-colors"
            >
              Zurück zum Menü
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Play Area
  return (
    <div className="min-h-screen bg-[#f1f5f9] flex flex-col items-center py-10 px-4 font-sans selection:bg-pink-200">
      
      {/* Header Info */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-8 bg-white p-4 rounded-2xl shadow-sm">
        <div className="text-slate-500 font-semibold tracking-wide">
          Karte {currentIndex + 1} von {deck.length}
        </div>
        <div className="text-lg font-bold text-slate-700 bg-slate-100 px-4 py-1 rounded-full">
          Score: <span className="text-blue-500">{score}</span>
        </div>
      </div>

      <div className="flex-1 w-full max-w-2xl flex flex-col items-center">
        <div className="relative mb-16">
          <div className="w-56 h-56 md:w-64 md:h-64 bg-pink-400 shadow-[2px_6px_10px_rgba(0,0,0,0.15)] transform -rotate-2 flex flex-col items-center justify-center p-6 text-center transition-all">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">
              {currentCard?.verb}
            </h2>
          </div>
          
          {currentCard?.preps.length > 1 && (
            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white text-sm font-bold px-4 py-2 rounded-full shadow-md animate-bounce whitespace-nowrap">
              Finde {currentCard.preps.length} Präpositionen!
            </div>
          )}
        </div>

        <div className="h-8 mb-4">
          {isCardComplete && (
            <p className="text-green-600 font-bold text-xl animate-pulse">
              Richtig! Weiter geht's...
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 md:grid-cols-4 gap-4 md:gap-6 w-full max-w-lg">
          {allPreps.map((prep, i) => {
            const randomRotation = ["-rotate-3", "-rotate-1", "rotate-2", "rotate-3"][i % 4];
            
            return (
              <button
                key={prep}
                onClick={() => handlePrepClick(prep)}
                disabled={isCardComplete}
                className={`w-24 h-24 md:w-28 md:h-28 flex items-center justify-center text-xl md:text-2xl font-bold rounded-sm ${randomRotation} ${getPrepStyles(prep)}`}
              >
                {prep}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-20 mt-8">
        {isCardComplete && (
          <button 
            onClick={handleNextCard}
            className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-full font-bold text-lg shadow-lg transition-transform hover:scale-105"
          >
            Nächste Karte
          </button>
        )}
      </div>

    </div>
  );
}