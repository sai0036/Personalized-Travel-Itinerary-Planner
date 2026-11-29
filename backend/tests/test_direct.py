import sys
import asyncio
sys.path.insert(0, "backend")

from app.models.schemas import TripGenerateRequest, RegenerateDayRequest
from app.services.groq_service import groq_service
from app.services.supabase_service import db_service
from app.routers.destinations import POPULAR_DESTINATIONS

async def main():
    print("Testing popular destinations...")
    assert len(POPULAR_DESTINATIONS) > 0
    print(f"Popular destinations count: {len(POPULAR_DESTINATIONS)}")

    print("Testing trip generation...")
    req = TripGenerateRequest(
        destination="Kyoto",
        duration_days=2,
        travel_type="solo",
        group_size=1,
        budget_tier="budget",
        pace="moderate",
        interests=["Sightseeing", "Food & Dining"]
    )
    itinerary = await groq_service.generate_itinerary(req)
    print(f"Generated trip: {itinerary.title}, Days: {len(itinerary.days)}, Total cost: ${itinerary.budget_summary.total_estimated_cost}")
    assert len(itinerary.days) == 2
    assert itinerary.destination == "Kyoto"

    print("Testing save and retrieve from db_service...")
    await db_service.save_trip(itinerary)
    fetched = await db_service.get_trip(itinerary.id)
    assert fetched is not None
    assert fetched.id == itinerary.id
    print("DB Service save & fetch passed!")

    print("Testing single day regeneration...")
    regen_day = await groq_service.regenerate_single_day(
        day_number=1,
        feedback="More tranquil temple gardens and green tea tasting",
        current_trip=itinerary.model_dump()
    )
    assert regen_day.day_number == 1
    assert len(regen_day.activities) > 0
    print(f"Regenerated Day: {regen_day.title}, Activities: {len(regen_day.activities)}")

    print("All backend service tests passed successfully!")

if __name__ == "__main__":
    asyncio.run(main())
