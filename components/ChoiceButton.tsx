
import React from 'react';

interface ChoiceButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const ChoiceButton: React.FC<ChoiceButtonProps> = ({ children, ...props }) => {
  return (
    <button
      {...props}
      className="w-full text-left p-4 bg-slate-700/50 border border-slate-600 rounded-lg hover:bg-amber-500/20 hover:border-amber-400 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed group"
    >
      <p className="text-slate-300 group-hover:text-amber-200">{children}</p>
    </button>
  );
};
