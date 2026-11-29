import pytest
from app.models.schemas import TripGenerateRequest, ItineraryResponse, Activity, DayPlan, BudgetSummary

def test_trip_generate_request_validation():
    req = TripGenerateRequest(
        destination="Kyoto",
        duration_days=3,
        travel_type="solo",
        budget_tier="budget",
        interests=["Sightseeing", "Food & Dining"]
    )
    assert req.destination == "Kyoto"
    assert req.duration_days == 3
    assert req.travel_type == "solo"
    assert req.budget_tier == "budget"
    assert "Sightseeing" in req.interests

def test_activity_defaults():
    act = Activity(
        title="Fushimi Inari Shrine",
        description="Walk through thousands of vermilion torii gates.",
        category="sightseeing",
        location_name="Kyoto"
    )
    assert act.title == "Fushimi Inari Shrine"
    assert act.category == "sightseeing"
    assert act.cost_level == "$$"
