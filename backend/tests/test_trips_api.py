import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_health_check():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "app" in data

@pytest.mark.asyncio
async def test_popular_destinations():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/destinations/popular")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) > 0
        assert "name" in data[0]

@pytest.mark.asyncio
async def test_curated_trails_and_concierge():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        trails_res = await ac.get("/api/destinations/curated-trails")
        assert trails_res.status_code == 200
        trails = trails_res.json()
        assert len(trails) > 0
        assert "title" in trails[0]

        chat_res = await ac.post("/api/trips/concierge-chat", json={
            "destination": "Ladakh",
            "message": "What is the best sunset viewpoint and what should I wear?"
        })
        assert chat_res.status_code == 200
        chat_data = chat_res.json()
        assert "reply" in chat_data
        assert len(chat_data["reply"]) > 0

@pytest.mark.asyncio
async def test_generate_and_save_trip():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        payload = {
            "destination": "Paris",
            "duration_days": 2,
            "travel_type": "couple",
            "group_size": 2,
            "budget_tier": "moderate",
            "pace": "relaxed",
            "interests": ["Sightseeing", "Food & Dining"]
        }
        response = await ac.post("/api/trips/generate", json=payload)
        assert response.status_code == 200
        trip = response.json()
        assert trip["destination"] == "Paris"
        assert trip["duration_days"] == 2
        assert len(trip["days"]) == 2
        assert "id" in trip
        assert "budget_summary" in trip

        # Retrieve trip
        trip_id = trip["id"]
        get_res = await ac.get(f"/api/trips/{trip_id}")
        assert get_res.status_code == 200
        assert get_res.json()["id"] == trip_id

        # Regenerate day
        regen_payload = {
            "day_number": 1,
            "feedback": "More scenic and relaxed cafe visits",
            "current_trip": trip
        }
        regen_res = await ac.post("/api/trips/regenerate-day", json=regen_payload)
        assert regen_res.status_code == 200
        regen_data = regen_res.json()
        assert regen_data["day_number"] == 1
        assert len(regen_data["activities"]) > 0

        # Delete trip
        del_res = await ac.delete(f"/api/trips/{trip_id}")
        assert del_res.status_code == 200
