import { useState } from 'react';
import BottomNav from './components/BottomNav';
import Dashboard from './pages/Dashboard';
import DCA from './pages/DCA';
import History from './pages/History';
import Settings from './pages/Settings';

const pages = {
  dashboard: Dashboard,
  dca: DCA,
  history: History,
  settings: Settings,
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const Page = pages[activePage];

  return (
    <div className="max-w-lg mx-auto min-h-screen">
      <Page />
      <BottomNav active={activePage} onChange={setActivePage} />
    </div>
  );
}
