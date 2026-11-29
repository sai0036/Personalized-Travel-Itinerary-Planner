import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { TripWizardModal } from './components/TripWizard/TripWizardModal';
import { AuthModal } from './components/Auth/AuthModal';
import { ItineraryHeader } from './components/Itinerary/ItineraryHeader';
import { DayCard } from './components/Itinerary/DayCard';
import { ActivityModal } from './components/Itinerary/ActivityModal';
import { AccommodationCard } from './components/Itinerary/AccommodationCard';
import { TransportCard } from './components/Itinerary/TransportCard';
import { BudgetBreakdown } from './components/Itinerary/BudgetBreakdown';
import { InteractiveMap } from './components/Itinerary/InteractiveMap';
import { PackingList } from './components/Itinerary/PackingList';
import { TripList } from './components/Dashboard/TripList';
import { ConciergeDrawer } from './components/Concierge/ConciergeDrawer';
import { useTrips } from './context/TripContext';
import { api } from './services/api';
import { 
  PopularDestination, 
  CuratedTrail,
  TripGenerateRequest, 
  Activity 
} from './types/trip';
import { Calendar, AlertCircle, Bot } from 'lucide-react';

export const App: React.FC = () => {
  const { 
    activeTrip, 
    savedTrips, 
    generateTrip, 
    regenerateDay, 
    updateActivity, 
    deleteActivity, 
    addActivity, 
    saveCurrentTrip, 
    loadTrip, 
    deleteTrip, 
    clearActiveTrip,
    error 
  } = useTrips();

  const [currentView, setCurrentView] = useState<'home' | 'itinerary' | 'dashboard'>('home');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [conciergeDestination, setConciergeDestination] = useState('');

  const [popularDestinations, setPopularDestinations] = useState<PopularDestination[]>([]);
  const [curatedTrails, setCuratedTrails] = useState<CuratedTrail[]>([]);
  const [wizardDestination, setWizardDestination] = useState('');
  const [wizardPreset, setWizardPreset] = useState<Partial<TripGenerateRequest>>({});

  // Day selection in itinerary
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);

  // Activity modal state
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityToEdit, setActivityToEdit] = useState<Activity | null>(null);
  const [targetDayForActivity, setTargetDayForActivity] = useState(1);

  useEffect(() => {
    api.getPopularDestinations().then(setPopularDestinations).catch(console.error);
    api.getCuratedTrails().then(setCuratedTrails).catch(console.error);
  }, []);

  useEffect(() => {
    if (activeTrip) {
      setCurrentView('itinerary');
      setSelectedDayNumber(1);
    }
  }, [activeTrip?.id]);

  const handleStartPlanning = (destination?: string, preset?: Partial<TripGenerateRequest>) => {
    setWizardDestination(destination || '');
    setWizardPreset(preset || {});
    setIsWizardOpen(true);
  };

  const handleOpenConcierge = (destination?: string) => {
    const dest = destination || activeTrip?.destination || 'Your Dream Destination';
    setConciergeDestination(dest);
    setIsConciergeOpen(true);
  };

  const handleWizardSubmit = async (request: TripGenerateRequest) => {
    const trip = await generateTrip(request);
    setCurrentView('itinerary');
    setSelectedDayNumber(1);
  };

  const handleEditActivity = (dayNumber: number, activity: Activity) => {
    setTargetDayForActivity(dayNumber);
    setActivityToEdit(activity);
    setIsActivityModalOpen(true);
  };

  const handleAddActivityClick = (dayNumber: number) => {
    setTargetDayForActivity(dayNumber);
    setActivityToEdit(null);
    setIsActivityModalOpen(true);
  };

  const handleSaveActivityModal = (activity: Activity) => {
    if (activityToEdit) {
      updateActivity(targetDayForActivity, activity);
    } else {
      addActivity(targetDayForActivity, activity);
    }
  };

  const activeDay = activeTrip?.days.find((d) => d.day_number === selectedDayNumber) || activeTrip?.days[0];

  return (
    <div className="min-h-screen flex flex-col dark:bg-slate-950 bg-slate-50 dark:text-slate-100 text-slate-900 transition-colors">
      <Navbar
        onOpenWizard={() => handleStartPlanning()}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenConcierge={() => handleOpenConcierge()}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      {error && (
        <div className="bg-rose-500/20 border-b border-rose-500/30 text-rose-200 text-xs px-4 py-2.5 flex items-center justify-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <main className="flex-1">
        {/* VIEW 1: HOME */}
        {currentView === 'home' && (
          <Hero
            onStartPlanning={handleStartPlanning}
            popularDestinations={popularDestinations}
            curatedTrails={curatedTrails}
            onOpenConcierge={handleOpenConcierge}
          />
        )}

        {/* VIEW 2: ITINERARY */}
        {currentView === 'itinerary' && activeTrip && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
            {/* Header with hero cover photo and details */}
            <ItineraryHeader
              trip={activeTrip}
              onBack={() => setCurrentView('dashboard')}
              onSave={saveCurrentTrip}
              onOpenConcierge={() => handleOpenConcierge(activeTrip.destination)}
            />

            {/* Day Selector Tabs */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 border-b dark:border-slate-800 border-slate-200">
              {activeTrip.days.map((day) => (
                <button
                  key={day.day_number}
                  onClick={() => setSelectedDayNumber(day.day_number)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center space-x-2 ${
                    selectedDayNumber === day.day_number
                      ? 'bg-teal-500 text-slate-950 shadow-lg shadow-teal-500/25 scale-[1.02]'
                      : 'dark:bg-slate-900 bg-white hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 text-slate-700 border dark:border-slate-800 border-slate-200 shadow-sm'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Day {day.day_number}</span>
                </button>
              ))}
            </div>

            {/* Day Timeline Card */}
            {activeDay && (
              <DayCard
                day={activeDay}
                onRegenerateDay={regenerateDay}
                onEditActivity={handleEditActivity}
                onDeleteActivity={deleteActivity}
                onAddActivity={handleAddActivityClick}
              />
            )}

            {/* Interactive Route Map */}
            <InteractiveMap
              days={activeTrip.days}
              selectedDayNumber={selectedDayNumber}
              destination={activeTrip.destination}
            />

            {/* Stays & Accommodations */}
            <AccommodationCard accommodations={activeTrip.accommodations} />

            {/* Transport & Navigation */}
            <TransportCard transport={activeTrip.transport} />

            {/* Estimated Budget Breakdown */}
            <BudgetBreakdown
              budget={activeTrip.budget_summary}
              groupSize={activeTrip.group_size}
            />

            {/* Packing List & Local Customs */}
            <PackingList
              items={activeTrip.packing_list}
              tips={activeTrip.local_customs_and_tips}
            />
          </div>
        )}

        {/* VIEW 3: DASHBOARD */}
        {currentView === 'dashboard' && (
          <TripList
            trips={savedTrips}
            onSelectTrip={(id) => {
              loadTrip(id);
              setCurrentView('itinerary');
            }}
            onDeleteTrip={deleteTrip}
            onOpenWizard={() => handleStartPlanning()}
          />
        )}
      </main>

      <Footer />

      {/* Floating AI Concierge Button (Kaira) */}
      <button
        onClick={() => handleOpenConcierge()}
        className="fixed bottom-6 right-6 z-40 flex items-center space-x-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-extrabold text-xs sm:text-sm shadow-2xl shadow-teal-500/35 transition-all hover:scale-105 active:scale-95 group"
      >
        <div className="relative">
          <Bot className="w-5 h-5 stroke-[2.5]" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-300 border-2 border-slate-950 rounded-full animate-pulse" />
        </div>
        <span className="hidden sm:inline">Ask AI Concierge</span>
      </button>

      {/* Modals & Drawer */}
      <TripWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onSubmit={handleWizardSubmit}
        initialDestination={wizardDestination}
        presetData={wizardPreset}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      <ActivityModal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        onSave={handleSaveActivityModal}
        activityToEdit={activityToEdit}
      />

      <ConciergeDrawer
        isOpen={isConciergeOpen}
        onClose={() => setIsConciergeOpen(false)}
        destination={conciergeDestination}
        tripContext={activeTrip}
      />
    </div>
  );
};
