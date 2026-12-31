import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase';
import { useCart } from '../contexts/CartContext';
import { openRazorpayModal } from '../utils/razorpayWeb';

const RAZORPAY_KEY_ID = 'rzp_live_TyoBNtDXaBTZ0A';
const BACKEND_URL = 'https://shatkonalife.onrender.com';
const LEGACY_CART_STORAGE_KEY = 'shatkona_cart_items';

function normalizeAddrKey(addr) {
  return [
    (addr.name || '').trim().toLowerCase(),
    (addr.phone || '').replace(/\D/g, ''),
    (addr.addressLine || '').trim().toLowerCase(),
    (addr.pincode || '').trim(),
  ].join('|');
}

function splitNameParts(addr) {
  const rawName = (addr.name || '').trim();
  const nameParts = rawName.split(/\s+/);

  if (nameParts.length === 1) {
    return {
      first: addr.firstName || nameParts[0] || '',
      middle: addr.middleName || '',
      last: addr.lastName || '',
    };
  }
  if (nameParts.length === 2) {
    return {
      first: addr.firstName || nameParts[0],
      middle: addr.middleName || '',
      last: addr.lastName || nameParts[1],
    };
  }
  return {
    first: addr.firstName || nameParts[0],
    middle: addr.middleName || nameParts.slice(1, -1).join(' '),
    last: addr.lastName || nameParts[nameParts.length - 1],
  };
}

