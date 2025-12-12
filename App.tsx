import React, { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import Scene from './components/Scene';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.TREE_SHAPE);
  const isTree = appState === AppState.TREE_SHAPE;

  const toggleState = () => {
    setAppState(prev => prev === AppState.TREE_SHAPE ? AppState.SCATTERED : AppState.TREE_SHAPE);
  };

  return (
    <div className="relative w-full h-full bg-black">
      
      {/* Canvas Layer */}
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: false, stencil: false, alpha: false }}>
        <color attach="background" args={['#000504']} />
        <Suspense fallback={null}>
          <Scene isTree={isTree} />
        </Suspense>
      </Canvas>
      <Loader />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8 md:p-16">
        
        {/* Header */}
        <header className="flex flex-col items-center md:items-start space-y-2 animate-fade-in">
          <h2 className="text-gold-500 font-cinzel text-xs tracking-[0.3em] uppercase opacity-80" style={{ color: '#E6BE8A' }}>
            Arix Signature Collection
          </h2>
          <h1 className="text-4xl md:text-6xl font-playfair text-white font-bold leading-tight drop-shadow-lg">
            The Interactive <br/>
            <span className="italic text-gold-400" style={{ color: '#FFD700' }}>Christmas Tree</span>
          </h1>
        </header>

        {/* Footer Controls */}
        <footer className="flex flex-col md:flex-row items-center justify-between w-full">
            <div className="text-white/40 text-sm font-cinzel tracking-wider mb-6 md:mb-0">
                DRAG TO ROTATE • SCROLL TO ZOOM
            </div>

            <button 
                onClick={toggleState}
                className="pointer-events-auto group relative px-8 py-3 overflow-hidden border border-[#E6BE8A]/30 bg-[#002a1e]/40 backdrop-blur-md transition-all duration-500 hover:border-[#FFD700] hover:bg-[#0f5c45]/60"
            >
                {/* Button Content */}
                <div className="relative z-10 flex items-center space-x-3">
                    <span className="text-[#FFD700] font-cinzel font-bold tracking-widest text-sm">
                        {isTree ? 'SCATTER ESSENCE' : 'GATHER SPIRIT'}
                    </span>
                </div>
                
                {/* Hover Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFD700]/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
            </button>
        </footer>
      </div>

      {/* Custom Styles Injection for Fonts */}
      <style>{`
        .font-cinzel { font-family: 'Cinzel', serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
            animation: fadeIn 1.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;