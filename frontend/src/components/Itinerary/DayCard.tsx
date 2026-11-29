import React, { useState } from 'react';
import { 
  Sparkles, 
  RotateCw, 
  Plus, 
  Calendar, 
  DollarSign, 
  Lightbulb, 
  Clock, 
  MessageSquare, 
  X, 
  Loader2 
} from 'lucide-react';
import { DayPlan, Activity } from '../../types/trip';
import { ActivityItem } from './ActivityItem';

interface DayCardProps {
  day: DayPlan;
  onRegenerateDay: (dayNumber: number, feedback: string) => Promise<void>;
  onEditActivity: (dayNumber: number, activity: Activity) => void;
  onDeleteActivity: (dayNumber: number, activityId: string) => void;
  onAddActivity: (dayNumber: number) => void;
}

export const DayCard: React.FC<DayCardProps> = ({
  day,
  onRegenerateDay,
  onEditActivity,
  onDeleteActivity,
  onAddActivity,
}) => {
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);

  const handleRegenerateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegenerating(true);
    try {
      await onRegenerateDay(day.day_number, feedback.trim() || 'Make it more scenic and relaxed');
      setShowRegenModal(false);
      setFeedback('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <div className="rounded-3xl border dark:border-slate-800 border-slate-200 dark:bg-slate-900/60 bg-white p-6 space-y-6 shadow-sm transition-colors">
      {/* Day Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b dark:border-slate-800 border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-600 dark:text-teal-400 font-extrabold text-xs uppercase tracking-wider">
              Day {day.day_number}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              ~₹{day.estimated_daily_cost.toLocaleString('en-IN')} Daily Est.
            </span>
          </div>

          <h3 className="text-xl font-extrabold dark:text-white text-slate-900 mt-1.5">
            {day.title || `Day ${day.day_number} Exploration`}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {day.theme}
          </p>
        </div>

        {/* Day Actions: Regenerate & Add */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onAddActivity(day.day_number)}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl dark:bg-slate-800 bg-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold border dark:border-slate-700 border-slate-200 transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-teal-500" />
            <span>Add Activity</span>
          </button>

          <button
            onClick={() => setShowRegenModal(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-500/10 hover:bg-teal-100 dark:hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 border border-teal-300 dark:border-teal-500/30 text-xs font-semibold transition-all hover:scale-[1.02]"
          >
            <RotateCw className="w-3.5 h-3.5 text-teal-500" />
            <span>Regenerate Day</span>
          </button>
        </div>
      </div>

      {/* Daily Tip Alert */}
      {day.daily_tip && (
        <div className="flex items-start space-x-2.5 p-3 rounded-2xl dark:bg-slate-800/50 bg-amber-50/60 border dark:border-slate-700/60 border-amber-200/60 text-xs dark:text-slate-300 text-slate-700">
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <strong className="text-amber-700 dark:text-amber-300">Day Advice:</strong> {day.daily_tip}
          </div>
        </div>
      )}

      {/* Activities Timeline */}
      <div className="space-y-4">
        {day.activities && day.activities.length > 0 ? (
          day.activities.map((act) => (
            <ActivityItem
              key={act.id}
              activity={act}
              onEdit={(updated) => onEditActivity(day.day_number, updated)}
              onDelete={(actId) => onDeleteActivity(day.day_number, actId)}
            />
          ))
        ) : (
          <div className="p-8 text-center border border-dashed dark:border-slate-800 border-slate-200 rounded-2xl text-slate-400 text-xs">
            No activities scheduled for this day yet. Click "Add Activity" above to create one.
          </div>
        )}
      </div>

      {/* Regenerate Day Feedback Modal */}
      {showRegenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md dark:bg-slate-900 bg-white border dark:border-slate-700 border-slate-200 rounded-3xl p-6 space-y-4 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-100 pb-3">
              <div className="flex items-center space-x-2">
                <RotateCw className="w-4 h-4 text-teal-500" />
                <h4 className="font-bold dark:text-white text-slate-900 text-sm">Regenerate Day {day.day_number}</h4>
              </div>
              <button
                onClick={() => setShowRegenModal(false)}
                className="p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Tell the AI travel planner what you'd like to adjust for Day {day.day_number} (e.g., "Add more hidden scenic photo spots", "Focus on cozy vegetarian bistros", "Less walking, more slow relaxation").
            </p>

            <form onSubmit={handleRegenerateSubmit} className="space-y-3">
              <textarea
                rows={3}
                required
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What would make this day even better for you?"
                className="w-full p-3 dark:bg-slate-800 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs placeholder-slate-400 focus:outline-none focus:border-teal-500 resize-none"
                autoFocus
              />

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRegenModal(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isRegenerating}
                  className="flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-teal-500/20 disabled:opacity-50"
                >
                  {isRegenerating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Re-planning...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>Regenerate Day</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
