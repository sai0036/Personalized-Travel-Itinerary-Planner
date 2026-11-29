import React from 'react';
import { IndianRupee, PieChart, Hotel, Utensils, Camera, Bus } from 'lucide-react';
import { BudgetSummary } from '../../types/trip';

interface BudgetBreakdownProps {
  budget: BudgetSummary;
  groupSize: number;
}

export const BudgetBreakdown: React.FC<BudgetBreakdownProps> = ({ budget, groupSize }) => {
  const total = budget.total_estimated_cost || 1;
  const stayPct = Math.round((budget.accommodation_total / total) * 100);
  const foodPct = Math.round((budget.food_total / total) * 100);
  const actPct = Math.round((budget.activities_total / total) * 100);
  const transitPct = Math.round((budget.transit_total / total) * 100);

  return (
    <div className="rounded-3xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900/60 bg-white p-6 space-y-5 shadow-sm transition-colors">
      <div className="flex items-center justify-between pb-3 border-b dark:border-slate-800 border-slate-100">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-500">
            <PieChart className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold dark:text-white text-slate-900 text-base">Estimated Budget Breakdown</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Projected costs in INR (₹) for {budget.budget_tier} tier</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-lg font-black text-teal-600 dark:text-teal-300">
            ₹{budget.total_estimated_cost.toLocaleString('en-IN')}
          </span>
          {groupSize > 1 && (
            <span className="block text-[10px] text-slate-500 dark:text-slate-400">
              (~₹{budget.per_person_cost.toLocaleString('en-IN')} / person)
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar Distribution */}
      <div className="space-y-1.5">
        <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
          <div style={{ width: `${stayPct}%` }} className="bg-indigo-500 h-full" title={`Stays: ${stayPct}%`} />
          <div style={{ width: `${foodPct}%` }} className="bg-amber-500 h-full" title={`Food: ${foodPct}%`} />
          <div style={{ width: `${actPct}%` }} className="bg-teal-500 h-full" title={`Activities: ${actPct}%`} />
          <div style={{ width: `${transitPct}%` }} className="bg-emerald-500 h-full" title={`Transit: ${transitPct}%`} />
        </div>
        <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
          <span>Stays {stayPct}%</span>
          <span>Dining {foodPct}%</span>
          <span>Activities {actPct}%</span>
          <span>Transit {transitPct}%</span>
        </div>
      </div>

      {/* Category Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        <div className="p-3.5 rounded-2xl dark:bg-slate-800/50 bg-slate-50 border dark:border-slate-700/60 border-slate-200/80 space-y-1">
          <div className="flex items-center space-x-1.5 text-xs text-indigo-500 font-semibold">
            <Hotel className="w-3.5 h-3.5" />
            <span>Lodging</span>
          </div>
          <div className="text-base font-bold dark:text-white text-slate-900">
            ₹{budget.accommodation_total.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">Nightly accommodations</div>
        </div>

        <div className="p-3.5 rounded-2xl dark:bg-slate-800/50 bg-slate-50 border dark:border-slate-700/60 border-slate-200/80 space-y-1">
          <div className="flex items-center space-x-1.5 text-xs text-amber-500 font-semibold">
            <Utensils className="w-3.5 h-3.5" />
            <span>Dining</span>
          </div>
          <div className="text-base font-bold dark:text-white text-slate-900">
            ₹{budget.food_total.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">Eats & regional specialties</div>
        </div>

        <div className="p-3.5 rounded-2xl dark:bg-slate-800/50 bg-slate-50 border dark:border-slate-700/60 border-slate-200/80 space-y-1">
          <div className="flex items-center space-x-1.5 text-xs text-teal-500 font-semibold">
            <Camera className="w-3.5 h-3.5" />
            <span>Sightseeing</span>
          </div>
          <div className="text-base font-bold dark:text-white text-slate-900">
            ₹{budget.activities_total.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">Entry tickets & tours</div>
        </div>

        <div className="p-3.5 rounded-2xl dark:bg-slate-800/50 bg-slate-50 border dark:border-slate-700/60 border-slate-200/80 space-y-1">
          <div className="flex items-center space-x-1.5 text-xs text-emerald-500 font-semibold">
            <Bus className="w-3.5 h-3.5" />
            <span>Transit</span>
          </div>
          <div className="text-base font-bold dark:text-white text-slate-900">
            ₹{budget.transit_total.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">Metro, cabs, local transfers</div>
        </div>
      </div>
    </div>
  );
};
