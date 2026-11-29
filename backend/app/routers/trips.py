from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timezone

def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()
from app.models.schemas import (
    TripGenerateRequest,
    RegenerateDayRequest,
    ItineraryResponse,
    DayPlan,
    ConciergeChatRequest,
    ConciergeChatResponse
)
from app.services.groq_service import groq_service
from app.services.supabase_service import db_service

router = APIRouter(prefix="/api/trips", tags=["trips"])

@router.post("/generate", response_model=ItineraryResponse)
async def generate_trip(request: TripGenerateRequest):
    """Generates an AI-powered customized travel itinerary."""
    try:
        itinerary = await groq_service.generate_itinerary(request)
        await db_service.save_trip(itinerary)
        return itinerary
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate itinerary: {str(e)}")

@router.post("/regenerate-day", response_model=DayPlan)
async def regenerate_day(request: RegenerateDayRequest):
    """Regenerates a single day's plan with customized feedback."""
    try:
        current_trip = request.current_trip or {}
        new_day = await groq_service.regenerate_single_day(
            day_number=request.day_number,
            feedback=request.feedback or "More scenic and relaxed",
            current_trip=current_trip
        )
        return new_day
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to regenerate day: {str(e)}")

@router.get("", response_model=List[ItineraryResponse])
async def list_trips(user_id: Optional[str] = Query(None)):
    """Lists saved trips for a user or recent trips."""
    return await db_service.list_trips(user_id)

@router.get("/{trip_id}", response_model=ItineraryResponse)
async def get_trip(trip_id: str):
    """Retrieves a specific trip by its ID."""
    trip = await db_service.get_trip(trip_id)
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip

@router.post("/save", response_model=ItineraryResponse)
async def save_trip(trip: ItineraryResponse):
    """Saves or updates an itinerary."""
    trip.updated_at = utc_now_iso()
    await db_service.save_trip(trip)
    return trip

@router.put("/{trip_id}", response_model=ItineraryResponse)
async def update_trip(trip_id: str, trip: ItineraryResponse):
    """Updates a trip's details or edited activities."""
    trip.updated_at = utc_now_iso()
    updated = await db_service.update_trip(trip_id, trip)
    if not updated:
        raise HTTPException(status_code=404, detail="Trip not found")
    return updated

@router.delete("/{trip_id}")
async def delete_trip(trip_id: str):
    """Deletes a saved trip."""
    success = await db_service.delete_trip(trip_id)
    if not success:
        raise HTTPException(status_code=404, detail="Trip not found")
    return {"message": "Trip successfully deleted", "id": trip_id}

@router.post("/concierge-chat", response_model=ConciergeChatResponse)
async def concierge_chat(request: ConciergeChatRequest):
    """Conversational on-trip AI concierge providing real-time insider advice."""
    res = await groq_service.chat_concierge(
        destination=request.destination,
        message=request.message,
        trip_context=request.trip_context
    )
    return res
