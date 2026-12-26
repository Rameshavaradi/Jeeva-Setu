import {
  CameraRecord,
  DatasetFile,
  DatasetLabel,
  Incident,
  IncidentStatus,
  Organization,
  OrganizationType,
  VerificationStatus,
} from '../types';

/**
 * Great-circle Haversine distance in kilometers between two GPS coordinates.
 */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export interface OrganizationWithDistance {
  organization: Organization;
  distanceKm: number;
}

/**
 * Finds verified organizations of a given type within maxDistanceKm, sorted by nearest distance.
 */
export function findNearestOrganizations(
  lat: number,
  lng: number,
  organizations: Organization[],
  type: OrganizationType,
  maxDistanceKm = 50
): OrganizationWithDistance[] {
  return organizations
    .filter(
      (org) =>
        org.type === type && org.verificationStatus === VerificationStatus.VERIFIED
    )
    .map((org) => ({
      organization: org,
      distanceKm: calculateDistanceKm(lat, lng, org.lat, org.lng),
    }))
    .filter((entry) => entry.distanceKm <= maxDistanceKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Identifies remote-area incidents when no verified hospital or police station is nearby.
 */
export function isRemoteAreaIncident(
  nearbyHospitals: OrganizationWithDistance[],
  nearbyPolice: OrganizationWithDistance[],
  thresholdKm = 30
): boolean {
  const closestHospital = nearbyHospitals[0]?.distanceKm;
  const closestPolice = nearbyPolice[0]?.distanceKm;
  const noCloseHospital = closestHospital === undefined || closestHospital > thresholdKm;
  const noClosePolice = closestPolice === undefined || closestPolice > thresholdKm;
  return noCloseHospital && noClosePolice;
}

/**
 * Generates deterministic sequential incident reference numbers (e.g., RG-2026-0042).
 */
export function generateIncidentId(existingCount: number, year = 2026): string {
  const seq = String(existingCount + 1).padStart(4, '0');
  return `RG-${year}-${seq}`;
}

export interface AccidentReportInput {
  reporterName: string;
  reporterPhone: string;
  description: string;
  address: string;
  lat?: number;
  lng?: number;
  photoDataUrl?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

/**
 * Validates an accident report.
 * - Photo is strictly optional.
 * - GPS coordinates are optional; manual address satisfies location requirement so denied GPS never blocks reporting.
 */
export function validateAccidentReportInput(
  input: AccidentReportInput
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!input.reporterName.trim()) {
    errors.reporterName = 'Please enter reporter name.';
  }
  const phoneDigits = input.reporterPhone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    errors.reporterPhone = 'Enter a valid mobile number (at least 10 digits).';
  }
  if (!input.description.trim() || input.description.trim().length < 6) {
    errors.description = 'Briefly describe what happened (at least 6 characters).';
  }

  const hasCoords =
    typeof input.lat === 'number' &&
    typeof input.lng === 'number' &&
    Number.isFinite(input.lat) &&
    Number.isFinite(input.lng);
  if (!input.address.trim() && !hasCoords) {
    errors.address = 'Provide a manual address/landmark or share GPS location.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Marks duplicate dataset files sharing the same normalized name and byte size.
 */
export function detectDuplicateFiles(files: DatasetFile[]): DatasetFile[] {
  const seen = new Set<string>();
  return files.map((file) => {
    const isValidFormat = /\.(jpg|jpeg|png|webp|mp4|mov|avi|mkv|webm)$/i.test(file.name);
    if (!isValidFormat) {
      return { ...file, validationState: 'Invalid format' as const };
    }
    const sig = `${file.name.trim().toLowerCase()}::${file.sizeBytes}`;
    if (seen.has(sig)) {
      return { ...file, validationState: 'Duplicate' as const };
    }
    seen.add(sig);
    return { ...file, validationState: 'Valid' as const };
  });
}

export interface SplitReport {
  updatedFiles: DatasetFile[];
  trainCount: number;
  valCount: number;
  testCount: number;
  skippedUnlabelled: number;
  groupLeakageCount: number;
}

/**
 * Performs leakage-free train / val / test splitting grouped by sourceRecordingId.
 * Only valid, labelled files are included in splits.
 */
export function createLeakageFreeSplit(
  files: DatasetFile[],
  ratios: { train: number; val: number; test: number } = {
    train: 0.7,
    val: 0.15,
    test: 0.15,
  }
): SplitReport {
  const eligible = files.filter(
    (f) => f.validationState === 'Valid' && f.label !== DatasetLabel.UNLABELLED
  );
  const skippedUnlabelled = files.length - eligible.length;

  // Group strictly by sourceRecordingId so frames/clips from the same video stay together.
  const groups = new Map<string, DatasetFile[]>();
  for (const file of eligible) {
    const list = groups.get(file.sourceRecordingId) ?? [];
    list.push(file);
    groups.set(file.sourceRecordingId, list);
  }

  const orderedGroups = Array.from(groups.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  const totalEligible = eligible.length;
  const targetTrain = Math.round(totalEligible * ratios.train);
  const targetVal = Math.round(totalEligible * ratios.val);

  const splitById = new Map<string, 'train' | 'val' | 'test'>();
  const groupAssignment = new Map<string, Set<string>>();

  let trainCount = 0;
  let valCount = 0;
  let testCount = 0;

  orderedGroups.forEach(([groupId, items], idx) => {
    const remainingGroups = orderedGroups.length - idx;
    let split: 'train' | 'val' | 'test';
    if (orderedGroups.length >= 3) {
      if (testCount === 0 && remainingGroups === 1) {
        split = 'test';
      } else if (valCount === 0 && remainingGroups <= 2) {
        split = 'val';
      } else if (trainCount < targetTrain && remainingGroups > 2) {
        split = 'train';
      } else if (valCount < targetVal && remainingGroups > 1) {
        split = 'val';
      } else {
        split = 'test';
      }
    } else if (orderedGroups.length === 2) {
      split = idx === 0 ? 'train' : 'val';
    } else {
      split = 'train';
    }

    if (split === 'train') trainCount += items.length;
    else if (split === 'val') valCount += items.length;
    else testCount += items.length;

    const set = new Set<string>();
    for (const item of items) {
      splitById.set(item.id, split);
      set.add(split);
    }
    groupAssignment.set(groupId, set);
  });

  let groupLeakageCount = 0;
  for (const splits of groupAssignment.values()) {
    if (splits.size > 1) groupLeakageCount += 1;
  }

  const updatedFiles = files.map((file) => ({
    ...file,
    split: splitById.get(file.id),
  }));

  return {
    updatedFiles,
    trainCount,
    valCount,
    testCount,
    skippedUnlabelled,
    groupLeakageCount,
  };
}

/**
 * Valid status transition rules for central incident management.
 */
export function getAllowedNextStatuses(current: IncidentStatus): IncidentStatus[] {
  switch (current) {
    case IncidentStatus.NEW:
      return [
        IncidentStatus.AWAITING_VERIFICATION,
        IncidentStatus.VERIFIED,
        IncidentStatus.FALSE_POSITIVE,
      ];
    case IncidentStatus.AWAITING_VERIFICATION:
      return [IncidentStatus.VERIFIED, IncidentStatus.FALSE_POSITIVE];
    case IncidentStatus.VERIFIED:
      return [IncidentStatus.ASSIGNED, IncidentStatus.ALERT_SENT];
    case IncidentStatus.ASSIGNED:
      return [IncidentStatus.ALERT_SENT, IncidentStatus.ACKNOWLEDGED];
    case IncidentStatus.ALERT_SENT:
      return [IncidentStatus.ACKNOWLEDGED, IncidentStatus.RESPONSE_IN_PROGRESS];
    case IncidentStatus.ACKNOWLEDGED:
      return [IncidentStatus.RESPONSE_IN_PROGRESS, IncidentStatus.RESOLVED];
    case IncidentStatus.RESPONSE_IN_PROGRESS:
      return [IncidentStatus.RESOLVED];
    case IncidentStatus.RESOLVED:
      return [IncidentStatus.CLOSED];
    case IncidentStatus.FALSE_POSITIVE:
      return [IncidentStatus.CLOSED];
    case IncidentStatus.CLOSED:
      return [];
  }
}

export function computeDashboardSummary(
  incidents: Incident[],
  organizations: Organization[],
  cameras: CameraRecord[]
) {
  const hospitals = organizations.filter((o) => o.type === OrganizationType.HOSPITAL);
  const policeStations = organizations.filter((o) => o.type === OrganizationType.POLICE);
  const activeIncidents = incidents.filter(
    (i) =>
      i.status !== IncidentStatus.RESOLVED &&
      i.status !== IncidentStatus.CLOSED &&
      i.status !== IncidentStatus.FALSE_POSITIVE
  );
  const awaitingVerification = incidents.filter(
    (i) => i.status === IncidentStatus.AWAITING_VERIFICATION
  );
  const verifiedIncidents = incidents.filter(
    (i) =>
      i.status === IncidentStatus.VERIFIED ||
      i.status === IncidentStatus.ASSIGNED ||
      i.status === IncidentStatus.ALERT_SENT ||
      i.status === IncidentStatus.ACKNOWLEDGED ||
      i.status === IncidentStatus.RESPONSE_IN_PROGRESS ||
      i.status === IncidentStatus.RESOLVED
  );
  const falsePositives = incidents.filter(
    (i) => i.status === IncidentStatus.FALSE_POSITIVE
  );
  const connectedCameras = cameras.filter(
    (c) => c.connectionStatus === 'Connected' || c.connectionStatus === 'Demo Feed'
  );

  return {
    totalHospitals: hospitals.length,
    verifiedHospitals: hospitals.filter(
      (o) => o.verificationStatus === VerificationStatus.VERIFIED
    ).length,
    totalPolice: policeStations.length,
    verifiedPolice: policeStations.filter(
      (o) => o.verificationStatus === VerificationStatus.VERIFIED
    ).length,
    activeCount: activeIncidents.length,
    awaitingVerificationCount: awaitingVerification.length,
    verifiedCount: verifiedIncidents.length,
    falsePositiveCount: falsePositives.length,
    connectedCameraCount: connectedCameras.length,
    totalCameraCount: cameras.length,
  };
}
