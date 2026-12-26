import { AlertTriangle, ExternalLink, Loader2, MapPin, Navigation } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Organization, OrganizationType } from '../types';
import {
  findNearestOrganizations,
  isRemoteAreaIncident,
} from '../utils/safetyLogic';

interface EmergencyMapPageProps {
  organizations: Organization[];
}

export function EmergencyMapPage({ organizations }: EmergencyMapPageProps) {
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: 12.9716,
    lng: 77.5946,
  });
  const [manualInput, setManualInput] = useState('12.9716, 77.5946');
  const [locationLabel, setLocationLabel] = useState(
    'Central Bengaluru Reference (Demo Default)'
  );
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [radiusKm, setRadiusKm] = useState(30);

  const nearbyHospitals = useMemo(
    () =>
      findNearestOrganizations(
        coords.lat,
        coords.lng,
        organizations,
        OrganizationType.HOSPITAL,
        radiusKm
      ),
    [coords, organizations, radiusKm]
  );

  const nearbyPolice = useMemo(
    () =>
      findNearestOrganizations(
        coords.lat,
        coords.lng,
        organizations,
        OrganizationType.POLICE,
        radiusKm
      ),
    [coords, organizations, radiusKm]
  );

  const isRemote = isRemoteAreaIncident(nearbyHospitals, nearbyPolice, radiusKm);

  const handleUseCurrentLocation = () => {
    setGpsLoading(true);
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsLoading(false);
      setGpsError('Browser geolocation unavailable. Enter coordinates manually or test Remote Area preset.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setManualInput(
          `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`
        );
        setLocationLabel('Live Browser GPS Location');
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
        setGpsError(
          'Location permission denied. You can enter coordinates manually or switch presets below.'
        );
      },
      { timeout: 8000 }
    );
  };

  const applyManualCoords = () => {
    const parts = manualInput.split(',').map((s) => Number(s.trim()));
    if (parts.length !== 2 || !Number.isFinite(parts[0]) || !Number.isFinite(parts[1])) {
      setGpsError('Enter latitude and longitude separated by a comma (e.g. 12.9716, 77.5946).');
      return;
    }
    setGpsError('');
    setCoords({ lat: parts[0], lng: parts[1] });
    setLocationLabel('Manual Coordinates');
  };

  // Relative plot normalization for clean interactive SVG radar map
  const allPoints = [
    { lat: coords.lat, lng: coords.lng },
    ...nearbyHospitals.map((h) => ({ lat: h.organization.lat, lng: h.organization.lng })),
    ...nearbyPolice.map((p) => ({ lat: p.organization.lat, lng: p.organization.lng })),
  ];
  const minLat = Math.min(...allPoints.map((p) => p.lat)) - 0.03;
  const maxLat = Math.max(...allPoints.map((p) => p.lat)) + 0.03;
  const minLng = Math.min(...allPoints.map((p) => p.lng)) - 0.03;
  const maxLng = Math.max(...allPoints.map((p) => p.lng)) + 0.03;

  const projectX = (lng: number) =>
    8 + ((lng - minLng) / Math.max(0.01, maxLng - minLng)) * 84;
  const projectY = (lat: number) =>
    92 - ((lat - minLat) / Math.max(0.01, maxLat - minLat)) * 84;

  return (
    <div className="space-y-6">
      {/* Control Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-navy-900">
              GPS Location Intelligence &amp; Nearby Services
            </h1>
            <p className="text-sm text-slate-600">
              Demo dataset displayed locally (connect Google Places API for live nationwide hospital/police discovery).
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={gpsLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            {gpsLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MapPin className="w-4 h-4" />
            )}
            USE MY CURRENT LOCATION
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
          <input
            aria-label="Manual latitude and longitude"
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            className="w-56 px-3 py-1.5 text-sm font-mono border border-slate-300 rounded-lg tabular-nums"
          />
          <button
            type="button"
            onClick={applyManualCoords}
            className="px-3.5 py-1.5 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            Apply Coordinates
          </button>
          <button
            type="button"
            onClick={() => {
              setCoords({ lat: 12.9716, lng: 77.5946 });
              setManualInput('12.9716, 77.5946');
              setLocationLabel('Urban Pilot (Bengaluru Center)');
              setGpsError('');
            }}
            className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
          >
            Urban Preset
          </button>
          <button
            type="button"
            onClick={() => {
              setCoords({ lat: 12.35, lng: 76.1 });
              setManualInput('12.3500, 76.1000');
              setLocationLabel('Remote Forest Highway Stretch');
              setGpsError('');
            }}
            className="text-xs font-medium text-emergency-700 hover:underline cursor-pointer"
          >
            Test Remote-Area Scenario
          </button>

          <label className="ml-auto flex items-center gap-2 text-xs text-slate-600">
            Search radius:
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(Number(e.target.value))}
              className="px-2 py-1 border border-slate-300 rounded-md bg-white font-mono"
            >
              <option value={10}>10 km</option>
              <option value={30}>30 km</option>
              <option value={100}>100 km</option>
            </select>
          </label>
        </div>

        {gpsError && <p className="text-xs text-amber-700">{gpsError}</p>}
      </section>

      {isRemote && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-950">
            <strong>Remote-Area Emergency Scenario Active:</strong> No verified
            hospital or police station found within {radiusKm} km of{' '}
            <span className="font-mono">
              {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
            </span>
            . Incidents are <strong>never discarded</strong>: registered
            guardians are prioritized and official emergency contact{' '}
            <strong className="font-mono">112</strong> is displayed immediately.
          </div>
        </div>
      )}

      {/* Map Visual + Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-navy-950 text-white rounded-xl border border-navy-800 p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-teal-400 whitespace-nowrap shrink-0">
              Coordinate Plot
            </span>
            <span className="font-mono text-slate-400 truncate">
              {locationLabel}
            </span>
          </div>

          <div className="relative aspect-square w-full bg-navy-900 rounded-lg border border-navy-800 overflow-hidden">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Subtle reference grid */}
              {[20, 40, 60, 80].map((v) => (
                <g key={v}>
                  <line x1={v} y1={0} x2={v} y2={100} stroke="#1d3c61" strokeWidth="0.3" />
                  <line x1={0} y1={v} x2={100} y2={v} stroke="#1d3c61" strokeWidth="0.3" />
                </g>
              ))}
              {/* Radius ring around user */}
              <circle
                cx={projectX(coords.lng)}
                cy={projectY(coords.lat)}
                r={26}
                fill="rgba(20,184,166,0.08)"
                stroke="#14b8a6"
                strokeWidth="0.4"
                strokeDasharray="2 2"
              />
              {/* Hospitals */}
              {nearbyHospitals.map(({ organization: h }) => (
                <g key={h.id}>
                  <circle
                    cx={projectX(h.lng)}
                    cy={projectY(h.lat)}
                    r={2.8}
                    fill="#ef4444"
                  />
                  <text
                    x={projectX(h.lng) + 3.5}
                    y={projectY(h.lat) + 1}
                    fontSize="2.8"
                    fill="#fecaca"
                  >
                    H
                  </text>
                </g>
              ))}
              {/* Police */}
              {nearbyPolice.map(({ organization: p }) => (
                <g key={p.id}>
                  <rect
                    x={projectX(p.lng) - 2.3}
                    y={projectY(p.lat) - 2.3}
                    width={4.6}
                    height={4.6}
                    rx={0.8}
                    fill="#14b8a6"
                  />
                </g>
              ))}
              {/* User position */}
              <circle
                cx={projectX(coords.lng)}
                cy={projectY(coords.lat)}
                r={3.2}
                fill="#ffffff"
                stroke="#0d9488"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span>White: Your position</span>
            <span>Red dot: Hospital</span>
            <span>Teal square: Police</span>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {/* Hospitals */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy-900">
                Verified Nearby Hospitals ({nearbyHospitals.length})
              </h2>
              <span className="text-xs text-slate-500">Demo records</span>
            </div>
            {nearbyHospitals.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No verified hospital within {radiusKm} km. Call 112 / 108 directly.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {nearbyHospitals.map(({ organization: h, distanceKm }) => (
                  <li key={h.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-semibold text-navy-900 text-sm">
                        {h.name}
                      </div>
                      <div className="text-xs text-slate-600">{h.address}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {distanceKm.toFixed(2)} km · {h.phone} · Ambulances: {h.availableAmbulances}/{h.totalAmbulances}
                      </div>
                    </div>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${coords.lat},${coords.lng}&destination=${h.lat},${h.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Directions
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Police */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-sm font-bold text-navy-900">
                Verified Nearby Police Stations ({nearbyPolice.length})
              </h2>
              <span className="text-xs text-slate-500">Demo records</span>
            </div>
            {nearbyPolice.length === 0 ? (
              <p className="p-5 text-sm text-slate-500">
                No verified police station within {radiusKm} km. Call 112 directly.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {nearbyPolice.map(({ organization: p, distanceKm }) => (
                  <li key={p.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="font-semibold text-navy-900 text-sm">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-600">{p.address}</div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums">
                        {distanceKm.toFixed(2)} km · {p.phone} · {p.jurisdiction}
                      </div>
                    </div>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&origin=${coords.lat},${coords.lng}&destination=${p.lat},${p.lng}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-navy-900 bg-slate-100 hover:bg-slate-200 rounded-lg whitespace-nowrap shrink-0"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      Directions
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
