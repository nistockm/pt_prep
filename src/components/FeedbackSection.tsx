import { useState } from 'react';
import { MessageCircle, Star, ThumbsUp, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { supabase } from '../lib/supabase';

export default function FeedbackSection() {
  const { user } = useAuth();
  const { translations } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState(translations.feedback.types.generalFeedback);
  const [anonymousName, setAnonymousName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user && !anonymousName.trim()) {
      setError(translations.common.enterName);
      return;
    }

    if (!feedbackText.trim()) {
      setError(translations.common.enterFeedback);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const feedbackContent = `[${feedbackType}] ${feedbackText}`;

      if (user) {
        const { data: trainer } = await supabase
          .from('personal_trainers')
          .select('trainer_id')
          .eq('trainer_id', user.id)
          .maybeSingle();

        if (!trainer) {
          throw new Error('Trainer profile not found');
        }

        const { error: insertError } = await supabase
          .from('feedback')
          .insert({
            trainer_id: trainer.trainer_id,
            feedback_text: feedbackContent,
          });

        if (insertError) throw insertError;
      } else {
        const { error: insertError } = await supabase
          .from('feedback')
          .insert({
            anonymous_name: anonymousName,
            feedback_text: feedbackContent,
          });

        if (insertError) throw insertError;
      }

      setSuccess(true);
      setFeedbackText('');
      setAnonymousName('');
      setFeedbackType(translations.feedback.types.generalFeedback);

      setTimeout(() => {
        setSuccess(false);
      }, 5000);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      setError(translations.common.failedToSubmit);
    } finally {
      setLoading(false);
    }
  };

  const feedbackTypes = [
    {
      icon: Star,
      title: translations.feedback.sessionHighlight,
      description: translations.feedback.sessionHighlightDesc
    },
    {
      icon: ThumbsUp,
      title: translations.feedback.quickNote,
      description: translations.feedback.quickNoteDesc
    },
    {
      icon: Zap,
      title: translations.feedback.featureRequest,
      description: translations.feedback.featureRequestDesc
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-pt-dark mb-4">
              {translations.feedback.title}
            </h2>
            <p className="text-lg text-gray-600">
              {translations.feedback.subtitle}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {feedbackTypes.map((type) => (
              <div key={type.title} className="bg-gradient-to-br from-pt-pale to-white border-2 border-pt-green border-opacity-30 rounded-xl p-6 text-center hover:shadow-lg transition-all cursor-pointer group">
                <type.icon className="w-10 h-10 text-pt-green mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <h3 className="font-bold text-pt-dark mb-2">{type.title}</h3>
                <p className="text-sm text-gray-600">{type.description}</p>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-pt-green to-pt-pale rounded-2xl shadow-xl p-8 md:p-12">
            <form onSubmit={handleSubmit} className="space-y-6">
              {!user && (
                <div>
                  <label className="block text-white font-semibold mb-2">{translations.feedback.yourName}</label>
                  <input
                    type="text"
                    placeholder={translations.feedback.namePlaceholder}
                    value={anonymousName}
                    onChange={(e) => setAnonymousName(e.target.value)}
                    required
                    className="w-full px-4 py-3 rounded-lg border-2 border-white focus:border-pt-coral focus:outline-none transition-colors"
                  />
                </div>
              )}
              <div>
                <label className="block text-white font-semibold mb-2">{translations.feedback.feedbackType}</label>
                <select
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-white focus:border-pt-coral focus:outline-none transition-colors"
                >
                  <option>{translations.feedback.types.sessionHighlight}</option>
                  <option>{translations.feedback.types.quickNote}</option>
                  <option>{translations.feedback.types.featureRequest}</option>
                  <option>{translations.feedback.types.bugReport}</option>
                  <option>{translations.feedback.types.generalFeedback}</option>
                </select>
              </div>
              <div>
                <label className="block text-white font-semibold mb-2">{translations.feedback.yourMessage}</label>
                <textarea
                  rows={5}
                  placeholder={translations.feedback.messagePlaceholder}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-lg border-2 border-white focus:border-pt-coral focus:outline-none transition-colors resize-none"
                ></textarea>
              </div>
              {error && (
                <div className="p-3 bg-red-50 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}
              {success && (
                <div className="p-3 bg-white rounded-lg text-pt-green font-semibold text-sm">
                  {translations.feedback.successMessage}
                </div>
              )}
              <button
                type="submit"
                disabled={loading || success}
                className="w-full bg-white text-pt-green px-8 py-4 rounded-full font-bold hover:bg-gray-50 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? translations.feedback.submitting : success ? translations.feedback.submitted : translations.feedback.submit}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
