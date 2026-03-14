import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Star, 
  Clock, 
  MapPin, 
  Phone, 
  Heart, 
  ShoppingCart, 
  Plus, 
  Minus,
  Filter,
  Search
} from 'lucide-react';
import { shopAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ShopDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({});
  const [showCart, setShowCart] = useState(false);

  const { data: shop, isLoading: shopLoading } = useQuery(
    ['shop', id],
    () => shopAPI.getShop(id),
    { enabled: !!id }
  );

  const { data: meals, isLoading: mealsLoading } = useQuery(
    ['shopMeals', id, { categoryId: selectedCategory }],
    () => shopAPI.getShopMeals(id, { categoryId: selectedCategory }),
    { enabled: !!id }
  );

  const addToCart = (meal) => {
    setCart(prev => ({
      ...prev,
      [meal.id]: {
        ...meal,
        quantity: (prev[meal.id]?.quantity || 0) + 1
      }
    }));
  };

  const removeFromCart = (mealId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[mealId].quantity > 1) {
        newCart[mealId].quantity -= 1;
      } else {
        delete newCart[mealId];
      }
      return newCart;
    });
  };

  const getCartItems = () => Object.values(cart);
  const getCartTotal = () => {
    return getCartItems().reduce((total, item) => {
      const price = item.price - (item.discountValue || 0);
      return total + (price * item.quantity);
    }, 0);
  };
  const getCartCount = () => {
    return getCartItems().reduce((total, item) => total + item.quantity, 0);
  };

  const filteredMeals = meals?.data?.filter(meal => 
    meal.isAvailable && 
    (selectedCategory ? meal.foodCategoryId === selectedCategory : true) &&
    (searchQuery ? meal.name.toLowerCase().includes(searchQuery.toLowerCase()) : true)
  ) || [];

  const foodCategories = meals?.data?.reduce((acc, meal) => {
    if (!acc.find(cat => cat.id === meal.foodCategory.id)) {
      acc.push(meal.foodCategory);
    }
    return acc;
  }, []) || [];

  if (shopLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse">
          <div className="h-64 bg-gray-300"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="h-8 bg-gray-300 rounded mb-4 w-1/3"></div>
            <div className="h-4 bg-gray-300 rounded mb-8 w-2/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-sm p-4">
                  <div className="h-32 bg-gray-300 rounded mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!shop?.data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Restaurant not found</h2>
          <Link to="/shops" className="text-primary-600 hover:text-primary-700">
            Back to restaurants
          </Link>
        </div>
      </div>
    );
  }

  const shopData = shop.data;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="relative">
        <div className="h-64 bg-gray-300 relative">
          <img
            src={shopData.image || '/api/placeholder/1200/400'}
            alt={shopData.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
          <div className="absolute bottom-0 left-0 right-0 text-white p-8">
            <div className="max-w-7xl mx-auto">
              <h1 className="text-3xl font-bold mb-2">{shopData.name}</h1>
              <p className="text-lg opacity-90">{shopData.category?.name}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Shop Info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Restaurant Info</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span>{shopData.address}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      <span>{shopData.phone}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{shopData.openTime} - {shopData.closeTime}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Min. Order</span>
                    <span className="font-semibold">${shopData.minimumCharge}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm mt-2">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="font-semibold">${shopData.deliveryFee}</span>
                  </div>
                  {shopData.discountPercent > 0 && (
                    <div className="mt-2 bg-red-50 text-red-600 text-sm p-2 rounded">
                      {shopData.discountPercent}% off orders above ${shopData.discountStartLimit}
                    </div>
                  )}
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 fill-current" />
                    <span className="ml-1 font-semibold">4.5</span>
                    <span className="ml-1 text-gray-600">(20+ reviews)</span>
                  </div>
                </div>

                {/* Services */}
                {shopData.services && shopData.services.length > 0 && (
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-gray-900 mb-2">Services</h4>
                    <div className="flex flex-wrap gap-2">
                      {shopData.services.map(service => (
                        <span
                          key={service.service.id}
                          className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
                        >
                          {service.service.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Menu */}
          <div className="lg:col-span-3">
            {/* Search and Filter */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search menu items..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={selectedCategory || ''}
                    onChange={(e) => setSelectedCategory(e.target.value ? parseInt(e.target.value) : null)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="">All Categories</option>
                    {foodCategories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            {mealsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                      <div className="h-32 bg-gray-300 rounded mb-4"></div>
                      <div className="h-4 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredMeals.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                  <Search className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
                <p className="text-gray-600">Try adjusting your search or filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredMeals.map((meal) => {
                  const cartItem = cart[meal.id];
                  const price = meal.price - (meal.discountValue || 0);
                  
                  return (
                    <div key={meal.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                      <div className="flex">
                        <div className="w-32 h-32 flex-shrink-0">
                          <img
                            src={meal.image || '/api/placeholder/150/150'}
                            alt={meal.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-gray-900">{meal.name}</h3>
                            {meal.discountValue > 0 && (
                              <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded">
                                -${meal.discountValue}
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
                            {meal.description}
                          </p>
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="ml-1 text-sm text-gray-600">
                                {meal.averageRating || 'New'}
                              </span>
                            </div>
                            <div className="flex items-center text-gray-500">
                              <Clock className="h-4 w-4 mr-1" />
                              <span className="text-sm">{meal.preparationTime} min</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-lg font-bold text-gray-900">${price}</span>
                              {meal.discountValue > 0 && (
                                <span className="ml-2 text-sm text-gray-500 line-through">
                                  ${meal.price}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {cartItem ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => removeFromCart(meal.id)}
                                    className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="font-medium w-8 text-center">
                                    {cartItem.quantity}
                                  </span>
                                  <button
                                    onClick={() => addToCart(meal)}
                                    className="p-1 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => addToCart(meal)}
                                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Cart */}
      {getCartCount() > 0 && (
        <div className="fixed bottom-4 right-4 z-50">
          <button
            onClick={() => setShowCart(!showCart)}
            className="bg-primary-600 text-white rounded-full p-4 shadow-lg hover:bg-primary-700 relative"
          >
            <ShoppingCart className="h-6 w-6" />
            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
              {getCartCount()}
            </span>
          </button>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[80vh] overflow-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Your Cart</h3>
                <button
                  onClick={() => setShowCart(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4 mb-6">
                {getCartItems().map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <p className="text-sm text-gray-600">
                        ${(item.price - (item.discountValue || 0))} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-medium w-8 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => addToCart(item)}
                        className="p-1 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold">Total:</span>
                  <span className="text-xl font-bold">${getCartTotal()}</span>
                </div>
                {user ? (
                  <Link
                    to="/cart"
                    className="block w-full bg-primary-600 text-white text-center py-3 rounded-lg hover:bg-primary-700"
                    onClick={() => setShowCart(false)}
                  >
                    Proceed to Checkout
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="block w-full bg-primary-600 text-white text-center py-3 rounded-lg hover:bg-primary-700"
                    onClick={() => setShowCart(false)}
                  >
                    Login to Order
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShopDetail;