export default function AddressInputScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart, clearCart } = useCart();

  const cartItems =
    cart.length > 0
      ? cart
      : Array.isArray(location.state?.cartItems)
        ? location.state.cartItems
        : [];
  const cartSubtotal =
    typeof location.state?.cartSubtotal === 'number' && cart.length === 0
      ? location.state.cartSubtotal
      : cartItems.reduce(
          (sum, item) => sum + (Number(item.priceNum) || 0) * (Number(item.qty) || 1),
          0
        );
  const userData = location.state?.userData;

  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');

  const [selectedPaymentMode, setSelectedPaymentMode] = useState('ONLINE');

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [saveAsDefault, setSaveAsDefault] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editMiddleName, setEditMiddleName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddressLine, setEditAddressLine] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editStateName, setEditStateName] = useState('');
  const [editPincode, setEditPincode] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const [verifyingPincode, setVerifyingPincode] = useState(false);
  const [shippingFee, setShippingFee] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      if (!user) {
        setSavedAddresses([]);
        setLoadingAddresses(false);
        return;
      }
      setLoadingAddresses(true);
      try {
        const q = query(
          collection(db, 'users', user.uid, 'addresses'),
          orderBy('createdAt', 'desc')
        );
        const snap = await getDocs(q);
        if (!active) return;
        setSavedAddresses(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error('Error fetching saved addresses:', err);
      } finally {
        if (active) setLoadingAddresses(false);
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const applyAddressToCheckoutForm = (addr) => {
    const parts = splitNameParts(addr);
    setFirstName(parts.first);
    setMiddleName(parts.middle);
    setLastName(parts.last);
    setPhone(addr.phone || '');
    setAddressLine(addr.addressLine || '');
    setCity(addr.city || '');
    setStateName(addr.state || '');
    setPincode(addr.pincode || '');

    if (addr.pincode) {
      setShippingFee(String(addr.pincode).startsWith('78') ? 50 : 90);
    }
  };

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr.id);
    applyAddressToCheckoutForm(addr);
  };

  const handleOpenEditLayout = (addr) => {
    const parts = splitNameParts(addr);
    setEditingAddrId(addr.id);
    setEditFirstName(parts.first);
    setEditMiddleName(parts.middle);
    setEditLastName(parts.last);
    setEditPhone(addr.phone || '');
    setEditAddressLine(addr.addressLine || '');
    setEditCity(addr.city || '');
    setEditStateName(addr.state || '');
    setEditPincode(addr.pincode || '');
    setEditModalVisible(true);
  };

  const handleSaveEditedAddress = async () => {
    if (
      !editFirstName.trim() ||
      !editLastName.trim() ||
      !editPhone.trim() ||
      !editAddressLine.trim() ||
      !editCity.trim() ||
      !editStateName.trim() ||
      editPincode.trim().length !== 6
    ) {
      setStatusMsg(
        'Please fill First Name, Last Name, Phone, Address, City, State, and a valid 6-digit PIN code.'
      );
      return;
    }

    const combinedName = [editFirstName.trim(), editMiddleName.trim(), editLastName.trim()]
      .filter(Boolean)
      .join(' ');

    const updatedPayload = {
      name: combinedName,
      firstName: editFirstName.trim(),
      middleName: editMiddleName.trim(),
      lastName: editLastName.trim(),
      phone: editPhone.trim(),
      addressLine: editAddressLine.trim(),
      city: editCity.trim(),
      state: editStateName.trim(),
      pincode: editPincode.trim(),
    };

    setSavingEdit(true);
    setStatusMsg('');
    try {
      const currentUser = auth.currentUser;
      if (currentUser && editingAddrId) {
        await setDoc(
          doc(db, 'users', currentUser.uid, 'addresses', editingAddrId),
          { ...updatedPayload, updatedAt: serverTimestamp() },
          { merge: true }
        );
      }

      setSavedAddresses((prev) =>
        prev.map((item) => (item.id === editingAddrId ? { ...item, ...updatedPayload } : item))
      );

      if (selectedAddressId === editingAddrId) {
        applyAddressToCheckoutForm({ id: editingAddrId, ...updatedPayload });
      }

      setEditModalVisible(false);
      setEditingAddrId(null);
    } catch (err) {
      console.error('Failed to update saved address:', err);
      setStatusMsg('Could not update saved address.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteSavedAddress = async (addr) => {
    try {
      const currentUser = auth.currentUser;
      if (currentUser && addr.id) {
        await deleteDoc(doc(db, 'users', currentUser.uid, 'addresses', addr.id));
      }
      setSavedAddresses((prev) => prev.filter((item) => item.id !== addr.id));
      if (selectedAddressId === addr.id) setSelectedAddressId(null);
    } catch (err) {
      console.error('Failed to delete saved address:', err);
      setStatusMsg('Could not delete address.');
    }
  };

  const handleCalculateShipping = () => {
    if (!pincode || pincode.trim().length !== 6) {
      setStatusMsg('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setStatusMsg('');
    setVerifyingPincode(true);
    window.setTimeout(() => {
      setShippingFee(pincode.trim().startsWith('78') ? 50 : 90);
      setVerifyingPincode(false);
    }, 300);
  };

  const syncSavedAddressIfNeeded = async (addressPayload) => {
    const currentUser = auth.currentUser;
    if (!currentUser || !saveAsDefault) return;

    if (selectedAddressId) {
      const existingSelected = savedAddresses.find((a) => a.id === selectedAddressId);
      if (existingSelected && normalizeAddrKey(existingSelected) === normalizeAddrKey(addressPayload)) {
        return;
      }
    }

    const duplicate = savedAddresses.find(
      (a) => normalizeAddrKey(a) === normalizeAddrKey(addressPayload)
    );
    if (duplicate) {
      setSelectedAddressId(duplicate.id);
      return;
    }

    const addressesRef = collection(db, 'users', currentUser.uid, 'addresses');
    const docRef = await addDoc(addressesRef, {
      ...addressPayload,
      createdAt: serverTimestamp(),
    });
    setSelectedAddressId(docRef.id);
    setSavedAddresses((prev) => [{ id: docRef.id, ...addressPayload }, ...prev]);
  };

  const shippingCost = shippingFee !== null ? shippingFee : 0;
  const grandTotal = cartSubtotal + shippingCost;
  const combinedFullName = [firstName.trim(), middleName.trim(), lastName.trim()]
    .filter(Boolean)
    .join(' ');

  const submitOrderToBackend = async ({ paymentId, paymentMethod, shippingAddress }) => {
    setSubmittingOrder(true);
    setStatusMsg('');
    try {
      const currentUser = auth.currentUser;
      const response = await fetch(`${BACKEND_URL}/api/payment/verify-and-ship`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'ShatkonaWebApp',
        },
        body: JSON.stringify({
          paymentId,
          paymentMethod,
          shippingAddress,
          cartItems,
          pricing: { subtotal: cartSubtotal, shippingFee, total: grandTotal },
          userId: currentUser ? currentUser.uid : 'guest_user',
        }),
      });

      const responseText = await response.text();
      let result;
      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(`Server returned non-JSON response: ${responseText.slice(0, 120)}`);
      }

      if (!result.success) {
        throw new Error(result.error || 'Failed to process order on backend.');
      }

      clearCart();
      try {
        window.localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }

      navigate('/order-summary', {
        replace: true,
        state: {
          orderId: result.orderId,
          paymentId,
          paymentMode: result.paymentMode || paymentMethod,
          placedAt: new Date().toISOString(),
          shippingDetails: shippingAddress,
          pricing: { subtotal: cartSubtotal, shippingFee, total: grandTotal },
        },
      });
    } catch (e) {
      console.error('Error communicating with backend:', e);
      setStatusMsg(e?.message || 'Could not reach backend server.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleProceedToPayment = async (e) => {
    e.preventDefault();
    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !phone.trim() ||
      !addressLine.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !pincode.trim()
    ) {
      setStatusMsg(
        'Please complete all required fields (First Name, Last Name, Phone, Address, City, State, Pincode).'
      );
      return;
    }
    if (shippingFee === null) {
      setStatusMsg('Please check pincode serviceability first.');
      return;
    }

    const addressData = {
      name: combinedFullName,
      firstName: firstName.trim(),
      middleName: middleName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
      addressLine: addressLine.trim(),
      city: city.trim(),
      state: stateName.trim(),
      pincode: pincode.trim(),
    };

    try {
      await syncSavedAddressIfNeeded(addressData);
    } catch (err) {
      console.warn('Failed to sync address locally:', err);
    }

    if (selectedPaymentMode === 'COD') {
      await submitOrderToBackend({
        paymentId: `COD_${Date.now()}`,
        paymentMethod: 'COD',
        shippingAddress: addressData,
      });
      return;
    }

    setSubmittingOrder(true);
    try {
      const outcome = await openRazorpayModal({
        key: RAZORPAY_KEY_ID,
        amount: Math.round(grandTotal * 100),
        currency: 'INR',
        name: 'Fasciamax Shatvayu Pvt Ltd',
        description: 'Store Purchase',
        prefill: {
          name: combinedFullName,
          email: userData?.email || auth.currentUser?.email || 'customer@shatkonalife.com',
          contact: phone.trim(),
        },
        theme: { color: '#1B4D3E' },
      });

      if (outcome.status === 'success') {
        await submitOrderToBackend({
          paymentId: outcome.response.razorpay_payment_id,
          paymentMethod: 'Prepaid',
          shippingAddress: addressData,
        });
      } else {
        setStatusMsg('Transaction was closed.');
        setSubmittingOrder(false);
      }
    } catch (err) {
      setStatusMsg(err?.message || 'Razorpay encountered an error.');
      setSubmittingOrder(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <h1 style={styles.headerTitle}>Delivery &amp; Payment</h1>
        <button
          type="button"
          onClick={() => navigate(-1)}
          style={styles.headerCloseBtn}
          aria-label="Close Delivery and Payment"
        >
          ✕
        </button>
      </div>

      {statusMsg ? <div style={styles.errorBox}>{statusMsg}</div> : null}

      <form onSubmit={handleProceedToPayment} style={styles.formBody}>
        <div style={styles.row}>
          <div style={styles.col}>
            <label style={styles.inputLabel}>First Name *</label>
            <input
              style={styles.input}
              placeholder="e.g. Manash"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setSelectedAddressId(null);
              }}
            />
          </div>
          <div style={styles.col}>
            <label style={styles.inputLabel}>Middle Name</label>
            <input
              style={styles.input}
              placeholder="Optional"
              value={middleName}
              onChange={(e) => {
                setMiddleName(e.target.value);
                setSelectedAddressId(null);
              }}
            />
          </div>
        </div>

        <label style={styles.inputLabel}>Last Name *</label>
        <input
          style={styles.input}
          placeholder="e.g. Das"
          value={lastName}
          onChange={(e) => {
            setLastName(e.target.value);
            setSelectedAddressId(null);
          }}
        />

        <label style={styles.inputLabel}>Phone Number *</label>
        <input
          style={styles.input}
          placeholder="10-digit mobile number"
          type="tel"
          maxLength={10}
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setSelectedAddressId(null);
          }}
        />

        <label style={styles.inputLabel}>Flat / Building / Street Address *</label>
        <input
          style={styles.input}
          placeholder="House no., Street name, Landmark"
          value={addressLine}
          onChange={(e) => {
            setAddressLine(e.target.value);
            setSelectedAddressId(null);
          }}
        />

        <div style={styles.row}>
          <div style={styles.col}>
            <label style={styles.inputLabel}>City *</label>
            <input
              style={styles.input}
              placeholder="e.g. Guwahati"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setSelectedAddressId(null);
              }}
            />
          </div>
          <div style={styles.col}>
            <label style={styles.inputLabel}>State *</label>
            <input
              style={styles.input}
              placeholder="e.g. Assam"
              value={stateName}
              onChange={(e) => {
                setStateName(e.target.value);
                setSelectedAddressId(null);
              }}
            />
          </div>
        </div>

        <label style={styles.inputLabel}>PIN Code *</label>
        <div style={styles.pincodeRow}>
          <input
            style={{ ...styles.input, flex: 1, marginBottom: 0 }}
            placeholder="6-digit PIN code"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => {
              setPincode(e.target.value);
              setShippingFee(null);
              setSelectedAddressId(null);
            }}
          />
          <button
            type="button"
            style={styles.verifyBtn}
            onClick={handleCalculateShipping}
            disabled={verifyingPincode}
          >
            {verifyingPincode ? 'Checking...' : 'Check Fee'}
          </button>
        </div>

        <label style={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={saveAsDefault}
            onChange={(e) => setSaveAsDefault(e.target.checked)}
          />
          <span style={styles.checkboxText}>Save this address for future checkouts</span>
        </label>

        {!loadingAddresses && savedAddresses.length > 0 ? (
          <div style={styles.savedSection}>
            <div style={styles.sectionSubHeader}>Saved Addresses</div>
            {savedAddresses.map((addr, index) => {
              const isSelected = selectedAddressId === addr.id;
              return (
                <div
                  key={addr.id || index}
                  style={{
                    ...styles.savedItemRow,
                    ...(isSelected ? styles.savedItemSelected : null),
                  }}
                >
                  <button
                    type="button"
                    style={styles.savedSelectBtn}
                    onClick={() => handleSelectSavedAddress(addr)}
                  >
                    <div style={styles.savedCardHeader}>
                      <span>{isSelected ? '◉' : '📍'}</span>
                      <strong style={styles.savedCardName}>{addr.name}</strong>
                    </div>
                    <div style={styles.savedCardText}>
                      {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                    </div>
                    <div style={styles.savedCardPhone}>{addr.phone}</div>
                  </button>

                  <div style={styles.savedActionsCol}>
                    <button
                      type="button"
                      style={styles.addrActionBtn}
                      onClick={() => handleOpenEditLayout(addr)}
                      aria-label="Edit Address"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      style={{ ...styles.addrActionBtn, ...styles.addrDeleteBtn }}
                      onClick={() => handleDeleteSavedAddress(addr)}
                      aria-label="Delete Address"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        <div style={styles.sectionSubHeader}>Select Payment Method</div>
        <div style={styles.paymentMethodsContainer}>
          <button
            type="button"
            style={{
              ...styles.paymentOptionCard,
              ...(selectedPaymentMode === 'ONLINE' ? styles.paymentOptionSelected : null),
            }}
            onClick={() => setSelectedPaymentMode('ONLINE')}
          >
            <span style={styles.paymentRadio}>
              {selectedPaymentMode === 'ONLINE' ? '◉' : '○'}
            </span>
            <div style={{ textAlign: 'left', flex: 1 }}>
              <div style={styles.paymentOptionTitle}>Pay Online (Prepaid)</div>
              <div style={styles.paymentOptionSubtitle}>
                UPI (GPay/PhonePe), Cards, NetBanking, EMI
              </div>
            </div>
          </button>

          <button
            type="button"
            style={{
              ...styles.paymentOptionCard,
              ...(selectedPaymentMode === 'COD' ? styles.paymentOptionSelected : null),
            }}
            onClick={() => setSelectedPaymentMode('COD')}
          >
            <span style={styles.paymentRadio}>
              {selectedPaymentMode === 'COD' ? '◉' : '○'}
            </span>
            <div style={{ textAlign: 'left', flex: 1 }}>
              <div style={styles.paymentOptionTitle}>Cash on Delivery (COD)</div>
              <div style={styles.paymentOptionSubtitle}>Pay cash or UPI upon delivery</div>
            </div>
          </button>
        </div>

        <div style={styles.summaryCard}>
          <div style={styles.summaryRow}>
            <span style={styles.summaryLabel}>Items Subtotal:</span>
            <span style={styles.summaryVal}>₹{cartSubtotal}</span>
          </div>
          <div style={styles.summaryRow}>
            <span style={styles.summaryLabel}>Estimated Shipping:</span>
            <span
              style={{
                ...styles.summaryVal,
                color: shippingFee !== null ? '#059669' : '#64748B',
              }}
            >
              {shippingFee !== null ? `₹${shippingFee}` : 'Enter PIN Code'}
            </span>
          </div>
          <div style={{ ...styles.summaryRow, ...styles.totalRow }}>
            <span style={styles.totalLabel}>Grand Total:</span>
            <span style={styles.totalVal}>₹{grandTotal}</span>
          </div>
        </div>

        <button
          type="submit"
          style={{
            ...styles.payBtn,
            ...(shippingFee === null || submittingOrder ? styles.payBtnDisabled : null),
          }}
          disabled={shippingFee === null || submittingOrder}
        >
          {submittingOrder ? (
            <span>Processing...</span>
          ) : (
            <span>
              🛡{' '}
              {selectedPaymentMode === 'ONLINE'
                ? `Pay ₹${grandTotal} Online`
                : `Place COD Order (₹${grandTotal})`}
            </span>
          )}
        </button>
      </form>

      {editModalVisible ? (
        <div
          style={styles.editOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Edit Saved Address"
        >
          <div style={styles.editSheet}>
            <div style={styles.editHeaderRow}>
              <h2 style={styles.editSheetTitle}>Edit Saved Address</h2>
              <button
                type="button"
                style={styles.headerCloseBtn}
                onClick={() => {
                  setEditModalVisible(false);
                  setEditingAddrId(null);
                }}
                aria-label="Close Edit Address"
              >
                ✕
              </button>
            </div>

            <div style={styles.editScroll}>
              <div style={styles.row}>
                <div style={styles.col}>
                  <label style={styles.inputLabel}>First Name *</label>
                  <input
                    style={styles.input}
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    placeholder="First Name"
                  />
                </div>
                <div style={styles.col}>
                  <label style={styles.inputLabel}>Middle Name</label>
                  <input
                    style={styles.input}
                    value={editMiddleName}
                    onChange={(e) => setEditMiddleName(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <label style={styles.inputLabel}>Last Name *</label>
              <input
                style={styles.input}
                value={editLastName}
                onChange={(e) => setEditLastName(e.target.value)}
                placeholder="Last Name"
              />

              <label style={styles.inputLabel}>Phone Number *</label>
              <input
                style={styles.input}
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder="10-digit mobile number"
                type="tel"
                maxLength={10}
              />

              <label style={styles.inputLabel}>Flat / Building / Street Address *</label>
              <input
                style={styles.input}
                value={editAddressLine}
                onChange={(e) => setEditAddressLine(e.target.value)}
                placeholder="House no., Street name, Landmark"
              />

              <div style={styles.row}>
                <div style={styles.col}>
                  <label style={styles.inputLabel}>City *</label>
                  <input
                    style={styles.input}
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    placeholder="City"
                  />
                </div>
                <div style={styles.col}>
                  <label style={styles.inputLabel}>State *</label>
                  <input
                    style={styles.input}
                    value={editStateName}
                    onChange={(e) => setEditStateName(e.target.value)}
                    placeholder="State"
                  />
                </div>
              </div>

              <label style={styles.inputLabel}>PIN Code *</label>
              <input
                style={styles.input}
                value={editPincode}
                onChange={(e) => setEditPincode(e.target.value)}
                placeholder="6-digit PIN code"
                inputMode="numeric"
                maxLength={6}
              />
            </div>

            <div style={styles.editFooterRow}>
              <button
                type="button"
                style={styles.cancelEditBtn}
                onClick={() => {
                  setEditModalVisible(false);
                  setEditingAddrId(null);
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                style={styles.saveEditBtn}
                onClick={handleSaveEditedAddress}
                disabled={savingEdit}
              >
                {savingEdit ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100dvh',
    padding: 20,
    backgroundColor: '#FFF',
    maxWidth: 680,
    margin: '0 auto',
    boxSizing: 'border-box',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    margin: 0,
    fontSize: 19,
    fontWeight: 900,
    color: '#0F1A15',
  },
  headerCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    border: '1px solid #E2E8F0',
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    border: '1px solid #FECACA',
    color: '#991B1B',
    borderRadius: 10,
    padding: '10px 12px',
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 14,
  },
  formBody: { display: 'flex', flexDirection: 'column' },
  savedSection: { marginBottom: 18 },
  sectionSubHeader: {
    fontSize: 13,
    fontWeight: 700,
    color: '#1B4D3E',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  savedItemRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  savedItemSelected: { borderColor: '#1B4D3E', backgroundColor: '#F0FDF4' },
  savedSelectBtn: {
    flex: 1,
    border: 'none',
    background: 'transparent',
    padding: 0,
    textAlign: 'left',
    cursor: 'pointer',
  },
  savedCardHeader: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 },
  savedCardName: { fontSize: 13, fontWeight: 800, color: '#0F172A' },
  savedCardText: { fontSize: 12, color: '#475569', marginBottom: 3, lineHeight: 1.35 },
  savedCardPhone: { fontSize: 11, fontWeight: 700, color: '#64748B' },
  savedActionsCol: { display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 },
  addrActionBtn: {
    height: 32,
    padding: '0 10px',
    borderRadius: 8,
    backgroundColor: '#FFF',
    border: '1px solid #CBD5E1',
    color: '#0F172A',
    fontSize: 12,
    fontWeight: 700,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  },
  addrDeleteBtn: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
  },
  inputLabel: {
    display: 'block',
    fontSize: 12,
    fontWeight: 700,
    color: '#475569',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#0F1A15',
    marginBottom: 14,
  },
  row: { display: 'flex', gap: 16 },
  col: { flex: 1, minWidth: 0 },
  pincodeRow: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 },
  verifyBtn: {
    backgroundColor: '#1B4D3E',
    color: '#FFF',
    border: 'none',
    padding: '13px 16px',
    borderRadius: 10,
    fontWeight: 800,
    fontSize: 13,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    cursor: 'pointer',
  },
  checkboxText: { fontSize: 13, color: '#334155', fontWeight: 600 },
  paymentMethodsContainer: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 },
  paymentOptionCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    backgroundColor: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: 12,
    padding: 14,
    cursor: 'pointer',
  },
  paymentOptionSelected: { borderColor: '#1B4D3E', backgroundColor: '#F0FDF4' },
  paymentRadio: { fontSize: 16, color: '#1B4D3E', fontWeight: 900 },
  paymentOptionTitle: { fontSize: 14, fontWeight: 800, color: '#0F172A' },
  paymentOptionSubtitle: { fontSize: 11, color: '#64748B', marginTop: 2 },
  summaryCard: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 16,
    marginTop: 4,
    marginBottom: 20,
  },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { color: '#64748B', fontSize: 14, fontWeight: 600 },
  summaryVal: { color: '#0F172A', fontSize: 14, fontWeight: 800 },
  totalRow: {
    borderTop: '1px solid #CBD5E1',
    paddingTop: 10,
    marginTop: 6,
    marginBottom: 0,
  },
  totalLabel: { color: '#0F172A', fontSize: 16, fontWeight: 900 },
  totalVal: { color: '#1B4D3E', fontSize: 18, fontWeight: 900 },
  payBtn: {
    width: '100%',
    backgroundColor: '#1B4D3E',
    color: '#FFF',
    border: 'none',
    padding: '16px 0',
    borderRadius: 14,
    fontSize: 16,
    fontWeight: 900,
    cursor: 'pointer',
  },
  payBtnDisabled: { backgroundColor: '#94A3B8', cursor: 'not-allowed' },
  editOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-end',
    zIndex: 80,
  },
  editSheet: {
    width: '100%',
    maxWidth: 640,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 28,
    boxSizing: 'border-box',
  },
  editHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  editSheetTitle: { margin: 0, fontSize: 17, fontWeight: 900, color: '#0F172A' },
  editScroll: { maxHeight: '60dvh', overflowY: 'auto', paddingRight: 2 },
  editFooterRow: { display: 'flex', gap: 10, marginTop: 12 },
  cancelEditBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    color: '#334155',
    border: 'none',
    padding: '14px 0',
    borderRadius: 12,
    fontWeight: 800,
    fontSize: 14,
    cursor: 'pointer',
  },
  saveEditBtn: {
    flex: 2,
    backgroundColor: '#1B4D3E',
    color: '#FFF',
    border: 'none',
    padding: '14px 0',
    borderRadius: 12,
    fontWeight: 900,
    fontSize: 14,
    cursor: 'pointer',
  },
};
