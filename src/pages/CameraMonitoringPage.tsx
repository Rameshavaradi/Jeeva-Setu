import { Camera, Check, Eye, EyeOff, Plus, Upload, Video, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { MediaImage } from '../components/MediaImage';
import { ASSETS } from '../data/seedData';
import { CameraEvent, CameraRecord } from '../types';

interface CameraMonitoringPageProps {
  cameras: CameraRecord[];
  events: CameraEvent[];
  actorName: string;
  onAddCamera: (camera: Omit<CameraRecord, 'lastActivity'>) => void;
  onVerifyEvent: (
    eventId: string,
    status: CameraEvent['verificationStatus'],
    actorName: string
  ) => void;
}

const BOX_COLORS: Record<string, string> = {
  car: '#14b8a6',
  bus: '#38bdf8',
  truck: '#f59e0b',
  motorcycle: '#ef4444',
  bicycle: '#a78bfa',
};

export function CameraMonitoringPage({
  cameras,
  events,
  actorName,
  onAddCamera,
  onVerifyEvent,
}: CameraMonitoringPageProps) {
  const [sourceMode, setSourceMode] = useState<'demo' | 'upload' | 'webcam'>('demo');
  const [showBoxes, setShowBoxes] = useState(true);
  const [selectedEventId, setSelectedEventId] = useState<string>(events[0]?.id ?? '');
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [webcamError, setWebcamError] = useState('');
  const [webcamActive, setWebcamActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Add camera form
  const [camName, setCamName] = useState('');
  const [camType, setCamType] = useState<CameraRecord['cameraType']>('CCTV');
  const [camLoc, setCamLoc] = useState('');

  const selectedEvent = events.find((e) => e.id === selectedEventId) ?? events[0];

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setWebcamActive(false);
  };

  const startWebcam = async () => {
    setWebcamError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError('Webcam API is unavailable in this browser environment.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setWebcamActive(true);
    } catch {
      setWebcamError(
        'Camera permission denied or no webcam device detected. Use Snapshot Demo or Upload Video instead.'
      );
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedVideoUrl) URL.revokeObjectURL(uploadedVideoUrl);
    setUploadedVideoUrl(URL.createObjectURL(file));
    setUploadedFileName(file.name);
    setSourceMode('upload');
  };

  const handleAddCameraSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!camName.trim() || !camLoc.trim()) return;
    onAddCamera({
      id: `CAM-${String(cameras.length + 1).padStart(3, '0')}`,
      name: camName.trim(),
      cameraType: camType,
      location: camLoc.trim(),
      lat: 12.9716,
      lng: 77.5946,
      connectionStatus: camType === 'Webcam' ? 'Demo Feed' : 'Disconnected',
      authorizedConfig: 'Adapter placeholder (configure authorized RTSP/stream key in backend)',
    });
    setCamName('');
    setCamLoc('');
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900">
            AI Camera Monitoring &amp; Human Verification
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Vehicle detection alone never confirms an accident. Uncertain predictions always await human review.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg w-fit">
          {[
            { id: 'demo', label: 'Snapshot Demo' },
            { id: 'upload', label: 'Upload Video' },
            { id: 'webcam', label: 'Laptop Webcam' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => {
                if (mode.id !== 'webcam') stopWebcam();
                setSourceMode(mode.id as typeof sourceMode);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer whitespace-nowrap ${
                sourceMode === mode.id
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </section>

      {/* Main Viewer + Event Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-navy-950 rounded-xl border border-navy-800 overflow-hidden flex flex-col">
          <div className="px-5 py-3 border-b border-navy-800 flex items-center justify-between gap-3 text-xs text-slate-300">
            <div className="truncate">
              <strong className="text-white">
                {sourceMode === 'demo'
                  ? selectedEvent?.cameraName || 'Demo Intersection'
                  : sourceMode === 'upload'
                  ? uploadedFileName || 'Local Video Preview'
                  : 'Local Webcam Feed'}
              </strong>{' '}
              · {sourceMode === 'demo' ? 'Pretrained demo overlay' : 'Client-side preview'}
            </div>
            {sourceMode === 'demo' && (
              <button
                type="button"
                onClick={() => setShowBoxes((b) => !b)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-navy-800 hover:bg-navy-700 text-teal-300 font-medium cursor-pointer shrink-0"
              >
                {showBoxes ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showBoxes ? 'Hide Boxes' : 'Show Boxes'}
              </button>
            )}
          </div>

          <div className="relative aspect-[16/9] w-full bg-navy-900 flex items-center justify-center overflow-hidden">
            {sourceMode === 'demo' && (
              <>
                <MediaImage
                  src={selectedEvent?.imageUrl || ASSETS.demoIntersection}
                  alt="Elevated daytime four-lane traffic camera snapshot"
                  className="w-full h-full object-cover"
                />
                {showBoxes && selectedEvent && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    {selectedEvent.boxes.map((box) => {
                      const color = BOX_COLORS[box.label] || '#14b8a6';
                      const labelText = `${box.label} ${Math.round(box.confidence * 100)}%`;
                      const labelWidth = Math.max(8.5, labelText.length * 1.12 + 1.6);
                      const boxX = box.x * 100;
                      const boxY = box.y * 100;
                      const labelX = Math.min(100 - labelWidth, Math.max(0, boxX));
                      const labelY = boxY > 3.2 ? boxY - 3.0 : boxY;
                      return (
                        <g key={box.id}>
                          <rect
                            x={boxX}
                            y={boxY}
                            width={box.w * 100}
                            height={box.h * 100}
                            fill="none"
                            stroke={color}
                            strokeWidth="0.4"
                          />
                          <rect
                            x={labelX}
                            y={labelY}
                            width={labelWidth}
                            height={3.0}
                            rx={0.4}
                            fill={color}
                          />
                          <text
                            x={labelX + 0.8}
                            y={labelY + 2.1}
                            fontSize="1.95"
                            fontWeight="700"
                            fill="#06101f"
                          >
                            {labelText}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </>
            )}

            {sourceMode === 'upload' && (
              uploadedVideoUrl ? (
                <video
                  src={uploadedVideoUrl}
                  controls
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <label className="flex flex-col items-center justify-center gap-3 p-8 text-center cursor-pointer">
                  <Upload className="w-9 h-9 text-teal-400" />
                  <div className="text-sm font-semibold text-white">
                    Upload Recorded CCTV or Dashcam Video
                  </div>
                  <div className="text-xs text-slate-400 max-w-sm">
                    Plays locally in your browser. Server-side OpenCV + YOLO + R3D-18 inference requires connecting the FastAPI AI backend.
                  </div>
                  <span className="mt-1 px-4 py-2 text-xs font-semibold text-navy-950 bg-teal-400 rounded-lg">
                    Choose Video File
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="sr-only"
                  />
                </label>
              )
            )}

            {sourceMode === 'webcam' && (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${webcamActive ? 'block' : 'hidden'}`}
                />
                {!webcamActive && (
                  <div className="text-center p-8 space-y-3">
                    <Video className="w-9 h-9 text-teal-400 mx-auto" />
                    <div className="text-sm font-semibold text-white">
                      Laptop Webcam Demonstration
                    </div>
                    <p className="text-xs text-slate-400 max-w-sm">
                      Requests browser camera permission locally. Video never leaves your device in this prototype.
                    </p>
                    <button
                      type="button"
                      onClick={startWebcam}
                      className="px-4 py-2 text-xs font-semibold text-navy-950 bg-teal-400 hover:bg-teal-300 rounded-lg cursor-pointer"
                    >
                      Enable Webcam Preview
                    </button>
                    {webcamError && (
                      <p className="text-xs text-amber-400 max-w-sm mx-auto">{webcamError}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {sourceMode === 'demo' && selectedEvent && (
            <div className="px-5 py-3.5 bg-navy-900 border-t border-navy-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
              <div className="font-mono tabular-nums">
                Model 2 Output:{' '}
                <strong
                  className={
                    selectedEvent.classification === 'Possible accident'
                      ? 'text-emergency-500'
                      : selectedEvent.classification === 'Uncertain event'
                      ? 'text-amber-400'
                      : 'text-teal-400'
                  }
                >
                  {selectedEvent.classification}
                </strong>{' '}
                ({Math.round(selectedEvent.confidence * 100)}% demo score)
              </div>
              <div className="font-mono tabular-nums">
                {Object.entries(selectedEvent.detectedVehicles)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </div>
            </div>
          )}
        </div>

        {/* Human Verification Queue */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-navy-900">
              Human Verification Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select an event to inspect bounding boxes and record review.
            </p>
          </div>
          <div className="divide-y divide-slate-100 flex-1 overflow-y-auto custom-scrollbar">
            {events.map((evt) => {
              const active = evt.id === selectedEvent?.id;
              return (
                <div
                  key={evt.id}
                  className={`p-4 space-y-2.5 transition-colors ${
                    active ? 'bg-slate-50' : 'hover:bg-slate-50/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEventId(evt.id);
                      setSourceMode('demo');
                    }}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-navy-900">
                        {evt.id}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          evt.verificationStatus === 'Confirmed accident'
                            ? 'text-emergency-700'
                            : evt.verificationStatus === 'False positive'
                            ? 'text-slate-500'
                            : 'text-amber-700'
                        }`}
                      >
                        {evt.verificationStatus}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      {evt.cameraName} · {evt.classification}
                    </div>
                    {evt.notes && (
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {evt.notes}
                      </p>
                    )}
                  </button>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onVerifyEvent(evt.id, 'Confirmed accident', actorName)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-emergency-600 hover:bg-emergency-700 rounded cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onVerifyEvent(evt.id, 'False positive', actorName)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                      False Positive
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onVerifyEvent(evt.id, 'Review requested', actorName)
                      }
                      className="px-2.5 py-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded cursor-pointer"
                    >
                      Request Review
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Camera Registry + Add Camera */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">
              Camera Registry ({cameras.length})
            </h2>
            <Camera className="w-4 h-4 text-slate-400" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-5 font-medium">ID</th>
                  <th className="py-2.5 px-4 font-medium">Camera Name</th>
                  <th className="py-2.5 px-4 font-medium">Type</th>
                  <th className="py-2.5 px-5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cameras.map((cam) => (
                  <tr key={cam.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-navy-900">{cam.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-navy-900">{cam.name}</div>
                      <div className="text-slate-500">{cam.location}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{cam.cameraType}</td>
                    <td className="py-3 px-5 font-semibold text-teal-700 whitespace-nowrap">
                      {cam.connectionStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form
          onSubmit={handleAddCameraSubmit}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 h-fit"
        >
          <h2 className="text-base font-bold text-navy-900">Register Camera</h2>
          <input
            aria-label="Camera name"
            type="text"
            value={camName}
            onChange={(e) => setCamName(e.target.value)}
            placeholder="Camera name (e.g. Silk Board North)"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <select
            aria-label="Camera type"
            value={camType}
            onChange={(e) => setCamType(e.target.value as CameraRecord['cameraType'])}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            <option value="CCTV">CCTV</option>
            <option value="Dashcam">Dashcam</option>
            <option value="Webcam">Webcam</option>
            <option value="Uploaded Video">Uploaded Video</option>
          </select>
          <input
            aria-label="Camera location"
            type="text"
            value={camLoc}
            onChange={(e) => setCamLoc(e.target.value)}
            placeholder="Highway / junction location"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Camera
          </button>
        </form>
      </section>
    </div>
  );
}
