import { useCallback, useEffect, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CAMERA_EVENTS,
  INITIAL_CAMERAS,
  INITIAL_DATASET_FILES,
  INITIAL_INCIDENTS,
  INITIAL_MODELS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORGANIZATIONS,
  INITIAL_USERS,
} from '../data/seedData';
import {
  AuditLog,
  CameraEvent,
  CameraRecord,
  ContactSubmission,
  DatasetFile,
  DatasetLabel,
  EmergencyContact,
  Incident,
  IncidentSource,
  IncidentStatus,
  ModelApprovalStatus,
  ModelRecord,
  NotificationRecord,
  NotificationStatus,
  Organization,
  OrganizationType,
  UserProfile,
  UserRole,
  VerificationStatus,
} from '../types';
import {
  createLeakageFreeSplit,
  detectDuplicateFiles,
  findNearestOrganizations,
  generateIncidentId,
  isRemoteAreaIncident,
  SplitReport,
} from '../utils/safetyLogic';

const STORAGE_KEY = 'rakshagrid_ai_state_v1';

export interface RakshaState {
  currentUserId: string | null;
  users: UserProfile[];
  organizations: Organization[];
  cameras: CameraRecord[];
  cameraEvents: CameraEvent[];
  incidents: Incident[];
  notifications: NotificationRecord[];
  datasetFiles: DatasetFile[];
  models: ModelRecord[];
  auditLogs: AuditLog[];
  contactSubmissions: ContactSubmission[];
}

const DEFAULT_STATE: RakshaState = {
  currentUserId: null,
  users: INITIAL_USERS,
  organizations: INITIAL_ORGANIZATIONS,
  cameras: INITIAL_CAMERAS,
  cameraEvents: INITIAL_CAMERA_EVENTS,
  incidents: INITIAL_INCIDENTS,
  notifications: INITIAL_NOTIFICATIONS,
  datasetFiles: INITIAL_DATASET_FILES,
  models: INITIAL_MODELS,
  auditLogs: INITIAL_AUDIT_LOGS,
  contactSubmissions: [],
};

