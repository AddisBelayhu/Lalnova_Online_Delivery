import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MapPin, Crosshair, Loader, Search, X } from 'lucide-react';

const NOMINATIM = 'https://nominatim.openstreetmap.org';

const MapPicker = ({ onLocationSelect, initialLat = 31.5, initialLng = 34.47 }) => {
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markerRef = useRef(null);
  const [address, setAddress] = useState('');
  const [locating, setLocating] = useState(false);
  const [ready, setReady] = useState(false);

  // Search state
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Reverse geocode — force English
  const reverseGeocode = async (lat, lng) => {
    try {
      const res = await fetch(
        `${NOMINATIM}/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`
      );
      const data = await res.json();
      return data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    } catch {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  };

  const placeMarker = useCallback(async (lat, lng) => {
    const L = window.L;
    if (!L || !leafletMap.current) return;

    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], {
        draggable: true,
        icon: L.divIcon({
          className: '',
          html: `<div style="width:32px;height:32px;background:linear-gradient(135deg,#f97316,#dc2626);border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)"></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        }),
      }).addTo(leafletMap.current);

      markerRef.current.on('dragend', async (e) => {
        const { lat: la, lng: ln } = e.target.getLatLng();
        const addr = await reverseGeocode(la, ln);
        setAddress(addr);
        onLocationSelect({ lat: la, lng: ln, address: addr });
      });
    }

    const addr = await reverseGeocode(lat, lng);
    setAddress(addr);
    onLocationSelect({ lat, lng, address: addr });
  }, [onLocationSelect]);

  // Search forward geocode — force English
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setResults([]);
    try {
      const res = await fetch(
        `${NOMINATIM}/search?q=${encodeURIComponent(query)}&format=json&limit=5&accept-language=en`
      );
      const data = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectResult = (result) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    leafletMap.current?.setView([lat, lng], 16);
    placeMarker(lat, lng);
    setQuery(result.display_name);
    setResults([]);
  };

  useEffect(() => {
    const init = () => {
      const L = window.L;
      if (!L || !mapRef.current || leafletMap.current) return;

      leafletMap.current = L.map(mapRef.current, { zoomControl: true }).setView(
        [initialLat, initialLng], 13
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(leafletMap.current);

      leafletMap.current.on('click', (e) => {
        placeMarker(e.latlng.lat, e.latlng.lng);
      });

      setReady(true);
    };

    if (window.L) {
      init();
    } else {
      const interval = setInterval(() => {
        if (window.L) { clearInterval(interval); init(); }
      }, 100);
      return () => clearInterval(interval);
    }

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  const handleMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        leafletMap.current?.setView([coords.latitude, coords.longitude], 16);
        placeMarker(coords.latitude, coords.longitude);
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      {/* Search box */}
      <form onSubmit={handleSearch} className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); if (!e.target.value) setResults([]); }}
              placeholder="Search for a location..."
              className="w-full pl-9 pr-8 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            {query && (
              <button type="button" onClick={() => { setQuery(''); setResults([]); }}
                className="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button type="submit"
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium rounded-xl hover:opacity-90 flex items-center gap-1.5">
            {searching ? <Loader className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Search
          </button>
        </div>

        {/* Dropdown results */}
        {results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-[2000] max-h-48 overflow-y-auto">
            {results.map((r, i) => (
              <button key={i} type="button" onClick={() => selectResult(r)}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 border-b border-gray-50 last:border-0 flex items-start gap-2">
                <MapPin className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2">{r.display_name}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      {/* Map */}
      <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-sm" style={{ height: 450 }}>
        {!ready && (
          <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
            <Loader className="h-6 w-6 animate-spin text-orange-500" />
          </div>
        )}
        <div ref={mapRef} style={{ height: '100%', width: '100%' }} />

        {/* My Location button */}
        <button type="button" onClick={handleMyLocation}
          className="absolute bottom-3 right-3 z-[1000] bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-medium text-gray-700 shadow-md hover:bg-orange-50 hover:border-orange-300 flex items-center gap-1.5 transition-colors">
          {locating
            ? <Loader className="h-3.5 w-3.5 animate-spin text-orange-500" />
            : <Crosshair className="h-3.5 w-3.5 text-orange-500" />}
          My Location
        </button>
      </div>

      {/* Selected address */}
      {address ? (
        <div className="flex items-start gap-2 bg-orange-50 border border-orange-100 rounded-xl px-3 py-2">
          <MapPin className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-gray-700 leading-relaxed">{address}</p>
        </div>
      ) : (
        <p className="text-xs text-gray-400 text-center">Search or tap the map to set your delivery location</p>
      )}
    </div>
  );
};

export default MapPicker;
