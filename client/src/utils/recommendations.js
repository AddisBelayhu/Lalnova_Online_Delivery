import { analytics } from './analytics';

// Intelligent recommendation engine
export class RecommendationEngine {
  constructor() {
    this.preferences = analytics.getUserPreferences();
  }

  // Get personalized shop recommendations
  getRecommendedShops(allShops, limit = 6) {
    if (!allShops || !Array.isArray(allShops) || allShops.length === 0) return [];

    const { frequentShops } = this.preferences;
    const scored = allShops.map(shop => ({
      ...shop,
      score: this.calculateShopScore(shop, frequentShops)
    }));

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  calculateShopScore(shop, frequentShops) {
    let score = 0;

    // Boost frequently viewed shops
    if (frequentShops.includes(shop.id)) {
      score += 50;
    }

    // Boost shops with discounts
    if (shop.discountPercent > 0) {
      score += shop.discountPercent * 2;
    }

    // Boost highly rated shops (if rating available)
    if (shop.rating) {
      score += shop.rating * 10;
    }

    // Boost shops with lower delivery fees
    score += (10 - Math.min(shop.deliveryFee, 10)) * 2;

    // Add some randomness for variety
    score += Math.random() * 10;

    return score;
  }

  // Get smart search suggestions
  getSearchSuggestions(query, shops, meals) {
    const suggestions = [];
    const lowerQuery = query.toLowerCase();

    // Shop suggestions
    if (shops && Array.isArray(shops)) {
      shops.forEach(shop => {
        if (shop.name && shop.name.toLowerCase().includes(lowerQuery)) {
          suggestions.push({
            type: 'shop',
            id: shop.id,
            name: shop.name,
            category: shop.category?.name || 'Restaurant'
          });
        }
      });
    }

    // Meal suggestions
    if (meals && Array.isArray(meals)) {
      meals.forEach(meal => {
        if (meal.name && meal.name.toLowerCase().includes(lowerQuery)) {
          suggestions.push({
            type: 'meal',
            id: meal.id,
            name: meal.name,
            shopName: meal.shop?.name || 'Restaurant'
          });
        }
      });
    }

    return suggestions.slice(0, 8);
  }

  // Predict order time based on historical data
  predictDeliveryTime(shopId, currentTime = new Date()) {
    const hour = currentTime.getHours();
    const dayOfWeek = currentTime.getDay();

    // Peak hours (lunch and dinner)
    const isPeakHour = (hour >= 12 && hour <= 14) || (hour >= 18 && hour <= 21);
    
    // Weekend
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    let baseTime = 30; // Base delivery time in minutes

    if (isPeakHour) baseTime += 15;
    if (isWeekend) baseTime += 10;

    return {
      min: baseTime,
      max: baseTime + 15,
      estimated: baseTime + 7
    };
  }

  // Smart meal bundling suggestions
  getSuggestedBundles(currentMeal, allMeals) {
    if (!currentMeal || !allMeals) return [];

    // Find complementary items from the same shop
    const complementary = allMeals.filter(meal => 
      meal.shopId === currentMeal.shopId &&
      meal.id !== currentMeal.id &&
      this.areComplementary(currentMeal, meal)
    );

    return complementary.slice(0, 3);
  }

  areComplementary(meal1, meal2) {
    const mainDishes = ['burger', 'pizza', 'shawarma', 'sandwich'];
    const sides = ['fries', 'salad', 'soup'];
    const drinks = ['drink', 'juice', 'soda', 'water'];

    const meal1Lower = meal1.name.toLowerCase();
    const meal2Lower = meal2.name.toLowerCase();

    const meal1IsMain = mainDishes.some(d => meal1Lower.includes(d));
    const meal2IsSide = sides.some(s => meal2Lower.includes(s));
    const meal2IsDrink = drinks.some(d => meal2Lower.includes(d));

    return meal1IsMain && (meal2IsSide || meal2IsDrink);
  }
}

export const recommendationEngine = new RecommendationEngine();
