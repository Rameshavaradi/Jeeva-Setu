import { useEffect, useState } from 'react';
import { EmergencyReportModal } from './components/EmergencyReportModal';
import { AdminDashboard } from './pages/AdminDashboard';
import { AuthPage } from './pages/AuthPage';
import { CameraMonitoringPage } from './pages/CameraMonitoringPage';
import { DashboardLayout } from './pages/DashboardLayout';
import { EmergencyMapPage } from './pages/EmergencyMapPage';
import { HospitalDashboard } from './pages/HospitalDashboard';
import { LandingPage } from './pages/LandingPage';
import { ModelStudioPage } from './pages/ModelStudioPage';
import { PoliceDashboard } from './pages/PoliceDashboard';
import { UserDashboard } from './pages/UserDashboard';
import { useRakshaStore } from './store/useRakshaStore';
import { AppView, UserRole } from './types';

function roleToHomeView(role: UserRole): AppView {
  if (role === UserRole.HOSPITAL) return 'hospital-dashboard';
  if (role === UserRole.POLICE) return 'police-dashboard';
  if (role === UserRole.ADMIN) return 'admin-dashboard';
  return 'user-dashboard';
}

export default function App() {
  const store = useRakshaStore();
  const [view, setView] = useState<AppView>('landing');
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);

  // Honor ?autostart=1 for automated testing or direct dashboard entry
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setView('user-dashboard');
    }
  }, []);

  const navigate = (next: AppView) => {
    setView(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const actorName = store.currentUser?.fullName ?? 'Demo Operator';

  const renderContent = () => {
    if (view === 'landing') {
      return (
        <LandingPage
          currentUser={store.currentUser}
          onNavigate={navigate}
          onOpenEmergency={() => setEmergencyModalOpen(true)}
          onSubmitContact={store.submitContactMessage}
        />
      );
    }

    if (view === 'login' || view === 'register') {
      return (
        <AuthPage
          initialMode={view}
          onBack={() => navigate('landing')}
          onLoginDemo={store.loginAsDemoRole}
          onLoginEmail={store.loginWithEmail}
          onRegister={store.registerUser}
          onAuthSuccess={(role) => navigate(roleToHomeView(role))}
        />
      );
    }

    const metaByView: Record<
      Exclude<AppView, 'landing' | 'login' | 'register'>,
      { title: string; subtitle: string }
    > = {
      'user-dashboard': {
        title: 'Citizen Portal',
        subtitle: 'SOS reporting, guided chatbot, guardian contacts, and tracking',
      },
      'emergency-map': {
        title: 'Emergency Location Intelligence',
        subtitle: 'Nearby verified hospitals, police stations, and remote-area protocol',
      },
      'hospital-dashboard': {
        title: 'Hospital Operations Portal',
        subtitle: 'Trauma alert acknowledgement and ambulance readiness',
      },
      'police-dashboard': {
        title: 'Traffic Police Portal',
        subtitle: 'Authorized incident alerts and response coordination',
      },
      'camera-monitoring': {
        title: 'AI Camera Monitoring',
        subtitle: 'Pretrained vehicle detection demo and human verification queue',
      },
      'model-studio': {
        title: 'AI Model Studio',
        subtitle: 'Custom dataset validation, annotation, and leakage-free splits',
      },
      'admin-dashboard': {
        title: 'Super Admin Command Console',
        subtitle: 'Agency verification, model approval gate, and system audit log',
      },
    };

    const meta = metaByView[view];

    return (
      <DashboardLayout
        activeView={view}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
        currentUser={store.currentUser}
        onNavigate={navigate}
        onLogout={store.logout}
        onOpenEmergency={() => setEmergencyModalOpen(true)}
      >
        {view === 'user-dashboard' && (
          <UserDashboard
            currentUser={store.currentUser}
            incidents={store.state.incidents}
            notifications={store.state.notifications}
            onSubmitIncident={store.submitIncident}
            onUpdateProfile={store.updateCurrentUserProfile}
            onOpenEmergency={() => setEmergencyModalOpen(true)}
            onOpenMap={() => navigate('emergency-map')}
          />
        )}

        {view === 'emergency-map' && (
          <EmergencyMapPage organizations={store.state.organizations} />
        )}

        {view === 'hospital-dashboard' && (
          <HospitalDashboard
            organizations={store.state.organizations}
            incidents={store.state.incidents}
            actorName={actorName}
            onAcknowledge={store.acknowledgeIncident}
            onUpdateStatus={store.updateIncidentStatus}
            onUpdateAmbulances={store.updateHospitalAmbulances}
          />
        )}

        {view === 'police-dashboard' && (
          <PoliceDashboard
            organizations={store.state.organizations}
            incidents={store.state.incidents}
            actorName={actorName}
            onAcknowledge={store.acknowledgeIncident}
            onUpdateStatus={store.updateIncidentStatus}
          />
        )}

        {view === 'camera-monitoring' && (
          <CameraMonitoringPage
            cameras={store.state.cameras}
            events={store.state.cameraEvents}
            actorName={actorName}
            onAddCamera={store.addCamera}
            onVerifyEvent={store.verifyCameraEvent}
          />
        )}

        {view === 'model-studio' && (
          <ModelStudioPage
            datasetFiles={store.state.datasetFiles}
            models={store.state.models}
            onAddFiles={store.addDatasetFiles}
            onUpdateLabel={store.updateDatasetLabel}
            onRunSplit={store.runDatasetSplit}
            onSetModelApproval={store.setModelApproval}
            actorName={actorName}
          />
        )}

        {view === 'admin-dashboard' && (
          <AdminDashboard
            users={store.state.users}
            organizations={store.state.organizations}
            cameras={store.state.cameras}
            incidents={store.state.incidents}
            models={store.state.models}
            auditLogs={store.state.auditLogs}
            adminName={actorName}
            onVerifyOrg={store.verifyOrganization}
            onSetModelApproval={store.setModelApproval}
          />
        )}
      </DashboardLayout>
    );
  };

  return (
    <>
      {renderContent()}
      <EmergencyReportModal
        open={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
        currentUser={store.currentUser}
        onSubmitIncident={store.submitIncident}
        onGoToDashboard={() => navigate('user-dashboard')}
      />
    </>
  );
}
