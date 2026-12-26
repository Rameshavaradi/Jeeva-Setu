import { Check, X } from 'lucide-react';
import {
  AuditLog,
  CameraRecord,
  Incident,
  ModelApprovalStatus,
  ModelRecord,
  Organization,
  UserProfile,
  VerificationStatus,
} from '../types';
import { computeDashboardSummary } from '../utils/safetyLogic';

interface AdminDashboardProps {
  users: UserProfile[];
  organizations: Organization[];
  cameras: CameraRecord[];
  incidents: Incident[];
  models: ModelRecord[];
  auditLogs: AuditLog[];
  adminName: string;
  onVerifyOrg: (orgId: string, status: VerificationStatus, adminName: string) => void;
  onSetModelApproval: (modelId: string, status: ModelApprovalStatus, adminName: string) => void;
}

export function AdminDashboard({
  users,
  organizations,
  cameras,
  incidents,
  models,
  auditLogs,
  adminName,
  onVerifyOrg,
  onSetModelApproval,
}: AdminDashboardProps) {
  const summary = computeDashboardSummary(incidents, organizations, cameras);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, meta: 'Registered profiles' },
          {
            label: 'Verified Hospitals',
            value: `${summary.verifiedHospitals}/${summary.totalHospitals}`,
            meta: 'Pending require approval',
          },
          {
            label: 'Active Incidents',
            value: summary.activeCount,
            meta: `${summary.awaitingVerificationCount} awaiting review`,
          },
          {
            label: 'Cameras Online / Demo',
            value: `${summary.connectedCameraCount}/${summary.totalCameraCount}`,
            meta: `${summary.falsePositiveCount} false positives logged`,
          },
        ].map((metric) => (
          <div
            key={metric.label}
            className="bg-white border border-slate-200 rounded-xl p-5 space-y-1"
          >
            <div className="text-xs text-slate-500">{metric.label}</div>
            <div className="text-2xl font-bold font-mono text-navy-900 tabular-nums">
              {metric.value}
            </div>
            <div className="text-xs text-slate-500">{metric.meta}</div>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Organization Verification Queue */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-navy-900">
              Organization Verification Queue
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Only verified hospitals and police stations can access operational incident data.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {organizations.map((org) => (
              <div
                key={org.id}
                className="p-4 px-6 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-navy-900 truncate">
                    {org.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {org.type} · {org.registrationId} ·{' '}
                    <span
                      className={
                        org.verificationStatus === VerificationStatus.VERIFIED
                          ? 'text-teal-700 font-semibold'
                          : org.verificationStatus === VerificationStatus.REJECTED
                          ? 'text-emergency-700 font-semibold'
                          : 'text-amber-700 font-semibold'
                      }
                    >
                      {org.verificationStatus}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Verify ${org.name}`}
                    onClick={() =>
                      onVerifyOrg(org.id, VerificationStatus.VERIFIED, adminName)
                    }
                    className="p-1.5 text-teal-700 hover:bg-teal-50 border border-slate-200 rounded-md cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Reject ${org.name}`}
                    onClick={() =>
                      onVerifyOrg(org.id, VerificationStatus.REJECTED, adminName)
                    }
                    className="p-1.5 text-emergency-600 hover:bg-red-50 border border-slate-200 rounded-md cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Model Registry Gate */}
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-navy-900">
              AI Model Approval Gate
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Pretrained demos are clearly separated from custom dataset models.
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {models.map((m) => (
              <div key={m.id} className="p-4 px-6 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-navy-900">
                      {m.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {m.kind} · <span className="font-mono">{m.version}</span> · {m.status}
                    </div>
                  </div>
                  {!m.isPretrainedDemo && (
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onSetModelApproval(m.id, ModelApprovalStatus.APPROVED, adminName)
                        }
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onSetModelApproval(m.id, ModelApprovalStatus.REJECTED, adminName)
                        }
                        className="px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-300 rounded cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-600">{m.notes}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Audit Log */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-navy-900">Audit Log</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-6 font-medium">Timestamp</th>
                <th className="py-2.5 px-4 font-medium">Actor</th>
                <th className="py-2.5 px-4 font-medium">Action</th>
                <th className="py-2.5 px-6 font-medium">Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.slice(0, 12).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-6 font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-xs font-medium text-navy-900 whitespace-nowrap">
                    {log.actor} · <span className="text-slate-500 font-normal">{log.role}</span>
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-700">{log.action}</td>
                  <td className="py-2.5 px-6 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {log.target}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
