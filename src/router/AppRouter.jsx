import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { RoleRoute } from '../components/auth/RoleRoute';
import { AppLayout } from '../components/layout/AppLayout';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';
import { PetsPage } from '../pages/PetsPage';
import { PetDetailPage } from '../pages/PetDetailPage';
import { AppointmentsPage } from '../pages/AppointmentsPage';
import { MedicalRecordsPage } from '../pages/MedicalRecordsPage';
import { UsersPage } from '../pages/UsersPage';
import { MyPetsPage } from '../pages/MyPetsPage';
import { HomeRedirect } from './HomeRedirect';

/** Roles con acceso a Mascotas/Historias Clínicas (todo el staff, no el dueño). */
const STAFF_ROLES = ['admin', 'veterinario', 'recepcionista'];

/**
 * Árbol de rutas de la app. Público (`/login`, `/register`) fuera de
 * `ProtectedRoute`; todo lo demás vive dentro de `AppLayout` (sidebar +
 * header) y se subdivide por `RoleRoute` según quién puede ver qué.
 */
const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <HomeRedirect /> },
          { path: 'unauthorized', element: <UnauthorizedPage /> },
          { path: 'appointments', element: <AppointmentsPage /> },
          {
            element: <RoleRoute allowed={STAFF_ROLES} />,
            children: [
              { path: 'pets', element: <PetsPage /> },
              { path: 'pets/:id', element: <PetDetailPage /> },
              { path: 'medical-records', element: <MedicalRecordsPage /> },
            ],
          },
          {
            element: <RoleRoute allowed={['dueño']} />,
            children: [
              { path: 'my-pets', element: <MyPetsPage /> },
              { path: 'my-pets/:id', element: <PetDetailPage /> },
            ],
          },
          {
            element: <RoleRoute allowed={['admin']} />,
            children: [{ path: 'users', element: <UsersPage /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

/** Provee el router de toda la app. Se monta una sola vez, en `App.jsx`. */
export function AppRouter() {
  return <RouterProvider router={router} />;
}
