import React from 'react';
import { 
  Compass, 
  Sparkles, 
  MapPin, 
  User, 
  LogOut, 
  PlusCircle, 
  BookmarkCheck, 
  Bot, 
  Sun, 
  Moon 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTrips } from '../context/TripContext';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  onOpenWizard: () => void;
  onOpenAuth: () => void;
  onOpenConcierge: () => void;
  currentView: 'home' | 'itinerary' | 'dashboard';
  setCurrentView: (view: 'home' | 'itinerary' | 'dashboard') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenWizard,
  onOpenAuth,
  onOpenConcierge,
  currentView,
  setCurrentView,
}) => {
  const { user, isGuest, signOut } = useAuth();
  const { savedTrips, activeTrip } = useTrips();
  const { theme, toggleTheme } = useTheme();

  const scrollToSection = (id: string) => {
    if (currentView !== 'home') {
      setCurrentView('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b dark:border-slate-800/80 border-slate-200/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div 
          onClick={() => setCurrentView('home')} 
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-500 dark:from-white dark:via-slate-200 dark:to-teal-200 bg-clip-text text-transparent">
                WanderAI
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/30 rounded-md">
                INR &bull; ₹
              </span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 tracking-wide font-medium hidden sm:block">
              AI Travel Planner &bull; Inspired by The Tarzan Way
            </p>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center space-x-1">
          <button
            onClick={() => setCurrentView('home')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'home'
                ? 'dark:bg-slate-800 bg-teal-50 text-teal-600 dark:text-teal-400 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            Explore
          </button>

          <button
            onClick={() => scrollToSection('curated-trails')}
            className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
          >
            Curated Trails
          </button>

          <button
            onClick={() => scrollToSection('why-us')}
            className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-colors"
          >
            Why Us
          </button>

          {activeTrip && (
            <button
              onClick={() => setCurrentView('itinerary')}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                currentView === 'itinerary'
                  ? 'dark:bg-slate-800 bg-teal-50 text-teal-600 dark:text-teal-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-500" />
              <span>Current Itinerary</span>
            </button>
          )}

          <button
            onClick={() => setCurrentView('dashboard')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1.5 ${
              currentView === 'dashboard'
                ? 'dark:bg-slate-800 bg-teal-50 text-teal-600 dark:text-teal-400 font-semibold'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/50'
            }`}
          >
            <BookmarkCheck className="w-4 h-4 text-slate-400" />
            <span>My Trips</span>
            {savedTrips.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-teal-500/20 text-teal-700 dark:text-teal-300 text-xs rounded-full font-bold">
                {savedTrips.length}
              </span>
            )}
          </button>
        </nav>

        {/* Actions & Theme Toggle */}
        <div className="flex items-center space-x-2">
          {/* Light / Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 bg-slate-100 dark:bg-slate-850 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-all active:scale-95 flex items-center justify-center"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* Ask Concierge Quick Button */}
          <button
            onClick={onOpenConcierge}
            className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-slate-800/90 hover:bg-teal-100 dark:hover:bg-slate-800 text-teal-700 dark:text-teal-300 text-xs font-semibold border border-teal-200 dark:border-teal-500/30 transition-all hover:scale-[1.02]"
          >
            <Bot className="w-3.5 h-3.5 text-teal-500" />
            <span>Concierge</span>
          </button>

          <button
            onClick={onOpenWizard}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-teal-500/25 transition-all hover:shadow-teal-500/40 hover:-translate-y-0.5 active:translate-y-0"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Plan Trip</span>
            <span className="sm:hidden">Plan</span>
          </button>

          {/* User profile / Auth */}
          {user && !isGuest ? (
            <div className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-teal-600 dark:text-teal-400 font-bold text-xs">
                {user.email ? user.email[0].toUpperCase() : 'U'}
              </div>
              <button
                onClick={signOut}
                title="Sign out"
                className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800/70 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors"
            >
              <User className="w-3.5 h-3.5 text-teal-500" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
