import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Search, Star, Clock, MapPin, Store, ArrowRight, TrendingUp, Sparkles } from 'lucide-react';
import { shopAPI } from '../services/api';
import { analytics } from '../utils/analytics';
import { recommendationEngine } from '../utils/recommendations';
import { useDebounce } from '../hooks/useDebounce';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import { LoadingGrid, ShopCardSkeleton } from '../components/LoadingSkeleton';

const Home = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: shops, isLoading: shopsLoading } = useQuery(
    ['shops', { categoryId: selectedCategory }],
    () => shopAPI.getShops({ categoryId: selectedCategory }),
    { 
      enabled: true,
      staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    }
  );

  const { data: categories } = useQuery('shopCategories', () => shopAPI.getShopCategories(), {
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
  });

  // Track page view
  useEffect(() => {
    analytics.trackPageView('home');
  }, []);

  // Generate smart search suggestions
  useEffect(() => {
    if (debouncedSearch.trim().length > 2 && shops?.data && Array.isArray(shops.data)) {
      const suggestions = recommendationEngine.getSearchSuggestions(
        debouncedSearch,
        shops.data,
        []
      );
      setSearchSuggestions(suggestions);
      setShowSuggestions(true);
    } else {
      setSearchSuggestions([]);
      setShowSuggestions(false);
    }
  }, [debouncedSearch, shops]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      analytics.trackSearch(searchQuery, 0);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'shop') {
      navigate(`/shops/${suggestion.id}`);
    }
    setShowSuggestions(false);
    setSearchQuery('');
  };

  // Get intelligent recommendations
  const featuredShops = React.useMemo(() => {
    if (!shops?.data || !Array.isArray(shops.data)) return [];
    return recommendationEngine.getRecommendedShops(shops.data, 6);
  }, [shops]);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Delicious Food Delivered Fast
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-orange-50">
              Order from your favorite restaurants in Palestine
            </p>
            
            {/* Smart Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
              <div className="flex bg-white rounded-lg shadow-lg overflow-hidden">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchSuggestions.length > 0 && setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Search for food, restaurants..."
                  className="flex-1 px-6 py-4 text-gray-900 placeholder-gray-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-4 flex items-center transition-colors"
                >
                  <Search className="h-5 w-5 mr-2" />
                  Search
                </button>
              </div>

              {/* Smart Suggestions Dropdown */}
              {showSuggestions && searchSuggestions.length > 0 && (
                <div className="absolute top-full mt-2 w-full bg-white rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
                  <div className="p-2">
                    <div className="flex items-center gap-2 px-3 py-2 text-sm text-gray-500">
                      <Sparkles className="h-4 w-4" />
                      <span>Smart Suggestions</span>
                    </div>
                    {searchSuggestions.map((suggestion, index) => (
                      <button
                        key={`${suggestion.type}-${suggestion.id}-${index}`}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {suggestion.type === 'shop' ? (
                            <Store className="h-4 w-4 text-primary-600" />
                          ) : (
                            <Search className="h-4 w-4 text-gray-400" />
                          )}
                          <div>
                            <div className="font-medium text-gray-900">{suggestion.name}</div>
                            <div className="text-sm text-gray-500">
                              {suggestion.type === 'shop' ? suggestion.category : suggestion.shopName}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Clock className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Fast Delivery</h3>
              <p className="text-gray-600">Get your food delivered within 30-45 minutes</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Store className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Best Restaurants</h3>
              <p className="text-gray-600">Choose from hundreds of top-rated restaurants</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <MapPin className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Real-time Tracking</h3>
              <p className="text-gray-600">Track your order from kitchen to your doorstep</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {categories?.data && Array.isArray(categories.data) && categories.data.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id === selectedCategory ? null : category.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedCategory === category.id
                    ? 'border-primary-600 bg-primary-50 text-primary-600'
                    : 'border-gray-200 bg-white hover:border-primary-300'
                }`}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🍽️</div>
                  <div className="font-medium">{category.name}</div>
                  <div className="text-sm text-gray-500">{category._count?.shops || 0} places</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Personalized Recommendations */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-6 w-6 text-primary-600" />
                <h2 className="text-3xl font-bold">Recommended For You</h2>
              </div>
              <p className="text-gray-600">Personalized picks based on your preferences</p>
            </div>
            <Link
              to="/shops"
              className="text-primary-600 hover:text-primary-700 flex items-center"
            >
              View All
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>

          {shopsLoading ? (
            <LoadingGrid count={6} Component={ShopCardSkeleton} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredShops.map((shop) => {
                const deliveryTime = recommendationEngine.predictDeliveryTime(shop.id);
                
                return (
                  <Link
                    key={shop.id}
                    to={`/shops/${shop.id}`}
                    onClick={() => analytics.trackShopView(shop.id, shop.name)}
                    className="group block"
                  >
                    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-all duration-300">
                      <div className="relative">
                        <img
                          src={getOptimizedImageUrl(shop.image, 400)}
                          alt={shop.name}
                          loading="lazy"
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {shop.discountPercent > 0 && (
                          <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold shadow-lg">
                            {shop.discountPercent}% OFF
                          </div>
                        )}
                        {shop.score > 70 && (
                          <div className="absolute top-4 left-4 bg-primary-600 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                            <Sparkles className="h-3 w-3" />
                            Top Pick
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="text-lg font-semibold mb-2 group-hover:text-primary-600 transition-colors">
                          {shop.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-3">{shop.category.name}</p>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="ml-1 font-medium">4.5</span>
                          </div>
                          <div className="flex items-center text-gray-500">
                            <Clock className="h-4 w-4 mr-1" />
                            <span>{deliveryTime.min}-{deliveryTime.max} min</span>
                          </div>
                          <div className="text-gray-500">
                            ${shop.deliveryFee} delivery
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold">
                1
              </div>
              <h3 className="font-semibold mb-2">Browse Restaurants</h3>
              <p className="text-gray-600">Explore hundreds of restaurants and their menus</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold">
                2
              </div>
              <h3 className="font-semibold mb-2">Place Your Order</h3>
              <p className="text-gray-600">Select your favorite dishes and checkout</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold">
                3
              </div>
              <h3 className="font-semibold mb-2">Track Your Order</h3>
              <p className="text-gray-600">Follow your order in real-time from kitchen to door</p>
            </div>
            <div className="text-center">
              <div className="bg-primary-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold">
                4
              </div>
              <h3 className="font-semibold mb-2">Enjoy Your Meal</h3>
              <p className="text-gray-600">Receive your delicious food and enjoy!</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-500 to-red-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Order?</h2>
          <p className="text-xl mb-8 text-orange-50">
            Join thousands of satisfied customers enjoying delicious food delivery
          </p>
          <Link
            to="/register"
            className="bg-white text-orange-600 px-8 py-3 rounded-lg font-semibold hover:bg-orange-50 transition-colors shadow-lg"
          >
            Get Started Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
