import { Ambulance, CheckCircle2 } from 'lucide-react';
import {
  Incident,
  IncidentStatus,
  Organization,
  OrganizationType,
  VerificationStatus,
} from '../types';

interface HospitalDashboardProps {
  organizations: Organization[];
  incidents: Incident[];
  actorName: string;
  onAcknowledge: (incidentId: string, agency: 'hospital', actorName: string) => void;
  onUpdateStatus: (incidentId: string, nextStatus: IncidentStatus, actorName: string) => void;
  onUpdateAmbulances: (orgId: string, available: number, total: number) => void;
}

export function HospitalDashboard({
  organizations,
  incidents,
  actorName,
  onAcknowledge,
  onUpdateStatus,
  onUpdateAmbulances,
}: HospitalDashboardProps) {
  const hospital =
    organizations.find(
      (o) =>
        o.type === OrganizationType.HOSPITAL &&
        o.verificationStatus === VerificationStatus.VERIFIED
    ) ?? organizations.find((o) => o.type === OrganizationType.HOSPITAL);

  const avail = hospital?.availableAmbulances ?? 0;
  const total = hospital?.totalAmbulances ?? 0;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-1.5">
          <div className="text-xs text-slate-500">
            Hospital Portal · {hospital?.verificationStatus ?? 'Unverified'}
          </div>
          <h1 className="text-xl font-bold text-navy-900">
            {hospital?.name ?? 'No Hospital Assigned'}
          </h1>
          <p className="text-xs text-slate-600">
            {hospital?.address} · Reg ID: <span className="font-mono">{hospital?.registrationId}</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
          <div className="text-xs text-slate-500">Pending Acknowledgement</div>
          <div className="text-3xl font-bold text-emergency-600 font-mono tabular-nums">
            {incidents.filter((i) => !i.hospitalAcknowledged && i.status !== IncidentStatus.FALSE_POSITIVE).length}
          </div>
          <div className="text-xs text-slate-500">Active emergency alerts</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Ambulances Ready</span>
            <Ambulance className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-3xl font-bold text-navy-900 font-mono tabular-nums">
            {avail} / {total}
          </div>
          {hospital && (
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onUpdateAmbulances(hospital.id, avail - 1, total)}
                className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
              >
                Dispatch -1
              </button>
              <button
                type="button"
                onClick={() => onUpdateAmbulances(hospital.id, avail + 1, total)}
                className="px-2.5 py-1 text-xs font-semibold border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
              >
                Return +1
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-900">
            Incoming Incident Alerts
          </h2>
          <span className="text-xs text-slate-500">
            Alert sent ≠ ambulance dispatched until acknowledged
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {incidents.map((inc) => (
            <article
              key={inc.id}
              className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-mono text-sm font-bold text-navy-900 tabular-nums">
                    {inc.id}
                  </span>
                  <span className="text-xs text-slate-500">
                    {inc.source} · {inc.injuredCount}
                  </span>
                  <span
                    className={`text-xs font-semibold ${
                      inc.hospitalAcknowledged ? 'text-teal-700' : 'text-emergency-700'
                    }`}
                  >
                    {inc.status}
                  </span>
                </div>
                <p className="text-sm text-slate-700">{inc.description}</p>
                <div className="text-xs text-slate-500">
                  Location: <strong className="text-slate-700 font-medium">{inc.address}</strong>
                  {inc.isRemoteArea ? ' · Remote-area alert' : ''}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!inc.hospitalAcknowledged ? (
                  <button
                    type="button"
                    onClick={() => onAcknowledge(inc.id, 'hospital', actorName)}
                    className="px-4 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg cursor-pointer"
                  >
                    Acknowledge Alert
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 mr-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Acknowledged
                  </span>
                )}

                <select
                  aria-label={`Update status for ${inc.id}`}
                  value={inc.status}
                  onChange={(e) =>
                    onUpdateStatus(inc.id, e.target.value as IncidentStatus, actorName)
                  }
                  className="px-3 py-2 text-xs font-medium border border-slate-300 rounded-lg bg-white"
                >
                  {Object.values(IncidentStatus).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
