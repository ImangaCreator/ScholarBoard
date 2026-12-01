import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import Scholarships from './pages/Scholarships.jsx';
import Essays from './pages/Essays.jsx';
import Find from './pages/Find.jsx';
import Materials from './pages/Materials.jsx';
import Profile from './pages/Profile.jsx';
import Share from './pages/Share.jsx';

export default function App() {
  const { pathname } = useLocation();

  if (pathname === '/share') {
    return (
      <main className="main main-solo">
        <Share />
      </main>
    );
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="mobile-header">
        <div className="brand-mark" aria-hidden="true">S</div>
        <span>Scholarboard</span>
      </header>
      <Sidebar />
      <main className="main" id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/scholarships" element={<Scholarships />} />
          <Route path="/essays" element={<Essays />} />
          <Route path="/find" element={<Find />} />
          <Route path="/materials" element={<Materials />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
