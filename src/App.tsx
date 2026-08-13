import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Home } from './pages/Home';

const Configurador = lazy(() => import('./pages/Configurador').then((m) => ({ default: m.Configurador })));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/3d"
          element={
            <Suspense fallback={null}>
              <Configurador />
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