function loadInitialState(): RakshaState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<RakshaState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      users: parsed.users?.length ? parsed.users : DEFAULT_STATE.users,
      organizations: parsed.organizations?.length
        ? parsed.organizations
        : DEFAULT_STATE.organizations,
      cameras: parsed.cameras?.length ? parsed.cameras : DEFAULT_STATE.cameras,
      cameraEvents: parsed.cameraEvents?.length
        ? parsed.cameraEvents
        : DEFAULT_STATE.cameraEvents,
      incidents: parsed.incidents ?? DEFAULT_STATE.incidents,
      notifications: parsed.notifications ?? DEFAULT_STATE.notifications,
      datasetFiles: parsed.datasetFiles ?? DEFAULT_STATE.datasetFiles,
      models: parsed.models?.length ? parsed.models : DEFAULT_STATE.models,
      auditLogs: parsed.auditLogs ?? DEFAULT_STATE.auditLogs,
      contactSubmissions: parsed.contactSubmissions ?? [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useRakshaStore() {
  const [state, setState] = useState<RakshaState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsers.
    }
  }, [state]);

  const currentUser =
    state.users.find((u) => u.id === state.currentUserId) ?? null;

  const loginAsDemoRole = useCallback((role: UserRole) => {
    setState((prev) => {
      const target = prev.users.find((u) => u.role === role);
      if (!target) return prev;
      return {
        ...prev,
        currentUserId: target.id,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            actor: target.fullName,
            role: role.toUpperCase(),
            action: 'Signed into workspace session (demo access)',
            target: target.email,
          },
          ...prev.auditLogs,
        ],
      };
    });
  }, []);

  const loginWithEmail = useCallback((email: string): UserProfile | null => {
    const normalized = email.trim().toLowerCase();
    const matched = state.users.find(
      (u) => u.email.toLowerCase() === normalized
    );
    if (!matched) return null;
    setState((prev) => ({
      ...prev,
      currentUserId: matched.id,
    }));
    return matched;
  }, [state.users]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const registerUser = useCallback(
    (payload: {
      fullName: string;
      email: string;
      mobile: string;
      address: string;
      requestedRole: UserRole.USER | UserRole.HOSPITAL | UserRole.POLICE;
      guardianName?: string;
      guardianRelation?: string;
      guardianPhone?: string;
      secondContactName?: string;
      secondContactPhone?: string;
      orgName?: string;
      orgRegistrationId?: string;
      orgJurisdiction?: string;
    }) => {
      const newUserId = `usr-${Date.now()}`;
      const newOrgId =
        payload.requestedRole === UserRole.HOSPITAL ||
        payload.requestedRole === UserRole.POLICE
          ? `org-${Date.now()}`
          : undefined;

      const contacts: EmergencyContact[] = [];
      if (payload.guardianName && payload.guardianPhone) {
        contacts.push({
          id: `gc-${Date.now()}-1`,
          name: payload.guardianName,
          relationship: payload.guardianRelation || 'Guardian',
          phone: payload.guardianPhone,
          isPrimary: true,
        });
      }
      if (payload.secondContactName && payload.secondContactPhone) {
        contacts.push({
          id: `gc-${Date.now()}-2`,
          name: payload.secondContactName,
          relationship: 'Emergency Contact',
          phone: payload.secondContactPhone,
          isPrimary: false,
        });
      }

      const newUser: UserProfile = {
        id: newUserId,
        fullName: payload.fullName,
        email: payload.email,
        mobile: payload.mobile,
        address: payload.address,
        // Administrative privileges are NEVER granted at self-registration.
        role: payload.requestedRole,
        organizationId: newOrgId,
        guardianContacts: contacts,
        verified: payload.requestedRole === UserRole.USER,
        createdAt: new Date().toISOString(),
      };

      const newOrg: Organization | null = newOrgId
        ? {
            id: newOrgId,
            name: payload.orgName || `${payload.fullName} Organization`,
            type:
              payload.requestedRole === UserRole.HOSPITAL
                ? OrganizationType.HOSPITAL
                : OrganizationType.POLICE,
            address: payload.address,
            phone: payload.mobile,
            emergencyPhone:
              payload.requestedRole === UserRole.HOSPITAL ? '108 / 112' : '112',
            jurisdiction: payload.orgJurisdiction,
            registrationId: payload.orgRegistrationId || 'PENDING-VERIFICATION',
            lat: 12.9716,
            lng: 77.5946,
            verificationStatus: VerificationStatus.PENDING,
            availableAmbulances:
              payload.requestedRole === UserRole.HOSPITAL ? 1 : undefined,
            totalAmbulances:
              payload.requestedRole === UserRole.HOSPITAL ? 1 : undefined,
            isSimulatedData: false,
          }
        : null;

      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        organizations: newOrg
          ? [newOrg, ...prev.organizations]
          : prev.organizations,
        currentUserId: newUserId,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            actor: newUser.fullName,
            role: newUser.role,
            action: newOrg
              ? 'Registered organization (awaiting Admin verification)'
              : 'Created citizen road safety profile',
            target: newUser.email,
          },
          ...prev.auditLogs,
        ],
      }));
      return newUser;
    },
    []
  );

  const updateCurrentUserProfile = useCallback(
    (updates: Partial<Pick<UserProfile, 'fullName' | 'mobile' | 'address' | 'guardianContacts'>>) => {
      setState((prev) => {
        if (!prev.currentUserId) return prev;
        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === prev.currentUserId ? { ...u, ...updates } : u
          ),
        };
      });
    },
    []
  );

  const submitIncident = useCallback(
    (input: {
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
      confidence?: number;
    }): Incident => {
      let createdIncident!: Incident;
      setState((prev) => {
        const now = new Date().toISOString();
        const hasCoords =
          typeof input.lat === 'number' && typeof input.lng === 'number';
        const nearbyHospitals = hasCoords
          ? findNearestOrganizations(
              input.lat!,
              input.lng!,
              prev.organizations,
              OrganizationType.HOSPITAL,
              50
            )
          : [];
        const nearbyPolice = hasCoords
          ? findNearestOrganizations(
              input.lat!,
              input.lng!,
              prev.organizations,
              OrganizationType.POLICE,
              50
            )
          : [];

        const remoteArea = hasCoords
          ? isRemoteAreaIncident(nearbyHospitals, nearbyPolice, 30)
          : /remote|forest|rural|highway km|ghat/i.test(input.address);

        const assignedHospital = nearbyHospitals[0]?.organization;
        const assignedPolice = nearbyPolice[0]?.organization;
        const id = generateIncidentId(prev.incidents.length, 2026);
        const reporter = prev.users.find((u) => u.id === prev.currentUserId);
        const primaryGuardian = reporter?.guardianContacts.find((g) => g.isPrimary) ??
          reporter?.guardianContacts[0];

        const timeline = [
          {
            at: now,
            actor: input.reporterName,
            message: `Incident created via ${input.source}${
              hasCoords
                ? ` (${input.lat!.toFixed(4)}, ${input.lng!.toFixed(4)})`
                : ' (manual location entered)'
            }.`,
          },
        ];

        if (remoteArea) {
          timeline.push({
            at: now,
            actor: 'Central Dispatch',
            message:
              'Remote-area scenario detected: no verified agency within 30 km. Incident retained; 112 contact displayed and guardian notification queued.',
          });
        } else if (assignedHospital || assignedPolice) {
          timeline.push({
            at: now,
            actor: 'Central Dispatch',
            message: `Matched nearest verified responders (${assignedHospital?.name ?? 'None'} · ${assignedPolice?.name ?? 'None'}). Alert queued (not yet dispatched).`,
          });
        }

        createdIncident = {
          id,
          reporterId: reporter?.id,
          reporterName: input.reporterName,
          reporterPhone: input.reporterPhone,
          source: input.source,
          description: input.description,
          injuredCount: input.injuredCount || 'Unspecified',
          needsEmergencyAssistance: input.needsEmergencyAssistance,
          address: input.address || `GPS ${input.lat?.toFixed(4)}, ${input.lng?.toFixed(4)}`,
          lat: input.lat,
          lng: input.lng,
          isRemoteArea: remoteArea,
          photoDataUrl: input.photoDataUrl,
          status:
            input.source === IncidentSource.CCTV ||
            input.source === IncidentSource.UPLOADED_VIDEO
              ? IncidentStatus.AWAITING_VERIFICATION
              : assignedHospital || assignedPolice
              ? IncidentStatus.ALERT_SENT
              : IncidentStatus.NEW,
          assignedHospitalId: assignedHospital?.id,
          assignedPoliceId: assignedPolice?.id,
          hospitalAcknowledged: false,
          policeAcknowledged: false,
          guardianNotified: Boolean(primaryGuardian),
          confidence: input.confidence,
          createdAt: now,
          updatedAt: now,
          timeline,
        };

        const newNotifications: NotificationRecord[] = [];
        if (primaryGuardian) {
          newNotifications.push({
            id: `NTF-${Date.now()}-G`,
            incidentId: id,
            recipientName: primaryGuardian.name,
            recipientRole: 'Guardian',
            channel: 'SMS',
            status: NotificationStatus.SENT,
            timestamp: now,
            detail: `Demo SMS queued to ${primaryGuardian.phone} (real SMS provider not configured).`,
          });
        }
        if (assignedHospital) {
          newNotifications.push({
            id: `NTF-${Date.now()}-H`,
            incidentId: id,
            recipientName: assignedHospital.name,
            recipientRole: 'Hospital',
            channel: 'Portal Alert',
            status: NotificationStatus.DELIVERED,
            timestamp: now,
            detail: 'Delivered to Hospital Operations Portal.',
          });
        }
        if (assignedPolice) {
          newNotifications.push({
            id: `NTF-${Date.now()}-P`,
            incidentId: id,
            recipientName: assignedPolice.name,
            recipientRole: 'Police',
            channel: 'Portal Alert',
            status: NotificationStatus.DELIVERED,
            timestamp: now,
            detail: 'Delivered to Police Operations Portal.',
          });
        }

        return {
          ...prev,
          incidents: [createdIncident, ...prev.incidents],
          notifications: [...newNotifications, ...prev.notifications],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              timestamp: now,
              actor: input.reporterName,
              role: input.source,
              action: `Reported incident ${id}${remoteArea ? ' (Remote area)' : ''}`,
              target: createdIncident.address,
            },
            ...prev.auditLogs,
          ],
        };
      });
      return createdIncident;
    },
    []
  );

  const acknowledgeIncident = useCallback(
    (incidentId: string, agency: 'hospital' | 'police', actorName: string) => {
      setState((prev) => {
        const now = new Date().toISOString();
        return {
          ...prev,
          incidents: prev.incidents.map((inc) => {
            if (inc.id !== incidentId) return inc;
            return {
              ...inc,
              hospitalAcknowledged:
                agency === 'hospital' ? true : inc.hospitalAcknowledged,
              policeAcknowledged:
                agency === 'police' ? true : inc.policeAcknowledged,
              status:
                inc.status === IncidentStatus.RESOLVED ||
                inc.status === IncidentStatus.CLOSED
                  ? inc.status
                  : IncidentStatus.ACKNOWLEDGED,
              updatedAt: now,
              timeline: [
                ...inc.timeline,
                {
                  at: now,
                  actor: actorName,
                  message: `${
                    agency === 'hospital' ? 'Hospital' : 'Police'
                  } acknowledged alert and accepted monitoring.`,
                },
              ],
            };
          }),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              timestamp: now,
              actor: actorName,
              role: agency === 'hospital' ? 'Hospital' : 'Police',
              action: `Acknowledged alert for ${incidentId}`,
              target: incidentId,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    []
  );

  const updateIncidentStatus = useCallback(
    (incidentId: string, nextStatus: IncidentStatus, actorName: string, note?: string) => {
      setState((prev) => {
        const now = new Date().toISOString();
        return {
          ...prev,
          incidents: prev.incidents.map((inc) => {
            if (inc.id !== incidentId) return inc;
            return {
              ...inc,
              status: nextStatus,
              updatedAt: now,
              timeline: [
                ...inc.timeline,
                {
                  at: now,
                  actor: actorName,
                  message: note || `Status updated to ${nextStatus}.`,
                },
              ],
            };
          }),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              timestamp: now,
              actor: actorName,
              role: 'Operations',
              action: `Updated ${incidentId} status → ${nextStatus}`,
              target: incidentId,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    []
  );

  const updateHospitalAmbulances = useCallback(
    (orgId: string, available: number, total: number) => {
      setState((prev) => ({
        ...prev,
        organizations: prev.organizations.map((org) =>
          org.id === orgId
            ? {
                ...org,
                availableAmbulances: Math.max(0, Math.min(available, total)),
                totalAmbulances: Math.max(0, total),
              }
            : org
        ),
      }));
    },
    []
  );

  const verifyOrganization = useCallback(
    (orgId: string, status: VerificationStatus, adminName: string) => {
      setState((prev) => {
        const now = new Date().toISOString();
        const org = prev.organizations.find((o) => o.id === orgId);
        return {
          ...prev,
          organizations: prev.organizations.map((o) =>
            o.id === orgId ? { ...o, verificationStatus: status } : o
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              timestamp: now,
              actor: adminName,
              role: 'Super Admin',
              action: `Marked organization ${status}`,
              target: org?.name ?? orgId,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    []
  );

  const addCamera = useCallback(
    (camera: Omit<CameraRecord, 'lastActivity'>) => {
      setState((prev) => ({
        ...prev,
        cameras: [
          { ...camera, lastActivity: new Date().toISOString() },
          ...prev.cameras,
        ],
      }));
    },
    []
  );

  const verifyCameraEvent = useCallback(
    (
      eventId: string,
      status: CameraEvent['verificationStatus'],
      actorName: string
    ) => {
      setState((prev) => {
        const now = new Date().toISOString();
        const evt = prev.cameraEvents.find((e) => e.id === eventId);
        return {
          ...prev,
          cameraEvents: prev.cameraEvents.map((e) =>
            e.id === eventId ? { ...e, verificationStatus: status } : e
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              timestamp: now,
              actor: actorName,
              role: 'Reviewer',
              action: `Camera event ${eventId} marked "${status}"`,
              target: evt?.cameraName ?? eventId,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    []
  );

  const addDatasetFiles = useCallback((newFiles: DatasetFile[]) => {
    setState((prev) => ({
      ...prev,
      datasetFiles: detectDuplicateFiles([...newFiles, ...prev.datasetFiles]),
    }));
  }, []);

  const updateDatasetLabel = useCallback((fileId: string, label: DatasetLabel) => {
    setState((prev) => ({
      ...prev,
      datasetFiles: prev.datasetFiles.map((f) =>
        f.id === fileId
          ? {
              ...f,
              label,
              annotationCount:
                label === DatasetLabel.UNLABELLED
                  ? 0
                  : Math.max(1, f.annotationCount),
            }
          : f
      ),
    }));
  }, []);

  const runDatasetSplit = useCallback((): SplitReport => {
    const report = createLeakageFreeSplit(state.datasetFiles);
    setState((prev) => ({
      ...prev,
      datasetFiles: report.updatedFiles,
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actor: currentUser?.fullName ?? 'Model Studio User',
          role: 'ML Ops',
          action: `Generated leakage-free split (${report.trainCount}/${report.valCount}/${report.testCount})`,
          target: `0 leaked groups · ${report.skippedUnlabelled} skipped`,
        },
        ...prev.auditLogs,
      ],
    }));
    return report;
  }, [currentUser?.fullName, state.datasetFiles]);

  const setModelApproval = useCallback(
    (modelId: string, status: ModelApprovalStatus, adminName: string) => {
      setState((prev) => {
        const now = new Date().toISOString();
        const model = prev.models.find((m) => m.id === modelId);
        return {
          ...prev,
          models: prev.models.map((m) =>
            m.id === modelId
              ? {
                  ...m,
                  status,
                  activeForInference: status === ModelApprovalStatus.APPROVED,
                }
              : m
          ),
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              timestamp: now,
              actor: adminName,
              role: 'Super Admin',
              action: `Model ${model?.name ?? modelId} set to ${status}`,
              target: model?.version ?? modelId,
            },
            ...prev.auditLogs,
          ],
        };
      });
    },
    []
  );

  const submitContactMessage = useCallback(
    (payload: Omit<ContactSubmission, 'id' | 'submittedAt'>) => {
      setState((prev) => ({
        ...prev,
        contactSubmissions: [
          {
            ...payload,
            id: `msg-${Date.now()}`,
            submittedAt: new Date().toISOString(),
          },
          ...prev.contactSubmissions,
        ],
      }));
    },
    []
  );

  return {
    state,
    currentUser,
    loginAsDemoRole,
    loginWithEmail,
    logout,
    registerUser,
    updateCurrentUserProfile,
    submitIncident,
    acknowledgeIncident,
    updateIncidentStatus,
    updateHospitalAmbulances,
    verifyOrganization,
    addCamera,
    verifyCameraEvent,
    addDatasetFiles,
    updateDatasetLabel,
    runDatasetSplit,
    setModelApproval,
    submitContactMessage,
  };
}
