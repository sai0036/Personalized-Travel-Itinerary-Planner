import React, { useEffect, useRef } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import { DayPlan, Activity } from '../../types/trip';

interface InteractiveMapProps {
  days: DayPlan[];
  selectedDayNumber: number;
  destination: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  days,
  selectedDayNumber,
  destination,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  const currentDay = days.find((d) => d.day_number === selectedDayNumber) || days[0];
  const activities = currentDay?.activities || [];

  useEffect(() => {
    let isMounted = true;

    // Dynamically import Leaflet in browser only
    import('leaflet').then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Find first valid coordinates or fallback
      let centerLat = 48.8566;
      let centerLng = 2.3522;
      for (const act of activities) {
        if (act.latitude && act.longitude) {
          centerLat = act.latitude;
          centerLng = act.longitude;
          break;
        }
      }

      if (!mapInstanceRef.current) {
        // Initialize map
        const map = L.map(mapContainerRef.current, {
          center: [centerLat, centerLng],
          zoom: 13,
          zoomControl: false,
        });

        // OpenStreetMap Tile Layer with dark/clean styling
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 18,
        }).addTo(map);

        L.control.zoom({ position: 'bottomright' }).addTo(map);
        mapInstanceRef.current = map;
      } else {
        mapInstanceRef.current.setView([centerLat, centerLng], 13);
      }

      const map = mapInstanceRef.current;

      // Clear existing markers and route line
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (polylineRef.current) {
        polylineRef.current.remove();
        polylineRef.current = null;
      }

      const bounds: any[] = [];

      // Add pins for current day activities
      activities.forEach((act, idx) => {
        if (act.latitude && act.longitude) {
          const customHtml = `
            <div style="background-color: #0d9488; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 12px; border: 2px solid white; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.5);">
              ${idx + 1}
            </div>
          `;
          const customIcon = L.divIcon({
            html: customHtml,
            className: 'custom-leaflet-marker',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          const marker = L.marker([act.latitude, act.longitude], { icon: customIcon }).addTo(map);
          marker.bindPopup(`
            <div style="font-family: inherit; font-size: 12px;">
              <strong style="color: #2dd4bf; font-size: 13px;">${act.title}</strong>
              <div style="color: #94a3b8; margin-top: 2px;">${act.time_slot || ''}</div>
              <div style="margin-top: 4px; color: #f1f5f9;">${act.location_name}</div>
            </div>
          `);
          markersRef.current.push(marker);
          bounds.push([act.latitude, act.longitude]);
        }
      });

      if (bounds.length > 1) {
        polylineRef.current = L.polyline(bounds, {
          color: '#0d9488',
          weight: 3.5,
          opacity: 0.85,
          dashArray: '6, 8',
        }).addTo(map);
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    });

    return () => {
      isMounted = false;
    };
  }, [activities, selectedDayNumber]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Day {selectedDayNumber} Route Map</h3>
            <p className="text-xs text-slate-400">Interactive activity pins and route in {destination}</p>
          </div>
        </div>
      </div>

      <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-slate-800">
        <div ref={mapContainerRef} className="w-full h-full" />
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-slate-400 pt-1">
        {activities.map((act, idx) => (
          <span key={act.id} className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700/60">
            <span className="w-4 h-4 rounded-full bg-teal-500/20 text-teal-300 flex items-center justify-center font-bold text-[10px]">
              {idx + 1}
            </span>
            <span className="truncate max-w-[140px] text-slate-200">{act.title}</span>
          </span>
        ))}
      </div>
    </div>
  );
};
