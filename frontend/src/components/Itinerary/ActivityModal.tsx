import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { Activity, TimeOfDay } from '../../types/trip';

interface ActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (activity: Activity) => void;
  activityToEdit?: Activity | null;
}

export const ActivityModal: React.FC<ActivityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  activityToEdit,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('sightseeing');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [timeSlot, setTimeSlot] = useState('09:00 AM - 11:30 AM');
  const [estimatedDuration, setEstimatedDuration] = useState('2 hours');
  const [estimatedCost, setEstimatedCost] = useState<number>(0);
  const [costLevel, setCostLevel] = useState('$$');
  const [locationName, setLocationName] = useState('');
  const [tips, setTips] = useState('');

  useEffect(() => {
    if (activityToEdit) {
      setTitle(activityToEdit.title);
      setDescription(activityToEdit.description);
      setCategory(activityToEdit.category);
      setTimeOfDay(activityToEdit.time_of_day);
      setTimeSlot(activityToEdit.time_slot || '09:00 AM - 11:30 AM');
      setEstimatedDuration(activityToEdit.estimated_duration);
      setEstimatedCost(activityToEdit.estimated_cost);
      setCostLevel(activityToEdit.cost_level);
      setLocationName(activityToEdit.location_name);
      setTips(activityToEdit.tips || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory('sightseeing');
      setTimeOfDay('morning');
      setTimeSlot('09:00 AM - 11:30 AM');
      setEstimatedDuration('2 hours');
      setEstimatedCost(15);
      setCostLevel('$$');
      setLocationName('');
      setTips('');
    }
  }, [activityToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !locationName.trim()) return;

    const activity: Activity = {
      id: activityToEdit?.id || `act_custom_${Date.now()}`,
      title: title.trim(),
      description: description.trim() || 'Custom planned activity.',
      category,
      time_of_day: timeOfDay,
      time_slot: timeSlot.trim(),
      estimated_duration: estimatedDuration.trim(),
      estimated_cost: Number(estimatedCost) || 0,
      cost_level: costLevel,
      location_name: locationName.trim(),
      image_url: activityToEdit?.image_url,
      tips: tips.trim() || undefined,
    };

    onSave(activity);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-white text-base">
            {activityToEdit ? 'Edit Activity' : 'Add Custom Activity'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Louvre Museum & Mona Lisa"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Location *</label>
            <input
              type="text"
              required
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. Rue de Rivoli, Paris"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Time of Day</label>
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
              >
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="evening">Evening</option>
                <option value="night">Night</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
              >
                <option value="sightseeing">Sightseeing</option>
                <option value="dining">Dining / Food</option>
                <option value="culture">Art & Culture</option>
                <option value="nature">Nature / Outdoor</option>
                <option value="nightlife">Nightlife</option>
                <option value="leisure">Leisure</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Time Window</label>
              <input
                type="text"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                placeholder="09:00 AM - 11:30 AM"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Estimated Cost (₹)</label>
              <input
                type="number"
                min="0"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What to experience here..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Insider Tip (Optional)</label>
            <input
              type="text"
              value={tips}
              onChange={(e) => setTips(e.target.value)}
              placeholder="e.g. Enter through the underground mall entrance to avoid queues"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1.5 px-5 py-2 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-teal-500/20"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>Save Activity</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
