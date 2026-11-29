import React from 'react';
import { Bus, Plane, Ticket, DollarSign, Info } from 'lucide-react';
import { TransportLogistics } from '../../types/trip';

interface TransportCardProps {
  transport: TransportLogistics;
}

export const TransportCard: React.FC<TransportCardProps> = ({ transport }) => {
  if (!transport) return null;

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
      <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-800">
        <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
          <Bus className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-bold text-white text-base">Transit & Logistics</h3>
          <p className="text-xs text-slate-400">Airport transfers, local metro advice, and recommended ticketing passes</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Airport Transfer */}
        <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-bold text-teal-300">
            <Plane className="w-3.5 h-3.5 text-teal-400" />
            <span>Airport Transfer</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {transport.airport_transfer}
          </p>
        </div>

        {/* Local Transit Advice */}
        <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-bold text-teal-300">
            <Bus className="w-3.5 h-3.5 text-teal-400" />
            <span>City Navigation</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {transport.local_transit_advice}
          </p>
        </div>

        {/* Passes & Cards */}
        <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-bold text-teal-300">
            <Ticket className="w-3.5 h-3.5 text-teal-400" />
            <span>Passes & Cards</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {transport.passes_and_cards}
          </p>
        </div>
      </div>

      {transport.tips && transport.tips.length > 0 && (
        <div className="pt-2">
          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Transit Guidelines</h5>
          <ul className="space-y-1.5">
            {transport.tips.map((tip, idx) => (
              <li key={idx} className="flex items-start space-x-2 text-xs text-slate-300">
                <Info className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
