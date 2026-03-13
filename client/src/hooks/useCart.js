import { useLocalStorage } from './useLocalStorage';
import { useMemo } from 'react';
import toast from 'react-hot-toast';

// Intelligent cart management hook
export const useCart = () => {
  const [cart, setCart] = useLocalStorage('cart', {});

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  
  const cartCount = useMemo(() => 
    cartItems.reduce((total, item) => total + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(() => 
    cartItems.reduce((total, item) => {
      const price = item.price - (item.discountValue || 0);
      return total + (price * item.quantity);
    }, 0),
    [cartItems]
  );

  const shopId = useMemo(() => 
    cartItems.length > 0 ? cartItems[0].shopId : null,
    [cartItems]
  );

  const addToCart = (item) => {
    // Prevent mixing items from different shops
    if (shopId && item.shopId !== shopId) {
      toast.error('You can only order from one restaurant at a time. Clear your cart first.');
      return false;
    }

    setCart(prev => ({
      ...prev,
      [item.id]: {
        ...item,
        quantity: (prev[item.id]?.quantity || 0) + 1,
        addedAt: prev[item.id]?.addedAt || Date.now()
      }
    }));

    toast.success(`${item.name} added to cart`);
    return true;
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId].quantity > 1) {
        newCart[itemId].quantity -= 1;
      } else {
        delete newCart[itemId];
        toast.success('Item removed from cart');
      }
      return newCart;
    });
  };

  const removeFromCartCompletely = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      const itemName = newCart[itemId]?.name;
      delete newCart[itemId];
      toast.success(`${itemName} removed from cart`);
      return newCart;
    });
  };

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCartCompletely(itemId);
      return;
    }

    setCart(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        quantity
      }
    }));
  };

  const clearCart = () => {
    setCart({});
    toast.success('Cart cleared');
  };

  const isInCart = (itemId) => !!cart[itemId];

  const getItemQuantity = (itemId) => cart[itemId]?.quantity || 0;

  return {
    cart,
    cartItems,
    cartCount,
    cartTotal,
    shopId,
    addToCart,
    removeFromCart,
    removeFromCartCompletely,
    updateQuantity,
    clearCart,
    isInCart,
    getItemQuantity
  };
};
