import React from 'react';
import { 
  Clock, 
  MapPin, 
  Lightbulb, 
  Pencil, 
  Trash2, 
  Utensils, 
  Camera, 
  Compass, 
  Moon 
} from 'lucide-react';
import { Activity } from '../../types/trip';

interface ActivityItemProps {
  activity: Activity;
  onEdit: (activity: Activity) => void;
  onDelete: (activityId: string) => void;
}

export const ActivityItem: React.FC<ActivityItemProps> = ({
  activity,
  onEdit,
  onDelete,
}) => {
  const getCategoryIcon = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes('dining') || c.includes('food') || c.includes('lunch') || c.includes('dinner')) {
      return <Utensils className="w-3.5 h-3.5 text-amber-500" />;
    }
    if (c.includes('night') || c.includes('bar') || c.includes('club')) {
      return <Moon className="w-3.5 h-3.5 text-indigo-500" />;
    }
    if (c.includes('culture') || c.includes('museum') || c.includes('art')) {
      return <Compass className="w-3.5 h-3.5 text-purple-500" />;
    }
    return <Camera className="w-3.5 h-3.5 text-teal-500" />;
  };

  const getTimeColor = (time: string) => {
    switch (time) {
      case 'morning':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/30';
      case 'afternoon':
        return 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/30';
      case 'evening':
        return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/30';
      case 'night':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/30';
      default:
        return 'bg-teal-500/10 text-teal-600 dark:text-teal-300 border-teal-500/30';
    }
  };

  return (
    <div className="group relative rounded-2xl dark:bg-slate-800/60 bg-slate-50 hover:bg-slate-100 dark:hover:bg-slate-800/90 border dark:border-slate-700/70 border-slate-200 transition-all p-4 flex flex-col sm:flex-row gap-4">
      {/* Activity Image Thumbnail */}
      <div className="w-full sm:w-36 h-28 sm:h-auto rounded-xl overflow-hidden shrink-0 relative bg-slate-900">
        <img
          src={activity.image_url || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80'}
          alt={activity.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <span className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded-md border backdrop-blur-md ${getTimeColor(activity.time_of_day)}`}>
          {activity.time_of_day}
        </span>
      </div>

      {/* Activity Details */}
      <div className="flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex items-center space-x-1 text-xs dark:text-slate-300 text-slate-600 font-medium">
                {getCategoryIcon(activity.category)}
                <span className="capitalize">{activity.category}</span>
              </span>

              {activity.time_slot && (
                <span className="inline-flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>{activity.time_slot}</span>
                </span>
              )}
            </div>

            <h4 className="text-base font-bold dark:text-white text-slate-900 group-hover:text-teal-500 transition-colors">
              {activity.title}
            </h4>
          </div>

          {/* Cost in INR & Duration Badges */}
          <div className="text-right shrink-0">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
              {activity.cost_level || '₹₹'} (₹{activity.estimated_cost.toLocaleString('en-IN')})
            </span>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              ~{activity.estimated_duration}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm dark:text-slate-300 text-slate-600 leading-relaxed">
          {activity.description}
        </p>

        {/* Location & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t dark:border-slate-700/50 border-slate-200">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-teal-500 shrink-0" />
            <span className="line-clamp-1">{activity.location_name}</span>
          </div>

          <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onEdit(activity)}
              title="Edit activity"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(activity.id)}
              title="Delete activity"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {activity.tips && (
          <div className="flex items-start space-x-1.5 p-2 rounded-lg bg-teal-500/5 border border-teal-500/20 text-[11px] text-teal-700 dark:text-teal-300">
            <Lightbulb className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
            <span><strong className="text-teal-800 dark:text-teal-200">Tip:</strong> {activity.tips}</span>
          </div>
        )}
      </div>
    </div>
  );
};
