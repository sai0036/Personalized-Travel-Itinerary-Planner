import { 
  TripGenerateRequest, 
  ItineraryResponse, 
  DayPlan, 
  PopularDestination,
  CuratedTrail,
  ConciergeChatResponse
} from '../types/trip';

const API_BASE = import.meta.env.VITE_API_URL || '';

export const api = {
  async generateTrip(request: TripGenerateRequest): Promise<ItineraryResponse> {
    const res = await fetch(`${API_BASE}/api/trips/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to generate trip' }));
      throw new Error(err.detail || 'Failed to generate itinerary');
    }
    return res.json();
  },

  async regenerateDay(
    dayNumber: number, 
    feedback: string, 
    currentTrip: ItineraryResponse
  ): Promise<DayPlan> {
    const res = await fetch(`${API_BASE}/api/trips/regenerate-day`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        day_number: dayNumber,
        feedback,
        current_trip: currentTrip,
      }),
    });
    if (!res.ok) {
      throw new Error('Failed to regenerate day');
    }
    return res.json();
  },

  async chatWithConcierge(
    destination: string,
    message: string,
    tripContext?: any
  ): Promise<ConciergeChatResponse> {
    const res = await fetch(`${API_BASE}/api/trips/concierge-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination,
        message,
        trip_context: tripContext
      }),
    });
    if (!res.ok) {
      throw new Error('Failed to get concierge response');
    }
    return res.json();
  },

  async listTrips(userId?: string): Promise<ItineraryResponse[]> {
    const url = userId 
      ? `${API_BASE}/api/trips?user_id=${encodeURIComponent(userId)}`
      : `${API_BASE}/api/trips`;
    const res = await fetch(url);
    if (!res.ok) return [];
    return res.json();
  },

  async getTrip(tripId: string): Promise<ItineraryResponse> {
    const res = await fetch(`${API_BASE}/api/trips/${tripId}`);
    if (!res.ok) {
      throw new Error('Trip not found');
    }
    return res.json();
  },

  async saveTrip(trip: ItineraryResponse): Promise<ItineraryResponse> {
    const res = await fetch(`${API_BASE}/api/trips/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trip),
    });
    if (!res.ok) throw new Error('Failed to save trip');
    return res.json();
  },

  async updateTrip(tripId: string, trip: ItineraryResponse): Promise<ItineraryResponse> {
    const res = await fetch(`${API_BASE}/api/trips/${tripId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(trip),
    });
    if (!res.ok) throw new Error('Failed to update trip');
    return res.json();
  },

  async deleteTrip(tripId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/trips/${tripId}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete trip');
  },

  async getPopularDestinations(): Promise<PopularDestination[]> {
    try {
      const res = await fetch(`${API_BASE}/api/destinations/popular`);
      if (!res.ok) return [];
      return res.json();
    } catch {
      return [];
    }
  },

  async getCuratedTrails(): Promise<CuratedTrail[]> {
    try {
      const res = await fetch(`${API_BASE}/api/destinations/curated-trails`);
      if (!res.ok) return [];
      return res.json();
    } catch {
      return [];
    }
  },

  async suggestDestinations(query: string): Promise<any[]> {
    if (!query) return [];
    try {
      const res = await fetch(`${API_BASE}/api/destinations/suggest?q=${encodeURIComponent(query)}`);
      if (!res.ok) return [];
      return res.json();
    } catch {
      return [];
    }
  },

  async registerUser(email: string, password: string, name: string): Promise<{ user: any; token: string }> {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(err.detail || 'Registration failed');
    }
    return res.json();
  },

  async loginUser(email: string, password: string): Promise<{ user: any; token: string }> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Invalid credentials' }));
      throw new Error(err.detail || 'Invalid credentials');
    }
    return res.json();
  }
};
