import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign, 
  Gauge, 
  Heart, 
  Compass, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  Check 
} from 'lucide-react';
import { 
  TripGenerateRequest, 
  TravelType, 
  BudgetTier, 
  Pace 
} from '../../types/trip';

interface TripWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: TripGenerateRequest) => Promise<void>;
  initialDestination?: string;
  presetData?: Partial<TripGenerateRequest>;
}

const INTEREST_OPTIONS = [
  'Sightseeing & Icons',
  'Food & Dining',
  'Art & Culture',
  'Nature & Hiking',
  'Nightlife & Clubs',
  'Adventure & Sports',
  'Wellness & Spa',
  'Shopping & Markets',
  'Beach & Coastal',
  'Hidden Gems',
];

export const TripWizardModal: React.FC<TripWizardModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialDestination = '',
  presetData = {},
}) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [destination, setDestination] = useState(initialDestination || presetData.destination || '');
  const [durationDays, setDurationDays] = useState(presetData.duration_days || 3);
  const [startDate, setStartDate] = useState(presetData.start_date || '');
  const [endDate, setEndDate] = useState(presetData.end_date || '');
  const [travelType, setTravelType] = useState<TravelType>(presetData.travel_type || 'solo');
  const [groupSize, setGroupSize] = useState(presetData.group_size || 1);
  const [budgetTier, setBudgetTier] = useState<BudgetTier>(presetData.budget_tier || 'moderate');
  const [pace, setPace] = useState<Pace>(presetData.pace || 'moderate');
  const [interests, setInterests] = useState<string[]>(presetData.interests || ['Sightseeing & Icons', 'Food & Dining']);
  const [dietary, setDietary] = useState(presetData.dietary_restrictions || '');
  const [specialNotes, setSpecialNotes] = useState(presetData.special_notes || '');

  useEffect(() => {
    if (initialDestination) setDestination(initialDestination);
    if (presetData.duration_days) setDurationDays(presetData.duration_days);
    if (presetData.travel_type) setTravelType(presetData.travel_type);
    if (presetData.budget_tier) setBudgetTier(presetData.budget_tier);
    if (presetData.pace) setPace(presetData.pace);
    if (presetData.group_size) setGroupSize(presetData.group_size);
  }, [initialDestination, presetData]);

  if (!isOpen) return null;

  const toggleInterest = (item: string) => {
    if (interests.includes(item)) {
      setInterests(interests.filter((i) => i !== item));
    } else {
      setInterests([...interests, item]);
    }
  };

  const handleNext = () => {
    setErrorMsg('');
    if (step === 1 && !destination.trim()) {
      setErrorMsg('Please enter a destination to proceed.');
      return;
    }
    setStep((s) => Math.min(s + 1, 4));
  };

  const handleBack = () => {
    setErrorMsg('');
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleFormSubmit = async () => {
    if (!destination.trim()) {
      setErrorMsg('Please specify a destination.');
      setStep(1);
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await onSubmit({
        destination: destination.trim(),
        duration_days: durationDays,
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        travel_type: travelType,
        group_size: travelType === 'solo' ? 1 : (travelType === 'couple' ? 2 : groupSize),
        budget_tier: budgetTier,
        pace: pace,
        interests: interests.length > 0 ? interests : ['Sightseeing & Icons'],
        dietary_restrictions: dietary.trim() || undefined,
        special_notes: specialNotes.trim() || undefined,
      });
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error generating trip. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Smart Trip Builder</h2>
              <p className="text-xs text-slate-400">Step {step} of 4: {
                step === 1 ? 'Destination & Duration' :
                step === 2 ? 'Travelers & Dynamics' :
                step === 3 ? 'Budget & Pacing' : 'Interests & Personalization'
              }</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-1">
          <div 
            className="bg-gradient-to-r from-teal-500 to-emerald-400 h-1 transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm">
              {errorMsg}
            </div>
          )}

          {/* Step 1: Destination & Duration */}
          {step === 1 && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Destination City or Region *
                </label>
                <div className="relative">
                  <MapPin className="w-5 h-5 text-teal-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Kyoto, Japan or Paris, France"
                    className="w-full pl-11 pr-4 py-3 bg-slate-800/80 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-teal-500 text-sm font-medium"
                    autoFocus
                  />
                </div>
              </div>

              {/* Duration Slider / Counter */}
              <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Trip Length: <span className="text-teal-400 font-bold text-sm normal-case">{durationDays} Days</span>
                  </label>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setDurationDays((d) => Math.max(1, d - 1))}
                      className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center transition-colors"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-white">{durationDays}</span>
                    <button
                      type="button"
                      onClick={() => setDurationDays((d) => Math.min(14, d + 1))}
                      className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="14"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full accent-teal-500 cursor-pointer"
                />
              </div>

              {/* Optional Dates */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Start Date (Optional)</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">End Date (Optional)</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Travel Type & Group */}
          {step === 2 && (
            <div className="space-y-5 animate-fadeIn">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Who is traveling?
              </label>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'solo', label: 'Solo Traveler', desc: 'Curated for independence & safety', icon: '👤' },
                  { id: 'couple', label: 'Couple / Duo', desc: 'Scenic vistas & intimate dining', icon: '💑' },
                  { id: 'family', label: 'Family', desc: 'All-ages activities & ease of transit', icon: '👨‍👩‍👧' },
                  { id: 'group', label: 'Friend Group', desc: 'Social vibes & group coordination', icon: '🎉' },
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setTravelType(item.id as TravelType)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      travelType === item.id
                        ? 'bg-teal-500/10 border-teal-500 text-white shadow-lg shadow-teal-500/10'
                        : 'bg-slate-800/60 border-slate-700 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">{item.icon}</div>
                    <div className="font-bold text-sm text-white">{item.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.desc}</div>
                  </div>
                ))}
              </div>

              {(travelType === 'group' || travelType === 'family') && (
                <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-bold text-white">Total Group Size</div>
                    <div className="text-xs text-slate-400">Budget and bookings adjust per person in INR (₹)</div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setGroupSize((s) => Math.max(2, s - 1))}
                      className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-white">{groupSize}</span>
                    <button
                      type="button"
                      onClick={() => setGroupSize((s) => Math.min(20, s + 1))}
                      className="w-8 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-bold flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Budget & Pacing */}
          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              {/* Budget Tier */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                  Budget Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'budget', label: 'Backpacker', symbol: '₹', desc: 'Hostels, street eats, free sights (~₹2,500/day)' },
                    { id: 'moderate', label: 'Balanced', symbol: '₹₹', desc: 'Boutique stays, local bistros (~₹6,000/day)' },
                    { id: 'luxury', label: 'Luxury', symbol: '₹₹₹', desc: '5-star resorts, fine dining (~₹15,000+/day)' },
                  ].map((b) => (
                    <div
                      key={b.id}
                      onClick={() => setBudgetTier(b.id as BudgetTier)}
                      className={`p-4 rounded-2xl border cursor-pointer text-center transition-all ${
                        budgetTier === b.id
                          ? 'bg-teal-500/10 border-teal-500 shadow-lg shadow-teal-500/10'
                          : 'bg-slate-800/60 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-lg font-extrabold text-teal-400 mb-1">{b.symbol}</div>
                      <div className="font-bold text-sm text-white">{b.label}</div>
                      <div className="text-[11px] text-slate-400 mt-1 leading-tight">{b.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pacing */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
                  Travel Pacing
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'relaxed', label: 'Relaxed', desc: 'Fewer stops, lazy mornings, cafe time' },
                    { id: 'moderate', label: 'Balanced', desc: 'Balanced sight rhythm, afternoon breaks' },
                    { id: 'fast-paced', label: 'High Energy', desc: 'Packed days, see all major landmarks' },
                  ].map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setPace(p.id as Pace)}
                      className={`p-4 rounded-2xl border cursor-pointer text-center transition-all ${
                        pace === p.id
                          ? 'bg-teal-500/10 border-teal-500 shadow-lg shadow-teal-500/10'
                          : 'bg-slate-800/60 border-slate-700 hover:border-slate-600'
                      }`}
                    >
                      <div className="font-bold text-sm text-white">{p.label}</div>
                      <div className="text-[11px] text-slate-400 mt-1 leading-tight">{p.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Interests & Notes */}
          {step === 4 && (
            <div className="space-y-5 animate-fadeIn">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Select Interests & Themes (Choose any)
                </label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_OPTIONS.map((item) => {
                    const isSelected = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center space-x-1.5 transition-all ${
                          isSelected
                            ? 'bg-teal-500 text-slate-950 border-teal-400 font-semibold shadow-md shadow-teal-500/20'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Dietary Preferences (Optional)
                </label>
                <input
                  type="text"
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value)}
                  placeholder="e.g. Vegetarian, Halal, Gluten-free, Seafood lover"
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Special Notes or Must-See Spots (Optional)
                </label>
                <textarea
                  rows={2}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="e.g. Celebrating our 5th anniversary; prefer rooftop bars with sunset views."
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isSubmitting}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="flex items-center space-x-2 px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-teal-500/20"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFormSubmit}
              disabled={isSubmitting}
              className="flex items-center space-x-2 px-6 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-extrabold text-sm rounded-xl transition-all shadow-xl shadow-teal-500/30 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Trip...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  <span>Generate AI Itinerary</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
