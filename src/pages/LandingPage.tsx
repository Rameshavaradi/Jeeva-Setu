import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import React, { useState } from 'react';
import { Footer } from '../components/Footer';
import { MediaImage } from '../components/MediaImage';
import { Navbar } from '../components/Navbar';
import { ASSETS } from '../data/seedData';
import { AppView, ContactSubmission, UserProfile } from '../types';

interface LandingPageProps {
  currentUser: UserProfile | null;
  onNavigate: (view: AppView) => void;
  onOpenEmergency: () => void;
  onSubmitContact: (payload: Omit<ContactSubmission, 'id' | 'submittedAt'>) => void;
}

export function LandingPage({
  currentUser,
  onNavigate,
  onOpenEmergency,
  onSubmitContact,
}: LandingPageProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || !contactMsg.trim()) {
      setContactError('Please provide your name, a valid email address, and a brief message.');
      return;
    }
    setContactError('');
    onSubmitContact({
      name: contactName.trim(),
      email: contactEmail.trim(),
      organization: contactOrg.trim() || 'Independent',
      message: contactMsg.trim(),
    });
    setContactSent(true);
    setContactName('');
    setContactEmail('');
    setContactOrg('');
    setContactMsg('');
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        currentUser={currentUser}
        onNavigate={onNavigate}
        onOpenEmergency={onOpenEmergency}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-navy-950 text-white overflow-hidden">
          <div className="absolute inset-0">
            <MediaImage
              src={ASSETS.heroHighway}
              alt="Multi-lane urban highway interchange monitored at twilight"
              className="w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45" />
          </div>

          <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32 lg:py-36">
            <div className="max-w-2xl space-y-6">
              <p className="text-sm font-medium text-teal-400 tracking-wide">
                One Network · Every Life · Every Road
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
                Smarter Roads. Faster Emergency Response. Safer Lives.
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                RakshaGrid AI combines intelligent accident detection, real-time
                location intelligence, and emergency response coordination to
                connect accident victims with hospitals, police, and family
                members.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('capabilities');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
                >
                  Explore Platform
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="px-6 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                >
                  Login to Portals
                </button>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
                <span>India emergency helpline: <strong className="font-mono text-white">112</strong></span>
                <span aria-hidden="true">·</span>
                <span>Role-based Citizen, Hospital, Police &amp; Admin portals</span>
                <span aria-hidden="true">·</span>
                <span>Human-verified AI workflow</span>
              </div>
            </div>
          </div>
        </section>

        {/* Full-width 4-column summary strip directly below Hero */}
        <section className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="text-xs font-mono text-teal-700 mb-1">01</div>
              <div className="font-display font-semibold text-navy-900">
                AI Accident Detection
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Vehicle tracking paired with multi-frame sequence review before alerting.
              </p>
            </div>
            <div>
              <div className="text-xs font-mono text-teal-700 mb-1">02</div>
              <div className="font-display font-semibold text-navy-900">
                Emergency SOS &amp; Chatbot
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Quick reporting with optional photo and manual location fallback.
              </p>
            </div>
            <div>
              <div className="text-xs font-mono text-teal-700 mb-1">03</div>
              <div className="font-display font-semibold text-navy-900">
                Location Intelligence
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Nearby hospitals, police stations, distances, and remote-area retention.
              </p>
            </div>
            <div>
              <div className="text-xs font-mono text-teal-700 mb-1">04</div>
              <div className="font-display font-semibold text-navy-900">
                Guardian &amp; Agency Alerts
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Central incident tracking with acknowledgement and audit history.
              </p>
            </div>
          </div>
        </section>

        {/* Asymmetric Capabilities Bento */}
        <section id="capabilities" className="max-w-7xl mx-auto px-6 py-20 space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight [text-wrap:balance]">
              Built to shorten the window between impact and response.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Every module writes to a single central incident pipeline—from highway
              camera feeds and citizen reports to verified hospital admissions and
              family notifications.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Marquee Wide Card */}
            <article className="lg:col-span-2 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[16/9] w-full overflow-hidden bg-navy-900">
                <MediaImage
                  src={ASSETS.controlCenter}
                  alt="Municipal emergency response operations control room"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 flex flex-col justify-between flex-1 gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500">
                    Central Incident Management · Human-in-the-loop
                  </div>
                  <h3 className="text-2xl font-bold text-navy-900">
                    Unified Command for Citizens, Hospitals, and Traffic Police
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                    Every incident carries a unique reference number, timestamp,
                    location coordinates or manual landmark, optional visual
                    evidence, and live acknowledgement history—so alerts sent are
                    never confused with confirmed dispatch.
                  </p>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('admin-dashboard')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    Open Command Console
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>

            {/* Right Column Tall Card */}
            <article className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-navy-900">
                <MediaImage
                  src={ASSETS.ambulance}
                  alt="Emergency ambulance responding on urban expressway"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 flex flex-col justify-between flex-1 gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-slate-500">
                    Verified Agencies · GPS Distance Matching
                  </div>
                  <h3 className="text-xl font-bold text-navy-900">
                    Hospital &amp; Police Response Portals
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Dedicated dashboards allow verified hospitals to acknowledge
                    incoming trauma alerts, manage ambulance availability, and
                    coordinate directly with traffic police units in the same
                    corridor.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('hospital-dashboard')}
                    className="text-sm font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    Hospital Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('police-dashboard')}
                    className="text-sm font-semibold text-navy-900 hover:text-navy-700 cursor-pointer"
                  >
                    Police Portal
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Smart CCTV Detection & Model Studio Split */}
        <section
          id="detection"
          className="bg-navy-900 text-white py-20 border-y border-navy-800"
        >
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
            <div className="flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium text-teal-400">
                Computer Vision &amp; Custom Dataset Pipeline
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight [text-wrap:balance]">
                Two-Stage Detection with Mandatory Human Review
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Vehicle detection identifies cars, motorcycles, buses, trucks,
                and bicycles—never assuming detection alone confirms a crash. A
                separate temporal video classifier flags possible-accident clips
                for operator verification before notifying emergency teams.
              </p>

              <div className="space-y-4 pt-2 border-t border-navy-700/80">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white">
                      Stage 1 · Vehicle Detection (YOLO)
                    </h3>
                    <p className="text-sm text-slate-300 mt-0.5">
                      Supports webcam, uploaded MP4 footage, dashcams, and authorized CCTV adapters.
                    </p>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white">
                      Stage 2 · Temporal Event Classification (R3D-18)
                    </h3>
                    <p className="text-sm text-slate-300 mt-0.5">
                      Classifies frame sequences into normal traffic, possible accident, or uncertain events.
                    </p>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-white">
                      Custom AI Model Studio
                    </h3>
                    <p className="text-sm text-slate-300 mt-0.5">
                      Upload raw images and videos, validate duplicates, label clips, and generate leakage-free splits.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('camera-monitoring')}
                  className="px-5 py-2.5 text-sm font-semibold text-navy-950 bg-teal-400 hover:bg-teal-300 rounded-lg transition-colors cursor-pointer"
                >
                  Open Camera Monitor
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('model-studio')}
                  className="px-5 py-2.5 text-sm font-semibold text-white border border-navy-600 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
                >
                  Open Model Studio
                </button>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-navy-700 bg-navy-950">
              <MediaImage
                src={ASSETS.cctvGantry}
                alt="Overhead smart traffic monitoring camera overlooking highway lanes at dusk"
                className="w-full h-full min-h-[320px] object-cover"
              />
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="workflow" className="max-w-7xl mx-auto px-6 py-20 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl space-y-3">
              <h2 className="text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight">
                How RakshaGrid AI Works
              </h2>
              <p className="text-base text-slate-600">
                Designed to work reliably in urban corridors and remote rural
                stretches—even when photos or GPS permissions are unavailable.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('emergency-map')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test Nearby Services Map
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {[
              {
                num: '01',
                title: 'Detect or Report',
                body: 'Flagged by camera monitoring, citizen photo, guided chatbot, or direct SOS.',
              },
              {
                num: '02',
                title: 'Verify Event',
                body: 'Operators review evidence and mark genuine incidents vs false positives.',
              },
              {
                num: '03',
                title: 'Locate Agencies',
                body: 'Browser GPS or manual landmarks find nearby verified hospitals and police.',
              },
              {
                num: '04',
                title: 'Alert Guardians',
                body: 'Registered family contacts receive incident details; remote cases stay retained.',
              },
              {
                num: '05',
                title: 'Track Response',
                body: 'Agencies acknowledge alerts and update status through resolution and audit.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="pt-5 border-t border-slate-300 space-y-2"
              >
                <div className="font-mono text-sm font-semibold text-teal-700 tabular-nums">
                  {step.num}
                </div>
                <h3 className="text-base font-bold text-navy-900">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Portal Access Matrix */}
        <section className="bg-white border-y border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-6 space-y-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-navy-900">
                Explore Every Role Workspace
              </h2>
              <p className="text-sm text-slate-600">
                All dashboards share a single local incident store in this interactive prototype.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  title: 'Citizen & Guardian',
                  desc: 'SOS button, quick accident form, guided chatbot, and family contacts.',
                  view: 'user-dashboard' as AppView,
                  action: 'Open Citizen Portal',
                },
                {
                  title: 'Hospital Operations',
                  desc: 'Trauma alerts, acknowledgement flow, and ambulance readiness.',
                  view: 'hospital-dashboard' as AppView,
                  action: 'Open Hospital Portal',
                },
                {
                  title: 'Traffic Police',
                  desc: 'Jurisdiction incident queue, evidence review, and status updates.',
                  view: 'police-dashboard' as AppView,
                  action: 'Open Police Portal',
                },
                {
                  title: 'Super Admin',
                  desc: 'Agency verification, camera registry, model approvals, and audit log.',
                  view: 'admin-dashboard' as AppView,
                  action: 'Open Admin Console',
                },
              ].map((portal) => (
                <div
                  key={portal.view}
                  className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-bold text-navy-900">
                      {portal.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {portal.desc}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate(portal.view)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 hover:text-teal-700 cursor-pointer"
                  >
                    {portal.action}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About & Contact */}
        <section id="contact" className="max-w-7xl mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
            <div className="space-y-6">
              <div className="space-y-3">
                <h2 className="text-3xl font-bold text-navy-900 tracking-tight">
                  About the Platform &amp; Contact
                </h2>
                <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                  RakshaGrid AI is built as a modular road safety coordination
                  prototype connecting computer vision research, location
                  intelligence, and multi-agency emergency workflows. Reach out
                  for pilot testing, camera adapter integration, or dataset
                  collaboration.
                </p>
              </div>

              <div className="space-y-4 pt-2 text-sm text-slate-700">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-emergency-600 shrink-0" />
                  <span>
                    National Emergency (India):{' '}
                    <strong className="font-mono text-navy-900">112</strong> · Ambulance:{' '}
                    <strong className="font-mono text-navy-900">108</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>coordination@rakshagrid-demo.org</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-teal-700 shrink-0" />
                  <span>Bengaluru Corridor Pilot Reference (Demo Dataset)</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-7">
              {contactSent ? (
                <div className="py-10 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-teal-600 mx-auto" />
                  <h3 className="text-lg font-bold text-navy-900">
                    Message Received
                  </h3>
                  <p className="text-sm text-slate-600">
                    Your inquiry has been saved locally in this demo workspace.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactSent(false)}
                    className="mt-2 px-4 py-2 text-sm font-semibold text-navy-900 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h3 className="text-lg font-bold text-navy-900">
                    Get in Touch
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="c-name"
                        className="block text-sm font-medium text-navy-900 mb-1"
                      >
                        Full Name
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Your name"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="c-email"
                        className="block text-sm font-medium text-navy-900 mb-1"
                      >
                        Email Address
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="c-org"
                      className="block text-sm font-medium text-navy-900 mb-1"
                    >
                      Organization (Optional)
                    </label>
                    <input
                      id="c-org"
                      type="text"
                      value={contactOrg}
                      onChange={(e) => setContactOrg(e.target.value)}
                      placeholder="Hospital, police department, or research team"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="c-msg"
                      className="block text-sm font-medium text-navy-900 mb-1"
                    >
                      Message
                    </label>
                    <textarea
                      id="c-msg"
                      rows={3}
                      value={contactMsg}
                      onChange={(e) => setContactMsg(e.target.value)}
                      placeholder="How would you like to collaborate or test RakshaGrid AI?"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  {contactError && (
                    <p className="text-xs text-emergency-600">{contactError}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer onNavigate={onNavigate} onOpenEmergency={onOpenEmergency} />
    </div>
  );
}
