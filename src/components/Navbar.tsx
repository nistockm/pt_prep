import { Dumbbell, LogOut, User, Languages } from 'lucide-react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface NavbarProps {
  onJoinNowClick: () => void;
  onSignInClick: () => void;
}

export default function Navbar({ onJoinNowClick, onSignInClick }: NavbarProps) {
  const { user, trainer, signOut } = useAuth();
  const { language, translations, setLanguage } = useLanguage();
  const [location] = useLocation();

  const toggleLanguage = async () => {
    const newLang = language === 'en' ? 'nl' : 'en';
    await setLanguage(newLang);
  };

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 relative">
          <Link href="/">
            <a className="flex items-center space-x-2 cursor-pointer">
              <Dumbbell className="w-6 h-6 text-pt-green" />
              <span className="text-xl font-bold text-pt-dark">PT Prep</span>
            </a>
          </Link>

          {user && trainer && (
            <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 space-x-8">
              <Link href="/">
                <a className={`font-medium transition-colors ${location === '/' ? 'text-pt-green' : 'text-pt-dark hover:text-pt-green'}`}>
                  {translations.nav.home}
                </a>
              </Link>
              <Link href="/clients">
                <a className={`font-medium transition-colors ${location === '/clients' ? 'text-pt-green' : 'text-pt-dark hover:text-pt-green'}`}>
                  {translations.nav.clients}
                </a>
              </Link>
            </div>
          )}

          {user && trainer ? (
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleLanguage}
                className="flex items-center space-x-1 text-pt-dark hover:text-pt-green transition-colors font-medium"
                title={language === 'en' ? 'Switch to Dutch' : 'Switch to English'}
              >
                <Languages className="w-4 h-4" />
                <span className="text-sm font-bold">{language.toUpperCase()}</span>
              </button>
              <div className="hidden md:flex items-center space-x-2 text-pt-dark">
                <User className="w-5 h-5 text-pt-green" />
                <span className="font-medium">{trainer.full_name}</span>
              </div>
              <button
                onClick={signOut}
                className="flex items-center space-x-2 text-pt-dark hover:text-pt-green transition-colors font-medium"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">{translations.nav.signOut}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="hidden md:flex items-center space-x-4">
                <button
                  onClick={toggleLanguage}
                  className="flex items-center space-x-1 text-pt-dark hover:text-pt-green transition-colors font-medium"
                  title={language === 'en' ? 'Switch to Dutch' : 'Switch to English'}
                >
                  <Languages className="w-4 h-4" />
                  <span className="text-sm font-bold">{language.toUpperCase()}</span>
                </button>
                <button
                  onClick={onSignInClick}
                  className="text-pt-dark hover:text-pt-green transition-colors font-medium"
                >
                  {translations.nav.signIn}
                </button>
                <button
                  onClick={onJoinNowClick}
                  className="bg-pt-green text-white px-6 py-2 rounded-full hover:bg-opacity-90 transition-all font-medium shadow-sm hover:shadow-md"
                >
                  {translations.nav.joinNow}
                </button>
              </div>

              <div className="md:hidden flex items-center space-x-2">
                <button
                  onClick={toggleLanguage}
                  className="flex items-center space-x-1 text-pt-dark hover:text-pt-green transition-colors"
                  title={language === 'en' ? 'Switch to Dutch' : 'Switch to English'}
                >
                  <Languages className="w-4 h-4" />
                  <span className="text-xs font-bold">{language.toUpperCase()}</span>
                </button>
                <button
                  onClick={onSignInClick}
                  className="text-pt-dark text-sm font-medium"
                >
                  {translations.nav.signIn}
                </button>
                <button
                  onClick={onJoinNowClick}
                  className="bg-pt-green text-white px-4 py-2 rounded-full text-sm font-medium"
                >
                  {translations.nav.joinNow}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
