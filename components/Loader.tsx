
import React from 'react';

export const ImageLoader: React.FC = () => (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-900 animate-pulse">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    </div>
);

export const TextLoader: React.FC = () => (
    <div className="space-y-4 animate-pulse">
        <div className="h-6 bg-slate-700 rounded w-3/4"></div>
        <div className="h-6 bg-slate-700 rounded"></div>
        <div className="h-6 bg-slate-700 rounded w-5/6"></div>
        <div className="h-6 bg-slate-700 rounded w-1/2"></div>
    </div>
);

export const FullPageLoader: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-900 text-slate-300">
        <svg className="animate-spin h-10 w-10 text-amber-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-xl font-serif-display">{message}</p>
    </div>
);
