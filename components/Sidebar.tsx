import React from 'react';

interface SidebarProps {
  inventory: string[];
  quest: string;
}

const SidebarIcon: React.FC<{ path: string }> = ({ path }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
);

export const Sidebar: React.FC<SidebarProps> = ({ inventory, quest }) => {
  return (
    <aside className="w-full md:w-80 lg:w-96 bg-slate-900 p-6 flex-shrink-0 animate-slide-in-right shadow-lg md:h-full md:overflow-y-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold font-serif-display text-amber-400 border-b-2 border-amber-400/30 pb-2 mb-4 flex items-center">
          <SidebarIcon path="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          当前任务
        </h2>
        <p className="text-slate-300 italic">{quest || '你的冒险才刚刚开始...'}</p>
      </div>

      <div>
        <h2 className="text-2xl font-bold font-serif-display text-amber-400 border-b-2 border-amber-400/30 pb-2 mb-4 flex items-center">
          <SidebarIcon path="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
          物品栏
        </h2>
        {inventory.length > 0 ? (
          <ul className="space-y-2">
            {inventory.map((item, index) => (
              <li key={index} className="bg-slate-800/50 p-3 rounded-md text-slate-300 shadow-sm">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-slate-400 italic">你的口袋空空如也。</p>
        )}
      </div>
    </aside>
  );
};