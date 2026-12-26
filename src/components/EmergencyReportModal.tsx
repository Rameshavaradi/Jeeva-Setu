import { CheckCircle2, Loader2, MapPin, PhoneCall, Upload, X } from 'lucide-react';
import React, { useState } from 'react';
import { Incident, IncidentSource, UserProfile } from '../types';
import { validateAccidentReportInput } from '../utils/safetyLogic';

interface EmergencyReportModalProps {
  open: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onSubmitIncident: (input: {
    reporterName: string;
    reporterPhone: string;
    source: IncidentSource;
    description: string;
    injuredCount?: string;
    needsEmergencyAssistance: boolean;
    address: string;
    lat?: number;
    lng?: number;
    photoDataUrl?: string;
  }) => Incident;
  onGoToDashboard: () => void;
}

export function EmergencyReportModal({
  open,
  onClose,
  currentUser,
  onSubmitIncident,
  onGoToDashboard,
}: EmergencyReportModalProps) {
  const [reporterName, setReporterName] = useState(currentUser?.fullName ?? '');
  const [reporterPhone, setReporterPhone] = useState(currentUser?.mobile ?? '');
  const [description, setDescription] = useState('');
  const [injuredCount, setInjuredCount] = useState('Unknown / Checking');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lng, setLng] = useState<number | undefined>(undefined);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string>('');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [gpsError, setGpsError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [created, setCreated] = useState<Incident | null>(null);

  if (!open) return null;

  const handleUseLocation = () => {
    setGpsStatus('loading');
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setGpsError('Geolocation is unavailable in this browser. Enter location manually below.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setGpsStatus('success');
        if (!address.trim()) {
          setAddress(
            `Near coordinates ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`
          );
        }
      },
      () => {
        setGpsStatus('error');
        setGpsError(
          'Location permission denied or unavailable. You can still submit using a manual address or landmark.'
        );
      },
      { timeout: 8000 }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAccidentReportInput({
      reporterName,
      reporterPhone,
      description,
      address,
      lat,
      lng,
      photoDataUrl,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    const incident = onSubmitIncident({
      reporterName: reporterName.trim(),
      reporterPhone: reporterPhone.trim(),
      source: photoDataUrl ? IncidentSource.USER_PHOTO : IncidentSource.DIRECT_SOS,
      description: description.trim(),
      injuredCount,
      needsEmergencyAssistance: true,
      address: address.trim(),
      lat,
      lng,
      photoDataUrl,
    });
    setCreated(incident);
  };

  const handleResetAndClose = () => {
    setCreated(null);
    setDescription('');
    setAddress('');
    setLat(undefined);
    setLng(undefined);
    setPhotoDataUrl(undefined);
    setPhotoName('');
    setGpsStatus('idle');
    setGpsError('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
    >
      <div className="w-full max-w-xl bg-white rounded-xl border border-slate-200 max-h-[92vh] overflow-y-auto custom-scrollbar">
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200">
          <div>
            <h2
              id="emergency-modal-title"
              className="text-xl font-bold text-navy-900"
            >
              Report Road Emergency
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Photo and GPS permission are optional. Never wait to call emergency services.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close emergency modal"
            className="p-2 text-slate-500 hover:text-navy-900 hover:bg-slate-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* India 112 prominent callout */}
        <div className="mx-6 mt-5 px-4 py-3 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <PhoneCall className="w-5 h-5 text-emergency-600 shrink-0" />
            <div className="text-sm text-red-900">
              <strong className="font-semibold">Immediate threat to life?</strong>{' '}
              Call India&apos;s official emergency helpline{' '}
              <span className="font-mono font-bold">112</span> right now.
            </div>
          </div>
          <a
            href="tel:112"
            className="px-3 py-1.5 text-xs font-semibold text-white bg-emergency-600 hover:bg-emergency-700 rounded-md whitespace-nowrap shrink-0"
          >
            Call 112
          </a>
        </div>

        {created ? (
          <div className="p-6 space-y-5">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-lg font-bold text-navy-900">
                  Incident Recorded — <span className="font-mono">{created.id}</span>
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Status: <strong className="text-navy-900">{created.status}</strong>.
                  {created.isRemoteArea
                    ? ' Remote-area protocol activated: no verified hospital or police station found within 30 km, so the incident is retained with guardian & 112 guidance.'
                    : ' Matching emergency portals have received a demo alert.'}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm space-y-1.5">
              <div>
                <span className="text-slate-500">Location:</span>{' '}
                <span className="text-navy-900 font-medium">{created.address}</span>
              </div>
              <div>
                <span className="text-slate-500">Source:</span>{' '}
                <span className="text-navy-900">{created.source}</span>
              </div>
              <div className="text-xs text-slate-500 pt-1">
                Note: Alerts in this prototype are stored locally and do not dispatch real ambulances or SMS messages.
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-end">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleResetAndClose();
                  onGoToDashboard();
                }}
                className="px-4 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
              >
                Track in User Dashboard
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="emg-name"
                  className="block text-sm font-medium text-navy-900 mb-1"
                >
                  Reporter Name
                </label>
                <input
                  id="emg-name"
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-600"
                />
                {errors.reporterName && (
                  <p className="text-xs text-emergency-600 mt-1">{errors.reporterName}</p>
                )}
              </div>
              <div>
                <label
                  htmlFor="emg-phone"
                  className="block text-sm font-medium text-navy-900 mb-1"
                >
                  Mobile Number
                </label>
                <input
                  id="emg-phone"
                  type="tel"
                  value={reporterPhone}
                  onChange={(e) => setReporterPhone(e.target.value)}
                  placeholder="+91 98450 00000"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-600"
                />
                {errors.reporterPhone && (
                  <p className="text-xs text-emergency-600 mt-1">{errors.reporterPhone}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="emg-desc"
                className="block text-sm font-medium text-navy-900 mb-1"
              >
                What happened?
              </label>
              <textarea
                id="emg-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe vehicles involved, road hazards, or visible injuries..."
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-600"
              />
              {errors.description && (
                <p className="text-xs text-emergency-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="emg-address"
                  className="block text-sm font-medium text-navy-900"
                >
                  Location / Landmark
                </label>
                <button
                  type="button"
                  onClick={handleUseLocation}
                  disabled={gpsStatus === 'loading'}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer disabled:opacity-60"
                >
                  {gpsStatus === 'loading' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5" />
                  )}
                  Use My Current Location
                </button>
              </div>
              <input
                id="emg-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter road name, km marker, or nearby landmark"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:border-teal-600"
              />
              {gpsStatus === 'success' && lat !== undefined && lng !== undefined && (
                <p className="text-xs text-teal-700 font-mono tabular-nums">
                  GPS captured: {lat.toFixed(4)}, {lng.toFixed(4)}
                </p>
              )}
              {gpsError && <p className="text-xs text-amber-700">{gpsError}</p>}
              {errors.address && (
                <p className="text-xs text-emergency-600">{errors.address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="emg-injured"
                  className="block text-sm font-medium text-navy-900 mb-1"
                >
                  Injuries Observed
                </label>
                <select
                  id="emg-injured"
                  value={injuredCount}
                  onChange={(e) => setInjuredCount(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option>Unknown / Checking</option>
                  <option>No visible injuries</option>
                  <option>1 minor injury</option>
                  <option>Multiple / Severe injuries</option>
                </select>
              </div>

              <div>
                <span className="block text-sm font-medium text-navy-900 mb-1">
                  Accident Photo (Optional)
                </span>
                <label className="flex items-center justify-center gap-2 px-3 py-2 text-sm border border-dashed border-slate-300 rounded-lg text-slate-600 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="truncate">{photoName || 'Attach image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-emergency-600 hover:bg-emergency-700 rounded-lg transition-colors cursor-pointer"
              >
                Submit Emergency Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
