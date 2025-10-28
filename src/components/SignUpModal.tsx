import { useState } from 'react';
import { X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface SignUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToSignIn: () => void;
}

export default function SignUpModal({ isOpen, onClose, onSwitchToSignIn }: SignUpModalProps) {
  const { signUp } = useAuth();
  const { translations } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const { error } = await signUp(email, password, name);

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={onClose}
      ></div>

      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-fade-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-pt-dark mb-2">{translations.auth.signUpTitle}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-pt-dark mb-2">
              {translations.auth.fullName}
            </label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder={translations.auth.fullNamePlaceholder}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-pt-dark mb-2">
              {translations.auth.email}
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder={translations.auth.emailPlaceholder}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none transition-colors"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-pt-dark mb-2">
              {translations.auth.password}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder={translations.auth.passwordPlaceholder}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none transition-colors"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
              Account created successfully!
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-pt-green text-white px-8 py-4 rounded-full font-bold hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? translations.auth.signingUp : translations.auth.signUpButton}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          {translations.auth.alreadyHaveAccount}{' '}
          <button
            onClick={onSwitchToSignIn}
            className="text-pt-green font-semibold hover:underline"
          >
            {translations.auth.signInLink}
          </button>
        </p>
      </div>
    </div>
  );
}
