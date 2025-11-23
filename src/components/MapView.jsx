import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from "react-leaflet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Truck, Briefcase } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icons in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

// Custom icons for different marker types
const createCustomIcon = (color, icon) => {
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 36px;
        height: 36px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="transform: rotate(45deg); color: white; font-size: 16px;">
          ${icon}
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
};

// USA coordinates mapping for cities
const getCityCoordinates = (city, state) => {
  const coordinates = {
    // Major cities coordinates
    "Los Angeles": [34.0522, -118.2437],
    "San Francisco": [37.7749, -122.4194],
    "San Diego": [32.7157, -117.1611],
    "Phoenix": [33.4484, -112.0740],
    "Las Vegas": [36.1699, -115.1398],
    "Denver": [39.7392, -104.9903],
    "Salt Lake City": [40.7608, -111.8910],
    "Seattle": [47.6062, -122.3321],
    "Portland": [45.5152, -122.6784],
    "Dallas": [32.7767, -96.7970],
    "Houston": [29.7604, -95.3698],
    "Austin": [30.2672, -97.7431],
    "San Antonio": [29.4241, -98.4936],
    "Chicago": [41.8781, -87.6298],
    "Detroit": [42.3314, -83.0458],
    "Minneapolis": [44.9778, -93.2650],
    "Atlanta": [33.7490, -84.3880],
    "Miami": [25.7617, -80.1918],
    "Orlando": [28.5383, -81.3792],
    "Tampa": [27.9506, -82.4572],
    "New York": [40.7128, -74.0060],
    "Boston": [42.3601, -71.0589],
    "Philadelphia": [39.9526, -75.1652],
    "Washington": [38.9072, -77.0369],
    "Nashville": [36.1627, -86.7816],
    "Memphis": [35.1495, -90.0490],
    "Charlotte": [35.2271, -80.8431],
    "Kansas City": [39.0997, -94.5786],
    "St. Louis": [38.6270, -90.1994],
  };

  // Try to find exact match first
  if (coordinates[city]) {
    return coordinates[city];
  }

  // Fallback: Use state center as approximation
  const stateCenters = {
    "CA": [36.7783, -119.4179],
    "TX": [31.9686, -99.9018],
    "FL": [27.9944, -81.7603],
    "NY": [43.2994, -74.2179],
    "IL": [40.6331, -89.3985],
    "WA": [47.7511, -120.7401],
    "AZ": [34.0489, -111.0937],
    "CO": [39.5501, -105.7821],
    "GA": [32.1656, -82.9001],
    "NC": [35.7596, -79.0193],
  };

  return stateCenters[state] || [39.8283, -98.5795]; // Center of USA as final fallback
};

export default function MapView({ drivers = [], jobs = [], showDrivers = true, showJobs = true, height = "500px" }) {
  const [mapCenter, setMapCenter] = useState([39.8283, -98.5795]); // Center of USA
  const [mapZoom, setMapZoom] = useState(4);

  // Process markers
  const driverMarkers = drivers.map(driver => ({
    id: driver.id,
    type: "driver",
    position: getCityCoordinates(driver.home_city, driver.home_state),
    data: driver,
  })).filter(m => m.position);

  const jobMarkers = jobs.map(job => {
    const originPos = getCityCoordinates(job.origin_city, job.origin_state);
    const destPos = getCityCoordinates(job.destination_city, job.destination_state);
    
    return {
      id: job.id,
      type: "job",
      originPosition: originPos,
      destPosition: destPos,
      data: job,
    };
  }).filter(m => m.originPosition && m.destPosition);

  // Auto-center map if there are markers
  useEffect(() => {
    const allPositions = [
      ...driverMarkers.map(m => m.position),
      ...jobMarkers.flatMap(m => [m.originPosition, m.destPosition]),
    ].filter(Boolean);

    if (allPositions.length > 0) {
      const avgLat = allPositions.reduce((sum, pos) => sum + pos[0], 0) / allPositions.length;
      const avgLng = allPositions.reduce((sum, pos) => sum + pos[1], 0) / allPositions.length;
      setMapCenter([avgLat, avgLng]);
      setMapZoom(allPositions.length > 5 ? 4 : 5);
    }
  }, [drivers, jobs]);

  const getRouteColor = (status) => {
    switch(status) {
      case "open": return "#FFB703";
      case "filled": return "#10B981";
      case "closed": return "#6B7280";
      default: return "#3B82F6";
    }
  };

  return (
    <div style={{ height, width: "100%", borderRadius: "12px", overflow: "hidden" }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Driver Markers */}
        {showDrivers && driverMarkers.map((marker) => (
          <Marker
            key={`driver-${marker.id}`}
            position={marker.position}
            icon={createCustomIcon("#3B82F6", "👤")}
          >
            <Popup>
              <div className="p-2">
                <div className="flex items-center gap-2 mb-2">
                  <Truck className="w-4 h-4 text-blue-600" />
                  <p className="font-semibold text-sm">{marker.data.full_name}</p>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="text-gray-600">
                    <MapPin className="w-3 h-3 inline mr-1" />
                    {marker.data.home_city}, {marker.data.home_state}
                  </p>
                  <p className="text-gray-600">
                    CDL Class {marker.data.cdl_class} • {marker.data.years_experience || 0} yrs exp
                  </p>
                  <Badge className="bg-green-100 text-green-800 text-xs">
                    Trust Score: {marker.data.trust_score || 75}
                  </Badge>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Job Route Lines and Markers */}
        {showJobs && jobMarkers.map((marker) => (
          <React.Fragment key={`job-${marker.id}`}>
            {/* Origin Marker */}
            <Marker
              position={marker.originPosition}
              icon={createCustomIcon("#10B981", "📍")}
            >
              <Popup>
                <div className="p-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Briefcase className="w-4 h-4 text-green-600" />
                    <p className="font-semibold text-sm">{marker.data.title}</p>
                  </div>
                  <div className="space-y-1 text-xs">
                    <p className="text-gray-600">
                      <strong>Origin:</strong> {marker.data.origin_city}, {marker.data.origin_state}
                    </p>
                    <p className="text-gray-600">
                      <strong>Destination:</strong> {marker.data.destination_city}, {marker.data.destination_state}
                    </p>
                    <p className="text-gray-600">
                      <strong>Pay:</strong> ${marker.data.pay_rate} {marker.data.pay_type.replace("_", " ")}
                    </p>
                    <Badge className="bg-blue-100 text-blue-800 text-xs">
                      {marker.data.job_type?.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </Popup>
            </Marker>

            {/* Destination Marker */}
            <Marker
              position={marker.destPosition}
              icon={createCustomIcon("#EF4444", "🎯")}
            >
              <Popup>
                <div className="p-2">
                  <p className="font-semibold text-sm mb-1">Destination</p>
                  <p className="text-xs text-gray-600">
                    {marker.data.destination_city}, {marker.data.destination_state}
                  </p>
                </div>
              </Popup>
            </Marker>

            {/* Route Line */}
            <Polyline
              positions={[marker.originPosition, marker.destPosition]}
              color={getRouteColor(marker.data.status)}
              weight={3}
              opacity={0.7}
              dashArray={marker.data.status === "filled" ? "10, 10" : null}
            />

            {/* Radius circles around origin */}
            <Circle
              center={marker.originPosition}
              radius={50000}
              pathOptions={{
                color: getRouteColor(marker.data.status),
                fillColor: getRouteColor(marker.data.status),
                fillOpacity: 0.1,
              }}
            />
          </React.Fragment>
        ))}
      </MapContainer>
    </div>
  );
}