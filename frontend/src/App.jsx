import { Routes, Route, NavLink } from 'react-router-dom';
import ChatPage from './pages/ChatPage';
import DashboardPage from './pages/DashboardPage';
import Icon from './components/Icon';
import { useBranding } from './hooks/useBranding';

function App() {
  const { botName, tagline } = useBranding();
  return (
    <div className="min-h-screen flex flex-col">
      <nav className="sticky top-0 z-30 glass border-b border-ink-200/40">
        <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow-card">
                <Icon name="sparkles" className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></span>
            </div>
            <div>
              <h1 className="font-bold text-ink-800 leading-tight">{botName}</h1>
              <p className="text-[11px] text-ink-500 leading-tight">{tagline}</p>
            </div>
          </div>

          <div className="flex gap-1.5 bg-ink-100/60 p-1 rounded-xl">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-brand-700 shadow-soft'
                    : 'text-ink-600 hover:text-ink-800'
                }`
              }
            >
              <Icon name="chat" className="w-4 h-4" />
              Chat
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-white text-brand-700 shadow-soft'
                    : 'text-ink-600 hover:text-ink-800'
                }`
              }
            >
              <Icon name="dashboard" className="w-4 h-4" />
              Dashboard
            </NavLink>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
