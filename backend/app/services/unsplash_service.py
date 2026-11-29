import httpx
import logging
from typing import Optional, Dict
from app.config import settings

logger = logging.getLogger(__name__)

# Curated high-res Unsplash photo fallbacks for popular global destinations
CURATED_DESTINATIONS: Dict[str, str] = {
    "paris": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1600&q=80",
    "tokyo": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=80",
    "kyoto": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80",
    "rome": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1600&q=80",
    "new york": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1600&q=80",
    "barcelona": "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1600&q=80",
    "london": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1600&q=80",
    "bali": "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=80",
    "santorini": "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1600&q=80",
    "dubai": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1600&q=80",
    "sydney": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1600&q=80",
    "amsterdam": "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=1600&q=80",
    "switzerland": "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=80",
    "iceland": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1600&q=80",
}

CATEGORY_FALLBACKS: Dict[str, str] = {
    "sightseeing": "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80",
    "dining": "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    "foodie": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80",
    "leisure": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    "nightlife": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80",
    "adventure": "https://images.unsplash.com/photo-1533240332313-0db49b459ad6?auto=format&fit=crop&w=800&q=80",
    "culture": "https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=800&q=80",
    "hotel": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    "default": "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80",
}

_image_cache: Dict[str, str] = {}

async def get_destination_image(destination: str) -> str:
    """Returns a high quality cover photo for a destination."""
    cleaned = destination.strip().lower()
    if cleaned in _image_cache:
        return _image_cache[cleaned]

    # Check curated first
    for key, url in CURATED_DESTINATIONS.items():
        if key in cleaned:
            _image_cache[cleaned] = url
            return url

    # Call Unsplash if key is present
    if settings.UNSPLASH_ACCESS_KEY:
        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                res = await client.get(
                    "https://api.unsplash.com/search/photos",
                    params={
                        "query": f"{destination} landmark travel landscape",
                        "orientation": "landscape",
                        "per_page": 1,
                    },
                    headers={"Authorization": f"Client-ID {settings.UNSPLASH_ACCESS_KEY}"}
                )
                if res.status_code == 200:
                    data = res.json()
                    results = data.get("results", [])
                    if results and "urls" in results[0]:
                        url = results[0]["urls"].get("regular", results[0]["urls"].get("small"))
                        _image_cache[cleaned] = url
                        return url
        except Exception as e:
            logger.warning(f"Unsplash API call failed for {destination}: {e}")

    # Fallback to travel stock photo
    fallback = CATEGORY_FALLBACKS["sightseeing"]
    _image_cache[cleaned] = fallback
    return fallback

async def get_activity_image(activity_name: str, destination: str, category: str = "sightseeing") -> str:
    """Returns an image for an activity or attraction."""
    cache_key = f"{destination}:{activity_name}:{category}".lower()
    if cache_key in _image_cache:
        return _image_cache[cache_key]

    if settings.UNSPLASH_ACCESS_KEY:
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(
                    "https://api.unsplash.com/search/photos",
                    params={
                        "query": f"{activity_name} {destination}",
                        "orientation": "landscape",
                        "per_page": 1,
                    },
                    headers={"Authorization": f"Client-ID {settings.UNSPLASH_ACCESS_KEY}"}
                )
                if res.status_code == 200:
                    data = res.json()
                    results = data.get("results", [])
                    if results and "urls" in results[0]:
                        url = results[0]["urls"].get("regular", results[0]["urls"].get("small"))
                        _image_cache[cache_key] = url
                        return url
        except Exception as e:
            logger.warning(f"Unsplash call failed for activity {activity_name}: {e}")

    # Category fallback
    cat_lower = category.lower()
    matched = CATEGORY_FALLBACKS.get(cat_lower, CATEGORY_FALLBACKS["default"])
    _image_cache[cache_key] = matched
    return matched
