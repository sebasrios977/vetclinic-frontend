import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/auth/LoginForm';
import { ThemeToggle } from '../components/ui/ThemeToggle';

/** Página pública de login; redirige a "/" si ya hay sesión activa. */
export function LoginPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-slate-50 px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-center text-xl font-semibold text-brand-700">VetClinic</h1>
        <p className="mb-6 text-center text-sm text-slate-500">Inicia sesión en tu cuenta</p>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-slate-500">
          ¿Eres dueño de una mascota y no tienes cuenta?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:underline">
            Regístrate
          </Link>
        </p>
      </div>
    </div>
  );
}
