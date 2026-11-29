import { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { deliveryAPI } from '../api/delivery';

// Custom bike icon for delivery partner
const bikeIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2ZmNjM2MyIgc3Ryb2tlPSIjZmY2MzYzIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0xOCAyMGg0YTIgMiAwIDAgMCAyLTJWNmEyIDIgMCAwIDAtMi0yaC00bS0xMCAwaC00YTIgMiAwIDAgMC0yIDJ2MTJhMiAyIDAgMCAwIDIgMmg0bS0xMCAwaDIiPjwvcGF0aD48Y2lyY2xlIGN4PSI2IiBjeT0iMTgiIHI9IjMiPjwvY2lyY2xlPjxjaXJjbGUgY3g9IjE4IiBjeT0iMTgiIHI9IjMiPjwvY2lyY2xlPjxwYXRoIGQ9Ik0xMiA2aDZsMy0ydjRoLTlWNWwzLTIiPjwvcGF0aD48L3N2Zz4=',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

// Destination icon (home)
const homeIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzAwOGM0MCIgc3Ryb2tlPSIjMDA4YzQwIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0zIDlhMiAyIDAgMCAxIDItMmgxNGEyIDIgMCAwIDEgMiAydjEwYTIgMiAwIDAgMS0yIDJINWFiMiAyIDAgMCAxLTItMlY5eiI+PC9wYXRoPjxwYXRoIGQ9Ik0xNSA5bC0zIDMtMy0zIj48L3BhdGg+PC9zdmc+',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15]
});

// Map component for tracking
const MapTracking = ({ order, currentLocation }) => {
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const destinationMarkerRef = useRef(null);

  useEffect(() => {
    if (!mapRef.current) {
      // Initialize map
      const center = order ? [40.7128, -74.0060] : [40.7128, -74.0060]; // Default to NYC
      mapRef.current = L.map('map-tracking').setView(center, 13);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(mapRef.current);

      // Add destination marker
      if (order?.deliveryAddress) {
        const [lat, lng] = [40.7128, -74.0060]; // Default - in production, parse from address
        destinationMarkerRef.current = L.marker([lat, lng], { icon: homeIcon })
          .addTo(mapRef.current)
          .bindPopup('Customer Destination');
      }
    }

    // Handle location updates
    if (currentLocation && mapRef.current) {
      const [lat, lng] = [currentLocation.latitude, currentLocation.longitude];
      
      if (markerRef.current) {
        // Update existing marker with smooth animation
        markerRef.current.setLatLng([lat, lng]);
      } else {
        // Create new marker
        markerRef.current = L.marker([lat, lng], { icon: bikeIcon })
          .addTo(mapRef.current)
          .bindPopup('Delivery Partner');
      }

      // Fit bounds to show both markers
      const bounds = L.latLngBounds([[lat, lng]]);
      if (order?.deliveryAddress) {
        const [destLat, destLng] = [40.7128, -74.0060];
        bounds.extend([destLat, destLng]);
      }
      mapRef.current.fitBounds(bounds.pad(0.1));
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [currentLocation, order]);

  return (
    <div style={{ height: '400px', width: '100%' }}>
      <div id="map-tracking" style={{ height: '100%', width: '100%' }}></div>
    </div>
  );
};

export default MapTracking;
