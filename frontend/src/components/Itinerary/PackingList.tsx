import React, { useState } from 'react';
import { CheckSquare, Square, Luggage, Globe, Check } from 'lucide-react';

interface PackingListProps {
  items: string[];
  tips: string[];
}

export const PackingList: React.FC<PackingListProps> = ({ items, tips }) => {
  const [checkedItems, setCheckedItems] = useState<{ [key: number]: boolean }>({});

  const toggleCheck = (index: number) => {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Packing Checklist */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Luggage className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Essential Packing List</h3>
            <p className="text-xs text-slate-400">Tailored to your destination climate and planned activities</p>
          </div>
        </div>

        <ul className="space-y-2">
          {items.map((item, idx) => {
            const isChecked = !!checkedItems[idx];
            return (
              <li
                key={idx}
                onClick={() => toggleCheck(idx)}
                className={`p-2.5 rounded-xl border cursor-pointer flex items-center space-x-3 transition-colors ${
                  isChecked
                    ? 'bg-teal-500/10 border-teal-500/40 text-teal-200 line-through'
                    : 'bg-slate-800/40 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 text-teal-400 shrink-0" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="text-xs font-medium">{item}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Local Customs & Etiquette */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
        <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Local Customs & Etiquette</h3>
            <p className="text-xs text-slate-400">Insider cultural advice, safety, and tipping norms</p>
          </div>
        </div>

        <ul className="space-y-2.5">
          {tips.map((tip, idx) => (
            <li key={idx} className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/60 text-xs text-slate-300 leading-relaxed flex items-start space-x-2.5">
              <span className="w-5 h-5 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
