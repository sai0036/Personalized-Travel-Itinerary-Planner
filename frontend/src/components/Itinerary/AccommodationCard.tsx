import React from 'react';
import { Hotel, MapPin, Check, DollarSign } from 'lucide-react';
import { AccommodationRecommendation } from '../../types/trip';

interface AccommodationCardProps {
  accommodations: AccommodationRecommendation[];
}

export const AccommodationCard: React.FC<AccommodationCardProps> = ({ accommodations }) => {
  if (!accommodations || accommodations.length === 0) return null;

  return (
    <div className="rounded-3xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900/60 bg-white p-6 space-y-4 shadow-sm transition-colors">
      <div className="flex items-center space-x-2.5 pb-3 border-b dark:border-slate-800 border-slate-100">
        <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-500">
          <Hotel className="w-4 h-4" />
        </div>
        <div>
          <h3 className="font-bold dark:text-white text-slate-900 text-base">Recommended Stays</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Hand-picked lodging matching your travel style and budget</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accommodations.map((acc, index) => (
          <div
            key={index}
            className="rounded-2xl dark:bg-slate-800/60 bg-slate-50 border dark:border-slate-700/60 border-slate-200 overflow-hidden flex flex-col sm:flex-row hover:border-slate-400 dark:hover:border-slate-600 transition-all"
          >
            {acc.image_url && (
              <div className="w-full sm:w-40 h-32 sm:h-auto overflow-hidden shrink-0 relative bg-slate-900">
                <img
                  src={acc.image_url}
                  alt={acc.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/70 backdrop-blur-md text-teal-300 text-[10px] font-bold">
                  {acc.type}
                </span>
              </div>
            )}

            <div className="p-4 flex-1 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold dark:text-white text-slate-900 text-sm">{acc.name}</h4>
                  <div className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <MapPin className="w-3 h-3 text-teal-500 shrink-0" />
                    <span>{acc.neighborhood}</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 whitespace-nowrap">
                  {acc.price_range}
                </span>
              </div>

              <p className="text-xs dark:text-slate-300 text-slate-600 leading-relaxed">
                {acc.description}
              </p>

              {acc.perks && acc.perks.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {acc.perks.map((perk, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center space-x-1 text-[10px] dark:bg-slate-700/60 bg-slate-200 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md font-medium"
                    >
                      <Check className="w-2.5 h-2.5 text-teal-500 stroke-[3]" />
                      <span>{perk}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
