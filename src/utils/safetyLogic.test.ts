import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDistanceKm,
  createLeakageFreeSplit,
  detectDuplicateFiles,
  findNearestOrganizations,
  generateIncidentId,
  getAllowedNextStatuses,
  isRemoteAreaIncident,
  validateAccidentReportInput,
} from './safetyLogic';
import {
  DatasetFile,
  DatasetLabel,
  IncidentStatus,
  Organization,
  OrganizationType,
  VerificationStatus,
} from '../types';

test('calculateDistanceKm computes accurate Haversine distance', () => {
  const dist = calculateDistanceKm(12.9716, 77.5946, 12.9352, 77.6245);
  assert.ok(dist > 4.5 && dist < 5.8, `Expected ~5.2km, got ${dist}`);
  assert.equal(calculateDistanceKm(12.97, 77.59, 12.97, 77.59), 0);
});

test('findNearestOrganizations filters only verified orgs and sorts nearest first', () => {
  const orgs: Organization[] = [
    {
      id: 'h1',
      name: 'Far Hospital',
      type: OrganizationType.HOSPITAL,
      address: 'Far Rd',
      phone: '108',
      emergencyPhone: '112',
      registrationId: 'R1',
      lat: 13.1,
      lng: 77.7,
      verificationStatus: VerificationStatus.VERIFIED,
      isSimulatedData: true,
    },
    {
      id: 'h2',
      name: 'Unverified Near Hospital',
      type: OrganizationType.HOSPITAL,
      address: 'Near Rd',
      phone: '108',
      emergencyPhone: '112',
      registrationId: 'R2',
      lat: 12.972,
      lng: 77.595,
      verificationStatus: VerificationStatus.PENDING,
      isSimulatedData: true,
    },
    {
      id: 'h3',
      name: 'Near Verified Hospital',
      type: OrganizationType.HOSPITAL,
      address: 'City Center',
      phone: '108',
      emergencyPhone: '112',
      registrationId: 'R3',
      lat: 12.975,
      lng: 77.6,
      verificationStatus: VerificationStatus.VERIFIED,
      isSimulatedData: true,
    },
  ];

  const nearest = findNearestOrganizations(
    12.9716,
    77.5946,
    orgs,
    OrganizationType.HOSPITAL,
    50
  );
  assert.equal(nearest.length, 2);
  assert.equal(nearest[0].organization.id, 'h3');
  assert.equal(isRemoteAreaIncident(nearest, [], 30), false);
});

test('isRemoteAreaIncident flags remote emergencies when no org within threshold', () => {
  assert.equal(isRemoteAreaIncident([], [], 30), true);
});

test('validateAccidentReportInput allows manual address without GPS or photo', () => {
  const ok = validateAccidentReportInput({
    reporterName: 'Ramesh Rao',
    reporterPhone: '9876543210',
    description: 'Two cars collided near toll plaza',
    address: 'NH-44 Km 38 near Devanahalli',
  });
  assert.equal(ok.valid, true);

  const missingLocation = validateAccidentReportInput({
    reporterName: 'Ramesh Rao',
    reporterPhone: '9876543210',
    description: 'Bike skid on wet curve',
    address: '',
  });
  assert.equal(missingLocation.valid, false);
  assert.ok(missingLocation.errors.address);
});

test('generateIncidentId produces sequential padded IDs', () => {
  assert.equal(generateIncidentId(0, 2026), 'RG-2026-0001');
  assert.equal(generateIncidentId(41, 2026), 'RG-2026-0042');
});

test('detectDuplicateFiles flags invalid extensions and duplicate signatures', () => {
  const files: DatasetFile[] = [
    {
      id: '1',
      name: 'frame_01.jpg',
      mediaType: 'image',
      sizeBytes: 12000,
      sourceRecordingId: 'recA',
      label: DatasetLabel.NORMAL_TRAFFIC,
      annotationCount: 2,
      validationState: 'Valid',
      uploadedAt: '2026-12-26',
    },
    {
      id: '2',
      name: 'FRAME_01.JPG',
      mediaType: 'image',
      sizeBytes: 12000,
      sourceRecordingId: 'recA',
      label: DatasetLabel.NORMAL_TRAFFIC,
      annotationCount: 2,
      validationState: 'Valid',
      uploadedAt: '2026-12-26',
    },
    {
      id: '3',
      name: 'notes.txt',
      mediaType: 'image',
      sizeBytes: 500,
      sourceRecordingId: 'recB',
      label: DatasetLabel.UNLABELLED,
      annotationCount: 0,
      validationState: 'Valid',
      uploadedAt: '2026-12-26',
    },
  ];
  const checked = detectDuplicateFiles(files);
  assert.equal(checked[0].validationState, 'Valid');
  assert.equal(checked[1].validationState, 'Duplicate');
  assert.equal(checked[2].validationState, 'Invalid format');
});

test('createLeakageFreeSplit never splits same sourceRecordingId across buckets', () => {
  const dataset: DatasetFile[] = [
    { id: '1', name: 'a1.mp4', mediaType: 'video', sizeBytes: 100, sourceRecordingId: 'rec-A', label: DatasetLabel.NORMAL_TRAFFIC, annotationCount: 1, validationState: 'Valid', uploadedAt: '2026' },
    { id: '2', name: 'a2.mp4', mediaType: 'video', sizeBytes: 101, sourceRecordingId: 'rec-A', label: DatasetLabel.NORMAL_TRAFFIC, annotationCount: 1, validationState: 'Valid', uploadedAt: '2026' },
    { id: '3', name: 'b1.mp4', mediaType: 'video', sizeBytes: 200, sourceRecordingId: 'rec-B', label: DatasetLabel.POSSIBLE_ACCIDENT, annotationCount: 1, validationState: 'Valid', uploadedAt: '2026' },
    { id: '4', name: 'c1.mp4', mediaType: 'video', sizeBytes: 300, sourceRecordingId: 'rec-C', label: DatasetLabel.UNCERTAIN, annotationCount: 1, validationState: 'Valid', uploadedAt: '2026' },
    { id: '5', name: 'u1.mp4', mediaType: 'video', sizeBytes: 400, sourceRecordingId: 'rec-D', label: DatasetLabel.UNLABELLED, annotationCount: 0, validationState: 'Valid', uploadedAt: '2026' },
  ];
  const report = createLeakageFreeSplit(dataset);
  assert.equal(report.groupLeakageCount, 0);
  assert.equal(report.skippedUnlabelled, 1);
  assert.ok(report.trainCount >= 1);
  assert.ok(report.valCount >= 1);
  assert.ok(report.testCount >= 1);
  const a1 = report.updatedFiles.find((f) => f.id === '1');
  const a2 = report.updatedFiles.find((f) => f.id === '2');
  assert.equal(a1?.split, a2?.split);
  assert.equal(report.updatedFiles.find((f) => f.id === '5')?.split, undefined);
});

test('getAllowedNextStatuses enforces incident lifecycle progression', () => {
  assert.ok(getAllowedNextStatuses(IncidentStatus.NEW).includes(IncidentStatus.VERIFIED));
  assert.ok(
    getAllowedNextStatuses(IncidentStatus.AWAITING_VERIFICATION).includes(
      IncidentStatus.FALSE_POSITIVE
    )
  );
  assert.deepEqual(getAllowedNextStatuses(IncidentStatus.CLOSED), []);
});
