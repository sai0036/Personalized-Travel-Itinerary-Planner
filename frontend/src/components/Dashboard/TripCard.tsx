import React from 'react';
import { MapPin, Calendar, Users, DollarSign, ArrowRight, Trash2 } from 'lucide-react';
import { ItineraryResponse } from '../../types/trip';

interface TripCardProps {
  trip: ItineraryResponse;
  onSelect: (tripId: string) => void;
  onDelete: (tripId: string) => void;
}

export const TripCard: React.FC<TripCardProps> = ({ trip, onSelect, onDelete }) => {
  return (
    <div className="group rounded-3xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-white overflow-hidden hover:border-teal-500/50 transition-all hover:shadow-2xl dark:hover:shadow-teal-950/40 hover:shadow-slate-300/50 flex flex-col justify-between">
      {/* Cover Image */}
      <div className="aspect-[16/9] w-full overflow-hidden relative bg-slate-950">
        <img
          src={trip.cover_image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'}
          alt={trip.destination}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex items-center space-x-1.5">
          <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-teal-300 text-xs font-bold border border-slate-700">
            {trip.duration_days} Days
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-slate-300 text-xs font-medium border border-slate-700 capitalize">
            {trip.travel_type}
          </span>
        </div>

        {/* Delete button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm(`Delete trip to ${trip.destination}?`)) {
              onDelete(trip.id);
            }
          }}
          title="Delete trip"
          className="absolute top-3 right-3 p-2 rounded-xl bg-slate-950/70 hover:bg-rose-500/80 text-slate-300 hover:text-white backdrop-blur-md border border-slate-700 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <div className="absolute bottom-3 left-4 right-4">
          <h3 className="text-lg font-bold text-white group-hover:text-teal-300 transition-colors line-clamp-1">
            {trip.title}
          </h3>
          <div className="flex items-center space-x-1 text-xs text-slate-300">
            <MapPin className="w-3 h-3 text-teal-400 shrink-0" />
            <span>{trip.destination}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {trip.summary}
        </p>

        <div className="pt-3 border-t dark:border-slate-800 border-slate-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Estimated Budget</span>
            <span className="text-sm font-extrabold text-teal-600 dark:text-teal-300">
              ₹{trip.budget_summary.total_estimated_cost.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            onClick={() => onSelect(trip.id)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 hover:bg-teal-500 text-teal-700 dark:text-teal-300 hover:text-slate-950 font-semibold text-xs border border-teal-200 dark:border-teal-500/30 transition-all"
          >
            <span>Open Itinerary</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
