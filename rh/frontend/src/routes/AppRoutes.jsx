import { Routes, Route, Navigate } from 'react-router-dom';
import AuditoriaCurriculos from '../pages/AuditoriaCurriculos';

// Aplicação de tela única: a auditoria de currículos. Não há login nem painéis
// do SAEI aqui — o perfil de acesso é escolhido na própria tela.
export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/rh" replace />} />
      <Route path="/rh" element={<AuditoriaCurriculos />} />
      <Route path="*" element={<h1 className="p-8 text-2xl font-bold">404 - Página não encontrada</h1>} />
    </Routes>
  );
}
