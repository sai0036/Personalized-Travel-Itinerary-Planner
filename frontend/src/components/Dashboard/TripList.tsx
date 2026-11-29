import React, { useState } from 'react';
import { 
  Sparkles, 
  MapPin, 
  Calendar, 
  PlusCircle, 
  Search, 
  Compass, 
  Plane, 
  IndianRupee, 
  Luggage 
} from 'lucide-react';
import { ItineraryResponse } from '../../types/trip';
import { TripCard } from './TripCard';

interface TripListProps {
  trips: ItineraryResponse[];
  onSelectTrip: (tripId: string) => void;
  onDeleteTrip: (tripId: string) => void;
  onOpenWizard: () => void;
}

export const TripList: React.FC<TripListProps> = ({
  trips,
  onSelectTrip,
  onDeleteTrip,
  onOpenWizard,
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTrips = trips.filter(
    (t) =>
      t.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalDays = trips.reduce((sum, t) => sum + (t.duration_days || 0), 0);
  const totalBudget = trips.reduce((sum, t) => sum + (t.budget_summary?.total_estimated_cost || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn transition-colors">
      {/* Header & Stats Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold dark:text-white text-slate-900 tracking-tight">
            My Travel Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review your generated journeys in INR (₹), customize activities, or plan your next adventure
          </p>
        </div>

        <button
          onClick={onOpenWizard}
          className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold text-sm rounded-2xl shadow-xl shadow-teal-500/25 transition-all self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span>Plan New Trip</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl dark:bg-slate-900/60 bg-white border dark:border-slate-800 border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Luggage className="w-4 h-4 text-teal-500" />
            <span>Total Trips Saved</span>
          </div>
          <div className="text-2xl font-black dark:text-white text-slate-900">{trips.length}</div>
        </div>

        <div className="p-5 rounded-3xl dark:bg-slate-900/60 bg-white border dark:border-slate-800 border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Calendar className="w-4 h-4 text-indigo-500" />
            <span>Days of Travel Planned</span>
          </div>
          <div className="text-2xl font-black dark:text-white text-slate-900">{totalDays} Days</div>
        </div>

        <div className="p-5 rounded-3xl dark:bg-slate-900/60 bg-white border dark:border-slate-800 border-slate-200 shadow-sm space-y-1">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <IndianRupee className="w-4 h-4 text-emerald-500" />
            <span>Total Estimated Budget (INR)</span>
          </div>
          <div className="text-2xl font-black text-teal-600 dark:text-teal-300">
            ₹{totalBudget.toLocaleString('en-IN')}
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search saved trips by destination..."
            className="w-full pl-10 pr-4 py-2 dark:bg-slate-900 bg-white border dark:border-slate-800 border-slate-200 rounded-xl dark:text-white text-slate-900 text-xs placeholder-slate-400 focus:outline-none focus:border-teal-500 shadow-sm"
          />
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Showing {filteredTrips.length} of {trips.length}
        </span>
      </div>

      {/* Trips Grid */}
      {filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onSelect={onSelectTrip}
              onDelete={onDeleteTrip}
            />
          ))}
        </div>
      ) : (
        <div className="p-16 text-center rounded-3xl border border-dashed dark:border-slate-800 border-slate-200 dark:bg-slate-900/30 bg-white space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-500 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold dark:text-white text-slate-900">No trips found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {searchTerm
                ? `No trips match "${searchTerm}". Try another search keyword.`
                : 'You have not created any trips yet. Generate your first AI itinerary now!'}
            </p>
          </div>
          <button
            onClick={onOpenWizard}
            className="inline-flex items-center space-x-2 px-4 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md shadow-teal-500/20"
          >
            <PlusCircle className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>Create Itinerary</span>
          </button>
        </div>
      )}
    </div>
  );
};
