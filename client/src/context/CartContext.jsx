import { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import api from '../services/api.js';
import { trackAddToCart, trackRemoveFromCart } from '../services/analytics.js';

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const exists = state.items.find(
        (i) => i._id === action.payload._id && i.variant === action.payload.variant
      );
      const addQty = action.payload.qty ?? action.payload.quantity ?? 1;
      if (exists) {
        return {
          ...state,
          items: state.items.map((i) =>
            i._id === action.payload._id && i.variant === action.payload.variant
              ? { ...i, quantity: i.quantity + addQty }
              : i
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: addQty }],
      };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(
          (i) => !(i._id === action.payload._id && i.variant === action.payload.variant)
        ),
      };
    case 'UPDATE_QTY':
      return {
        ...state,
        items: state.items.map((i) =>
          i._id === action.payload._id && i.variant === action.payload.variant
            ? { ...i, quantity: action.payload.qty }
            : i
        ),
      };
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const syncTimer = useRef(null);

  const analyticsDispatch = (action) => {
    if (action.type === 'ADD_ITEM' && action.payload) {
      trackAddToCart(action.payload, action.payload.qty || 1);
    }
    if (action.type === 'REMOVE_ITEM' && action.payload) {
      trackRemoveFromCart(action.payload, 1);
    }
  };

  const [state, baseDispatch] = useReducer(cartReducer, {
    items: (() => {
      try {
        return JSON.parse(typeof window !== 'undefined' ? localStorage.getItem('cart') || '[]' : '[]');
      } catch {
        return [];
      }
    })(),
  });

  const dispatch = (action) => {
    analyticsDispatch(action);
    baseDispatch(action);
  };

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(state.items));
  }, [state.items]);

  useEffect(() => {
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(() => {
      api.post('/api/cart/sync', { items: state.items })
        .catch(() => {});
    }, 2000);
    return () => { if (syncTimer.current) clearTimeout(syncTimer.current); };
  }, [state.items]);

  const subtotal   = state.items.reduce((acc, i) => acc + (Number(i.price) || 0) * (i.quantity || 0), 0);
  const totalItems = state.items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <CartContext.Provider value={{ ...state, dispatch, subtotal, totalItems }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
