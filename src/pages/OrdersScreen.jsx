import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../firebase';

function summarizeItems(items) {
  if (!Array.isArray(items) || items.length === 0) return 'Shatkona & Rodali Items';
  return items
    .map((i) => `${i?.name || 'Product'} (x${i?.qty || 1})`)
    .join(', ');
}

function getStatusTone(status) {
  switch (String(status || '').toLowerCase()) {
    case 'delivered':
      return { bg: '#D1FAE5', text: '#065F46' };
    case 'out for delivery':
    case 'in transit':
      return { bg: '#E0F2FE', text: '#0369A1' };
    case 'packed':
    case 'processing':
      return { bg: '#FEF3C7', text: '#B45309' };
    case 'return requested':
      return { bg: '#FEE2E2', text: '#991B1B' };
    default:
      return { bg: '#F1F5F9', text: '#475569' };
  }
}

function getStepIndex(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'delivered') return 3;
  if (s === 'out for delivery') return 2;
  if (s === 'in transit') return 1;
  return 0;
}

function formatTime(value) {
  if (!value) return '';
  try {
    const dateObj =
      typeof value?.toDate === 'function'
        ? value.toDate()
        : typeof value?.seconds === 'number'
          ? new Date(value.seconds * 1000)
          : new Date(value);
    if (Number.isNaN(dateObj.getTime())) return String(value);
    return dateObj.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(value);
  }
}

