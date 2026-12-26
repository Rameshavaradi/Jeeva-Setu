import { ArrowLeft, Shield } from 'lucide-react';
import React, { useState } from 'react';
import { AppView, UserProfile, UserRole } from '../types';

interface AuthPageProps {
  initialMode: 'login' | 'register';
  onBack: () => void;
  onLoginDemo: (role: UserRole) => void;
  onLoginEmail: (email: string) => UserProfile | null;
  onRegister: (payload: {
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
  }) => UserProfile;
  onAuthSuccess: (role: UserRole) => void;
}

export function AuthPage({
  initialMode,
  onBack,
  onLoginDemo,
  onLoginEmail,
  onRegister,
  onAuthSuccess,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Registration state
  const [requestedRole, setRequestedRole] = useState<
    UserRole.USER | UserRole.HOSPITAL | UserRole.POLICE
  >(UserRole.USER);
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianRelation, setGuardianRelation] = useState('Family');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [secondName, setSecondName] = useState('');
  const [secondPhone, setSecondPhone] = useState('');
  const [orgName, setOrgName] = useState('');
  const [orgRegId, setOrgRegId] = useState('');
  const [orgJurisdiction, setOrgJurisdiction] = useState('');
  const [regError, setRegError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setLoginError('Enter your registered email address.');
      return;
    }
    const user = onLoginEmail(email);
    if (!user) {
      setLoginError(
        'No account found with that email in this local demo. Use one of the Demo Workspace buttons below or register a new profile.'
      );
      return;
    }
    setLoginError('');
    onAuthSuccess(user.role);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !regEmail.trim() || !mobile.trim() || !regPassword.trim()) {
      setRegError('Please fill in all required account details.');
      return;
    }
    if (requestedRole === UserRole.USER && (!guardianName.trim() || !guardianPhone.trim())) {
      setRegError('Please provide at least one primary guardian contact for safety alerts.');
      return;
    }
    setRegError('');
    const created = onRegister({
      fullName: fullName.trim(),
      email: regEmail.trim(),
      mobile: mobile.trim(),
      address: address.trim() || 'Not specified',
      requestedRole,
      guardianName: guardianName.trim(),
      guardianRelation: guardianRelation.trim(),
      guardianPhone: guardianPhone.trim(),
      secondContactName: secondName.trim(),
      secondContactPhone: secondPhone.trim(),
      orgName: orgName.trim(),
      orgRegistrationId: orgRegId.trim(),
      orgJurisdiction: orgJurisdiction.trim(),
    });
    onAuthSuccess(created.role);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-navy-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
        <div className="font-display text-lg font-bold text-navy-900">
          RakshaGrid AI
        </div>
        <div className="w-24" />
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-5 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {/* Left Navy Panel */}
          <div className="lg:col-span-2 bg-navy-900 text-white p-8 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-lg bg-teal-600/20 border border-teal-500/40 flex items-center justify-center">
                <Shield className="w-5 h-5 text-teal-400" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                Role-Verified Emergency Access
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Citizens access SOS reporting and guardian alerts. Hospitals and
                police require Super Admin verification before operational
                incident data is released. Self-registration never grants admin
                privileges.
              </p>
            </div>

            <div className="space-y-3 pt-6 border-t border-navy-700/80">
              <div className="text-xs font-semibold text-teal-400">
                Demo Workspace Quick Access
              </div>
              <p className="text-xs text-slate-400">
                Jump directly into any role dashboard with simulated local data:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Citizen User', role: UserRole.USER },
                  { label: 'Hospital Desk', role: UserRole.HOSPITAL },
                  { label: 'Traffic Police', role: UserRole.POLICE },
                  { label: 'Super Admin', role: UserRole.ADMIN },
                ].map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => {
                      onLoginDemo(item.role);
                      onAuthSuccess(item.role);
                    }}
                    className="px-3 py-2 text-xs font-semibold text-white bg-navy-800 hover:bg-teal-700 border border-navy-700 rounded-lg transition-colors text-left cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-3 p-8">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLoginError('');
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setRegError('');
                }}
                className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Register
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-navy-900">Sign in to RakshaGrid AI</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Note: Production uses Supabase Auth; this demo runs locally in browser storage.
                  </p>
                </div>

                <div>
                  <label htmlFor="login-email" className="block text-sm font-medium text-navy-900 mb-1">
                    Email address
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ramesh@demo.rakshagrid.in"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label htmlFor="login-password" className="block text-sm font-medium text-navy-900 mb-1">
                    Password
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                {loginError && (
                  <p className="text-xs text-emergency-600">{loginError}</p>
                )}
                {resetSent && (
                  <p className="text-xs text-teal-700">
                    Password reset flow requires a configured email/Supabase auth backend.
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setResetSent(true)}
                    className="text-xs font-medium text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-colors cursor-pointer"
                >
                  Login
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-navy-900">Create Account</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Hospital and police registrations start as Pending until approved by an Admin.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Citizen User', value: UserRole.USER },
                    { label: 'Hospital', value: UserRole.HOSPITAL },
                    { label: 'Police Station', value: UserRole.POLICE },
                  ].map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() =>
                        setRequestedRole(
                          r.value as UserRole.USER | UserRole.HOSPITAL | UserRole.POLICE
                        )
                      }
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        requestedRole === r.value
                          ? 'bg-navy-900 text-white border-navy-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    aria-label="Full name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full name *"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    aria-label="Mobile number"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Mobile number *"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    aria-label="Email address"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="Email address *"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                  <input
                    aria-label="Password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Password *"
                    className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                <input
                  aria-label="Address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Address / City"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />

                {requestedRole === UserRole.USER ? (
                  <div className="pt-2 border-t border-slate-200 space-y-3">
                    <div className="text-xs font-semibold text-navy-900">
                      Emergency Guardian Contacts
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        aria-label="Guardian name"
                        type="text"
                        value={guardianName}
                        onChange={(e) => setGuardianName(e.target.value)}
                        placeholder="Guardian name *"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        aria-label="Guardian relationship"
                        type="text"
                        value={guardianRelation}
                        onChange={(e) => setGuardianRelation(e.target.value)}
                        placeholder="Relationship"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        aria-label="Guardian mobile"
                        type="tel"
                        value={guardianPhone}
                        onChange={(e) => setGuardianPhone(e.target.value)}
                        placeholder="Guardian mobile *"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        aria-label="Second contact name"
                        type="text"
                        value={secondName}
                        onChange={(e) => setSecondName(e.target.value)}
                        placeholder="2nd contact name (optional)"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        aria-label="Second contact mobile"
                        type="tel"
                        value={secondPhone}
                        onChange={(e) => setSecondPhone(e.target.value)}
                        placeholder="2nd contact mobile (optional)"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-slate-200 space-y-3">
                    <div className="text-xs font-semibold text-navy-900">
                      Organization Verification Details
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        aria-label="Organization name"
                        type="text"
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder={
                          requestedRole === UserRole.HOSPITAL
                            ? 'Hospital name *'
                            : 'Police station name *'
                        }
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                      <input
                        aria-label="Registration ID"
                        type="text"
                        value={orgRegId}
                        onChange={(e) => setOrgRegId(e.target.value)}
                        placeholder="Govt. Registration ID"
                        className="px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    {requestedRole === UserRole.POLICE && (
                      <input
                        aria-label="Jurisdiction"
                        type="text"
                        value={orgJurisdiction}
                        onChange={(e) => setOrgJurisdiction(e.target.value)}
                        placeholder="Station jurisdiction corridor"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    )}
                  </div>
                )}

                {regError && <p className="text-xs text-emergency-600">{regError}</p>}

                <button
                  type="submit"
                  className="w-full py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
                >
                  {requestedRole === UserRole.USER
                    ? 'Register Citizen Account'
                    : 'Submit Organization for Verification'}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
