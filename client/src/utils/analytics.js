// Analytics and tracking utilities
class Analytics {
  constructor() {
    this.events = [];
  }

  // Track user behavior for personalization
  trackEvent(eventName, properties = {}) {
    const event = {
      name: eventName,
      properties,
      timestamp: Date.now(),
      sessionId: this.getSessionId()
    };

    this.events.push(event);
    this.saveToStorage();

    // Send to analytics service (implement as needed)
    console.log('Analytics Event:', event);
  }

  trackPageView(pageName) {
    this.trackEvent('page_view', { page: pageName });
  }

  trackShopView(shopId, shopName) {
    this.trackEvent('shop_view', { shopId, shopName });
  }

  trackMealView(mealId, mealName, shopId) {
    this.trackEvent('meal_view', { mealId, mealName, shopId });
  }

  trackAddToCart(mealId, mealName, price) {
    this.trackEvent('add_to_cart', { mealId, mealName, price });
  }

  trackSearch(query, resultsCount) {
    this.trackEvent('search', { query, resultsCount });
  }

  trackOrderPlaced(orderId, totalAmount, itemCount) {
    this.trackEvent('order_placed', { orderId, totalAmount, itemCount });
  }

  // Get user preferences based on behavior
  getUserPreferences() {
    const recentEvents = this.events.slice(-50);
    
    const shopViews = recentEvents
      .filter(e => e.name === 'shop_view')
      .map(e => e.properties.shopId);
    
    const mealViews = recentEvents
      .filter(e => e.name === 'meal_view')
      .map(e => e.properties.mealId);

    return {
      frequentShops: this.getMostFrequent(shopViews),
      frequentMeals: this.getMostFrequent(mealViews),
      lastSearches: recentEvents
        .filter(e => e.name === 'search')
        .map(e => e.properties.query)
        .slice(-5)
    };
  }

  getMostFrequent(arr) {
    const frequency = {};
    arr.forEach(item => {
      frequency[item] = (frequency[item] || 0) + 1;
    });
    
    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id]) => id);
  }

  getSessionId() {
    let sessionId = sessionStorage.getItem('sessionId');
    if (!sessionId) {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('sessionId', sessionId);
    }
    return sessionId;
  }

  saveToStorage() {
    try {
      localStorage.setItem('analytics_events', JSON.stringify(this.events.slice(-100)));
    } catch (error) {
      console.error('Failed to save analytics:', error);
    }
  }

  loadFromStorage() {
    try {
      const stored = localStorage.getItem('analytics_events');
      if (stored) {
        this.events = JSON.parse(stored);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  }
}

export const analytics = new Analytics();
analytics.loadFromStorage();
