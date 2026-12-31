import React, { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const LAST_ORDER_KEY = 'shatkona_last_order_summary';

function formatOrderDateTime(input) {
  let dateObj;

  if (!input) {
    dateObj = new Date();
  } else if (typeof input?.toDate === 'function') {
    dateObj = input.toDate();
  } else if (typeof input === 'object' && typeof input.seconds === 'number') {
    dateObj = new Date(input.seconds * 1000);
  } else {
    dateObj = new Date(input);
  }

  if (Number.isNaN(dateObj.getTime())) {
    dateObj = new Date();
  }

  const datePart = dateObj.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const timePart = dateObj.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return `${datePart} • ${timePart}`;
}

function readPersistedOrderSummary() {
  try {
    const raw = window.sessionStorage?.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.orderId ? parsed : null;
  } catch {
    return null;
  }
}

export function OrderSummary({ onClose }) {
  const location = useLocation();
  const navigate = useNavigate();

  const summaryData = useMemo(() => {
    const state = location.state || {};
    if (state.orderId) {
      try {
        window.sessionStorage?.setItem(LAST_ORDER_KEY, JSON.stringify(state));
      } catch {
        // ignore storage errors
      }
      return state;
    }
    return readPersistedOrderSummary() || {};
  }, [location.state]);

  const { orderId, paymentId, paymentMode, placedAt, shippingDetails, pricing } =
    summaryData;

  const handleBackToStore = () => {
    if (typeof onClose === 'function') {
      onClose();
    }
    navigate('/', { replace: true });
  };

  if (!orderId) {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Order Summary</h1>
        <div style={styles.card}>
          <p style={styles.emptyText}>
            No recent checkout summary found. You can view all your past and active
            orders in <strong>Orders</strong>.
          </p>
        </div>
        <button
          type="button"
          style={styles.button}
          onClick={() => navigate('/orders')}
        >
          View My Orders
        </button>
        <button
          type="button"
          style={styles.secondaryButton}
          onClick={handleBackToStore}
        >
          Back to Store
        </button>
      </div>
    );
  }

  const formattedTimestamp = formatOrderDateTime(placedAt);
  const resolvedPin = shippingDetails?.pincode || shippingDetails?.pinCode || '';
  const addressBody = [
    shippingDetails?.addressLine,
    shippingDetails?.landmark,
    shippingDetails?.city,
    shippingDetails?.state,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Order Summary</h1>
      <p style={styles.subtitle}>
        Your order has been placed and will be shipped shortly.
      </p>

      <div style={styles.card}>
        <div style={styles.label}>Order Placed On:</div>
        <div style={styles.value}>{formattedTimestamp}</div>

        <div style={styles.label}>Order ID:</div>
        <div style={styles.value}>{orderId}</div>

        <div style={styles.label}>Payment ID:</div>
        <div style={styles.value}>{paymentId || 'N/A'}</div>

        {paymentMode ? (
          <>
            <div style={styles.label}>Payment Mode:</div>
            <div style={styles.value}>{paymentMode}</div>
          </>
        ) : null}

        <div style={styles.label}>Shipping Address:</div>
        <div style={styles.value}>
          {shippingDetails?.name || ''}
          {shippingDetails?.name ? <br /> : null}
          {shippingDetails?.phone || ''}
          {shippingDetails?.phone ? <br /> : null}
          {addressBody}
          {resolvedPin ? ` - ${resolvedPin}` : ''}
        </div>

        {pricing?.total !== undefined ? (
          <>
            <div style={styles.label}>Total Amount:</div>
            <div style={styles.value}>₹{pricing.total}</div>
          </>
        ) : null}
      </div>

      <button type="button" style={styles.button} onClick={handleBackToStore}>
        Back to Store
      </button>

      <p style={styles.policyNote}>
        Need help or cancellation info?{' '}
        <Link to="/refund-policy" style={styles.policyLink}>
          Refund &amp; Cancellation Policy
        </Link>
      </p>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '70dvh',
    padding: 20,
    backgroundColor: '#f9f9f9',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    maxWidth: 640,
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  title: {
    fontSize: 24,
    fontWeight: 700,
    margin: '0 0 6px',
    textAlign: 'center',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#004d40',
    fontWeight: 600,
    textAlign: 'center',
    margin: '0 0 20px',
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
  },
  emptyText: {
    fontSize: 15,
    color: '#444',
    lineHeight: 1.5,
    margin: 0,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: 600,
    color: '#666',
    marginTop: 10,
  },
  value: {
    fontSize: 16,
    color: '#111',
    marginTop: 2,
    lineHeight: 1.45,
  },
  button: {
    backgroundColor: '#004d40',
    padding: 15,
    borderRadius: 8,
    border: 'none',
    color: '#fff',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    width: '100%',
    marginBottom: 10,
  },
  secondaryButton: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 8,
    border: '1px solid #004d40',
    color: '#004d40',
    fontSize: 15,
    fontWeight: 600,
    cursor: 'pointer',
    width: '100%',
  },
  policyNote: {
    marginTop: 12,
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
  },
  policyLink: {
    color: '#004d40',
    fontWeight: 600,
    textDecoration: 'underline',
  },
};

export default OrderSummary;
