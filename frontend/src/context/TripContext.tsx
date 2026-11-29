import React, { createContext, useContext, useEffect, useState } from 'react';
import { ItineraryResponse, TripGenerateRequest, Activity, DayPlan } from '../types/trip';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

interface TripContextType {
  activeTrip: ItineraryResponse | null;
  savedTrips: ItineraryResponse[];
  isLoading: boolean;
  isGenerating: boolean;
  error: string | null;
  generateTrip: (request: TripGenerateRequest) => Promise<ItineraryResponse>;
  regenerateDay: (dayNumber: number, feedback: string) => Promise<void>;
  updateActivity: (dayNumber: number, updatedActivity: Activity) => void;
  deleteActivity: (dayNumber: number, activityId: string) => void;
  addActivity: (dayNumber: number, newActivity: Activity) => void;
  saveCurrentTrip: () => Promise<void>;
  loadTrip: (tripId: string) => Promise<void>;
  deleteTrip: (tripId: string) => Promise<void>;
  setActiveTrip: (trip: ItineraryResponse | null) => void;
  clearActiveTrip: () => void;
  refreshSavedTrips: () => Promise<void>;
}

const TripContext = createContext<TripContextType | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [activeTrip, setActiveTrip] = useState<ItineraryResponse | null>(null);
  const [savedTrips, setSavedTrips] = useState<ItineraryResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const refreshSavedTrips = async () => {
    try {
      setIsLoading(true);
      const trips = await api.listTrips(user?.id);
      setSavedTrips(trips);
    } catch (err: any) {
      console.error('Failed to load trips:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshSavedTrips();
  }, [user]);

  const generateTrip = async (request: TripGenerateRequest): Promise<ItineraryResponse> => {
    setIsGenerating(true);
    setError(null);
    try {
      const trip = await api.generateTrip(request);
      if (user?.id) {
        trip.user_id = user.id;
      }
      setActiveTrip(trip);
      await refreshSavedTrips();
      return trip;
    } catch (err: any) {
      const msg = err.message || 'Failed to generate itinerary. Please try again.';
      setError(msg);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  const regenerateDay = async (dayNumber: number, feedback: string) => {
    if (!activeTrip) return;
    try {
      const newDay = await api.regenerateDay(dayNumber, feedback, activeTrip);
      
      const updatedDays = activeTrip.days.map((d) => 
        d.day_number === dayNumber ? newDay : d
      );

      // Recalculate activities total
      const newActivitiesTotal = updatedDays.reduce((acc, d) => 
        acc + d.activities.reduce((s, a) => s + (a.estimated_cost || 0), 0), 0
      );

      const updatedTrip: ItineraryResponse = {
        ...activeTrip,
        days: updatedDays,
        budget_summary: {
          ...activeTrip.budget_summary,
          activities_total: newActivitiesTotal,
          total_estimated_cost: 
            activeTrip.budget_summary.accommodation_total + 
            newActivitiesTotal + 
            activeTrip.budget_summary.food_total + 
            activeTrip.budget_summary.transit_total
        }
      };

      setActiveTrip(updatedTrip);
      await api.updateTrip(updatedTrip.id, updatedTrip);
      await refreshSavedTrips();
    } catch (err: any) {
      console.error('Failed to regenerate day:', err);
      throw err;
    }
  };

  const updateActivity = (dayNumber: number, updatedActivity: Activity) => {
    if (!activeTrip) return;
    const updatedDays = activeTrip.days.map((d) => {
      if (d.day_number !== dayNumber) return d;
      return {
        ...d,
        activities: d.activities.map((a) => (a.id === updatedActivity.id ? updatedActivity : a)),
      };
    });

    const updatedTrip: ItineraryResponse = {
      ...activeTrip,
      days: updatedDays,
    };
    setActiveTrip(updatedTrip);
    api.updateTrip(updatedTrip.id, updatedTrip).catch(console.error);
  };

  const deleteActivity = (dayNumber: number, activityId: string) => {
    if (!activeTrip) return;
    const updatedDays = activeTrip.days.map((d) => {
      if (d.day_number !== dayNumber) return d;
      return {
        ...d,
        activities: d.activities.filter((a) => a.id !== activityId),
      };
    });

    const updatedTrip: ItineraryResponse = {
      ...activeTrip,
      days: updatedDays,
    };
    setActiveTrip(updatedTrip);
    api.updateTrip(updatedTrip.id, updatedTrip).catch(console.error);
  };

  const addActivity = (dayNumber: number, newActivity: Activity) => {
    if (!activeTrip) return;
    const updatedDays = activeTrip.days.map((d) => {
      if (d.day_number !== dayNumber) return d;
      return {
        ...d,
        activities: [...d.activities, newActivity],
      };
    });

    const updatedTrip: ItineraryResponse = {
      ...activeTrip,
      days: updatedDays,
    };
    setActiveTrip(updatedTrip);
    api.updateTrip(updatedTrip.id, updatedTrip).catch(console.error);
  };

  const saveCurrentTrip = async () => {
    if (!activeTrip) return;
    try {
      await api.saveTrip(activeTrip);
      await refreshSavedTrips();
    } catch (err) {
      console.error('Failed to save trip:', err);
    }
  };

  const loadTrip = async (tripId: string) => {
    setIsLoading(true);
    try {
      const trip = await api.getTrip(tripId);
      setActiveTrip(trip);
    } catch (err: any) {
      setError(err.message || 'Could not load trip');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTrip = async (tripId: string) => {
    try {
      await api.deleteTrip(tripId);
      if (activeTrip?.id === tripId) {
        setActiveTrip(null);
      }
      await refreshSavedTrips();
    } catch (err: any) {
      console.error('Failed to delete trip:', err);
    }
  };

  const clearActiveTrip = () => {
    setActiveTrip(null);
  };

  return (
    <TripContext.Provider
      value={{
        activeTrip,
        savedTrips,
        isLoading,
        isGenerating,
        error,
        generateTrip,
        regenerateDay,
        updateActivity,
        deleteActivity,
        addActivity,
        saveCurrentTrip,
        loadTrip,
        deleteTrip,
        setActiveTrip,
        clearActiveTrip,
        refreshSavedTrips,
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export const useTrips = () => {
  const context = useContext(TripContext);
  if (!context) throw new Error('useTrips must be used within a TripProvider');
  return context;
};
