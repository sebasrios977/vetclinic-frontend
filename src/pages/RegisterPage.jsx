import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { RegisterForm } from '../components/auth/RegisterForm';
import { ThemeToggle } from '../components/ui/ThemeToggle';

/** Página pública de auto-registro (siempre crea una cuenta "dueño"); redirige a "/" si ya hay sesión activa. */
export function RegisterPage() {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative flex min-h-svh items-center justify-center bg-slate-50 px-4 py-8">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-center text-xl font-semibold text-brand-700">VetClinic</h1>
        <p className="mb-6 text-center text-sm text-slate-500">Crea tu cuenta de dueño</p>
        <RegisterForm />
        <p className="mt-6 text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
