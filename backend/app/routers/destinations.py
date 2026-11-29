from fastapi import APIRouter, Query
from typing import List
from app.models.schemas import PopularDestination, CuratedTrail, TripGenerateRequest
from app.services.unsplash_service import get_destination_image

router = APIRouter(prefix="/api/destinations", tags=["destinations"])

POPULAR_DESTINATIONS: List[PopularDestination] = [
    PopularDestination(
        name="Ladakh",
        country="India",
        tagline="Dramatic Himalayan passes, azure Pangong Tso & ancient monasteries",
        category="Adventure",
        image_url="https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
        suggested_days=6,
        average_daily_budget=4500.0,
        highlights=["Khardung La Pass", "Pangong Lake Camping", "Thiksey Monastery"]
    ),
    PopularDestination(
        name="Kerala",
        country="India",
        tagline="Emerald backwater houseboats, spice plantations & tranquil Arabian shores",
        category="Romantic",
        image_url="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
        suggested_days=5,
        average_daily_budget=3500.0,
        highlights=["Alleppey Houseboat", "Munnar Tea Hills", "Varkala Cliff Beach"]
    ),
    PopularDestination(
        name="Rajasthan",
        country="India",
        tagline="Golden Thar dunes, majestic Rajput forts & vibrant artisan bazaars",
        category="Cultural",
        image_url="https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
        suggested_days=5,
        average_daily_budget=4000.0,
        highlights=["Amber Fort Palace", "Thar Desert Stargazing", "Udaipur Lake Palace"]
    ),
    PopularDestination(
        name="Kyoto",
        country="Japan",
        tagline="Tranquil bamboo groves, ancient shrines & Zen rock gardens",
        category="Cultural",
        image_url="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
        suggested_days=3,
        average_daily_budget=9500.0,
        highlights=["Fushimi Inari Torii", "Arashiyama Bamboo Forest", "Gion Geisha District"]
    ),
    PopularDestination(
        name="Santorini",
        country="Greece",
        tagline="Whitewashed cliffs, Aegean azure vistas & world-class sunsets",
        category="Romantic",
        image_url="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
        suggested_days=4,
        average_daily_budget=16000.0,
        highlights=["Oia Sunset Watch", "Red Beach Catamaran", "Akrotiri Ruins"]
    ),
    PopularDestination(
        name="Bali",
        country="Indonesia",
        tagline="Lush rice terraces, spiritual temples & coastal surf breaks",
        category="Adventure",
        image_url="https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
        suggested_days=6,
        average_daily_budget=4500.0,
        highlights=["Ubud Monkey Forest", "Tegallalang Terraces", "Uluwatu Cliff Temple"]
    ),
    PopularDestination(
        name="Barcelona",
        country="Spain",
        tagline="Gaudí masterpieces, lively tapas bars & Mediterranean breeze",
        category="Popular",
        image_url="https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1200&q=80",
        suggested_days=5,
        average_daily_budget=11000.0,
        highlights=["Sagrada Familia", "Park Güell", "Gothic Quarter Tapas"]
    ),
    PopularDestination(
        name="Paris",
        country="France",
        tagline="Haussmann boulevards, iconic cafés & historic museums",
        category="Romantic",
        image_url="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80",
        suggested_days=4,
        average_daily_budget=14000.0,
        highlights=["Eiffel Tower Sparkle", "Louvre Masterpieces", "Montmartre Bohemian Walk"]
    )
]

