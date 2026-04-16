import './App.css';
import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import AdminRoute from './components/AdminRoute';
import Hero from './components/Hero';
import QuickActions from './components/QuickActions';
import Features from './components/Features';
import Stats from './components/Stats';
import Footer from './components/Footer';
import OAuth2RedirectHandler from './pages/OAuth2RedirectHandler';
import AdminPanel from './pages/AdminPanel';
import ResourcesPage from './pages/ResourcesPage';
import BookingsPage from './pages/BookingsPage';

const HomePage = () => {
  return (
    <>
      <main>
        <Hero />
        <QuickActions />
        <Features />
        <Stats />
      </main>
      <Footer />
    </>
  );
};

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route
          path="/"
          element={(
            <div>
              <Navbar />
              <HomePage />
            </div>
          )}
        />
        <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route
          path="/admin"
          element={(
            <div>
              <Navbar />
              <AdminRoute>
                <AdminPanel />
              </AdminRoute>
            </div>
          )}
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;
