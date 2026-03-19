import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useAuth } from '../context/AuthContext';
import { customerAPI } from '../services/api';
import { User, Heart, Star, MapPin, Phone, Mail, Edit2, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const SHOP_ID = 1;

export default function Profile() {
  const { user, updateUser } = useAuth();
  const qc = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState({});

  const { data: profileData, isLoading } = useQuery(
    'customerProfile',
    customerAPI.getProfile,
    {
      onSuccess: (res) => {
        const p = res?.data?.data;
        setForm({
          firstName: p?.firstName || '',
          lastName: p?.lastName || '',
          phone: p?.phone || '',
          mobile: p?.mobile || '',
          address: p?.address || '',
        });
      }
    }
  );

  const { data: favData } = useQuery('customerFavorites', customerAPI.getFavorites);
  const { data: reviewsData } = useQuery('customerReviews', customerAPI.getReviews);

  const updateProfile = useMutation(
    (data) => customerAPI.updateProfile(data),
    {
      onSuccess: () => {
        toast.success('Profile updated');
        qc.invalidateQueries('customerProfile');
        setEditMode(false);
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
    }
  );

  const removeFav = useMutation(
    (mealId) => customerAPI.removeFromFavorites(mealId),
    {
      onSuccess: () => {
        toast.success('Removed from favorites');
        qc.invalidateQueries('customerFavorites');
      }
    }
  );

  const profile = profileData?.data?.data;
  const favorites = favData?.data?.data || [];
  const reviews = reviewsData?.data?.data || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-10">
        <div className="max-w-4xl mx-auto px-4 flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-3xl font-bold">
            {user?.firstName?.[0]}{user?.lastName?.[0]}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h1>
            <p className="text-orange-100 text-sm mt-0.5">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-2xl p-1 shadow-sm mb-6 w-fit">
          {[
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'favorites', label: `Favorites (${favorites.length})`, icon: Heart },
            { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                activeTab === id
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow'
                  : 'text-gray-600 hover:text-orange-600'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Personal Information</h2>
              {!editMode ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="flex items-center gap-1.5 text-sm text-orange-600 hover:text-orange-700 font-medium"
                >
                  <Edit2 className="h-4 w-4" /> Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => updateProfile.mutate(form)}
                    disabled={updateProfile.isLoading}
                    className="flex items-center gap-1.5 text-sm bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1.5 rounded-lg"
                  >
                    <Check className="h-4 w-4" /> Save
                  </button>
                  <button
                    onClick={() => setEditMode(false)}
                    className="flex items-center gap-1.5 text-sm border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg"
                  >
                    <X className="h-4 w-4" /> Cancel
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { label: 'First Name', key: 'firstName', icon: User },
                { label: 'Last Name', key: 'lastName', icon: User },
                { label: 'Phone', key: 'phone', icon: Phone },
                { label: 'Mobile', key: 'mobile', icon: Phone },
                { label: 'Address', key: 'address', icon: MapPin },
              ].map(({ label, key, icon: Icon }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
                  {editMode ? (
                    <input
                      value={form[key] || ''}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                    />
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-gray-900">
                      <Icon className="h-4 w-4 text-gray-400" />
                      {profile?.[key] || <span className="text-gray-400">Not set</span>}
                    </div>
                  )}
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">Email</label>
                <div className="flex items-center gap-2 text-sm text-gray-900">
                  <Mail className="h-4 w-4 text-gray-400" />
                  {profile?.email}
                </div>
              </div>
              {profile?.area && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Area</label>
                  <div className="flex items-center gap-2 text-sm text-gray-900">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    {profile.area.name}, {profile.area.city?.name}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Favorites Tab */}
        {activeTab === 'favorites' && (
          <div>
            {favorites.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Heart className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No favorites yet. Order something delicious!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {favorites.map(fav => (
                  <div key={fav.meal?.id} className="bg-white rounded-2xl shadow-sm p-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                      <img
                        src={fav.meal?.image || 'https://via.placeholder.com/64'}
                        alt={fav.meal?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{fav.meal?.name}</h3>
                      <p className="text-sm text-gray-500">${fav.meal?.price?.toFixed(2)}</p>
                      <p className="text-xs text-orange-500 mt-0.5">Ordered {fav.orderedCount}×</p>
                    </div>
                    <button
                      onClick={() => removeFav.mutate(fav.meal?.id)}
                      className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div>
            {reviews.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <Star className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No reviews yet. Rate your delivered orders!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map(review => (
                  <div key={review.id} className="bg-white rounded-2xl shadow-sm p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                        <img
                          src={review.meal?.image || 'https://via.placeholder.com/48'}
                          alt={review.meal?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-900">{review.meal?.name}</h3>
                          <div className="flex items-center gap-0.5">
                            {[1,2,3,4,5].map(s => (
                              <Star
                                key={s}
                                className={`h-4 w-4 ${s <= review.rating ? 'text-yellow-400 fill-current' : 'text-gray-200'}`}
                              />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-gray-600">{review.comment}</p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
