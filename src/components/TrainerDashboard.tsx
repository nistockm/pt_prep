import { Users, Calendar, TrendingUp, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function TrainerDashboard() {
  const { user } = useAuth();

  if (!user) {
    return null;
  }
  const stats = [
    { icon: Users, label: 'Active Clients', value: '24', color: 'text-pt-green' },
    { icon: Calendar, label: 'Sessions This Week', value: '18', color: 'text-pt-coral' },
    { icon: TrendingUp, label: 'Avg Progress', value: '+12%', color: 'text-pt-green' },
    { icon: Clock, label: 'Hours Saved', value: '8.5', color: 'text-pt-coral' }
  ];

  const recentClients = [
    { name: 'Sarah Johnson', session: 'Upper Body Strength', time: '2 hours ago', progress: 'Great form improvements' },
    { name: 'Mike Chen', session: 'HIIT Cardio', time: '5 hours ago', progress: 'Hit new PR on sprints' },
    { name: 'Emma Davis', session: 'Core & Flexibility', time: '1 day ago', progress: 'Mastered new stretches' }
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-br from-gray-50 to-pt-pale">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-pt-dark mb-4">
            Your Command Center
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Everything you need to manage your clients in one intuitive dashboard
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all">
              <stat.icon className={`w-8 h-8 ${stat.color} mb-3`} />
              <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-pt-dark">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl shadow-md p-6 md:p-8">
            <h3 className="text-2xl font-bold text-pt-dark mb-6">Recent Interactions</h3>
            <div className="space-y-4">
              {recentClients.map((client, index) => (
                <div key={index} className="border-l-4 border-pt-green bg-gray-50 rounded-r-lg p-4 hover:bg-gray-100 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-pt-dark">{client.name}</h4>
                    <span className="text-xs text-gray-500">{client.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{client.session}</p>
                  <p className="text-sm text-pt-green font-medium">{client.progress}</p>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 bg-pt-green text-white py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all">
              View All Clients
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 md:p-8">
            <h3 className="text-2xl font-bold text-pt-dark mb-6">Quick Insights</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Client Engagement</span>
                  <span className="text-sm font-bold text-pt-green">92%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-pt-green rounded-full h-3" style={{ width: '92%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Session Completion</span>
                  <span className="text-sm font-bold text-pt-coral">88%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-pt-coral rounded-full h-3" style={{ width: '88%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">Goal Achievement</span>
                  <span className="text-sm font-bold text-pt-green">85%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div className="bg-pt-green rounded-full h-3" style={{ width: '85%' }}></div>
                </div>
              </div>
            </div>
            <div className="mt-8 bg-gradient-to-r from-pt-green to-pt-pale rounded-lg p-6 text-center">
              <p className="text-white font-bold text-lg mb-2">You're crushing it! 🎉</p>
              <p className="text-white text-sm">Your clients are 23% more engaged than average</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
