
'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  getDashboardPath,
  getStoredSession,
  isPathAllowedForRole,
  storeSession,
} from '@/lib/auth';
import { getApiUrl } from '@/lib/api';

type LoginResponse = {
  accessToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'ADMIN' | 'MEMBER';
  };
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userType, setUserType] = useState<'admin' | 'user'>('admin');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const session = getStoredSession();

    if (session) {
      router.replace(getDashboardPath(session.user.role));
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch(`${getApiUrl()}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          role: userType === 'admin' ? 'ADMIN' : 'MEMBER',
        }),
      });

      const data = (await response.json()) as LoginResponse & {
        message?: string | string[];
      };

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message[0]
          : data.message;
        setError(message ?? 'Email ou mot de passe incorrect');
        return;
      }

      storeSession({
        accessToken: data.accessToken,
        user: data.user,
      });

      const redirect = searchParams.get('redirect');
      const fallbackPath = getDashboardPath(data.user.role);
      const nextPath =
        redirect && isPathAllowedForRole(redirect, data.user.role)
          ? redirect
          : fallbackPath;

      router.push(nextPath);
    } catch {
      setError('Impossible de joindre le serveur. Verifiez que le backend est lance.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar simple avec lien retour */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2 group">
              <span className="text-2xl">🏥</span>
              <span className="font-bold text-gray-800">MedCare<span className="text-pink-600">Admin</span></span>
            </Link>
            <Link href="/" className="text-gray-600 hover:text-pink-600 transition">
              ← Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </nav>

      {/* Formulaire de login */}
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center px-4 py-12">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className={`bg-gradient-to-r ${
              userType === 'admin' ? 'from-pink-500 to-pink-600' : 'from-purple-500 to-purple-600'
            } rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4 transition-all duration-300`}>
              <span className="text-3xl text-white">
                {userType === 'admin' ? '🔐' : '👤'}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {userType === 'admin' ? 'Connexion Admin' : 'Connexion Utilisateur'}
            </h1>
            <p className="text-gray-500">
              {userType === 'admin' 
                ? 'Accédez à votre espace de gestion' 
                : 'Accédez à votre espace personnel'}
            </p>
          </div>

          {/* Sélecteur de type d'utilisateur */}
          <div className="bg-gray-50 rounded-lg p-1 mb-6 flex gap-1">
            <button
              onClick={() => {
                setUserType('admin');
                setError('');
              }}
              className={`flex-1 py-2 rounded-md font-medium transition-all duration-300 ${
                userType === 'admin'
                  ? 'bg-white text-pink-600 shadow-sm'
                  : 'text-gray-600 hover:text-pink-600'
              }`}
            >
              Administrateur
            </button>
            <button
              onClick={() => {
                setUserType('user');
                setError('');
              }}
              className={`flex-1 py-2 rounded-md font-medium transition-all duration-300 ${
                userType === 'user'
                  ? 'bg-white text-purple-600 shadow-sm'
                  : 'text-gray-600 hover:text-purple-600'
              }`}
            >
              Utilisateur
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition text-black"
                placeholder={userType === 'admin' ? "admin@lm6e.ma" : "user@medcare.com"}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition text-black"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full bg-gradient-to-r ${
                userType === 'admin' 
                  ? 'from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800' 
                  : 'from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800'
              } text-white font-semibold py-3 px-4 rounded-lg transition duration-300 shadow-md disabled:cursor-not-allowed disabled:opacity-70`}
            >
              {isSubmitting ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <p className="mt-8 border-t border-gray-200 pt-6 text-center text-xs text-gray-500">
            Utilisez uniquement les identifiants fournis par votre responsable médical.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white px-4 text-center">
          <div>
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-pink-600" />
            <p className="mt-4 text-sm font-semibold text-slate-500">
              Chargement de la connexion...
            </p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
