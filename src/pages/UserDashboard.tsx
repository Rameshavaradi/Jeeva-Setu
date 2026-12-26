import {
  CheckCircle2,
  MapPin,
  MessageSquare,
  PhoneCall,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  EmergencyContact,
  Incident,
  IncidentSource,
  NotificationRecord,
  UserProfile,
} from '../types';
import { validateAccidentReportInput } from '../utils/safetyLogic';

interface UserDashboardProps {
  currentUser: UserProfile | null;
  incidents: Incident[];
  notifications: NotificationRecord[];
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
  onUpdateProfile: (
    updates: Partial<
      Pick<UserProfile, 'fullName' | 'mobile' | 'address' | 'guardianContacts'>
    >
  ) => void;
  onOpenEmergency: () => void;
  onOpenMap: () => void;
}

const CHAT_PROMPTS = [
  'What happened?',
  'Where did it happen (landmark or road)?',
  'Is anyone injured?',
  'Is immediate emergency assistance needed?',
];

export function UserDashboard({
  currentUser,
  incidents,
  notifications,
  onSubmitIncident,
  onUpdateProfile,
  onOpenEmergency,
  onOpenMap,
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'chatbot' | 'contacts'>('overview');

  // Guided emergency chatbot state (4 crisp steps, quick submit anytime)
  const [chatStep, setChatStep] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [chatAnswers, setChatAnswers] = useState<string[]>(['', '', '', '']);
  const [chatSubmittedId, setChatSubmittedId] = useState<string | null>(null);
  const [chatError, setChatError] = useState('');

  // Guardian contact form
  const [gcName, setGcName] = useState('');
  const [gcRel, setGcRel] = useState('Family');
  const [gcPhone, setGcPhone] = useState('');
  const [gcError, setGcError] = useState('');

  const [editProfile, setEditProfile] = useState(false);
  const [profName, setProfName] = useState(currentUser?.fullName ?? 'Ramesh Avaradi');
  const [profMobile, setProfMobile] = useState(currentUser?.mobile ?? '+91 98450 11223');
  const [profAddress, setProfAddress] = useState(
    currentUser?.address ?? 'Indiranagar 100 Feet Road, Bengaluru'
  );

  const guardianContacts = currentUser?.guardianContacts ?? [];

  const handleChatAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const next = [...chatAnswers];
    next[chatStep] = chatInput.trim();
    setChatAnswers(next);
    setChatInput('');
    if (chatStep < CHAT_PROMPTS.length - 1) {
      setChatStep(chatStep + 1);
    }
  };

  const handleChatSubmitIncident = () => {
    const desc = chatAnswers[0] || chatInput.trim() || '';
    const loc = chatAnswers[1] || '';
    const injured = chatAnswers[2] || 'Unknown';
    const needsHelp = !/no/i.test(chatAnswers[3] || 'yes');

    const validation = validateAccidentReportInput({
      reporterName: currentUser?.fullName ?? 'Citizen Reporter',
      reporterPhone: currentUser?.mobile ?? '+91 98450 00000',
      description: desc,
      address: loc,
    });
    if (!validation.valid) {
      setChatError(
        validation.errors.description ||
          validation.errors.address ||
          'Please answer what happened and where.'
      );
      return;
    }
    setChatError('');
    const created = onSubmitIncident({
      reporterName: currentUser?.fullName ?? 'Citizen Reporter',
      reporterPhone: currentUser?.mobile ?? '+91 98450 00000',
      source: IncidentSource.CHATBOT,
      description: desc,
      injuredCount: injured,
      needsEmergencyAssistance: needsHelp,
      address: loc,
    });
    setChatSubmittedId(created.id);
    setChatAnswers(['', '', '', '']);
    setChatStep(0);
    setChatInput('');
  };

  const handleAddGuardian = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setGcError('Sign in as Citizen User to save guardian contacts.');
      return;
    }
    if (!gcName.trim() || gcPhone.replace(/\D/g, '').length < 10) {
      setGcError('Provide a guardian name and valid 10-digit mobile number.');
      return;
    }
    setGcError('');
    const nextContact: EmergencyContact = {
      id: `gc-${Date.now()}`,
      name: gcName.trim(),
      relationship: gcRel.trim() || 'Family',
      phone: gcPhone.trim(),
      isPrimary: guardianContacts.length === 0,
    };
    onUpdateProfile({
      guardianContacts: [...guardianContacts, nextContact],
    });
    setGcName('');
    setGcPhone('');
  };

  const handleRemoveGuardian = (id: string) => {
    if (!currentUser) return;
    onUpdateProfile({
      guardianContacts: guardianContacts.filter((g) => g.id !== id),
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    onUpdateProfile({
      fullName: profName.trim() || currentUser.fullName,
      mobile: profMobile.trim() || currentUser.mobile,
      address: profAddress.trim() || currentUser.address,
    });
    setEditProfile(false);
  };

  return (
    <div className="space-y-6">
      {/* Urgent SOS Action Strip */}
      <section className="bg-navy-900 text-white rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight">
            Citizen Safety &amp; Reporting Dashboard
          </h1>
          <p className="text-sm text-slate-300 max-w-xl">
            Report accidents instantly—even without photos or GPS permission.
            For active life-threatening emergencies in India, call{' '}
            <strong className="font-mono text-white">112</strong> directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href="tel:112"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-navy-800 hover:bg-navy-700 border border-navy-600 rounded-lg"
          >
            <PhoneCall className="w-4 h-4 text-emergency-500" />
            Call 112
          </a>
          <button
            type="button"
            onClick={onOpenEmergency}
            className="px-5 py-2.5 text-sm font-bold text-white bg-emergency-600 hover:bg-emergency-700 rounded-lg transition-colors cursor-pointer"
          >
            Emergency SOS
          </button>
        </div>
      </section>

      {/* Interactive Workspace Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {[
            { id: 'overview', label: 'My Incidents & Profile' },
            { id: 'chatbot', label: 'Guided Emergency Chatbot' },
            { id: 'contacts', label: 'Guardian Contacts' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenMap}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
        >
          <MapPin className="w-4 h-4" />
          Find Nearby Hospitals &amp; Police
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Incidents Table */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">
                Submitted Incidents ({incidents.length})
              </h2>
              <span className="text-xs text-slate-500">
                Central store · updates live
              </span>
            </div>

            {incidents.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm text-slate-600">
                  No incidents submitted yet.
                </p>
                <button
                  type="button"
                  onClick={onOpenEmergency}
                  className="text-sm font-semibold text-teal-700 cursor-pointer"
                >
                  Submit your first report
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {incidents.map((inc) => {
                  const incNotifs = notifications.filter(
                    (n) => n.incidentId === inc.id
                  );
                  return (
                    <article key={inc.id} className="p-5 hover:bg-slate-50/70 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-sm font-semibold text-navy-900 tabular-nums">
                            {inc.id}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {inc.source} · {new Date(inc.createdAt).toLocaleString()}
                            {inc.isRemoteArea ? ' · Remote area protocol' : ''}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-semibold ${
                            inc.status === 'Resolved' || inc.status === 'Acknowledged'
                              ? 'text-teal-700'
                              : inc.status === 'False positive'
                              ? 'text-slate-500'
                              : 'text-emergency-700'
                          }`}
                        >
                          {inc.status}
                        </span>
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed">
                        {inc.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span>Location: <strong className="text-slate-700 font-medium">{inc.address}</strong></span>
                        <span aria-hidden="true">·</span>
                        <span>Hospital ack: {inc.hospitalAcknowledged ? 'Yes' : 'Pending'}</span>
                        <span aria-hidden="true">·</span>
                        <span>Police ack: {inc.policeAcknowledged ? 'Yes' : 'Pending'}</span>
                        {incNotifs.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{incNotifs.length} alert record(s)</span>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Profile Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-navy-900">Your Profile</h2>
              {currentUser && (
                <button
                  type="button"
                  onClick={() => setEditProfile((prev) => !prev)}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                >
                  {editProfile ? 'Cancel' : 'Edit'}
                </button>
              )}
            </div>

            {editProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-3">
                <input
                  aria-label="Full name"
                  type="text"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  aria-label="Mobile"
                  type="tel"
                  value={profMobile}
                  onChange={(e) => setProfMobile(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <input
                  aria-label="Address"
                  type="text"
                  value={profAddress}
                  onChange={(e) => setProfAddress(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="w-full py-2 text-sm font-semibold text-white bg-navy-900 rounded-lg cursor-pointer"
                >
                  Save Profile
                </button>
              </form>
            ) : (
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Full name</dt>
                  <dd className="font-medium text-navy-900">
                    {currentUser?.fullName || 'Guest Citizen Preview'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Mobile number</dt>
                  <dd className="font-mono text-slate-700">
                    {currentUser?.mobile || 'Sign in to customize'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Home address</dt>
                  <dd className="text-slate-700">
                    {currentUser?.address || 'Optional'}
                  </dd>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <dt className="text-xs text-slate-500">Registered guardians</dt>
                  <dd className="font-semibold text-navy-900 mt-0.5 tabular-nums">
                    {guardianContacts.length} contact(s)
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </div>
      )}

      {activeTab === 'chatbot' && (
        <div className="max-w-2xl bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-teal-600 mt-0.5 shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                Guided Emergency Reporting Assistant
              </h2>
              <p className="text-sm text-slate-600">
                Answer four quick prompts—or submit right away as soon as you
                share what happened and where.
              </p>
            </div>
          </div>

          {chatSubmittedId && (
            <div className="p-4 rounded-lg bg-teal-50 border border-teal-200 flex items-center gap-3 text-sm text-teal-900">
              <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
              <span>
                Guided report submitted as{' '}
                <strong className="font-mono">{chatSubmittedId}</strong>. View it
                under My Incidents.
              </span>
            </div>
          )}

          <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
            {CHAT_PROMPTS.slice(0, chatStep + 1).map((prompt, idx) => (
              <div key={prompt} className="space-y-1.5">
                <div className="text-sm font-semibold text-navy-900">
                  {idx + 1}. {prompt}
                </div>
                {chatAnswers[idx] ? (
                  <div className="text-sm text-teal-800 bg-white border border-slate-200 rounded-lg px-3.5 py-2">
                    {chatAnswers[idx]}
                  </div>
                ) : (
                  idx === chatStep && (
                    <form onSubmit={handleChatAdvance} className="flex gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Type a short answer..."
                        className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Next
                      </button>
                    </form>
                  )
                )}
              </div>
            ))}
          </div>

          {chatError && <p className="text-xs text-emergency-600">{chatError}</p>}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setChatStep(0);
                setChatAnswers(['', '', '', '']);
                setChatInput('');
                setChatError('');
              }}
              className="text-sm font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
            >
              Reset Conversation
            </button>
            <button
              type="button"
              onClick={handleChatSubmitIncident}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-emergency-600 hover:bg-emergency-700 rounded-lg cursor-pointer"
            >
              Submit Report Now
            </button>
          </div>
        </div>
      )}

      {activeTab === 'contacts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-navy-900">
              Saved Emergency Contacts
            </h2>
            <p className="text-xs text-slate-500">
              Guardians are notified via configured SMS/email providers. In local demo mode, alerts are recorded with Pending/Sent status without claiming real carrier delivery.
            </p>
            {guardianContacts.length === 0 ? (
              <p className="text-sm text-slate-500 py-6">
                No guardian contacts saved yet. Add one on the right.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {guardianContacts.map((g) => (
                  <li
                    key={g.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-sm font-semibold text-navy-900">
                        {g.name}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          · {g.relationship}
                          {g.isPrimary ? ' · Primary' : ''}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-600 mt-0.5">
                        {g.phone}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveGuardian(g.id)}
                      aria-label={`Remove ${g.name}`}
                      className="p-2 text-slate-400 hover:text-emergency-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form
            onSubmit={handleAddGuardian}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-base font-bold text-navy-900">
              Add Guardian / Family Contact
            </h2>
            <div className="space-y-3">
              <input
                aria-label="Guardian name"
                type="text"
                value={gcName}
                onChange={(e) => setGcName(e.target.value)}
                placeholder="Contact full name"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                aria-label="Relationship"
                type="text"
                value={gcRel}
                onChange={(e) => setGcRel(e.target.value)}
                placeholder="Relationship (Mother, Spouse, Friend)"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <input
                aria-label="Guardian mobile"
                type="tel"
                value={gcPhone}
                onChange={(e) => setGcPhone(e.target.value)}
                placeholder="+91 98450 00000"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            {gcError && <p className="text-xs text-emergency-600">{gcError}</p>}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save Contact
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
