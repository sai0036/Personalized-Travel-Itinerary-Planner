from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime, timezone

def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()

class Activity(BaseModel):
    id: str = Field(default_factory=lambda: "")
    title: str
    description: str
    category: str = "sightseeing" # sightseeing, dining, leisure, transit, nightlife, adventure
    time_of_day: str = "morning" # morning, afternoon, evening, night
    time_slot: Optional[str] = "09:00 AM - 11:30 AM"
    estimated_duration: str = "2 hours"
    estimated_cost: float = 0.0
    cost_level: str = "$$" # Free, $, $$, $$$
    location_name: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    tips: Optional[str] = None

class DayPlan(BaseModel):
    day_number: int
    date: Optional[str] = None
    title: str = ""
    theme: str = ""
    activities: List[Activity] = []
    lunch_spot: Optional[Activity] = None
    dinner_spot: Optional[Activity] = None
    daily_tip: Optional[str] = None
    estimated_daily_cost: float = 0.0

class AccommodationRecommendation(BaseModel):
    name: str
    type: str # Boutique Hotel, Luxury Resort, Hostel, Apartment, etc.
    neighborhood: str
    price_range: str # e.g. "$120 - $180 / night"
    estimated_nightly_rate: float = 150.0
    description: str
    perks: List[str] = []
    image_url: Optional[str] = None

class TransportLogistics(BaseModel):
    airport_transfer: str
    local_transit_advice: str
    passes_and_cards: str
    estimated_total_transit_cost: float = 50.0
    tips: List[str] = []

class BudgetSummary(BaseModel):
    currency: str = "INR"
    total_estimated_cost: float = 0.0
    per_person_cost: float = 0.0
    accommodation_total: float = 0.0
    activities_total: float = 0.0
    food_total: float = 0.0
    transit_total: float = 0.0
    budget_tier: str = "moderate"

class TripGenerateRequest(BaseModel):
    destination: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    duration_days: int = Field(default=3, ge=1, le=14)
    travel_type: str = "solo" # solo, couple, family, group
    group_size: int = Field(default=1, ge=1, le=20)
    budget_tier: str = "moderate" # budget, moderate, luxury
    pace: str = "moderate" # relaxed, moderate, fast-paced
    interests: List[str] = Field(default_factory=lambda: ["Sightseeing", "Food & Dining"])
    dietary_restrictions: Optional[str] = None
    special_notes: Optional[str] = None

class RegenerateDayRequest(BaseModel):
    day_number: int
    feedback: Optional[str] = "Make it more scenic and relaxed"
    current_trip: Optional[Dict[str, Any]] = None

class ItineraryResponse(BaseModel):
    id: str
    title: str
    destination: str
    duration_days: int
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    cover_image: str = ""
    summary: str
    highlights: List[str] = []
    travel_type: str = "solo"
    group_size: int = 1
    budget_tier: str = "moderate"
    pace: str = "moderate"
    budget_summary: BudgetSummary
    accommodations: List[AccommodationRecommendation] = []
    transport: TransportLogistics
    days: List[DayPlan] = []
    packing_list: List[str] = []
    local_customs_and_tips: List[str] = []
    user_id: Optional[str] = None
    is_public: bool = False
    created_at: str = Field(default_factory=utc_now_iso)
    updated_at: str = Field(default_factory=utc_now_iso)

class PopularDestination(BaseModel):
    name: str
    country: str
    tagline: str
    category: str # Popular, Cultural, Romantic, Adventure, Offbeat, Workation
    image_url: str
    suggested_days: int = 4
    average_daily_budget: float = 120.0
    highlights: List[str] = Field(default_factory=list)

class CuratedTrail(BaseModel):
    id: str
    title: str
    destination: str
    tagline: str
    theme: str # Road Trip, Romance, Offbeat, Mountain, Cultural
    duration_days: int
    starting_budget: float
    image_url: str
    highlights: List[str] = Field(default_factory=list)
    preset: TripGenerateRequest

class ConciergeChatRequest(BaseModel):
    destination: str
    message: str
    trip_context: Optional[Dict[str, Any]] = None

class ConciergeChatResponse(BaseModel):
    reply: str
    suggestions: List[str] = Field(default_factory=list)

