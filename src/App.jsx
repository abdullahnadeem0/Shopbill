import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ListView from './pages/ListView';
import Settings from './pages/Settings';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/list/:id" element={<ListView />} />
          <Route path="/settings" element={<Settings />} />
          <Route
            path="*"
            element={
              <div className="page" style={{ textAlign: 'center', paddingTop: 80 }}>
                <h1>404</h1>
                <p>Page not found</p>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}