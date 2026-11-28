// components/liveTrackingMap.tsx
'use client';

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { updateDriverLocationAction } from "@/app/actions/driverTripAction";
import "leaflet/dist/leaflet.css";

interface Coords {
  lat: number;
  lng: number;
}

interface LiveTrackingMapProps {
  orderId: string;
  role: "DRIVER" | "CUSTOMER";
  status: string;
  originLabel: string;
  destinationLabel: string;
  originCoords: Coords;
  destinationCoords: Coords;
  driverLocation?: {
    lat: number;
    lng: number;
    updatedAt?: string;
  } | null;
}

export default function LiveTrackingMap({
  orderId,
  role,
  status,
  originLabel,
  destinationLabel,
  originCoords,
  destinationCoords,
  driverLocation,
}: LiveTrackingMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const truckMarkerRef = useRef<any>(null);
  const router = useRouter();

  const [gpsStatus, setGpsStatus] = useState<string>("Initializing GPS...");
  const currentTruckPos: Coords = driverLocation?.lat && driverLocation?.lng
    ? { lat: driverLocation.lat, lng: driverLocation.lng }
    : originCoords;

  // 1. Initialize Leaflet Map on client mount
  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      const L = (await import("leaflet")).default;

      if (!isMounted || !mapContainerRef.current || mapInstanceRef.current) return;

      const map = L.map(mapContainerRef.current).setView(
        [currentTruckPos.lat, currentTruckPos.lng],
        11
      );

    //   L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    //     attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
    //     maxZoom: 19,
    //   }).addTo(map);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
        className: "map-dark-tiles", // Styled via globals.css below
      }).addTo(map);

      // Custom DivIcons (avoids Next.js broken default marker PNG paths)
      const originIcon = L.divIcon({
        className: "custom-origin-pin",
        html: `<div style="background:#10b981;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 8px #10b981;"></div>`,
        iconSize: [14, 14],
      });

      const destIcon = L.divIcon({
        className: "custom-dest-pin",
        html: `<div style="background:#f59e0b;width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 8px #f59e0b;"></div>`,
        iconSize: [14, 14],
      });

      const truckIcon = L.divIcon({
        className: "custom-truck-pin",
        html: `<div style="background:#3b82f6;color:#fff;font-size:10px;font-weight:bold;padding:3px 6px;border-radius:9999px;border:2px solid #fff;box-shadow:0 0 12px #3b82f6;white-space:nowrap;">TRUCK</div>`,
        iconSize: [48, 22],
        iconAnchor: [24, 11],
      });

      L.marker([originCoords.lat, originCoords.lng], { icon: originIcon })
        .addTo(map)
        .bindPopup(`<b>Pickup:</b> ${originLabel}`);

      L.marker([destinationCoords.lat, destinationCoords.lng], { icon: destIcon })
        .addTo(map)
        .bindPopup(`<b>Destination:</b> ${destinationLabel}`);

      // Route line from Origin -> Current Truck -> Destination
      L.polyline(
        [
          [originCoords.lat, originCoords.lng],
          [currentTruckPos.lat, currentTruckPos.lng],
          [destinationCoords.lat, destinationCoords.lng],
        ],
        { color: "#3b82f6", weight: 3, dashArray: "6, 6" }
      ).addTo(map);

      const truckMarker = L.marker([currentTruckPos.lat, currentTruckPos.lng], {
        icon: truckIcon,
      })
        .addTo(map)
        .bindPopup(`<b>Live Truck Position</b><br/>Status: ${status}`);

      truckMarkerRef.current = truckMarker;
      mapInstanceRef.current = map;

      const bounds = L.latLngBounds([
        [originCoords.lat, originCoords.lng],
        [destinationCoords.lat, destinationCoords.lng],
        [currentTruckPos.lat, currentTruckPos.lng],
      ]);
      map.fitBounds(bounds, { padding: [40, 40] });
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Smoothly update truck marker when new coordinates arrive
  useEffect(() => {
    if (truckMarkerRef.current && driverLocation?.lat && driverLocation?.lng) {
      truckMarkerRef.current.setLatLng([driverLocation.lat, driverLocation.lng]);
    }
  }, [driverLocation?.lat, driverLocation?.lng]);

  // 3. DRIVER SIDE: Broadcast live browser GPS when IN_TRANSIT
  useEffect(() => {
    if (role !== "DRIVER" || status !== "IN_TRANSIT") return;

    if (!("geolocation" in navigator)) {
      setGpsStatus("Browser GPS unavailable");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setGpsStatus(`Live GPS Active (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`);
        await updateDriverLocationAction(orderId, latitude, longitude);
      },
      () => {
        setGpsStatus("GPS permission denied (use Simulate Move below to test)");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [role, status, orderId]);

  // 4. CUSTOMER SIDE: Poll server every 5s when IN_TRANSIT for real-time map updates
  useEffect(() => {
    if (role !== "CUSTOMER" || status !== "IN_TRANSIT") return;

    const interval = setInterval(() => {
      router.refresh();
    }, 5000);

    return () => clearInterval(interval);
  }, [role, status, router]);

  // Helper for indoor testing: moves truck 20% closer to destination
  async function handleSimulateMove() {
    const nextLat = currentTruckPos.lat + (destinationCoords.lat - currentTruckPos.lat) * 0.25;
    const nextLng = currentTruckPos.lng + (destinationCoords.lng - currentTruckPos.lng) * 0.25;
    setGpsStatus(`Simulated Move (${nextLat.toFixed(4)}, ${nextLng.toFixed(4)})`);
    await updateDriverLocationAction(orderId, nextLat, nextLng);
    router.refresh();
  }

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              status === "IN_TRANSIT" ? "bg-blue-400 animate-ping" : "bg-emerald-400"
            }`}
          />
          <span className="font-semibold text-slate-200">
            {status === "IN_TRANSIT"
              ? "Real-Time Geospatial Tracking Active"
              : status === "DISPATCHED"
              ? "Awaiting Driver Departure"
              : "Final Destination Reached"}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          {role === "DRIVER" && status === "IN_TRANSIT" && (
            <>
              <span>{gpsStatus}</span>
              <button
                type="button"
                onClick={handleSimulateMove}
                className="rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-blue-400 font-medium transition"
              >
                Simulate GPS Step
              </button>
            </>
          )}
          {role === "CUSTOMER" && driverLocation?.updatedAt && (
            <span>
              Last ping: {new Date(driverLocation.updatedAt).toLocaleTimeString()}
            </span>
          )}
        </div>
      </div>

      {/* Leaflet Map Viewport */}
      <div
        ref={mapContainerRef}
        className="h-64 w-full rounded-xl border border-slate-800 overflow-hidden z-0"
      />

      {/* Map Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block" /> Pickup: {originLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-500 inline-block" /> Live Truck
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500 inline-block" /> Dropoff: {destinationLabel}
        </span>
      </div>
    </div>
  );
}