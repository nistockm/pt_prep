import { useState } from 'react';
import { X, Calendar, Clock, Target, Trash2, Edit2, Save, Mail, Phone, Upload, CalendarPlus, BarChart3 } from 'lucide-react';
import { Client, Session, supabase } from '../lib/supabase';

interface ClientDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client;
  sessions: Session[];
  onClientUpdated: () => void;
  onClientDeleted: () => void;
}

export default function ClientDetailsModal({ isOpen, onClose, client, sessions, onClientUpdated, onClientDeleted }: ClientDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editedClient, setEditedClient] = useState<Client>(client);
  const [uploadingImage, setUploadingImage] = useState(false);

  if (!isOpen) return null;

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return 'Not scheduled';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getNextSession = () => {
    const now = new Date();
    const upcoming = sessions
      .filter(s => s.scheduled_start && new Date(s.scheduled_start) > now && s.status === 'planned')
      .sort((a, b) => new Date(a.scheduled_start!).getTime() - new Date(b.scheduled_start!).getTime());
    return upcoming[0];
  };

  const getLastSession = () => {
    const now = new Date();
    const past = sessions
      .filter(s => s.scheduled_start && (new Date(s.scheduled_start) < now || s.status === 'completed'))
      .sort((a, b) => new Date(b.scheduled_start!).getTime() - new Date(a.scheduled_start!).getTime());
    return past[0];
  };

  const nextSession = getNextSession();
  const lastSession = getLastSession();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be less than 5MB');
      return;
    }

    setUploadingImage(true);
    setError(null);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${client.client_id}-${Date.now()}.${fileExt}`;
      const filePath = `client-profiles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-pictures')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-pictures')
        .getPublicUrl(filePath);

      setEditedClient({ ...editedClient, profile_picture_url: publicUrl });
    } catch (err) {
      console.error('Error uploading image:', err);
      setError('Failed to upload image. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    setError(null);
    setLoading(true);

    try {
      const { error: updateError } = await supabase
        .from('clients')
        .update({
          full_name: editedClient.full_name,
          email: editedClient.email || null,
          phone: editedClient.phone || null,
          birth_date: editedClient.birth_date || null,
          goal: editedClient.goal || null,
          profile_picture_url: editedClient.profile_picture_url || null,
        })
        .eq('client_id', client.client_id);

      if (updateError) throw updateError;

      setIsEditing(false);
      onClientUpdated();
    } catch (err) {
      console.error('Error updating client:', err);
      setError('Failed to update client. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${client.full_name}? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);

    try {
      const { error: deleteError } = await supabase
        .from('clients')
        .delete()
        .eq('client_id', client.client_id);

      if (deleteError) throw deleteError;

      onClientDeleted();
      onClose();
    } catch (err) {
      console.error('Error deleting client:', err);
      setError('Failed to delete client. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditedClient(client);
    setIsEditing(false);
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div
          className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
          onClick={onClose}
        />

        <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="p-8">
            {error && (
              <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="flex items-start space-x-6 mb-8">
              <div className="flex-shrink-0 relative">
                {(isEditing ? editedClient.profile_picture_url : client.profile_picture_url) ? (
                  <img
                    src={isEditing ? editedClient.profile_picture_url : client.profile_picture_url}
                    alt={client.full_name}
                    className="w-24 h-24 rounded-full object-cover shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 bg-gradient-to-br from-pt-green to-pt-pale rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-3xl font-bold text-white">
                      {getInitials(client.full_name)}
                    </span>
                  </div>
                )}
                {isEditing && (
                  <label htmlFor="profile-picture-upload" className="absolute -bottom-2 -right-2 bg-pt-green text-white p-2 rounded-full shadow-lg cursor-pointer hover:bg-opacity-90 transition-all">
                    {uploadingImage ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <input
                      id="profile-picture-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>
                )}
              </div>

              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <input
                    type="text"
                    value={editedClient.full_name}
                    onChange={(e) => setEditedClient({ ...editedClient, full_name: e.target.value })}
                    className="text-3xl font-bold text-pt-dark mb-4 w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none"
                  />
                ) : (
                  <h2 className="text-3xl font-bold text-pt-dark mb-2">{client.full_name}</h2>
                )}
                <div className="flex flex-wrap gap-3 mb-4">
                  {client.code && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-pt-pale text-pt-dark">
                      Code: {client.code}
                    </span>
                  )}
                  {(isEditing ? editedClient.birth_date : client.birth_date) && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                      {isEditing ? (
                        <input
                          type="date"
                          value={editedClient.birth_date || ''}
                          onChange={(e) => setEditedClient({ ...editedClient, birth_date: e.target.value })}
                          className="text-sm px-2 py-1 border border-gray-300 rounded focus:border-pt-green focus:outline-none"
                        />
                      ) : (
                        `Born: ${new Date(client.birth_date!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                      )}
                    </span>
                  )}
                  {isEditing && !editedClient.birth_date && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                      <input
                        type="date"
                        value={editedClient.birth_date || ''}
                        onChange={(e) => setEditedClient({ ...editedClient, birth_date: e.target.value })}
                        placeholder="Birthday"
                        className="text-sm px-2 py-1 border border-gray-300 rounded focus:border-pt-green focus:outline-none"
                      />
                    </span>
                  )}
                </div>
                <div className="space-y-2">
                  {isEditing ? (
                    <>
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        <input
                          type="email"
                          value={editedClient.email || ''}
                          onChange={(e) => setEditedClient({ ...editedClient, email: e.target.value })}
                          placeholder="Email address"
                          className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none text-sm"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <input
                          type="tel"
                          value={editedClient.phone || ''}
                          onChange={(e) => setEditedClient({ ...editedClient, phone: e.target.value })}
                          placeholder="Phone number"
                          className="flex-1 px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none text-sm"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      {client.email && (
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Mail className="w-4 h-4" />
                          <span className="text-sm">{client.email}</span>
                        </div>
                      )}
                      {client.phone && (
                        <div className="flex items-center space-x-2 text-gray-600">
                          <Phone className="w-4 h-4" />
                          <span className="text-sm">{client.phone}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-gradient-to-br from-pt-green to-pt-pale rounded-xl p-6 text-white">
                <div className="flex items-center space-x-2 mb-3">
                  <Calendar className="w-5 h-5" />
                  <h3 className="font-semibold">Next Session</h3>
                </div>
                <p className="text-lg font-medium">
                  {nextSession ? formatDateTime(nextSession.scheduled_start) : 'No upcoming sessions'}
                </p>
              </div>

              <div className="bg-gradient-to-br from-pt-coral to-orange-200 rounded-xl p-6 text-white">
                <div className="flex items-center space-x-2 mb-3">
                  <Clock className="w-5 h-5" />
                  <h3 className="font-semibold">Last Session</h3>
                </div>
                <p className="text-lg font-medium">
                  {lastSession ? formatDateTime(lastSession.scheduled_start) : 'No past sessions'}
                </p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-6">
              <div className="flex items-center space-x-2 mb-4">
                <Target className="w-5 h-5 text-pt-green" />
                <h3 className="font-bold text-pt-dark">Client Goal</h3>
              </div>
              {isEditing ? (
                <textarea
                  value={editedClient.goal || ''}
                  onChange={(e) => setEditedClient({ ...editedClient, goal: e.target.value })}
                  placeholder="Enter client's fitness goals..."
                  rows={4}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-pt-green focus:outline-none resize-none"
                />
              ) : (
                <p className="text-gray-600">
                  {client.goal || 'No goal specified yet.'}
                </p>
              )}
            </div>

            <div className="bg-gray-50 rounded-xl p-6 mb-8">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-5 h-5 text-pt-green" />
                <h3 className="font-bold text-pt-dark">Sessions</h3>
              </div>
              <p className="text-gray-600 text-sm">
                Total sessions: {sessions.length}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <button className="flex-1 bg-pt-green text-white px-6 py-3 rounded-lg font-semibold hover:bg-opacity-90 transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2">
                <CalendarPlus className="w-5 h-5" />
                <span>Schedule Session</span>
              </button>
              <button className="flex-1 bg-white border-2 border-pt-green text-pt-green px-6 py-3 rounded-lg font-semibold hover:bg-pt-green hover:text-white transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2">
                <BarChart3 className="w-5 h-5" />
                <span>View Progress</span>
              </button>
            </div>

            <div className="flex gap-3 pt-4 border-t border-gray-200">
              {!isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex items-center space-x-2 px-5 py-2.5 bg-pt-green text-white rounded-lg hover:bg-opacity-90 transition-all font-medium shadow-md hover:shadow-lg"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={loading}
                    className="flex items-center space-x-2 px-5 py-2.5 bg-red-500 text-white rounded-lg hover:bg-opacity-90 transition-all font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleSave}
                    disabled={loading || uploadingImage}
                    className="flex items-center space-x-2 px-5 py-2.5 bg-pt-green text-white rounded-lg hover:bg-opacity-90 transition-all font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save className="w-4 h-4" />
                    <span>{loading ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    disabled={loading || uploadingImage}
                    className="px-5 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
