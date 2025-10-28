import { useEffect, useState } from 'react';
import { Users, Loader, Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Client, Session } from '../lib/supabase';
import ClientCard from '../components/ClientCard';
import ClientDetailsModal from '../components/ClientDetailsModal';
import AddClientModal from '../components/AddClientModal';

export default function ClientsPage() {
  const { user } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientSessions, setClientSessions] = useState<Session[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchClients();
    }
  }, [user]);

  const fetchClients = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('clients')
        .select('*')
        .eq('trainer_id', user?.id)
        .order('full_name', { ascending: true });

      if (fetchError) throw fetchError;

      setClients(data || []);
    } catch (err) {
      console.error('Error fetching clients:', err);
      setError('Failed to load clients. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClientClick = async (client: Client) => {
    setSelectedClient(client);
    setIsModalOpen(true);

    try {
      const { data: sessions } = await supabase
        .from('sessions')
        .select('*')
        .eq('client_id', client.client_id)
        .order('scheduled_start', { ascending: false });

      setClientSessions(sessions || []);
    } catch (err) {
      console.error('Error fetching client sessions:', err);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedClient(null);
    setClientSessions([]);
  };

  const handleClientAdded = () => {
    fetchClients();
  };

  const handleClientUpdated = async () => {
    await fetchClients();
    if (selectedClient) {
      const { data: updatedClient } = await supabase
        .from('clients')
        .select('*')
        .eq('client_id', selectedClient.client_id)
        .maybeSingle();

      if (updatedClient) {
        setSelectedClient(updatedClient);
      }
    }
  };

  const handleClientDeleted = () => {
    fetchClients();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-pt-pale flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 text-pt-green animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading clients...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-pt-pale flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={fetchClients}
              className="mt-4 bg-pt-green text-white px-6 py-2 rounded-lg hover:bg-opacity-90 transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-pt-pale py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-pt-green" />
              <div>
                <h1 className="text-3xl font-bold text-pt-dark">Your Clients</h1>
                <p className="text-gray-600 mt-1">
                  {clients.length} {clients.length === 1 ? 'client' : 'clients'} total
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsAddClientModalOpen(true)}
              className="flex items-center space-x-2 bg-pt-green text-white px-6 py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Add Client</span>
            </button>
          </div>
        </div>

        {clients.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-pt-dark mb-2">No clients yet</h3>
            <p className="text-gray-600 max-w-md mx-auto">
              Your clients will appear here once they're added to your account.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {clients.map((client) => (
              <ClientCard
                key={client.client_id}
                client={client}
                onClick={() => handleClientClick(client)}
              />
            ))}
          </div>
        )}
      </div>

      {selectedClient && (
        <ClientDetailsModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          client={selectedClient}
          sessions={clientSessions}
          onClientUpdated={handleClientUpdated}
          onClientDeleted={handleClientDeleted}
        />
      )}

      <AddClientModal
        isOpen={isAddClientModalOpen}
        onClose={() => setIsAddClientModalOpen(false)}
        onClientAdded={handleClientAdded}
      />
    </div>
  );
}
