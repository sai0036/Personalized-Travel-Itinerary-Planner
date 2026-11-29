import sqlite3
import json
import os
import logging
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone
from app.config import settings
from app.models.schemas import ItineraryResponse

logger = logging.getLogger(__name__)

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "travel_planner.db")

def utc_now_iso():
    return datetime.now(timezone.utc).isoformat()

class DatabaseService:
    """Production-grade relational SQL Database service with automated table migrations and Supabase cloud sync."""

    def __init__(self):
        self.db_path = DB_PATH
        self.supabase_client = None
        self._init_sqlite()

        if settings.SUPABASE_URL and settings.SUPABASE_ANON_KEY:
            try:
                from supabase import create_client
                self.supabase_client = create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
                logger.info("Connected to Supabase Cloud Database.")
            except Exception as e:
                logger.warning(f"Supabase initialization error: {e}. Running on embedded SQLite engine.")
        else:
            logger.info("Running on embedded SQLite database engine (travel_planner.db).")

    def _get_connection(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_sqlite(self):
        """Initializes tables, indexes, and schema migrations."""
        with self._get_connection() as conn:
            cursor = conn.cursor()

            # Users table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                avatar_url TEXT,
                created_at TEXT NOT NULL
            );
            """)

            # Trips table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS trips (
                id TEXT PRIMARY KEY,
                user_id TEXT,
                title TEXT NOT NULL,
                destination TEXT NOT NULL,
                duration_days INTEGER NOT NULL,
                cover_image TEXT,
                summary TEXT,
                travel_type TEXT DEFAULT 'solo',
                budget_tier TEXT DEFAULT 'moderate',
                pace TEXT DEFAULT 'moderate',
                total_cost REAL NOT NULL,
                currency TEXT DEFAULT 'INR',
                itinerary_data TEXT NOT NULL,
                is_public INTEGER DEFAULT 0,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """)

            # Concierge Chat logs table
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS concierge_chats (
                id TEXT PRIMARY KEY,
                user_id TEXT,
                destination TEXT NOT NULL,
                user_message TEXT NOT NULL,
                assistant_reply TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            """)

            # Indexes
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_trips_user_id ON trips(user_id);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_trips_destination ON trips(destination);")
            cursor.execute("CREATE INDEX IF NOT EXISTS idx_trips_created_at ON trips(created_at DESC);")
            conn.commit()

    # USER AUTH METHODS
    def create_user(self, user_id: str, email: str, name: str, password_hash: str) -> Dict[str, Any]:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            now = utc_now_iso()
            cursor.execute(
                "INSERT INTO users (id, email, name, password_hash, created_at) VALUES (?, ?, ?, ?, ?)",
                (user_id, email.lower().strip(), name.strip(), password_hash, now)
            )
            conn.commit()
            return {"id": user_id, "email": email, "name": name, "created_at": now}

    def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM users WHERE email = ?", (email.lower().strip(),))
            row = cursor.fetchone()
            if row:
                return dict(row)
            return None

    def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT id, email, name, avatar_url, created_at FROM users WHERE id = ?", (user_id,))
            row = cursor.fetchone()
            if row:
                return dict(row)
            return None

    # TRIP STORAGE METHODS
    async def save_trip(self, trip: ItineraryResponse) -> bool:
        trip_dict = trip.model_dump()
        json_data = json.dumps(trip_dict, ensure_ascii=False)
        total_cost = trip.budget_summary.total_estimated_cost
        now = utc_now_iso()

        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
            INSERT INTO trips (
                id, user_id, title, destination, duration_days, cover_image, 
                summary, travel_type, budget_tier, pace, total_cost, currency, 
                itinerary_data, is_public, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title = excluded.title,
                summary = excluded.summary,
                itinerary_data = excluded.itinerary_data,
                total_cost = excluded.total_cost,
                updated_at = excluded.updated_at;
            """, (
                trip.id,
                trip.user_id,
                trip.title,
                trip.destination,
                trip.duration_days,
                trip.cover_image,
                trip.summary,
                trip.travel_type,
                trip.budget_tier,
                trip.pace,
                total_cost,
                trip.budget_summary.currency,
                json_data,
                1 if trip.is_public else 0,
                trip.created_at or now,
                now
            ))
            conn.commit()

        # Sync to Supabase if configured
        if self.supabase_client:
            try:
                row = {
                    "id": trip.id,
                    "title": trip.title,
                    "destination": trip.destination,
                    "duration_days": trip.duration_days,
                    "cover_image": trip.cover_image,
                    "summary": trip.summary,
                    "travel_type": trip.travel_type,
                    "budget_tier": trip.budget_tier,
                    "itinerary_data": trip_dict,
                    "user_id": trip.user_id,
                    "is_public": trip.is_public
                }
                self.supabase_client.table("trips").upsert(row).execute()
            except Exception as e:
                logger.error(f"Supabase upsert failed: {e}")

        return True

    async def get_trip(self, trip_id: str) -> Optional[ItineraryResponse]:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT itinerary_data FROM trips WHERE id = ?", (trip_id,))
            row = cursor.fetchone()
            if row:
                data = json.loads(row["itinerary_data"])
                return ItineraryResponse(**data)

        if self.supabase_client:
            try:
                res = self.supabase_client.table("trips").select("*").eq("id", trip_id).execute()
                if res.data and len(res.data) > 0:
                    data = res.data[0].get("itinerary_data", res.data[0])
                    return ItineraryResponse(**data)
            except Exception as e:
                logger.warning(f"Supabase fetch failed: {e}")

        return None

    async def list_trips(self, user_id: Optional[str] = None) -> List[ItineraryResponse]:
        trips = []
        with self._get_connection() as conn:
            cursor = conn.cursor()
            if user_id:
                cursor.execute("SELECT itinerary_data FROM trips WHERE user_id = ? ORDER BY created_at DESC", (user_id,))
            else:
                cursor.execute("SELECT itinerary_data FROM trips ORDER BY created_at DESC")
            
            rows = cursor.fetchall()
            for r in rows:
                try:
                    data = json.loads(r["itinerary_data"])
                    trips.append(ItineraryResponse(**data))
                except Exception as e:
                    logger.error(f"Error parsing trip row: {e}")

        if not trips and self.supabase_client:
            try:
                q = self.supabase_client.table("trips").select("*")
                if user_id:
                    q = q.eq("user_id", user_id)
                res = q.order("created_at", desc=True).execute()
                if res.data:
                    return [ItineraryResponse(**row.get("itinerary_data", row)) for row in res.data]
            except Exception as e:
                logger.warning(f"Supabase list failed: {e}")

        return trips

    async def delete_trip(self, trip_id: str) -> bool:
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM trips WHERE id = ?", (trip_id,))
            conn.commit()

        if self.supabase_client:
            try:
                self.supabase_client.table("trips").delete().eq("id", trip_id).execute()
            except Exception as e:
                logger.error(f"Supabase delete failed: {e}")

        return True

    async def update_trip(self, trip_id: str, updated_trip: ItineraryResponse) -> Optional[ItineraryResponse]:
        await self.save_trip(updated_trip)
        return updated_trip

db_service = DatabaseService()
