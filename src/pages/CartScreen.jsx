import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';

export default function CartScreen({
  cart: cartProp,
  updateQuantity: updateQuantityProp,
  userData,
  onClose,
}) {
  const navigate = useNavigate();
  const cartCtx = useCart();

  const cart = Array.isArray(cartProp) ? cartProp : cartCtx.cart;
  const updateQuantity =
    typeof updateQuantityProp === 'function'
      ? updateQuantityProp
      : cartCtx.updateQuantity;

  const handleClose = () => {
    if (typeof onClose === 'function') {
      onClose();
      return;
    }
    navigate('/');
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.priceNum) || 0) * (Number(item.qty) || 1),
    0
  );

  const handleProceedToAddress = () => {
    if (typeof onClose === 'function') {
      onClose();
    }

    navigate('/address-input', {
      state: {
        cartSubtotal: subtotal,
        cartItems: cart,
        userData: userData
          ? {
              name: userData.name || '',
              email: userData.email || '',
              phone: userData.phone || '',
            }
          : undefined,
      },
    });
  };

  if (cart.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyIcon} aria-hidden="true">
          🧺
        </div>
        <p style={styles.emptyText}>Your shopping cart is currently empty.</p>
        <button type="button" style={styles.closeBtn} onClick={handleClose}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.screenHeaderRow}>
        <h1 style={styles.screenHeader}>Your Shopping Cart</h1>
        <button
          type="button"
          onClick={handleClose}
          style={styles.iconCloseBtn}
          aria-label="Close cart"
        >
          ✕
        </button>
      </div>

      <div style={styles.cartList}>
        {cart.map((item) => {
          const unitPrice = item.price || `₹${Number(item.priceNum) || 0}`;
          return (
            <div key={item.id} style={styles.cartItemRow}>
              <div style={styles.itemMeta}>
                <div style={styles.cartItemName}>{item.name}</div>
                <div style={styles.cartItemPrice}>
                  {unitPrice} x {item.qty}
                </div>
              </div>

              <div style={styles.qtyControlRow}>
                <button
                  type="button"
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(item.id, -1)}
                  aria-label={`Decrease quantity for ${item.name}`}
                >
                  −
                </button>
                <span style={styles.qtyText}>{item.qty}</span>
                <button
                  type="button"
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(item.id, 1)}
                  aria-label={`Increase quantity for ${item.name}`}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.cartTotalContainer}>
        <span style={styles.cartTotalLabel}>Items Subtotal:</span>
        <span style={styles.cartTotalAmount}>₹{subtotal}</span>
      </div>

      <button
        type="button"
        style={styles.razorpayBtn}
        onClick={handleProceedToAddress}
      >
        <span aria-hidden="true" style={{ marginRight: 8 }}>
          📍
        </span>
        <span>Proceed to Shipping Address</span>
      </button>
    </div>
  );
}

const styles = {
  container: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    border: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    maxWidth: 680,
    width: '100%',
    margin: '0 auto',
  },
  screenHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  screenHeader: {
    margin: 0,
    fontSize: 20,
    fontWeight: 900,
    color: '#0F172A',
  },
  iconCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  emptyContainer: {
    minHeight: '45dvh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    textAlign: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    border: '1px solid #E2E8F0',
  },
  emptyIcon: {
    fontSize: 48,
    color: '#CBD5E1',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: 600,
    marginTop: 12,
    marginBottom: 20,
  },
  closeBtn: {
    backgroundColor: '#1B4D3E',
    padding: '12px 20px',
    borderRadius: 12,
    border: 'none',
    color: '#FFF',
    fontWeight: 800,
    fontSize: 14,
    cursor: 'pointer',
  },
  cartList: {
    maxHeight: 360,
    marginBottom: 15,
    overflowY: 'auto',
  },
  cartItemRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 0',
    borderBottom: '1px solid #F1F5F9',
  },
  itemMeta: {
    flex: 1,
    marginRight: 10,
    minWidth: 0,
  },
  cartItemName: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: 800,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  cartItemPrice: {
    color: '#059669',
    fontSize: 13,
    fontWeight: 900,
    marginTop: 4,
  },
  qtyControlRow: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 4,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    backgroundColor: '#FFF',
    borderRadius: 6,
    border: 'none',
    color: '#1B4D3E',
    fontSize: 15,
    fontWeight: 800,
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
  },
  qtyText: {
    margin: '0 10px',
    fontSize: 13,
    fontWeight: 800,
    color: '#0F172A',
  },
  cartTotalContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: '15px 0',
    paddingTop: 15,
    borderTop: '1px solid #E2E8F0',
  },
  cartTotalLabel: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: 700,
  },
  cartTotalAmount: {
    color: '#0F172A',
    fontSize: 20,
    fontWeight: 900,
  },
  razorpayBtn: {
    width: '100%',
    backgroundColor: '#1B4D3E',
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '16px 0',
    borderRadius: 14,
    border: 'none',
    color: '#FFF',
    fontSize: 16,
    fontWeight: 900,
    cursor: 'pointer',
    boxShadow: '0 4px 8px rgba(27, 77, 62, 0.2)',
  },
};