CURATED_TRAILS: List[CuratedTrail] = [
    CuratedTrail(
        id="trail_ladakh_roadtrip",
        title="High Altitude Himalayan Odyssey",
        destination="Ladakh",
        tagline="Epic mountain passes, high-altitude alpine lakes, and remote Buddhist monasteries.",
        theme="Road Trip",
        duration_days=6,
        starting_budget=28500.0,
        image_url="https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
        highlights=["Pangong Tso Glamping", "Khardung La 17,500ft Pass", "Nubra Valley Sand Dunes"],
        preset=TripGenerateRequest(
            destination="Ladakh",
            duration_days=6,
            travel_type="group",
            group_size=3,
            budget_tier="moderate",
            pace="moderate",
            interests=["Adventure & Sports", "Nature & Hiking", "Art & Culture"],
            special_notes="Focus on scenic mountain passes, acclimatization pacing, and rustic local homestays."
        )
    ),
    CuratedTrail(
        id="trail_kerala_backwaters",
        title="Serene Backwaters & Mist-Covered Hills",
        destination="Kerala",
        tagline="Slow down in private houseboats, organic spice gardens, and Ayurvedic wellness retreats.",
        theme="Romance",
        duration_days=5,
        starting_budget=22000.0,
        image_url="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
        highlights=["Overnight Alleppey Houseboat", "Munnar Kolukkumalai Sunrise", "Kathakali Cultural Night"],
        preset=TripGenerateRequest(
            destination="Kerala",
            duration_days=5,
            travel_type="couple",
            group_size=2,
            budget_tier="moderate",
            pace="relaxed",
            interests=["Wellness & Spa", "Food & Dining", "Nature & Hiking"],
            special_notes="Focus on romantic private boat cruise, scenic tea plantations, and authentic Kerala sadhya meals."
        )
    ),
    CuratedTrail(
        id="trail_rajasthan_heritage",
        title="Royal Forts & Desert Stargazing",
        destination="Rajasthan",
        tagline="Experience imperial hospitality, heritage havelis, and sunset camel safaris.",
        theme="Cultural",
        duration_days=5,
        starting_budget=24500.0,
        image_url="https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
        highlights=["Mehrangarh Fort Jodhpur", "Thar Desert Camp & Folk Music", "Udaipur Lake Pichola Boat"],
        preset=TripGenerateRequest(
            destination="Rajasthan",
            duration_days=5,
            travel_type="couple",
            group_size=2,
            budget_tier="moderate",
            pace="moderate",
            interests=["Art & Culture", "Sightseeing & Icons", "Shopping & Markets"],
            special_notes="Heritage stays, palace visits, and local Rajasthani thali feasts."
        )
    ),
    CuratedTrail(
        id="trail_santorini_escape",
        title="Aegean Sunsets & Cliffside Luxury",
        destination="Santorini",
        tagline="Whitewashed cubic villas, infinity pools above the caldera, and private sunset catamarans.",
        theme="Romance",
        duration_days=4,
        starting_budget=68000.0,
        image_url="https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
        highlights=["Private Oia Sunset Sail", "Volcanic Wine Tasting", "Imerovigli Caldera Walk"],
        preset=TripGenerateRequest(
            destination="Santorini",
            duration_days=4,
            travel_type="couple",
            group_size=2,
            budget_tier="luxury",
            pace="relaxed",
            interests=["Food & Dining", "Beach & Coastal", "Wellness & Spa"],
            special_notes="Cliffside dining reservations, relaxing pacing, and scenic photo viewpoints."
        )
    ),
    CuratedTrail(
        id="trail_kyoto_zen",
        title="Zen Gardens & Geisha Alleyways",
        destination="Kyoto",
        tagline="Immerse in ancient tea ceremonies, thousands of torii gates, and peaceful bamboo forests.",
        theme="Offbeat",
        duration_days=4,
        starting_budget=42000.0,
        image_url="https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
        highlights=["Early Bird Torii Walk", "Traditional Ryokan Stay", "Uji Matcha Tasting"],
        preset=TripGenerateRequest(
            destination="Kyoto",
            duration_days=4,
            travel_type="solo",
            group_size=1,
            budget_tier="moderate",
            pace="moderate",
            interests=["Sightseeing & Icons", "Art & Culture", "Food & Dining"],
            special_notes="Morning walks before crowds, authentic kaiseki dining, and hidden neighborhood temples."
        )
    ),
    CuratedTrail(
        id="trail_bali_wellness",
        title="Tropical Healing & Surf Waves",
        destination="Bali",
        tagline="Yoga shalas amidst rainforest canopies, sacred water blessings, and sunset beach clubs.",
        theme="Workation",
        duration_days=6,
        starting_budget=26000.0,
        image_url="https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
        highlights=["Tirta Empul Water Cleansing", "Canggu Sunset Beach Club", "Campuhan Ridge Stroll"],
        preset=TripGenerateRequest(
            destination="Bali",
            duration_days=6,
            travel_type="solo",
            group_size=1,
            budget_tier="budget",
            pace="relaxed",
            interests=["Wellness & Spa", "Nature & Hiking", "Beach & Coastal"],
            special_notes="Cafes with good Wi-Fi, healthy smoothie bowls, and spiritual temple visits."
        )
    )
]

@router.get("/popular", response_model=List[PopularDestination])
async def get_popular_destinations():
    """Returns curated destinations to jumpstart the trip builder."""
    return POPULAR_DESTINATIONS

@router.get("/curated-trails", response_model=List[CuratedTrail])
async def get_curated_trails():
    """Returns hand-crafted, experiential travel trails inspired by The Tarzan Way."""
    return CURATED_TRAILS

@router.get("/suggest")
async def suggest_destinations(q: str = Query(..., min_length=1)):
    """Simple autocomplete matching for destinations."""
    term = q.strip().lower()
    matches = [
        {"name": d.name, "country": d.country, "category": d.category}
        for d in POPULAR_DESTINATIONS
        if term in d.name.lower() or term in d.country.lower()
    ]
    return matches

@router.get("/image")
async def get_image(destination: str = Query(...)):
    """Fetches high resolution image URL for a given destination."""
    url = await get_destination_image(destination)
    return {"destination": destination, "image_url": url}
