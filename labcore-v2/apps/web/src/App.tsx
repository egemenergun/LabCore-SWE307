import { Navigate, Route, Routes } from 'react-router';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { AuditPage } from './pages/AuditPage';
import { DashboardPage } from './pages/DashboardPage';
import { EquipmentDetailPage } from './pages/EquipmentDetailPage';
import { EquipmentPage } from './pages/EquipmentPage';
import { LoginPage } from './pages/LoginPage';
import { MyReservationsPage } from './pages/MyReservationsPage';
import { ReservationsDeskPage } from './pages/ReservationsDeskPage';
import { TicketsPage } from './pages/TicketsPage';
import { UsersPage } from './pages/UsersPage';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="equipment" element={<EquipmentPage />} />
          <Route path="equipment/:id" element={<EquipmentDetailPage />} />
          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="my-reservations" element={<MyReservationsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['staff', 'admin']} />}>
            <Route path="reservations" element={<ReservationsDeskPage />} />
            <Route path="audit" element={<AuditPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['staff', 'technician', 'admin']} />}>
            <Route path="tickets" element={<TicketsPage />} />
          </Route>
          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="users" element={<UsersPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}
