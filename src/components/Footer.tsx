import { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onOpenEmergency: () => void;
}

export function Footer({ onNavigate, onOpenEmergency }: FooterProps) {
  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-3">
          <div className="font-display text-xl font-bold text-white tracking-tight">
            RakshaGrid AI
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            One Network. Every Life. Every Road. Prototype platform uniting
            camera-assisted detection, location intelligence, and coordinated
            emergency response. For real emergencies in India, call 112 directly.
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-white">Workspaces</div>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('user-dashboard')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Citizen Portal
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('camera-monitoring')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Camera Monitoring
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('emergency-map')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Nearby Services Map
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('model-studio')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                AI Model Studio
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <div className="text-xs font-semibold text-white">Emergency Access</div>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <span className="font-mono text-white font-semibold">112</span>{' '}
              — India Official Emergency
            </li>
            <li>
              <span className="font-mono text-slate-200">108</span> — Ambulance
              Helpline
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenEmergency}
                className="text-emergency-500 hover:text-red-400 font-medium transition-colors cursor-pointer"
              >
                Submit Incident Report
              </button>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800/80">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span>© 2026 RakshaGrid AI · Road Safety Prototype</span>
          <span>
            Local demo mode: camera streams, hospital records, and SMS receipts
            are simulated until external APIs are connected.
          </span>
        </div>
      </div>
    </footer>
  );
}
