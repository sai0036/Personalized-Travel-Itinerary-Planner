import json
import uuid
import logging
from typing import Optional, Dict, Any, List
from datetime import datetime, timezone

def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()
from app.config import settings
from app.models.schemas import (
    TripGenerateRequest,
    ItineraryResponse,
    DayPlan,
    Activity,
    AccommodationRecommendation,
    TransportLogistics,
    BudgetSummary,
)
from app.services.unsplash_service import get_destination_image, get_activity_image

logger = logging.getLogger(__name__)

# Sample coordinates for popular cities
CITY_COORDINATES = {
    "paris": (48.8566, 2.3522),
    "tokyo": (35.6762, 139.6503),
    "kyoto": (35.0116, 135.7681),
    "rome": (41.9028, 12.4964),
    "new york": (40.7128, -74.0060),
    "barcelona": (41.3879, 2.1699),
    "london": (51.5074, -0.1278),
    "bali": (-8.4095, 115.1889),
    "santorini": (36.3932, 25.4615),
    "dubai": (25.2048, 55.2708),
    "sydney": (-33.8688, 151.2093),
    "amsterdam": (52.3676, 4.9041),
}

class GroqService:
    def __init__(self):
        self.client = None
        if settings.GROQ_API_KEY:
            try:
                from groq import Groq
                self.client = Groq(api_key=settings.GROQ_API_KEY)
                logger.info("Groq client initialized successfully.")
            except Exception as e:
                logger.warning(f"Groq initialization failed: {e}. Fallback generator will be active.")
        else:
            logger.info("No GROQ_API_KEY set. Operating in procedural fallback mode.")

    async def generate_itinerary(self, req: TripGenerateRequest) -> ItineraryResponse:
        cover_image = await get_destination_image(req.destination)
        
        if self.client:
            try:
                itinerary = await self._generate_with_groq(req, cover_image)
                if itinerary:
                    return itinerary
            except Exception as e:
                logger.error(f"Groq API generation error: {e}. Falling back to procedural generation.")
                
        # Fallback procedural generation
        return await self._generate_procedural_itinerary(req, cover_image)

    async def regenerate_single_day(self, day_number: int, feedback: str, current_trip: Dict[str, Any]) -> DayPlan:
        destination = current_trip.get("destination", "Destination")
        
        if self.client:
            try:
                prompt = f"""
                You are an expert travel concierge.
                Regenerate Day {day_number} for an itinerary in {destination}.
                User Feedback: "{feedback}"
                
                Respond ONLY with a valid JSON object matching this schema:
                {{
                  "day_number": {day_number},
                  "title": "Day title",
                  "theme": "Theme description",
                  "activities": [
                    {{
                      "id": "act_{day_number}_1",
                      "title": "Activity name",
                      "description": "Engaging description",
                      "category": "sightseeing",
                      "time_of_day": "morning",
                      "time_slot": "09:00 AM - 11:30 AM",
                      "estimated_duration": "2.5 hours",
                      "estimated_cost": 25.0,
                      "cost_level": "$$",
                      "location_name": "Location",
                      "tips": "Practical tip"
                    }},
                    {{
                      "id": "act_{day_number}_2",
                      "title": "Lunch spot",
                      "description": "Dining description",
                      "category": "dining",
                      "time_of_day": "afternoon",
                      "time_slot": "12:30 PM - 02:00 PM",
                      "estimated_duration": "1.5 hours",
                      "estimated_cost": 30.0,
                      "cost_level": "$$",
                      "location_name": "Restaurant Name",
                      "tips": "Reservations advised"
                    }},
                    {{
                      "id": "act_{day_number}_3",
                      "title": "Afternoon exploration",
                      "description": "Afternoon spot",
                      "category": "sightseeing",
                      "time_of_day": "afternoon",
                      "time_slot": "02:30 PM - 05:30 PM",
                      "estimated_duration": "3 hours",
                      "estimated_cost": 20.0,
                      "cost_level": "$",
                      "location_name": "Location",
                      "tips": "Great sunset spot"
                    }},
                    {{
                      "id": "act_{day_number}_4",
                      "title": "Dinner & Evening",
                      "description": "Evening dining and atmosphere",
                      "category": "dining",
                      "time_of_day": "evening",
                      "time_slot": "07:30 PM - 09:30 PM",
                      "estimated_duration": "2 hours",
                      "estimated_cost": 45.0,
                      "cost_level": "$$$",
                      "location_name": "Evening Venue",
                      "tips": "Try local specialty"
                    }}
                  ],
                  "daily_tip": "Advice for this day",
                  "estimated_daily_cost": 120.0
                }}
                """
                completion = self.client.chat.completions.create(
                    model=settings.GROQ_MODEL,
                    messages=[
                        {"role": "system", "content": "You are a professional travel planner. Output strictly valid JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.7,
                    response_format={"type": "json_object"}
                )
                data = json.loads(completion.choices[0].message.content)
                day_plan = DayPlan(**data)
                # Enrich images
                for act in day_plan.activities:
                    act.image_url = await get_activity_image(act.title, destination, act.category)
                return day_plan
            except Exception as e:
                logger.error(f"Groq regenerate day error: {e}")

        # Fallback regenerated day
        return await self._generate_fallback_day(day_number, destination, feedback)

    async def _generate_with_groq(self, req: TripGenerateRequest, cover_image: str) -> Optional[ItineraryResponse]:
        interests_str = ", ".join(req.interests) if req.interests else "General highlights"
        
        system_instruction = """
        You are a master travel curator, creating hyper-personalized, realistic, and inspiring day-by-day travel itineraries.
        Always output STRICT, VALID JSON with no markdown wrapping or extra comments.
        Respect budget brackets (budget = economical/hostels/street food, moderate = charming hotels/bistros, luxury = 5-star/fine dining).
        Respect travel type (solo = safety & connection, couple = scenic & romantic, group = fun & coordination).
        Ensure realistic travel logistics, local cuisine, and latitude/longitude estimates.
        """

        prompt = f"""
        Destination: {req.destination}
        Duration: {req.duration_days} days
        Travel Type: {req.travel_type} (Group size: {req.group_size})
        Budget Tier: {req.budget_tier}
        Pacing: {req.pace}
        Interests: {interests_str}
        Dietary Restrictions: {req.dietary_restrictions or 'None'}
        Special Notes: {req.special_notes or 'None'}

        Produce a JSON object with this exact structure:
        {{
          "title": "Evocative Trip Title",
          "summary": "Compelling 2-3 sentence overview of this curated trip.",
          "highlights": ["Highlight 1", "Highlight 2", "Highlight 3", "Highlight 4"],
          "budget_summary": {{
            "currency": "USD",
            "total_estimated_cost": 850.0,
            "per_person_cost": 850.0,
            "accommodation_total": 450.0,
            "activities_total": 180.0,
            "food_total": 160.0,
            "transit_total": 60.0,
            "budget_tier": "{req.budget_tier}"
          }},
          "accommodations": [
            {{
              "name": "Hotel Name",
              "type": "Boutique Hotel",
              "neighborhood": "Central Neighborhood",
              "price_range": "$120 - $160 / night",
              "estimated_nightly_rate": 140.0,
              "description": "Why this place matches the traveler style.",
              "perks": ["Free Breakfast", "Walking Distance", "Rooftop View"]
            }}
          ],
          "transport": {{
            "airport_transfer": "Detailed instructions on getting from airport/station to city center.",
            "local_transit_advice": "Advice on metros, buses, rideshares, or walking.",
            "passes_and_cards": "Recommended tourist transit pass or ticketing app.",
            "estimated_total_transit_cost": 50.0,
            "tips": ["Tip 1", "Tip 2"]
          }},
          "days": [
            {{
              "day_number": 1,
              "title": "Arrival & Iconic Landmarks",
              "theme": "Settling in and discovering the heartbeat of the city",
              "activities": [
                {{
                  "id": "act_1_1",
                  "title": "Morning Landmark",
                  "description": "What to see, how to experience it.",
                  "category": "sightseeing",
                  "time_of_day": "morning",
                  "time_slot": "09:30 AM - 12:00 PM",
                  "estimated_duration": "2.5 hours",
                  "estimated_cost": 20.0,
                  "cost_level": "$$",
                  "location_name": "Landmark Name",
                  "latitude": 48.8584,
                  "longitude": 2.2945,
                  "tips": "Book tickets in advance to skip lines."
                }},
                {{
                  "id": "act_1_2",
                  "title": "Local Lunch Gem",
                  "description": "Authentic dining recommendation.",
                  "category": "dining",
                  "time_of_day": "afternoon",
                  "time_slot": "12:30 PM - 02:00 PM",
                  "estimated_duration": "1.5 hours",
                  "estimated_cost": 25.0,
                  "cost_level": "$$",
                  "location_name": "Bistro Name",
                  "latitude": 48.8570,
                  "longitude": 2.2960,
                  "tips": "Try the regional specialty."
                }},
                {{
                  "id": "act_1_3",
                  "title": "Afternoon Stroll & Culture",
                  "description": "Immersive cultural visit or scenic walk.",
                  "category": "culture",
                  "time_of_day": "afternoon",
                  "time_slot": "02:30 PM - 05:30 PM",
                  "estimated_duration": "3 hours",
                  "estimated_cost": 15.0,
                  "cost_level": "$",
                  "location_name": "Historic District",
                  "latitude": 48.8530,
                  "longitude": 2.3499,
                  "tips": "Wear comfortable walking shoes."
                }},
                {{
                  "id": "act_1_4",
                  "title": "Evening Dinner & Night Atmosphere",
                  "description": "Memorable evening experience.",
                  "category": "dining",
                  "time_of_day": "evening",
                  "time_slot": "07:30 PM - 10:00 PM",
                  "estimated_duration": "2.5 hours",
                  "estimated_cost": 45.0,
                  "cost_level": "$$$",
                  "location_name": "Evening Spot",
                  "latitude": 48.8540,
                  "longitude": 2.3480,
                  "tips": "Check sunset times for best views."
                }}
              ],
              "daily_tip": "Helpful logistical tip for day 1.",
              "estimated_daily_cost": 105.0
            }}
          ],
          "packing_list": ["Comfortable walking sneakers", "Universal power adapter", "Light layer / jacket", "Portable power bank", "Reusable water bottle"],
          "local_customs_and_tips": ["Tipping norms and currency advice", "Greeting etiquette in local language", "Safety and neighborhood awareness"]
        }}
        Generate exactly {req.duration_days} days.
        """

        completion = self.client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": prompt}
            ],
            temperature=0.6,
            response_format={"type": "json_object"}
        )

        content = completion.choices[0].message.content
        data = json.loads(content)

        trip_id = f"trip_{uuid.uuid4().hex[:10]}"
        
        # Build DayPlan objects and enrich activity images
        days = []
        for d in data.get("days", []):
            acts = []
            for a in d.get("activities", []):
                act_obj = Activity(**a)
                if not act_obj.id:
                    act_obj.id = f"act_{uuid.uuid4().hex[:6]}"
                act_obj.image_url = await get_activity_image(act_obj.title, req.destination, act_obj.category)
                acts.append(act_obj)
            d["activities"] = acts
            days.append(DayPlan(**d))

        # Accommodations
        accommodations = [AccommodationRecommendation(**acc) for acc in data.get("accommodations", [])]
        for acc in accommodations:
            acc.image_url = await get_activity_image(acc.name, req.destination, "hotel")

        transport = TransportLogistics(**data.get("transport", {}))
        budget_summary = BudgetSummary(**data.get("budget_summary", {}))

        return ItineraryResponse(
            id=trip_id,
            title=data.get("title", f"{req.duration_days}-Day Trip to {req.destination}"),
            destination=req.destination,
            duration_days=req.duration_days,
            start_date=req.start_date,
            end_date=req.end_date,
            cover_image=cover_image,
            summary=data.get("summary", f"A customized {req.duration_days}-day itinerary tailored for your {req.travel_type} trip to {req.destination}."),
            highlights=data.get("highlights", []),
            travel_type=req.travel_type,
            group_size=req.group_size,
            budget_tier=req.budget_tier,
            pace=req.pace,
            budget_summary=budget_summary,
            accommodations=accommodations,
            transport=transport,
            days=days,
            packing_list=data.get("packing_list", []),
            local_customs_and_tips=data.get("local_customs_and_tips", []),
            created_at=utc_now_iso(),
            updated_at=utc_now_iso()
        )

    async def _generate_fallback_day(self, day_number: int, destination: str, feedback: str) -> DayPlan:
        """Procedural replacement day when requested."""
        base_coords = (48.8566, 2.3522)
        for k, coords in CITY_COORDINATES.items():
            if k in destination.lower():
                base_coords = coords
                break

        acts = [
            Activity(
                id=f"act_regen_{day_number}_1",
                title=f"Morning Discovery & Scenic Walk",
                description=f"Tailored to your preference: {feedback}. Enjoy a refreshed morning route taking in beautiful local architecture and green spaces.",
                category="sightseeing",
                time_of_day="morning",
                time_slot="09:00 AM - 11:30 AM",
                estimated_duration="2.5 hours",
                estimated_cost=20.0,
                cost_level="$",
                location_name=f"{destination} Historic Quarter",
                latitude=base_coords[0] + 0.005,
                longitude=base_coords[1] + 0.005,
                tips="Quieter in the early morning; great for photos."
            ),
            Activity(
                id=f"act_regen_{day_number}_2",
                title="Curated Lunch at Local Garden Cafe",
                description="Relaxed artisan lunch with seasonal local specialties and fresh beverages.",
                category="dining",
                time_of_day="afternoon",
                time_slot="12:30 PM - 02:00 PM",
                estimated_duration="1.5 hours",
                estimated_cost=28.0,
                cost_level="$$",
                location_name=f"Garden Cafe {destination}",
                latitude=base_coords[0] + 0.003,
                longitude=base_coords[1] + 0.008,
                tips="Ask for patio seating if the weather is pleasant."
            ),
            Activity(
                id=f"act_regen_{day_number}_3",
                title="Immersive Cultural & Artisan Experience",
                description="Explore local craft workshops, scenic viewpoints, and neighborhood boutiques.",
                category="culture",
                time_of_day="afternoon",
                time_slot="02:30 PM - 05:30 PM",
                estimated_duration="3 hours",
                estimated_cost=15.0,
                cost_level="$",
                location_name=f"{destination} Arts District",
                latitude=base_coords[0] - 0.004,
                longitude=base_coords[1] + 0.006,
                tips="Pick up authentic souvenirs made by local creators."
            ),
            Activity(
                id=f"act_regen_{day_number}_4",
                title="Sunset Dining & Atmosphere",
                description="An atmospheric dinner celebrating local culinary traditions with evening skyline views.",
                category="dining",
                time_of_day="evening",
                time_slot="07:30 PM - 10:00 PM",
                estimated_duration="2.5 hours",
                estimated_cost=42.0,
                cost_level="$$$",
                location_name=f"{destination} Rooftop Lounge",
                latitude=base_coords[0] + 0.002,
                longitude=base_coords[1] - 0.003,
                tips="Reserve a sunset table 30 minutes before golden hour."
            ),
        ]

        for a in acts:
            a.image_url = await get_activity_image(a.title, destination, a.category)

        return DayPlan(
            day_number=day_number,
            title=f"Customized Exploration ({feedback[:30]}...)",
            theme=f"Refreshed day tailored specifically to: {feedback}",
            activities=acts,
            daily_tip="Take time to savor the relaxed pacing and local ambiance.",
            estimated_daily_cost=105.0
        )

    async def _generate_procedural_itinerary(self, req: TripGenerateRequest, cover_image: str) -> ItineraryResponse:
        """High-fidelity procedural generator when Groq API key is not configured."""
        dest = req.destination.strip().title()
        trip_id = f"trip_{uuid.uuid4().hex[:10]}"
        
        # Budget scaling factors
        budget_multipliers = {"budget": 0.6, "moderate": 1.0, "luxury": 2.5}
        mult = budget_multipliers.get(req.budget_tier.lower(), 1.0)
        
        daily_stay = round(3500.0 * mult, 0)
        daily_act = round(1200.0 * mult, 0)
        daily_food = round(1200.0 * mult, 0)
        transit_per_day = round(450.0 * mult, 0)

        total_accommodation = daily_stay * (req.duration_days - 1 if req.duration_days > 1 else 1)
        total_activities = daily_act * req.duration_days * req.group_size
        total_food = daily_food * req.duration_days * req.group_size
        total_transit = transit_per_day * req.duration_days * req.group_size
        grand_total = total_accommodation + total_activities + total_food + total_transit

        budget_summary = BudgetSummary(
            currency="INR",
            total_estimated_cost=round(grand_total, 2),
            per_person_cost=round(grand_total / req.group_size, 2),
            accommodation_total=round(total_accommodation, 2),
            activities_total=round(total_activities, 2),
            food_total=round(total_food, 2),
            transit_total=round(total_transit, 2),
            budget_tier=req.budget_tier
        )

        base_coords = (48.8566, 2.3522)
        for k, coords in CITY_COORDINATES.items():
            if k in dest.lower():
                base_coords = coords
                break

        # Generate days
        day_themes = [
            ("Arrival & Historic Icons", "Marvel at top world-renowned monuments and enjoy an introductory walking orientation."),
            ("Culture, Neighborhoods & Hidden Gems", "Wander through historic quarters, visit world-class galleries, and discover local boutiques."),
            ("Culinary Mastery & Scenic Vistas", "Taste street delicacies or Michelin-starred flavors with panoramic city viewpoints."),
            ("Nature, Parks & Waterfront Relaxation", "Breathe in serene botanical gardens, riverfront promenades, and tranquil escapes."),
            ("Artisan Workshops & Night Vibes", "Dive into evening markets, craft ateliers, and lively twilight entertainment."),
            ("Day Excursion & Surrounding Landscapes", "Venture slightly outside the city center to scenic hills, coastal coves, or historic palaces."),
            ("Grand Finale & Souvenir Hunt", "Revisit favorite spots, savor a farewell feast, and pick up authentic mementos.")
        ]

        days: List[DayPlan] = []
        for i in range(1, req.duration_days + 1):
            theme_idx = (i - 1) % len(day_themes)
            title, theme_desc = day_themes[theme_idx]

            acts = [
                Activity(
                    id=f"act_{i}_1",
                    title=f"{dest} Iconic Morning Landmark",
                    description=f"Begin Day {i} exploring an architectural wonder and world-famous heritage site in {dest}.",
                    category="sightseeing",
                    time_of_day="morning",
                    time_slot="09:00 AM - 11:30 AM",
                    estimated_duration="2.5 hours",
                    estimated_cost=round(600.0 * mult, 0),
                    cost_level="₹" if mult < 0.8 else ("₹₹₹" if mult > 1.8 else "₹₹"),
                    location_name=f"{dest} Old Town",
                    latitude=base_coords[0] + (i * 0.003),
                    longitude=base_coords[1] + (i * 0.004),
                    tips="Book the earliest entry slot to enjoy serene surroundings and soft morning lighting."
                ),
                Activity(
                    id=f"act_{i}_2",
                    title=f"Curated {dest} Lunch Bistro",
                    description=f"Savor authentic local delicacies matching your '{req.budget_tier}' budget and food preferences.",
                    category="dining",
                    time_of_day="afternoon",
                    time_slot="12:30 PM - 02:00 PM",
                    estimated_duration="1.5 hours",
                    estimated_cost=round(750.0 * mult, 0),
                    cost_level="₹" if mult < 0.8 else ("₹₹₹" if mult > 1.8 else "₹₹"),
                    location_name=f"Central {dest} Bistro",
                    latitude=base_coords[0] + (i * 0.002),
                    longitude=base_coords[1] - (i * 0.003),
                    tips="Try the daily chef special paired with house refreshments."
                ),
                Activity(
                    id=f"act_{i}_3",
                    title=f"Afternoon Cultural Discovery & Scenic Walk",
                    description=f"Immerse yourself in vibrant local culture, artisanal markets, and picturesque viewpoints.",
                    category="culture" if "Culture" in req.interests else "sightseeing",
                    time_of_day="afternoon",
                    time_slot="02:30 PM - 05:30 PM",
                    estimated_duration="3 hours",
                    estimated_cost=round(500.0 * mult, 0),
                    cost_level="₹" if mult < 0.8 else "₹₹",
                    location_name=f"{dest} Cultural District",
                    latitude=base_coords[0] - (i * 0.003),
                    longitude=base_coords[1] + (i * 0.002),
                    tips="Keep your camera ready for stunning street aesthetics."
                ),
                Activity(
                    id=f"act_{i}_4",
                    title=f"Evening Dinner & Atmospheric Sunset",
                    description=f"An enchanting dinner celebrating {dest}'s culinary heritage followed by an ambient twilight stroll.",
                    category="dining",
                    time_of_day="evening",
                    time_slot="07:30 PM - 10:00 PM",
                    estimated_duration="2.5 hours",
                    estimated_cost=round(1200.0 * mult, 0),
                    cost_level="₹₹₹" if mult >= 1.5 else "₹₹",
                    location_name=f"{dest} Promenade / Plaza",
                    latitude=base_coords[0] + (i * 0.001),
                    longitude=base_coords[1] - (i * 0.002),
                    tips="Reservations are recommended for prime terrace seating."
                ),
            ]

            # Attach images
            for a in acts:
                a.image_url = await get_activity_image(a.title, dest, a.category)

            day_plan = DayPlan(
                day_number=i,
                title=f"Day {i}: {title}",
                theme=theme_desc,
                activities=acts,
                daily_tip=f"Wear comfortable shoes and validate transit tickets before boarding.",
                estimated_daily_cost=round((daily_act + daily_food) * req.group_size, 2)
            )
            days.append(day_plan)

        # Accommodations
        hotel_type = "Luxury Heritage Hotel" if mult > 1.8 else ("Boutique Design Hotel" if mult > 0.8 else "Charming Cozy Guesthouse")
        accommodations = [
            AccommodationRecommendation(
                name=f"The Grand {dest} Haven",
                type=hotel_type,
                neighborhood="Historic City Center",
                price_range=f"₹{round(daily_stay * 0.9):,} - ₹{round(daily_stay * 1.15):,} / night",
                estimated_nightly_rate=daily_stay,
                description=f"Perfect match for your {req.travel_type} getaway in {dest}, combining premier location with refined ambiance.",
                perks=["Complimentary High-Speed WiFi", "Centrally Located", "Concierge Service", "Quiet Soundproof Rooms"],
                image_url=await get_activity_image("Boutique Hotel", dest, "hotel")
            )
        ]

        # Transport
        transport = TransportLogistics(
            airport_transfer=f"Express train / airport shuttle connects terminal to central {dest} in approximately 25-35 minutes.",
            local_transit_advice=f"The public metro and bus network in {dest} is clean, frequent, and safe. Walking is the most rewarding way to discover tucked-away alleyways.",
            passes_and_cards=f"Pick up an unlimited {req.duration_days}-Day City Transit Card at the main station or load onto your mobile wallet.",
            estimated_total_transit_cost=round(total_transit, 2),
            tips=[
                "Download the official transit navigation app for live arrival schedules.",
                "Taxis and rideshares are readily available for late-night returns.",
                "Always keep a validated ticket or digital QR code handy for inspections."
            ]
        )

        # Packing list tailored to destination & style
        packing_list = [
            "Breathable, comfortable walking sneakers",
            "Universal travel power adapter with USB-C ports",
            "Lightweight waterproof jacket / umbrella",
            "Reusable insulated water bottle",
            "Portable high-capacity power bank",
            "Smart-casual outfit for evening fine dining",
            "Compact daypack for daily excursions"
        ]

        customs = [
            f"Familiarize yourself with basic greeting phrases in {dest}'s local language.",
            "Tipping is customary for attentive hospitality (check if service charge is already included).",
            "Keep emergency contacts and your hotel address saved offline in your smartphone."
        ]

        title = f"{req.duration_days}-Day {req.travel_type.title()} Getaway to {dest}"
        summary = (
            f"An impeccably balanced {req.duration_days}-day itinerary in {dest} crafted for a {req.travel_type} "
            f"adventure. Optimized for a {req.pace} pace and a {req.budget_tier} budget, blending world-famous icons, "
            f"authentic gastronomy, and captivating neighborhood culture."
        )

        return ItineraryResponse(
            id=trip_id,
            title=title,
            destination=dest,
            duration_days=req.duration_days,
            start_date=req.start_date,
            end_date=req.end_date,
            cover_image=cover_image,
            summary=summary,
            highlights=[
                f"Iconic landmarks & architectural splendors of {dest}",
                f"Hand-picked {req.budget_tier} dining with authentic regional flavors",
                f"Time-optimized transit routes and seamless logistics",
                f"Curated neighborhood strolls away from overwhelming tourist crowds"
            ],
            travel_type=req.travel_type,
            group_size=req.group_size,
            budget_tier=req.budget_tier,
            pace=req.pace,
            budget_summary=budget_summary,
            accommodations=accommodations,
            transport=transport,
            days=days,
            packing_list=packing_list,
            local_customs_and_tips=customs,
            created_at=utc_now_iso(),
            updated_at=utc_now_iso()
        )

    async def chat_concierge(self, destination: str, message: str, trip_context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        dest = destination or (trip_context.get("destination") if trip_context else "your destination")
        
        if self.client:
            try:
                system_prompt = f"""
                You are an expert on-trip AI travel concierge inspired by authentic local curators (like Kaira on The Tarzan Way).
                Destination context: {dest}.
                Provide warm, friendly, concise, insider travel advice.
                Avoid generic filler. Recommend specific local spots, seasonal advice, timing, or safety tips.
                Return ONLY a JSON object:
                {{
                  "reply": "Your helpful concierge response here (2-3 crisp paragraphs maximum).",
                  "suggestions": ["Follow-up question 1", "Follow-up question 2", "Follow-up question 3"]
                }}
                """
                completion = self.client.chat.completions.create(
                    model=settings.GROQ_MODEL,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": message}
                    ],
                    temperature=0.7,
                    response_format={"type": "json_object"}
                )
                return json.loads(completion.choices[0].message.content)
            except Exception as e:
                logger.error(f"Groq concierge chat error: {e}")

        # Intelligent procedural concierge fallback
        msg_lower = message.lower()
        if "sunset" in msg_lower or "view" in msg_lower:
            reply = f"For the most breathtaking sunset in {dest}, head to the highest panoramic viewpoint or a rooftop lounge roughly 45 minutes before golden hour. Arrive early to secure prime terrace seating away from large tour buses!"
            suggestions = [f"Best local cafes in {dest}?", f"Hidden gems away from tourists in {dest}?", "What is the tipping etiquette?"]
        elif "food" in msg_lower or "eat" in msg_lower or "restaurant" in msg_lower or "vegetarian" in msg_lower:
            reply = f"In {dest}, the best dining happens in narrow neighborhood alleys rather than main tourist boulevards. Look for busy family-run bistros or night markets where locals queue up. Ask for the seasonal house specialty!"
            suggestions = [f"Must-try street foods in {dest}", "Are reservations needed in advance?", "Is tap water safe to drink?"]
        elif "pack" in msg_lower or "wear" in msg_lower or "weather" in msg_lower:
            reply = f"When visiting {dest}, pack breathable layers, comfortable broken-in walking sneakers, and a compact waterproof jacket. If visiting religious temples or sacred shrines, ensure shoulders and knees are covered."
            suggestions = ["Local safety and emergency tips", "Best transportation pass to buy", f"Day trips outside {dest}"]
        else:
            reply = f"Greetings from your {dest} AI Concierge! Whether you need spontaneous secret viewpoint recommendations, local transit hacks, or booking assistance for local tastings, I'm here 24/7 to make sure your journey is unforgettable."
            suggestions = [f"Top 3 hidden gems in {dest}", "How do I get around cheaply?", "Best dinner spot with atmosphere"]

        return {
            "reply": reply,
            "suggestions": suggestions
        }

groq_service = GroqService()
