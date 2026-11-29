import React, { useState } from 'react';
import { 
  Share2, 
  Printer, 
  Bookmark, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign, 
  Sparkles, 
  Check, 
  ArrowLeft,
  Bot
} from 'lucide-react';
import { ItineraryResponse } from '../../types/trip';

interface ItineraryHeaderProps {
  trip: ItineraryResponse;
  onBack: () => void;
  onSave: () => void;
  onOpenConcierge?: () => void;
}

export const ItineraryHeader: React.FC<ItineraryHeaderProps> = ({ 
  trip, 
  onBack, 
  onSave,
  onOpenConcierge 
}) => {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveClick = () => {
    onSave();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="relative rounded-3xl overflow-hidden border dark:border-slate-800 border-slate-200 dark:bg-slate-900 bg-white shadow-2xl mb-8 transition-colors">
      {/* Cover Image Background */}
      <div className="relative h-64 sm:h-80 w-full overflow-hidden">
        <img
          src={trip.cover_image || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80'}
          alt={trip.destination}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/20" />

        {/* Back Button */}
        <button
          onClick={onBack}
          className="absolute top-4 left-4 flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 backdrop-blur-md text-white text-xs font-medium hover:bg-slate-900 border border-white/10 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Trips</span>
        </button>

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          {onOpenConcierge && (
            <button
              onClick={onOpenConcierge}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-teal-500/20 backdrop-blur-md text-teal-300 text-xs font-semibold hover:bg-teal-500/30 border border-teal-500/40 transition-colors"
            >
              <Bot className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Ask Concierge</span>
            </button>
          )}

          <button
            onClick={handleShare}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 backdrop-blur-md text-white text-xs font-medium hover:bg-slate-900 border border-white/10 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-teal-400" />}
            <span>{copied ? 'Link Copied!' : 'Share'}</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-slate-950/60 backdrop-blur-md text-white text-xs font-medium hover:bg-slate-900 border border-white/10 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden sm:inline">Print / PDF</span>
          </button>

          <button
            onClick={handleSaveClick}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-teal-500/20"
          >
            {saved ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <Bookmark className="w-3.5 h-3.5 stroke-[2.5]" />}
            <span>{saved ? 'Saved' : 'Save Trip'}</span>
          </button>
        </div>

        {/* Badges & Destination */}
        <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-teal-500/20 text-teal-300 border border-teal-500/30 backdrop-blur-md">
                <MapPin className="w-3 h-3 text-teal-400" />
                <span>{trip.destination}</span>
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/80 backdrop-blur-md capitalize">
                {trip.travel_type} ({trip.group_size} {trip.group_size === 1 ? 'traveler' : 'travelers'})
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/80 backdrop-blur-md capitalize">
                {trip.budget_tier} Tier
              </span>
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800/80 text-slate-300 border border-slate-700/80 backdrop-blur-md capitalize">
                {trip.pace} Pace
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              {trip.title}
            </h1>
          </div>

          {/* Total Budget Pill in INR */}
          <div className="bg-slate-900/90 border border-slate-700/90 backdrop-blur-md p-3.5 rounded-2xl shrink-0 text-right">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Estimated Total (INR)
            </span>
            <span className="text-xl sm:text-2xl font-black text-teal-300">
              ₹{trip.budget_summary.total_estimated_cost.toLocaleString('en-IN')}
            </span>
            {trip.group_size > 1 && (
              <span className="block text-[10px] text-slate-400 mt-0.5">
                (~₹{trip.budget_summary.per_person_cost.toLocaleString('en-IN')} / person)
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Summary & Highlights */}
      <div className="p-6 dark:bg-slate-900 bg-white border-t dark:border-slate-800 border-slate-100 transition-colors">
        <p className="text-sm dark:text-slate-300 text-slate-700 leading-relaxed mb-4">
          {trip.summary}
        </p>

        {trip.highlights && trip.highlights.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-3 border-t dark:border-slate-800 border-slate-100">
            {trip.highlights.map((h, i) => (
              <div key={i} className="flex items-center space-x-2 text-xs dark:text-slate-300 text-slate-600">
                <Sparkles className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                <span className="line-clamp-1">{h}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
