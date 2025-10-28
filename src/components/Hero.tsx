import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface HeroProps {
  onGetStartedClick: () => void;
}

export default function Hero({ onGetStartedClick }: HeroProps) {
  const { user } = useAuth();
  const { translations } = useLanguage();

  return (
    <section className="bg-gradient-to-br from-pt-pale to-white py-6 md:py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-5 lg:px-6">
        <div className={user ? "flex justify-center" : "grid md:grid-cols-2 gap-4 md:gap-8 items-center"}>
          {!user && (
            <div className="text-center md:text-left">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-pt-dark mb-4 leading-tight">
                {translations.hero.title}
              </h1>
              <p className="text-base md:text-lg text-gray-600 mb-5 leading-relaxed">
                {translations.hero.description}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
                <button
                  onClick={onGetStartedClick}
                  className="bg-pt-green text-white px-6 py-3 rounded-full font-semibold hover:bg-opacity-90 transition-all shadow-sm hover:shadow-md"
                >
                  {translations.hero.getStarted}
                </button>
              </div>
            </div>
          )}
    
          <div className={`bg-white rounded-2xl shadow-lg p-4 ${user ? 'max-w-md w-full' : 'max-w-lg'}`}>
            <div className="flex flex-col items-center">
              <div className="w-full mb-3 rounded-2xl overflow-hidden">
                <img
                  src="/6554DF4A-C46A-45B4-B4C6-796E1A6B2D3F.png"
                  alt="PT Prep AI Assistant"
                  className="w-full h-auto object-contain"
                />
              </div>
              <p className="text-center text-xs text-gray-600">
                {translations.hero.tryVoiceAgent}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
