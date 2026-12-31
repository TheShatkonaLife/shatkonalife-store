import React from 'react';
import { Link } from 'react-router-dom';

export function RefundPolicyScreen({ onClose }) {
  return (
    <div style={styles.policyCard}>
      <div style={styles.policyHeaderRow}>
        <h2 style={styles.policyHeader}>Return &amp; Refund Policy</h2>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            style={styles.policyCloseBtn}
            aria-label="Close refund policy"
          >
            ✕
          </button>
        ) : null}
      </div>

      <div style={styles.policyScroll}>
        <h3 style={styles.policySubHeader}>Overview</h3>
        <p style={styles.policyText}>
          We take great pride in the authenticity, handloom quality, and purity of our products.
          Because our inventory includes wild organics, perishables, and intimate somatic care
          items, please review our guidelines below.
        </p>

        <h3 style={styles.policySubHeader}>Rodali Apparel &amp; Wearables</h3>
        <p style={styles.policyText}>
          • Eligible for return or exchange within 7 days of delivery only if the item is unused,
          unwashed, and has its original tags attached.
          <br />• Custom-tailored or personalized items are final sale unless received damaged or
          defective.
        </p>

        <h3 style={styles.policySubHeader}>Northeast Wild Organics &amp; Packaged Goods</h3>
        <p style={styles.policyText}>
          • Due to the consumable and organic nature of wild produce (honeys, powders, extracts,
          ghee), food and organic items cannot be returned once delivered to ensure strict hygiene
          standards.
          <br />• If an item arrives damaged or leaked, please notify our support team within 48
          hours with photographic proof for an immediate replacement or store credit.
        </p>

        <h3 style={styles.policySubHeader}>Refund Processing</h3>
        <p style={styles.policyText}>
          Approved refunds or cancellations are processed within 5–7 business days and credited back
          to your original payment method or via direct UPI/bank transfer.
        </p>
      </div>

      {onClose ? (
        <button type="button" style={styles.policyActionBtn} onClick={onClose}>
          Got It
        </button>
      ) : (
        <div style={{ marginTop: 16 }}>
          <Link to="/" style={{ fontWeight: 700, color: '#1B4D3E' }}>
            ← Back to Store
          </Link>
        </div>
      )}
    </div>
  );
}

const styles = {
  policyCard: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 20,
    border: '1px solid #E2E8F0',
    boxSizing: 'border-box',
    maxWidth: 720,
    margin: '0 auto',
  },
  policyHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  policyHeader: {
    margin: 0,
    fontSize: 20,
    fontWeight: 900,
    color: '#0F172A',
  },
  policyCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
  },
  policyScroll: {
    maxHeight: 420,
    overflowY: 'auto',
    paddingRight: 4,
  },
  policySubHeader: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: 800,
    margin: '14px 0 4px',
  },
  policyText: {
    margin: 0,
    color: '#475569',
    fontSize: 13,
    lineHeight: 1.55,
    fontWeight: 500,
  },
  policyActionBtn: {
    width: '100%',
    backgroundColor: '#1B4D3E',
    color: '#FFF',
    border: 'none',
    padding: '14px 0',
    borderRadius: 14,
    fontSize: 15,
    fontWeight: 900,
    cursor: 'pointer',
    marginTop: 16,
  },
};

export default RefundPolicyScreen;
