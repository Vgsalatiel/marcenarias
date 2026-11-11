import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ScrollManager } from './components/layout/ScrollManager';
import { Home } from './pages/Home';

const Configurador = lazy(() => import('./pages/Configurador').then((m) => ({ default: m.Configurador })));

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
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
        {/* Qualquer rota desconhecida volta para a Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
