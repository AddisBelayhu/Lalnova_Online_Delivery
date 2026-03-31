import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight, X, Star, Image as ImageIcon } from 'lucide-react';
import { shopAPI, uploadAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const EMPTY_MEAL = {
  name: '', description: '', price: '', discountValue: '0',
  preparationTime: '', foodCategoryId: '', menuCategoryId: '',
  isAvailable: true, isDeliverable: true, image: '',
};

function MealModal({ meal, shopId, onClose }) {
  const qc = useQueryClient();
  const isEdit = !!meal?.id;
  const [form, setForm] = useState(() => meal ? { 
    ...meal, 
    image: meal.image || '',
    foodCategoryId: meal.foodCategoryId ? String(meal.foodCategoryId) : '',
    menuCategoryId: meal.menuCategoryId ? String(meal.menuCategoryId) : '',
    price: meal.price ? String(meal.price) : '',
    discountValue: meal.discountValue != null ? String(meal.discountValue) : '0',
    preparationTime: meal.preparationTime ? String(meal.preparationTime) : '',
  } : EMPTY_MEAL);
  const [imagePreview, setImagePreview] = useState(meal?.image || '');

  const { data: mealsData } = useQuery(
    ['shopMeals', shopId],
    () => shopAPI.getShopMeals(shopId),
    { enabled: !!shopId }
  );

  // Derive unique food categories from existing meals
  const foodCategories = React.useMemo(() => {
    const cats = {};
    (mealsData?.data?.data || []).forEach(m => {
      if (m.foodCategory) cats[m.foodCategory.id] = m.foodCategory;
    });
    return Object.values(cats);
  }, [mealsData]);

  const menuCategories = React.useMemo(() => {
    const cats = {};
    (mealsData?.data?.data || []).forEach(m => {
      if (m.menuCategory) cats[m.menuCategory.id] = m.menuCategory;
    });
    return Object.values(cats);
  }, [mealsData]);

  const [imageUploading, setImageUploading] = useState(false);

  const handleImageFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    // Show local preview immediately
    const localUrl = URL.createObjectURL(file);
    setImagePreview(localUrl);
    // Upload to server
    setImageUploading(true);
    try {
      const res = await uploadAPI.uploadMealImage(file);
      const serverUrl = `http://localhost:5000${res.data.data.url}`;
      setForm(f => ({ ...f, image: serverUrl }));
      setImagePreview(serverUrl);
    } catch (err) {
      toast.error('Image upload failed');
      setImagePreview('');
      setForm(f => ({ ...f, image: '' }));
    } finally {
      setImageUploading(false);
    }
  };

  const save = useMutation(
    (data) => isEdit
      ? shopAPI.updateMeal(shopId, meal.id, data)
      : shopAPI.addMeal(shopId, data),
    {
      onSuccess: () => {
        toast.success(isEdit ? 'Meal updated' : 'Meal added');
        qc.invalidateQueries(['shopMeals', shopId]);
        onClose();
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to save'),
    }
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    save.mutate({
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      discountValue: parseFloat(form.discountValue || 0),
      preparationTime: parseInt(form.preparationTime),
      foodCategoryId: parseInt(form.foodCategoryId),
      menuCategoryId: parseInt(form.menuCategoryId),
      isAvailable: form.isAvailable,
      isDeliverable: form.isDeliverable,
      ...(form.image && { image: form.image }),
    });
  };

  const field = (label, key, type = 'text', required = true) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        required={required}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
      />
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">{isEdit ? 'Edit Meal' : 'Add New Meal'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {/* Image */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-2">Meal Image</label>
            {imagePreview && (
              <div className="relative mb-2 rounded-xl overflow-hidden h-36 bg-gray-100">
                <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => { setImagePreview(''); setForm(f => ({ ...f, image: '' })); }}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Paste image URL..."
                value={typeof form.image === 'string' && !form.image.startsWith('data:') ? form.image : ''}
                onChange={e => {
                  setForm(f => ({ ...f, image: e.target.value }));
                  setImagePreview(e.target.value);
                }}
                className="flex-1 text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
              />
              <label className={`flex items-center gap-1.5 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 cursor-pointer whitespace-nowrap ${imageUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                <ImageIcon className="h-4 w-4" />
                {imageUploading ? 'Uploading...' : 'Browse'}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageFile} disabled={imageUploading} />
              </label>
            </div>
          </div>

          {field('Meal Name', 'name')}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {field('Price ($)', 'price', 'number')}
            {field('Discount ($)', 'discountValue', 'number', false)}
          </div>
          {field('Preparation Time (min)', 'preparationTime', 'number')}

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Food Category</label>
            <select
              required
              value={form.foodCategoryId}
              onChange={e => setForm(f => ({ ...f, foodCategoryId: e.target.value }))}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">Select category</option>
              {foodCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Menu Category</label>
            <select
              required
              value={form.menuCategoryId}
              onChange={e => setForm(f => ({ ...f, menuCategoryId: e.target.value }))}
              className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              <option value="">Select category</option>
              {menuCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={e => setForm(f => ({ ...f, isAvailable: e.target.checked }))}
                className="rounded text-orange-500"
              />
              Available
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDeliverable}
                onChange={e => setForm(f => ({ ...f, isDeliverable: e.target.checked }))}
                className="rounded text-orange-500"
              />
              Deliverable
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={save.isLoading || imageUploading}
              className="flex-1 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              {imageUploading ? 'Uploading image...' : save.isLoading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Meal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Menu() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const shopId = user?.shopId;
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'add' | meal object
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: mealsData, isLoading } = useQuery(
    ['shopMeals', shopId],
    () => shopAPI.getShopMeals(shopId),
    { enabled: !!shopId }
  );

  const toggleAvailability = useMutation(
    ({ mealId, isAvailable }) => shopAPI.updateMeal(shopId, mealId, { isAvailable }),
    {
      onSuccess: () => qc.invalidateQueries(['shopMeals', shopId]),
      onError: () => toast.error('Failed to update'),
    }
  );

  const deleteMeal = useMutation(
    (mealId) => shopAPI.deleteMeal(shopId, mealId),
    {
      onSuccess: () => {
        toast.success('Meal deleted');
        qc.invalidateQueries(['shopMeals', shopId]);
        setDeleteTarget(null);
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete'),
    }
  );

  const meals = (mealsData?.data?.data || []).filter(m =>
    !search || m.name.toLowerCase().includes(search.toLowerCase())
  );

  // Group by food category
  const grouped = meals.reduce((acc, meal) => {
    const cat = meal.foodCategory?.name || 'Uncategorized';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(meal);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search meals..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        {can('menu.create') && (
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-medium rounded-xl hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add Meal
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-40 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : (
        Object.entries(grouped).map(([category, items]) => (
          <div key={category}>
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              {category} ({items.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map(meal => (
                <div
                  key={meal.id}
                  className={clsx(
                    'bg-white rounded-2xl border shadow-sm overflow-hidden',
                    !meal.isAvailable && 'opacity-60'
                  )}
                >
                  <div className="h-36 bg-gray-100 relative">
                    <img
                      src={meal.image || '/api/placeholder/300/150'}
                      alt={meal.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    {meal.discountValue > 0 && (
                      <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                        -${meal.discountValue}
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="font-semibold text-gray-900 text-sm">{meal.name}</h4>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        {meal.averageRating || 'New'}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-3 line-clamp-2">{meal.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-gray-900">
                          ${(meal.price - (meal.discountValue || 0)).toFixed(2)}
                        </span>
                        {meal.discountValue > 0 && (
                          <span className="ml-1.5 text-xs text-gray-400 line-through">${meal.price}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleAvailability.mutate({ mealId: meal.id, isAvailable: !meal.isAvailable })}
                          className="text-gray-400 hover:text-orange-500 transition-colors"
                          title={meal.isAvailable ? 'Mark unavailable' : 'Mark available'}
                        >
                          {meal.isAvailable
                            ? <ToggleRight className="h-5 w-5 text-green-500" />
                            : <ToggleLeft className="h-5 w-5" />
                          }
                        </button>
                        {can('menu.edit') && (
                          <button
                            onClick={() => setModal(meal)}
                            className="p-1.5 hover:bg-orange-50 rounded-lg text-gray-400 hover:text-orange-500 transition-colors"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                        )}
                        {can('menu.delete') && (
                          <button
                            onClick={() => setDeleteTarget(meal)}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition-colors"
                            title="Delete meal"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {!isLoading && meals.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">No meals found. Add your first meal!</p>
        </div>
      )}

      {modal && (
        <MealModal
          meal={modal === 'add' ? null : modal}
          shopId={shopId}
          onClose={() => setModal(null)}
        />
      )}

      {deleteTarget && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl">
            <h3 className="font-semibold text-gray-900 mb-2">Delete Meal?</h3>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMeal.mutate(deleteTarget.id)}
                disabled={deleteMeal.isLoading}
                className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 disabled:opacity-50"
              >
                {deleteMeal.isLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
