export enum UserRole {
  USER = 'user',
  HOSPITAL = 'hospital',
  POLICE = 'police',
  ADMIN = 'admin',
}

export enum IncidentSource {
  CCTV = 'CCTV',
  DASHCAM = 'Dashcam',
  WEBCAM = 'Webcam',
  UPLOADED_VIDEO = 'Uploaded Video',
  USER_PHOTO = 'User Photograph',
  CHATBOT = 'Guided Chatbot',
  DIRECT_SOS = 'Direct SOS',
}

export enum IncidentStatus {
  NEW = 'New',
  AWAITING_VERIFICATION = 'Awaiting verification',
  VERIFIED = 'Verified',
  ASSIGNED = 'Assigned',
  ALERT_SENT = 'Alert sent',
  ACKNOWLEDGED = 'Acknowledged',
  RESPONSE_IN_PROGRESS = 'Response in progress',
  RESOLVED = 'Resolved',
  FALSE_POSITIVE = 'False positive',
  CLOSED = 'Closed',
}

export enum OrganizationType {
  HOSPITAL = 'hospital',
  POLICE = 'police',
}

export enum VerificationStatus {
  PENDING = 'Pending',
  VERIFIED = 'Verified',
  REJECTED = 'Rejected',
}

export enum NotificationStatus {
  PENDING = 'Pending',
  SENT = 'Sent',
  DELIVERED = 'Delivered',
  FAILED = 'Failed',
}

export enum DatasetLabel {
  UNLABELLED = 'Unlabelled',
  NORMAL_TRAFFIC = 'Normal traffic',
  POSSIBLE_ACCIDENT = 'Possible accident',
  UNCERTAIN = 'Uncertain',
}

export enum ModelKind {
  VEHICLE_DETECTION = 'Vehicle Detection (YOLO)',
  ACCIDENT_CLASSIFICATION = 'Video Classification (R3D-18)',
}

export enum ModelApprovalStatus {
  DEMONSTRATION = 'Pretrained Demo',
  PENDING_REVIEW = 'Pending Review',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  email?: string;
  isPrimary: boolean;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  role: UserRole;
  organizationId?: string;
  guardianContacts: EmergencyContact[];
  verified: boolean;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  address: string;
  phone: string;
  emergencyPhone: string;
  jurisdiction?: string;
  registrationId: string;
  lat: number;
  lng: number;
  verificationStatus: VerificationStatus;
  availableAmbulances?: number;
  totalAmbulances?: number;
  isSimulatedData: boolean;
}

export interface CameraRecord {
  id: string;
  name: string;
  cameraType: 'CCTV' | 'Dashcam' | 'Webcam' | 'Uploaded Video';
  location: string;
  lat: number;
  lng: number;
  connectionStatus: 'Connected' | 'Disconnected' | 'Demo Feed';
  lastActivity: string;
  authorizedConfig: string;
}

export interface DetectionBox {
  id: string;
  label: 'car' | 'motorcycle' | 'bus' | 'truck' | 'bicycle';
  confidence: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  w: number; // normalized 0..1
  h: number; // normalized 0..1
}

export interface CameraEvent {
  id: string;
  cameraId: string;
  cameraName: string;
  timestamp: string;
  classification: 'Normal traffic' | 'Possible accident' | 'Uncertain event';
  confidence: number;
  detectedVehicles: Record<string, number>;
  boxes: DetectionBox[];
  verificationStatus: 'Awaiting review' | 'Confirmed accident' | 'False positive' | 'Review requested';
  modelName: string;
  imageUrl?: string;
  notes?: string;
  isDemoSimulation: boolean;
}

export interface NotificationRecord {
  id: string;
  incidentId: string;
  recipientName: string;
  recipientRole: 'Guardian' | 'Hospital' | 'Police';
  channel: 'SMS' | 'Email' | 'Portal Alert';
  status: NotificationStatus;
  timestamp: string;
  detail: string;
}

export interface Incident {
  id: string;
  reporterId?: string;
  reporterName: string;
  reporterPhone: string;
  source: IncidentSource;
  description: string;
  injuredCount?: string;
  needsEmergencyAssistance: boolean;
  address: string;
  lat?: number;
  lng?: number;
  isRemoteArea: boolean;
  photoDataUrl?: string;
  status: IncidentStatus;
  assignedHospitalId?: string;
  assignedPoliceId?: string;
  hospitalAcknowledged: boolean;
  policeAcknowledged: boolean;
  guardianNotified: boolean;
  confidence?: number;
  createdAt: string;
  updatedAt: string;
  timeline: Array<{
    at: string;
    actor: string;
    message: string;
  }>;
}

export interface DatasetFile {
  id: string;
  name: string;
  mediaType: 'image' | 'video';
  sizeBytes: number;
  sourceRecordingId: string;
  label: DatasetLabel;
  annotationCount: number;
  validationState: 'Valid' | 'Invalid format' | 'Duplicate';
  split?: 'train' | 'val' | 'test';
  uploadedAt: string;
  previewUrl?: string;
}

export interface ModelRecord {
  id: string;
  name: string;
  version: string;
  kind: ModelKind;
  datasetVersion: string;
  status: ModelApprovalStatus;
  isPretrainedDemo: boolean;
  trainedOn: string;
  precision: number | null;
  recall: number | null;
  f1Score: number | null;
  notes: string;
  activeForInference: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  organization: string;
  message: string;
  submittedAt: string;
}

export type AppView =
  | 'landing'
  | 'login'
  | 'register'
  | 'user-dashboard'
  | 'hospital-dashboard'
  | 'police-dashboard'
  | 'admin-dashboard'
  | 'camera-monitoring'
  | 'emergency-map'
  | 'model-studio';
