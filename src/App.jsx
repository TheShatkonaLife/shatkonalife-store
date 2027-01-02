import React, { useEffect, useMemo, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebase';
import { useAuth } from './contexts/AuthContext';
import { CartProvider, useCart } from './contexts/CartContext';

import StoreScreen from './pages/StoreScreen';
import CartScreen from './pages/CartScreen';
import AddressInputScreen from './pages/AddressInputScreen';
import OrderSummary from './pages/OrderSummary';
import OrdersScreen from './pages/OrdersScreen';
import RefundPolicyScreen from './pages/RefundPolicyScreen';

const USERS_COLLECTION = 'users';
const MAIN_APP_URL = 'https://app.shatkonalife.com';
export const STORE_API_URL = 'https://shatkonalife.onrender.com';

const resolveProfileName = (profile = {}, currentUser = null) => {
  const candidates = [
    profile?.name,
    profile?.userName,
    profile?.fullName,
    profile?.displayName,
    currentUser?.displayName,
  ];
  for (const val of candidates) {
    if (typeof val === 'string' && val.trim().length > 0) return val.trim();
  }
  return undefined;
};

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="page-shell">
          <div className="auth-card stack" style={{ maxWidth: 560 }}>
            <h2 className="brand-title">Screen failed to load</h2>
            <p className="brand-subtitle">
              {this.state.error?.message || 'Unexpected error.'}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => this.setState({ error: null })}
            >
              Retry
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function useResolvedProfile(user) {
  const [userProfile, setUserProfile] = useState(null);
  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setUserProfile(null);
      setProfileLoaded(true);
      return;
    }

    let cancelled = false;
    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) setProfileLoaded(true);
    }, 4000);

    setProfileLoaded(false);

    const unsub = onSnapshot(
      doc(db, USERS_COLLECTION, user.uid),
      (docSnap) => {
        if (cancelled) return;
        const data = docSnap.exists() ? docSnap.data() || {} : null;
        setUserProfile(data);
        setProfileLoaded(true);
      },
      (err) => {
        if (err?.code === 'permission-denied') {
          if (!cancelled) {
            setUserProfile(null);
            setProfileLoaded(true);
          }
          return;
        }
        console.error('Firestore users profile sync error:', err);
        if (!cancelled) setProfileLoaded(true);
      }
    );

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
      unsub();
    };
  }, [user]);

  return { userProfile, profileLoaded };
}

function ExternalLoginRedirect() {
  useEffect(() => {
    const returnTo = encodeURIComponent(window.location.href);
    window.location.href = `${MAIN_APP_URL}/login?returnTo=${returnTo}`;
  }, []);

  return <div className="page-shell">Redirecting to login...</div>;
}

function ProtectedRoute({ user, initializing, children }) {
  const effectiveUser = user || auth.currentUser;
  if (initializing && !effectiveUser) {
    return <div className="page-shell">Loading...</div>;
  }
  if (!effectiveUser) {
    return <ExternalLoginRedirect />;
  }
  return children;
}

export function StoreRouter({ authTimedOut }) {
  const { pathname } = useLocation();
  const { user, initializing } = useAuth();
  const { totalCartItems } = useCart();
  const { userProfile } = useResolvedProfile(user);
  const effectiveUser = user || auth.currentUser;
  const effectiveInitializing = initializing && !authTimedOut;

  const isStorefront = pathname === '/' || pathname === '/store';

  const routeParams = useMemo(() => {
    return {
      user: effectiveUser,
      userProfile,
      results: userProfile,
      lang: userProfile?.preferredLanguage || 'en',
      userName: resolveProfileName(userProfile, effectiveUser),
      userUid: effectiveUser?.uid,
      apiUrl: STORE_API_URL,
    };
  }, [effectiveUser, userProfile]);

  return (
    <div style={{ minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column' }}>
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '14px clamp(12px, 3vw, 24px)',
          borderBottom: '1px solid #e5e7eb',
          backgroundColor: '#fff',
        }}
      >
        <Link
          to="/"
          style={{ fontWeight: 700, textDecoration: 'none', color: '#111' }}
        >
          Shatkona Life Store
        </Link>
        <nav
          style={{
            display: 'flex',
            gap: '14px',
            alignItems: 'center',
            flexWrap: 'wrap',
          }}
        >
          <Link to="/cart">Cart ({totalCartItems})</Link>
          <Link to="/order-summary">Order Summary</Link>
          <Link to="/orders">Orders</Link>
          <a href={MAIN_APP_URL} style={{ fontWeight: 600 }}>
            Back to App
          </a>
        </nav>
      </header>

      <main
        style={{
          flex: 1,
          width: '100%',
          boxSizing: 'border-box',
          padding: isStorefront ? 0 : 'clamp(12px, 3vw, 24px)',
        }}
      >
        <Routes>
          <Route path="/" element={<StoreScreen {...routeParams} />} />
          <Route path="/store" element={<StoreScreen {...routeParams} />} />
          <Route
            path="/cart"
            element={
              <ProtectedRoute user={effectiveUser} initializing={effectiveInitializing}>
                <CartScreen {...routeParams} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/address"
            element={
              <ProtectedRoute user={effectiveUser} initializing={effectiveInitializing}>
                <AddressInputScreen {...routeParams} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/address-input"
            element={
              <ProtectedRoute user={effectiveUser} initializing={effectiveInitializing}>
                <AddressInputScreen {...routeParams} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute user={effectiveUser} initializing={effectiveInitializing}>
                <OrdersScreen {...routeParams} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/order-summary"
            element={
              <ProtectedRoute user={effectiveUser} initializing={effectiveInitializing}>
                <OrderSummary {...routeParams} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/summary"
            element={
              <ProtectedRoute user={effectiveUser} initializing={effectiveInitializing}>
                <OrderSummary {...routeParams} />
              </ProtectedRoute>
            }
          />
          <Route path="/refund-policy" element={<RefundPolicyScreen />} />
          <Route path="/login" element={<ExternalLoginRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {!isStorefront && (
        <footer
          style={{
            padding: '16px clamp(12px, 3vw, 24px)',
            borderTop: '1px solid #e5e7eb',
            textAlign: 'center',
            fontSize: '14px',
          }}
        >
          <Link to="/refund-policy">Refund &amp; Cancellation Policy</Link>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  const { initializing } = useAuth();
  const [authTimedOut, setAuthTimedOut] = useState(false);

  useEffect(() => {
    if (!initializing) return;
    const t = window.setTimeout(() => setAuthTimedOut(true), 3000);
    return () => window.clearTimeout(t);
  }, [initializing]);

  if (initializing && !authTimedOut) {
    return <div className="page-shell">Loading...</div>;
  }

  return (
    <CartProvider>
      <BrowserRouter>
        <RouteErrorBoundary>
          <StoreRouter authTimedOut={authTimedOut} />
        </RouteErrorBoundary>
      </BrowserRouter>
    </CartProvider>
  );
}
