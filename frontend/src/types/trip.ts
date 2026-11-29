export type TravelType = 'solo' | 'couple' | 'family' | 'group';
export type BudgetTier = 'budget' | 'moderate' | 'luxury';
export type Pace = 'relaxed' | 'moderate' | 'fast-paced';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: string;
  time_of_day: TimeOfDay;
  time_slot?: string;
  estimated_duration: string;
  estimated_cost: number;
  cost_level: string;
  location_name: string;
  latitude?: number;
  longitude?: number;
  image_url?: string;
  tips?: string;
}

export interface DayPlan {
  day_number: number;
  date?: string;
  title: string;
  theme: string;
  activities: Activity[];
  lunch_spot?: Activity;
  dinner_spot?: Activity;
  daily_tip?: string;
  estimated_daily_cost: number;
}

export interface AccommodationRecommendation {
  name: string;
  type: string;
  neighborhood: string;
  price_range: string;
  estimated_nightly_rate: number;
  description: string;
  perks: string[];
  image_url?: string;
}

export interface TransportLogistics {
  airport_transfer: string;
  local_transit_advice: string;
  passes_and_cards: string;
  estimated_total_transit_cost: number;
  tips: string[];
}

export interface BudgetSummary {
  currency: string;
  total_estimated_cost: number;
  per_person_cost: number;
  accommodation_total: number;
  activities_total: number;
  food_total: number;
  transit_total: number;
  budget_tier: string;
}

export interface ItineraryResponse {
  id: string;
  title: string;
  destination: string;
  duration_days: number;
  start_date?: string;
  end_date?: string;
  cover_image: string;
  summary: string;
  highlights: string[];
  travel_type: TravelType;
  group_size: number;
  budget_tier: BudgetTier;
  pace: Pace;
  budget_summary: BudgetSummary;
  accommodations: AccommodationRecommendation[];
  transport: TransportLogistics;
  days: DayPlan[];
  packing_list: string[];
  local_customs_and_tips: string[];
  user_id?: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface TripGenerateRequest {
  destination: string;
  start_date?: string;
  end_date?: string;
  duration_days: number;
  travel_type: TravelType;
  group_size: number;
  budget_tier: BudgetTier;
  pace: Pace;
  interests: string[];
  dietary_restrictions?: string;
  special_notes?: string;
}

export interface PopularDestination {
  name: string;
  country: string;
  tagline: string;
  category: string;
  image_url: string;
  suggested_days: number;
  average_daily_budget: number;
  highlights?: string[];
}

export interface CuratedTrail {
  id: string;
  title: string;
  destination: string;
  tagline: string;
  theme: string;
  duration_days: number;
  starting_budget: number;
  image_url: string;
  highlights: string[];
  preset: TripGenerateRequest;
}

export interface ConciergeChatRequest {
  destination: string;
  message: string;
  trip_context?: any;
}

export interface ConciergeChatResponse {
  reply: string;
  suggestions: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'concierge';
  text: string;
  timestamp: string;
  suggestions?: string[];
}
