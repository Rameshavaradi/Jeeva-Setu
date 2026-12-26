import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import {
  Incident,
  IncidentStatus,
  Organization,
  OrganizationType,
  VerificationStatus,
} from '../types';

interface PoliceDashboardProps {
  organizations: Organization[];
  incidents: Incident[];
  actorName: string;
  onAcknowledge: (incidentId: string, agency: 'police', actorName: string) => void;
  onUpdateStatus: (incidentId: string, nextStatus: IncidentStatus, actorName: string) => void;
}

export function PoliceDashboard({
  organizations,
  incidents,
  actorName,
  onAcknowledge,
  onUpdateStatus,
}: PoliceDashboardProps) {
  const [filter, setFilter] = useState<'all' | 'unacked' | 'remote'>('all');

  const station =
    organizations.find(
      (o) =>
        o.type === OrganizationType.POLICE &&
        o.verificationStatus === VerificationStatus.VERIFIED
    ) ?? organizations.find((o) => o.type === OrganizationType.POLICE);

  const visible = incidents.filter((inc) => {
    if (filter === 'unacked') return !inc.policeAcknowledged;
    if (filter === 'remote') return inc.isRemoteArea;
    return true;
  });

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-1.5">
          <div className="text-xs text-slate-500">
            Police Operations · {station?.verificationStatus ?? 'Pending'}
          </div>
          <h1 className="text-xl font-bold text-navy-900">
            {station?.name ?? 'Traffic Police Portal'}
          </h1>
          <p className="text-xs text-slate-600">
            Jurisdiction: {station?.jurisdiction ?? 'Regional highway corridor'} · Reg ID:{' '}
            <span className="font-mono">{station?.registrationId}</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-1">
          <div className="text-xs text-slate-500">Awaiting Police Ack</div>
          <div className="text-3xl font-bold text-navy-900 font-mono tabular-nums">
            {incidents.filter((i) => !i.policeAcknowledged).length}
          </div>
          <div className="text-xs text-slate-500">
            Across {incidents.length} total incidents
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-base font-bold text-navy-900">
            Authorized Incident Queue
          </h2>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {[
              { id: 'all', label: 'All' },
              { id: 'unacked', label: 'Unacknowledged' },
              { id: 'remote', label: 'Remote Area' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as typeof filter)}
                className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No incidents match this filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {visible.map((inc) => (
              <article
                key={inc.id}
                className="p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5"
              >
                <div className="space-y-2 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-mono text-sm font-bold text-navy-900 tabular-nums">
                      {inc.id}
                    </span>
                    <span className="text-xs text-slate-500">
                      {inc.source} · {new Date(inc.createdAt).toLocaleString()}
                    </span>
                    {inc.isRemoteArea && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Remote Area
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700">{inc.description}</p>
                  <div className="text-xs text-slate-500">
                    Reporter: {inc.reporterName} ({inc.reporterPhone}) · Location:{' '}
                    <strong className="text-slate-700 font-medium">{inc.address}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!inc.policeAcknowledged ? (
                    <button
                      type="button"
                      onClick={() => onAcknowledge(inc.id, 'police', actorName)}
                      className="px-4 py-2 text-xs font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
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
                    aria-label={`Update police status for ${inc.id}`}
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
        )}
      </section>
    </div>
  );
}
