
import React from 'react';
import SuikaGame from './components/SuikaGame';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-orange-50 flex flex-col items-center justify-center p-4">
      <header className="mb-4 text-center">
        <h1 className="text-4xl font-bold text-orange-600 drop-shadow-sm">🍉 Suika Synthesize</h1>
        <p className="text-orange-400 font-medium">Merge fruits to get the Big Watermelon!</p>
      </header>
      
      <main className="relative bg-white rounded-3xl shadow-2xl overflow-hidden border-8 border-orange-200">
        <SuikaGame />
      </main>

      <footer className="mt-6 text-orange-300 text-sm">
        Use Mouse or Touch to move and click to drop!
      </footer>
    </div>
  );
};

export default App;
