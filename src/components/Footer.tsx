import { Dumbbell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

export default function Footer() {
  const { user } = useAuth();
  const { translations } = useLanguage();

  if (!user) {
    return null;
  }
  return (
    <footer className="bg-pt-dark text-white py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center space-x-2">
            <Dumbbell className="w-6 h-6 text-pt-green" />
            <span className="text-xl font-bold">PT Prep</span>
          </div>
          <p className="text-gray-400 text-sm max-w-2xl mx-auto">
            Your AI prep buddy for streamlined client management and smarter training sessions.
          </p>
          <p className="text-gray-500 text-xs pt-4">
            {translations.footer.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
