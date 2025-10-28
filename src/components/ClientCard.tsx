import { User, Calendar, Hash } from 'lucide-react';
import { Client } from '../lib/supabase';

interface ClientCardProps {
  client: Client;
  onClick: () => void;
}

export default function ClientCard({ client, onClick }: ClientCardProps) {
  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const formatBirthday = (date?: string) => {
    if (!date) return 'Not provided';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 group max-w-[200px]"
    >
      <div className="aspect-square bg-gradient-to-br from-pt-green to-pt-pale flex items-center justify-center relative overflow-hidden">
        {client.profile_picture_url ? (
          <img
            src={client.profile_picture_url}
            alt={client.full_name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        ) : (
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <span className="text-2xl font-bold text-pt-green">
              {getInitials(client.full_name)}
            </span>
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="text-sm font-bold text-pt-dark mb-2 truncate">
          {client.full_name}
        </h3>

        <div className="space-y-1.5">
          <div className="flex items-center space-x-1.5 text-xs text-gray-600">
            <Calendar className="w-3.5 h-3.5 text-pt-coral flex-shrink-0" />
            <span className="truncate">{formatBirthday(client.birth_date)}</span>
          </div>

          {client.code && (
            <div className="flex items-center space-x-1.5 text-xs text-gray-600">
              <Hash className="w-3.5 h-3.5 text-pt-green flex-shrink-0" />
              <span className="font-mono truncate">{client.code}</span>
            </div>
          )}

          {!client.code && (
            <div className="flex items-center space-x-1.5 text-xs text-gray-400">
              <Hash className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="italic">No code</span>
            </div>
          )}
        </div>
      </div>

      <div className="px-3 pb-3">
        <div className="w-full bg-pt-green bg-opacity-10 text-pt-green text-center py-1.5 rounded-lg font-medium text-xs group-hover:bg-pt-green group-hover:text-white transition-colors duration-300">
          View Details
        </div>
      </div>
    </div>
  );
}
