import React, { useState } from 'react';
import ItemKeyView from './ItemKeyView';
import ItemAnalysisReport from './ItemAnalysisReport';

interface TeacherDashboardProps {
  onLogout: () => void;
}

type TeacherView = 'itemKey' | 'analysisReport';

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ onLogout }) => {
  const [activeView, setActiveView] = useState<TeacherView>('itemKey');

  const navButtonClasses = (view: TeacherView) =>
    `font-bold py-2 px-5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900`;

  const activeClasses = 'bg-sky-600 text-white focus:ring-sky-500';
  const inactiveClasses = 'bg-slate-700 hover:bg-slate-600 text-slate-300 focus:ring-slate-500';

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans">
      <main className="w-full max-w-4xl mx-auto">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 border-b border-slate-700 pb-4 gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300">
              Teacher Dashboard
            </h1>
            <p className="text-slate-400 mt-1">{activeView === 'itemKey' ? 'View Item Answer Key' : 'Conduct Item Analysis'}</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
             <div className="bg-slate-800 p-1 rounded-lg flex gap-1">
                <button onClick={() => setActiveView('itemKey')} className={`${navButtonClasses('itemKey')} ${activeView === 'itemKey' ? activeClasses : inactiveClasses}`}>
                    Item Key
                </button>
                <button onClick={() => setActiveView('analysisReport')} className={`${navButtonClasses('analysisReport')} ${activeView === 'analysisReport' ? activeClasses : inactiveClasses}`}>
                    Conduct Analysis
                </button>
             </div>
            <button
              onClick={onLogout}
              className="bg-slate-700 hover:bg-red-500/80 text-white font-bold py-2 px-5 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              Log Out
            </button>
          </div>
        </header>

        {activeView === 'itemKey' && <ItemKeyView />}
        {activeView === 'analysisReport' && <ItemAnalysisReport />}
        
      </main>
    </div>
  );
};

export default TeacherDashboard;