export default function OrdersScreen({
  orders: ordersProp,
  onRequestReturn,
  onReorder,
  onClose,
}) {
  const navigate = useNavigate();
  const [firestoreOrders, setFirestoreOrders] = useState([]);
  const [loading, setLoading] = useState(!Array.isArray(ordersProp));
  const [selectedOrderForTracking, setSelectedOrderForTracking] = useState(null);

  const hasControlledOrders = Array.isArray(ordersProp);
  const orders = hasControlledOrders ? ordersProp : firestoreOrders;

  const handleBackToStore = () => {
    if (typeof onClose === 'function') {
      onClose();
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/store');
    }
  };

  useEffect(() => {
    if (hasControlledOrders) {
      setLoading(false);
      return undefined;
    }

    let unsubSnapshot = null;
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (unsubSnapshot) {
        unsubSnapshot();
        unsubSnapshot = null;
      }

      if (!user?.uid) {
        setFirestoreOrders([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
      unsubSnapshot = onSnapshot(
        q,
        (snap) => {
          const fetchedOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          fetchedOrders.sort(
            (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
          );
          setFirestoreOrders(fetchedOrders);
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching orders:', error);
          setLoading(false);
        }
      );
    });

    return () => {
      if (unsubSnapshot) unsubSnapshot();
      unsubAuth();
    };
  }, [hasControlledOrders]);

  const handleReorderClick = (ord) => {
    if (typeof onReorder === 'function') {
      onReorder(ord);
      return;
    }
    navigate('/store', { state: { reorderOrderId: ord.orderId || ord.id } });
  };

  const handleReturnClick = (orderId) => {
    if (typeof onRequestReturn === 'function') {
      onRequestReturn(orderId);
    }
  };

  if (loading) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.spinner} aria-hidden="true" />
        <p style={styles.emptyText}>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.screenHeaderRow}>
        <div style={styles.headerLeftGroup}>
          <button
            type="button"
            onClick={handleBackToStore}
            style={styles.headerBackBtn}
            aria-label="Back to Store"
          >
            ←
          </button>
          <h2 style={styles.screenHeader}>My Orders</h2>
        </div>

        <button
          type="button"
          onClick={handleBackToStore}
          style={styles.headerRightCloseBtn}
          aria-label="Close Orders"
        >
          ✕
        </button>
      </div>

      {orders.length === 0 ? (
        <div style={styles.emptyContainer}>
          <div style={styles.emptyIcon} aria-hidden="true">
            🧾
          </div>
          <p style={styles.emptyText}>No past orders or active shipments found.</p>
          <button type="button" style={styles.closeBtn} onClick={handleBackToStore}>
            Back to Store
          </button>
        </div>
      ) : (
        <div style={styles.listWrap}>
          {orders.map((ord, idx) => {
            const fulfillment = ord.fulfillment || {};
            const shippingAddress = ord.shippingAddress || {};
            const courier = fulfillment.courierPartner || 'Processing Partner';
            const awb = fulfillment.awbNumber || 'Generating AWB...';
            const status = fulfillment.currentStatus || ord.status || 'Processing';
            const timeline = Array.isArray(fulfillment.timeline) ? fulfillment.timeline : [];
            const tone = getStatusTone(status);
            const itemsSummary = ord.itemsName || summarizeItems(ord.items);
            const totalDisplay =
              ord.total || `₹${ord.pricing?.total ?? ord.amount ?? 0}`;
            const orderKey = ord.orderId || ord.id || `ORD_${idx}`;

            return (
              <div key={ord.id || orderKey} style={styles.orderCard}>
                <div style={styles.orderHeaderRow}>
                  <strong style={styles.orderIdText}>{orderKey}</strong>
                  <span
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: tone.bg,
                      color: tone.text,
                    }}
                  >
                    {status}
                  </span>
                </div>

                <p style={styles.orderItemsText}>{itemsSummary}</p>

                <div style={styles.logisticsBox}>
                  <div style={styles.logisticsRow}>
                    <span style={styles.logisticsLabel}>
                      📦 Courier: <strong style={styles.logisticsVal}>{courier}</strong>
                    </span>
                  </div>
                  <div style={styles.logisticsRow}>
                    <span style={styles.logisticsLabel}>
                      🔖 AWB / Waybill: <strong style={styles.logisticsVal}>{awb}</strong>
                    </span>
                  </div>
                  {shippingAddress.pincode ? (
                    <div style={styles.logisticsRow}>
                      <span style={styles.logisticsLabel}>
                        📍 Destination PIN:{' '}
                        <strong style={styles.logisticsVal}>
                          {shippingAddress.pincode} ({shippingAddress.city || 'Assam'})
                        </strong>
                      </span>
                    </div>
                  ) : null}
                </div>

                {timeline.length > 0 ? (
                  <div style={styles.timelinePreviewContainer}>
                    <div style={styles.timelinePreviewTitle}>Latest Shipment Update:</div>
                    <div style={styles.timelineItem}>
                      <span style={styles.timelineDot} />
                      <span style={styles.timelineText}>
                        {timeline[timeline.length - 1].status} •{' '}
                        {formatTime(timeline[timeline.length - 1].time)}
                      </span>
                    </div>
                  </div>
                ) : null}

                <div style={styles.orderFooterRow}>
                  <span style={styles.orderDateText}>
                    Total: <strong style={styles.orderTotal}>{totalDisplay}</strong>
                  </span>

                  <div style={styles.actionGroup}>
                    <button
                      type="button"
                      style={styles.trackDetailsBtn}
                      onClick={() => setSelectedOrderForTracking(ord)}
                    >
                      Live Map &amp; Stepper
                    </button>

                    <button
                      type="button"
                      style={styles.orderActionBtn}
                      onClick={() => handleReorderClick(ord)}
                    >
                      Reorder
                    </button>

                    {typeof onRequestReturn === 'function' &&
                    String(status).toLowerCase() === 'delivered' ? (
                      <button
                        type="button"
                        style={styles.returnBtn}
                        onClick={() => handleReturnClick(orderKey)}
                      >
                        Return
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedOrderForTracking ? (
        <div
          style={styles.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Shipment tracking"
        >
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <strong style={styles.modalTitle}>
                Shipment Tracking:{' '}
                {selectedOrderForTracking.orderId || selectedOrderForTracking.id || ''}
              </strong>
              <button
                type="button"
                style={styles.iconCloseBtn}
                onClick={() => setSelectedOrderForTracking(null)}
                aria-label="Close tracking"
              >
                ✕
              </button>
            </div>

            <div style={styles.stepperContainer}>
              {['Packed', 'In Transit', 'Out for Delivery', 'Delivered'].map(
                (step, sIdx) => {
                  const currentStatus =
                    selectedOrderForTracking.fulfillment?.currentStatus ||
                    selectedOrderForTracking.status ||
                    'Packed';
                  const isCompleted = getStepIndex(currentStatus) >= sIdx;
                  return (
                    <div key={step} style={styles.stepItem}>
                      <div
                        style={{
                          ...styles.stepCircle,
                          ...(isCompleted ? styles.stepCircleActive : null),
                        }}
                      >
                        {isCompleted ? '✓' : '•'}
                      </div>
                      <span
                        style={{
                          ...styles.stepText,
                          ...(isCompleted ? styles.stepTextActive : null),
                        }}
                      >
                        {step}
                      </span>
                    </div>
                  );
                }
              )}
            </div>

            <div style={styles.timelineTitle}>Courier Event Log:</div>
            <div style={styles.eventLogScroll}>
              {(selectedOrderForTracking.fulfillment?.timeline || []).length === 0 ? (
                <p style={styles.emptyLogText}>
                  No detailed courier checkpoints recorded yet.
                </p>
              ) : (
                (selectedOrderForTracking.fulfillment?.timeline || []).map(
                  (event, eIdx) => (
                    <div key={eIdx} style={styles.fullTimelineItem}>
                      <span style={styles.fullTimelineDot} />
                      <div>
                        <div style={styles.fullTimelineStatus}>{event.status}</div>
                        <div style={styles.fullTimelineTime}>
                          {formatTime(event.time)}
                        </div>
                      </div>
                    </div>
                  )
                )
              )}
            </div>

            <button
              type="button"
              style={styles.closeModalBtn}
              onClick={() => setSelectedOrderForTracking(null)}
            >
              Close Tracking
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const styles = {
  container: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    border: '1px solid #E2E8F0',
    boxSizing: 'border-box',
  },
  screenHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    minHeight: 36,
  },
  headerLeftGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    minWidth: 0,
  },
  headerBackBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    border: '1px solid #E2E8F0',
    color: '#0F172A',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    flexShrink: 0,
  },
  headerRightCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    flexShrink: 0,
  },
  iconCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
    color: '#0F172A',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
  },
  screenHeader: {
    margin: 0,
    fontSize: 18,
    fontWeight: 900,
    color: '#0F172A',
  },
  emptyContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 36,
    textAlign: 'center',
    backgroundColor: '#FFF',
    borderRadius: 20,
    border: '1px solid #E2E8F0',
  },
  spinner: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: '3px solid #E2E8F0',
    borderTopColor: '#1B4D3E',
  },
  emptyIcon: { fontSize: 40, color: '#CBD5E1' },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: 600,
    marginTop: 12,
    marginBottom: 18,
  },
  closeBtn: {
    backgroundColor: '#1B4D3E',
    padding: '11px 20px',
    borderRadius: 12,
    border: 'none',
    color: '#FFF',
    fontWeight: 800,
    fontSize: 14,
    cursor: 'pointer',
  },
  listWrap: { display: 'flex', flexDirection: 'column', gap: 14 },
  orderCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 16,
    border: '1px solid #E2E8F0',
  },
  orderHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  orderIdText: { color: '#0F172A', fontSize: 14, fontWeight: 900 },
  statusBadge: {
    padding: '3px 8px',
    borderRadius: 6,
    fontSize: 10,
    fontWeight: 800,
    textTransform: 'uppercase',
  },
  orderItemsText: {
    margin: '0 0 10px',
    color: '#334155',
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.4,
  },
  logisticsBox: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    border: '1px solid #E2E8F0',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  logisticsRow: { display: 'flex', alignItems: 'center' },
  logisticsLabel: { color: '#64748B', fontSize: 12, fontWeight: 600 },
  logisticsVal: { color: '#0F172A', fontWeight: 800 },
  timelinePreviewContainer: {
    backgroundColor: '#F1F5F9',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  timelinePreviewTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: '#64748B',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  timelineItem: { display: 'flex', alignItems: 'center', gap: 6 },
  timelineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#059669',
    flexShrink: 0,
  },
  timelineText: { color: '#0F172A', fontSize: 11, fontWeight: 700 },
  orderFooterRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 10,
    borderTop: '1px solid #E2E8F0',
  },
  orderDateText: { color: '#64748B', fontSize: 12, fontWeight: 600 },
  orderTotal: { fontWeight: 900, color: '#059669' },
  actionGroup: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  trackDetailsBtn: {
    backgroundColor: '#1B4D3E',
    color: '#FFF',
    border: 'none',
    padding: '6px 10px',
    borderRadius: 8,
    fontSize: 11,
    fontWeight: 800,
    cursor: 'pointer',
  },
  orderActionBtn: {
    backgroundColor: '#E2E8F0',
    color: '#0F172A',
    border: 'none',
    padding: '6px 10px',
    borderRadius: 8,
    fontSize: 11,
    fontWeight: 800,
    cursor: 'pointer',
  },
  returnBtn: {
    backgroundColor: '#FEE2E2',
    color: '#991B1B',
    border: '1px solid #FCA5A5',
    padding: '6px 10px',
    borderRadius: 8,
    fontSize: 11,
    fontWeight: 800,
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-end',
    zIndex: 70,
  },
  modalContent: {
    width: '100%',
    maxWidth: 640,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    boxSizing: 'border-box',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  modalTitle: { fontSize: 16, fontWeight: 900, color: '#0F172A' },
  stepperContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    margin: '14px 0 18px',
    padding: '0 6px',
  },
  stepItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E2E8F0',
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: 800,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: { backgroundColor: '#059669', color: '#FFF' },
  stepText: { fontSize: 10, fontWeight: 600, color: '#94A3B8' },
  stepTextActive: { color: '#0F172A', fontWeight: 800 },
  timelineTitle: {
    fontSize: 12,
    fontWeight: 800,
    color: '#475569',
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  eventLogScroll: {
    maxHeight: 220,
    overflowY: 'auto',
    paddingLeft: 8,
  },
  emptyLogText: { color: '#64748B', fontSize: 12, margin: 0 },
  fullTimelineItem: {
    position: 'relative',
    display: 'flex',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
    borderLeft: '2px solid #059669',
    paddingLeft: 12,
  },
  fullTimelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#059669',
    marginTop: 4,
    marginLeft: -17,
    flexShrink: 0,
  },
  fullTimelineStatus: { color: '#0F172A', fontSize: 13, fontWeight: 800 },
  fullTimelineTime: { color: '#64748B', fontSize: 11, fontWeight: 600, marginTop: 2 },
  closeModalBtn: {
    width: '100%',
    backgroundColor: '#F1F5F9',
    color: '#0F172A',
    border: 'none',
    padding: '12px 0',
    borderRadius: 10,
    fontWeight: 800,
    fontSize: 14,
    cursor: 'pointer',
    marginTop: 14,
  },
};
