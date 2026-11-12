import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import CountrySelect from './pages/CountrySelect';
import LeagueSelect from './pages/LeagueSelect';
import LeagueDetail from './pages/LeagueDetail';
import NotFound from './pages/NotFound';

function App() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navbar />
        <main className="main-content">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<CountrySelect />} />
              <Route path="/leagues/:country" element={<LeagueSelect />} />
              <Route path="/league/:leagueId/:country/:leagueName/:season" element={<LeagueDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
