import { MessageSquare, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ConversationFlow() {
  const { user } = useAuth();

  if (user) {
    return null;
  }
  const steps = [
    {
      step: 1,
      title: "Greet & Identify",
      description: "Start with client name and session type",
      example: "Hi! Who's your client today?"
    },
    {
      step: 2,
      title: "Session Details",
      description: "Log workout focus and key exercises",
      example: "What did you work on today?"
    },
    {
      step: 3,
      title: "Performance Notes",
      description: "Record achievements and observations",
      example: "How did they perform?"
    },
    {
      step: 4,
      title: "Next Steps",
      description: "Set goals and plan next session",
      example: "What's the plan for next time?"
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-pt-dark mb-4">
            Simple 4-Step Conversation Flow
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Follow this structured approach to efficiently log client information with our AI voice agent
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, index) => (
            <div key={step.step} className="relative">
              <div className="bg-gradient-to-br from-pt-pale to-white border-2 border-pt-green rounded-xl p-6 h-full hover:shadow-lg transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 bg-pt-green text-white rounded-full flex items-center justify-center font-bold text-lg">
                    {step.step}
                  </span>
                  {index < steps.length - 1 && (
                    <ArrowRight className="hidden lg:block absolute -right-8 top-1/2 -translate-y-1/2 w-6 h-6 text-pt-green" />
                  )}
                </div>
                <h3 className="text-xl font-bold text-pt-dark mb-2">{step.title}</h3>
                <p className="text-gray-600 mb-4">{step.description}</p>
                <div className="bg-white border border-pt-green border-opacity-30 rounded-lg p-3">
                  <p className="text-sm text-gray-500 italic">"{step.example}"</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
