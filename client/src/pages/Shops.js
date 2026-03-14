import React, { useState, useMemo } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Search, Filter, Star, Clock, MapPin, ChevronDown } from 'lucide-react';
import { shopAPI } from '../services/api';

const Shops = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCity, setSelectedCity] = useState(null);
  const [sortBy, setSortBy] = useState('name');
  const [showFilters, setShowFilters] = useState(false);

  const { data: shops, isLoading: shopsLoading } = useQuery(
    ['shops', { categoryId: selectedCategory, areaId: selectedCity, search: searchQuery }],
    () => shopAPI.getShops({ categoryId: selectedCategory, areaId: selectedCity, search: searchQuery }),
    { enabled: true }
  );

  const { data: categories } = useQuery('shopCategories', () => shopAPI.getShopCategories());
  const { data: cities } = useQuery('cities', () => shopAPI.getCities());

  const handleSearch = (e) => {
    e.preventDefault();
    // Search is handled by the query
  };

  const sortedShops = React.useMemo(() => {
    if (!shops?.data || !Array.isArray(shops.data)) return [];
    
    return [...shops.data].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'rating':
          return (b.averageRating || 0) - (a.averageRating || 0);
        case 'delivery':
          return a.deliveryFee - b.deliveryFee;
        case 'minOrder':
          return a.minimumCharge - b.minimumCharge;
        default:
          return 0;
      }
    });
  }, [shops, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Restaurants</h1>
              <p className="text-gray-600 mt-1">Discover the best food in your area</p>
            </div>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mt-4 md:mt-0">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search restaurants..."
                  className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-64">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">Filters</h3>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  <ChevronDown className={`h-5 w-5 transform transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                </button>
              </div>
              
              <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {/* Categories */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Categories</h4>
                  <div className="space-y-2">
                    {categories?.data && Array.isArray(categories.data) && categories.data.map((category) => (
                      <label key={category.id} className="flex items-center">
                        <input
                          type="radio"
                          name="category"
                          checked={selectedCategory === category.id}
                          onChange={() => setSelectedCategory(category.id === selectedCategory ? null : category.id)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                        />
                        <span className="ml-2 text-sm text-gray-700">{category.name}</span>
                        <span className="ml-auto text-xs text-gray-500">({category._count?.shops || 0})</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Cities */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Cities</h4>
                  <div className="space-y-2">
                    {cities?.data && Array.isArray(cities.data) && cities.data.map((city) => (
                      <details key={city.id} className="group">
                        <summary className="flex items-center cursor-pointer text-sm text-gray-700 hover:text-gray-900">
                          {city.name}
                          <span className="ml-auto text-xs text-gray-500">({city._count?.shops || 0})</span>
                        </summary>
                        <div className="ml-4 mt-2 space-y-1">
                          {city.areas && Array.isArray(city.areas) && city.areas.map((area) => (
                            <label key={area.id} className="flex items-center text-sm">
                              <input
                                type="radio"
                                name="area"
                                checked={selectedCity === area.id}
                                onChange={() => setSelectedCity(area.id === selectedCity ? null : area.id)}
                                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                              />
                              <span className="ml-2 text-gray-600">{area.name}</span>
                              <span className="ml-auto text-xs text-gray-500">({area._count?.shops || 0})</span>
                            </label>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                </div>

                {/* Clear Filters */}
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setSelectedCity(null);
                    setSearchQuery('');
                  }}
                  className="w-full text-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Sort Options */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-gray-700 mb-3 sm:mb-0">
                  {sortedShops.length} restaurants found
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-700">Sort by:</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="text-sm border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="name">Name</option>
                    <option value="rating">Rating</option>
                    <option value="delivery">Delivery Fee</option>
                    <option value="minOrder">Min. Order</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Shops Grid */}
            {shopsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-300 h-48 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            ) : sortedShops.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                  <Search className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
                <p className="text-gray-600">Try adjusting your filters or search terms</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedShops.map((shop) => (
                  <Link
                    key={shop.id}
                    to={`/shops/${shop.id}`}
                    className="group block"
                  >
                    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
                      <div className="relative">
                        <img
                          src={shop.image || '/api/placeholder/400/250'}
                          alt={shop.name}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {shop.discountPercent > 0 && (
                          <div className="absolute top-4 right-4 bg-red-500 text-white px-2 py-1 rounded-full text-sm font-semibold">
                            {shop.discountPercent}% OFF
                          </div>
                        )}
                        {!shop.isActive && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <span className="text-white font-semibold">Closed</span>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600">
                            {shop.name}
                          </h3>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{shop.category?.name}</p>
                        <p className="text-gray-500 text-xs mb-3 line-clamp-2">
                          {shop.address}, {shop.area?.name}, {shop.area?.city?.name}
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="ml-1 text-gray-700">4.5</span>
                            <span className="ml-1 text-gray-500">(20+)</span>
                          </div>
                          <div className="flex items-center text-gray-500">
                            <Clock className="h-4 w-4 mr-1" />
                            <span>30-45 min</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            Min: ${shop.minimumCharge}
                          </span>
                          <span className="text-gray-600">
                            Delivery: ${shop.deliveryFee}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shops;
