import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { WatchlistPage } from './pages/WatchlistPage';

export function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<WatchlistPage />} />
          <Route path="/movies/:id" element={<MovieDetailPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
