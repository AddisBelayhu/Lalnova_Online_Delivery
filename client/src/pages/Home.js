import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Search, Clock, MapPin, Phone, Star, Plus, Minus, ShoppingCart, ChevronRight, Heart } from 'lucide-react';
import { shopAPI, customerAPI } from '../services/api';
import { useCartContext } from '../context/CartContext';
import { useDebounce } from '../hooks/useDebounce';
import { useAuth } from '../context/AuthContext';

// The single shop ID — first shop in the system
const SHOP_ID = 1;

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const { cart, addToCart, removeFromCart, cartCount, cartTotal } = useCartContext();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [expandedDescriptions, setExpandedDescriptions] = useState({});
  const debouncedSearch = useDebounce(search, 300);

  const { data: shopData } = useQuery(
    ['shop', SHOP_ID],
    () => shopAPI.getShop(SHOP_ID),
    { staleTime: 10 * 60 * 1000 }
  );

  const { data: mealsData, isLoading } = useQuery(
    ['shopMeals', SHOP_ID],
    () => shopAPI.getShopMeals(SHOP_ID),
    { staleTime: 5 * 60 * 1000 }
  );

  const shop = shopData?.data?.data;
  const allMeals = mealsData?.data?.data || [];

  // Favorites — only fetch when logged in
  const { data: favsData } = useQuery(
    'customerFavorites',
    customerAPI.getFavorites,
    { enabled: !!user, staleTime: 2 * 60 * 1000 }
  );
  const favMealIds = new Set((favsData?.data?.data || []).map(f => f.meal?.id));

  const toggleFav = useMutation(
    (meal) => favMealIds.has(meal.id)
      ? customerAPI.removeFromFavorites(meal.id)
      : customerAPI.addToFavorites({ mealId: meal.id }),
    {
      onSuccess: () => qc.invalidateQueries('customerFavorites'),
    }
  );

  // Derive categories from meals
  const categories = React.useMemo(() => {
    const map = {};
    allMeals.forEach(m => {
      if (m.foodCategory) map[m.foodCategory.id] = m.foodCategory;
    });
    return Object.values(map);
  }, [allMeals]);

  // Filter meals
  const meals = React.useMemo(() => {
    return allMeals.filter(m => {
      const matchCat = !selectedCategory || m.foodCategoryId === selectedCategory;
      const matchSearch = !debouncedSearch || m.name.toLowerCase().includes(debouncedSearch.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [allMeals, selectedCategory, debouncedSearch]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero */}
      <section className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          {shop?.image && (
            <img src={shop.image} alt={shop?.name} className="w-24 h-24 rounded-2xl object-cover mx-auto mb-4 shadow-lg" />
          )}
          <h1 className="text-4xl md:text-5xl font-bold mb-3">{shop?.name || 'Our Restaurant'}</h1>
          <div className="flex items-center justify-center gap-6 text-sm text-orange-100 mb-8">
            {shop?.address && (
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{shop.address}</span>
            )}
            {shop?.openTime && (
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{shop.openTime} – {shop.closeTime}</span>
            )}
            {shop?.phone && (
              <span className="flex items-center gap-1"><Phone className="h-4 w-4" />{shop.phone}</span>
            )}
          </div>

          {/* Search */}
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search our menu..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-300 shadow-lg"
            />
          </div>
        </div>
      </section>

      {/* Info bar */}
      {shop && (
        <div className="bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-6 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-yellow-400 fill-current" /> 4.8 rating
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-orange-500" /> 30–45 min delivery
            </span>
            <span>Min. order: <strong>${shop.minimumCharge}</strong></span>
            <span>Delivery fee: <strong>${shop.deliveryFee}</strong></span>
            {shop.discountPercent > 0 && (
              <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">
                {shop.discountPercent}% off orders above ${shop.discountStartLimit}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Category pills */}
        {categories.length > 0 && (
          <div className="flex gap-2 flex-wrap mb-8">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                !selectedCategory
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300'
              }`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id === selectedCategory ? null : cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat.id
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                    : 'bg-white border border-gray-200 text-gray-600 hover:border-orange-300'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Meals grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl h-44 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : meals.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Search className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No items found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" style={{overflow: 'visible'}}>
            {meals.map(meal => {
              const price = meal.price - (meal.discountValue || 0);
              const qty = cart[meal.id]?.quantity || 0;
              return (
                <div key={meal.id} className="group bg-white rounded-2xl border border-gray-100 shadow-sm flex hover:shadow-lg transition-shadow relative" style={{overflow: 'visible'}}>
                  <div className="w-44 h-44 flex-shrink-0 self-center ml-4 rounded-xl bg-gray-100 shadow-sm cursor-pointer"
                    style={{
                      overflow: 'visible',
                      position: 'relative',
                      zIndex: 1,
                      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.18)'; e.currentTarget.style.zIndex = 30; e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.18)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.zIndex = 1; e.currentTarget.style.boxShadow = ''; }}
                  >
                    <img
                      src={meal.image || 'https://via.placeholder.com/160'}
                      alt={meal.name}
                      className="w-full h-full object-cover rounded-xl"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between mb-1.5">
                      <h3 className="font-bold text-gray-900 text-base">{meal.name}</h3>
                      <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                        {meal.discountValue > 0 && (
                          <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                            -{meal.discountValue}$
                          </span>
                        )}
                        {user && (
                          <button
                            onClick={() => toggleFav.mutate(meal)}
                            className="p-1 rounded-full hover:bg-red-50 transition-colors"
                          >
                            <Heart className={`h-4 w-4 ${favMealIds.has(meal.id) ? 'text-red-500 fill-current' : 'text-gray-300'}`} />
                          </button>
                        )}
                      </div>
                    </div>
                    {meal.description && (
                      <div className="mb-3">
                        <p className={`text-sm text-gray-500 ${expandedDescriptions[meal.id] ? '' : 'line-clamp-2'}`}>
                          {meal.description}
                        </p>
                        {meal.description.length > 80 && (
                          <button
                            onClick={() => setExpandedDescriptions(prev => ({ ...prev, [meal.id]: !prev[meal.id] }))}
                            className="text-xs text-orange-500 hover:text-orange-600 font-medium mt-0.5"
                          >
                            {expandedDescriptions[meal.id] ? 'Show less' : 'Read more'}
                          </button>
                        )}
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-400 mb-4">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{meal.preparationTime} min</span>
                      {meal.accumulativeRank > 0 && (
                        <span className="flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-yellow-400 fill-current" />
                          {meal.accumulativeRank.toFixed(1)}
                          {meal.rankCounter > 0 && <span className="text-gray-300">({meal.rankCounter})</span>}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-gray-900 text-lg">${price.toFixed(2)}</span>
                        {meal.discountValue > 0 && (
                          <span className="ml-2 text-sm text-gray-400 line-through">${meal.price}</span>
                        )}
                      </div>
                      {user ? (
                        qty > 0 ? (
                          <div className="flex items-center gap-2">
                            <button onClick={() => removeFromCart(meal.id)} className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-semibold text-sm w-5 text-center">{qty}</span>
                            <button onClick={() => addToCart({...meal, shopId: SHOP_ID})} className="w-7 h-7 rounded-full bg-orange-100 hover:bg-orange-200 text-orange-600 flex items-center justify-center">
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => addToCart({...meal, shopId: SHOP_ID})}
                            className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-medium px-3 py-1.5 rounded-xl hover:opacity-90"
                          >
                            <Plus className="h-3.5 w-3.5" /> Add
                          </button>
                        )
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating cart button — only for logged-in customers */}
      {cartCount > 0 && user && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[9999]">
          <button
            onClick={() => navigate('/cart')}
            className="flex items-center gap-3 bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3.5 rounded-2xl shadow-2xl hover:opacity-90 transition-opacity"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="font-semibold">{cartCount} item{cartCount > 1 ? 's' : ''}</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-lg text-sm font-bold">${cartTotal.toFixed(2)}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
