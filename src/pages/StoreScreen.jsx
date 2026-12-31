import React, { useMemo, useState } from 'react';
import { useCart } from '../contexts/CartContext';

const BOTTOM_BONE_WHITE = '#F7F8F6';
const WOODEN_FASCIA_TOOL_IMAGE = '/assets/store/wooden-fascia-tool.jpg';

const NEUTRO_IMAGES = {
  'NT-MAT-TPE': '/assets/neutro/tpe-yoga-mat.png',
  'NT-MAT-NBR': '/assets/neutro/nbr-yoga-mat.png',
  'NT-BALL-SM': '/assets/neutro/smooth-gym-ball.png',
  'NT-BALL-FR': '/assets/neutro/smooth-gym-ball.png',
  'NT-BALL-BOSU': '/assets/neutro/smooth-gym-ball.png',
  'NT-JLOOP-YLW': '/assets/neutro/jumbo-loop-yellow.png',
  'NT-JLOOP-GRN': '/assets/neutro/jumbo-loop-green.png',
  'NT-JLOOP-BLU': '/assets/neutro/jumbo-loop-green.png',
  'NT-LRB-SET': '/assets/neutro/loop-resistance-bands-lrb.png',
  'NT-FLAT-PNK': '/assets/neutro/loop-resistance-bands-lrb.png',
  'NT-FLAT-BLK': '/assets/neutro/loop-resistance-bands-lrb.png',
  'NT-FLAT-YLW': '/assets/neutro/jumbo-loop-yellow.png',
  'NT-FLAT-GRN': '/assets/neutro/jumbo-loop-green.png',
  'NT-FLAT-BLU': '/assets/neutro/loop-resistance-bands-lrb.png',
  'NT-TUBE-SGL': '/assets/neutro/single-resistance-tube.png',
};

const NEUTRO_PRODUCTS_RAW = [
  {
    id: 'nt-mat-tpe',
    sku: 'NT-MAT-TPE',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'mats_balls',
    name: 'nEUtRO TPE Yoga Mat',
    subtitle: 'High-grip cushion for floor release • nEUtRO dropship',
    priceNum: 950,
    price: '₹950',
    weightKg: 1.0,
    icon: '▦',
  },
  {
    id: 'nt-mat-nbr',
    sku: 'NT-MAT-NBR',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'mats_balls',
    name: 'nEUtRO NBR Yoga Mat',
    subtitle: 'Thick foam joint support • nEUtRO dropship',
    priceNum: 799,
    price: '₹799',
    weightKg: 0.9,
    icon: '▤',
  },
  {
    id: 'nt-ball-smooth',
    sku: 'NT-BALL-SM',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'mats_balls',
    name: 'nEUtRO Smooth Gym Ball',
    subtitle: 'Lumbar fascia decompression • nEUtRO dropship',
    priceNum: 525,
    price: '₹525',
    weightKg: 1.1,
    icon: '◯',
  },
  {
    id: 'nt-ball-frosted',
    sku: 'NT-BALL-FR',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'mats_balls',
    name: 'nEUtRO Frosted Gym Ball',
    subtitle: 'Anti-slip core & pelvic stability • nEUtRO dropship',
    priceNum: 669,
    price: '₹669',
    weightKg: 1.15,
    icon: '◎',
  },
  {
    id: 'nt-ball-bosu',
    sku: 'NT-BALL-BOSU',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'mats_balls',
    name: 'nEUtRO BOSU Balance Ball',
    subtitle: 'Proprioception & rehab gear • nEUtRO dropship',
    priceNum: 3500,
    price: '₹3,500',
    weightKg: 5.0,
    icon: '◐',
  },
  {
    id: 'nt-jloop-yellow',
    sku: 'NT-JLOOP-YLW',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Yellow Jumbo Loop',
    subtitle: 'Light assisted stretch & shoulder mobility',
    priceNum: 349,
    price: '₹349',
    weightKg: 0.2,
    icon: '∞',
  },
  {
    id: 'nt-jloop-green',
    sku: 'NT-JLOOP-GRN',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Green Jumbo Loop',
    subtitle: 'Medium pull-aparts & hip openers',
    priceNum: 549,
    price: '₹549',
    weightKg: 0.3,
    icon: '∞',
  },
  {
    id: 'nt-jloop-blue',
    sku: 'NT-JLOOP-BLU',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Blue Jumbo Loop',
    subtitle: 'Heavy strength & assisted drills',
    priceNum: 1500,
    price: '₹1,499.99',
    weightKg: 0.45,
    icon: '∞',
  },
  {
    id: 'nt-lrb-set',
    sku: 'NT-LRB-SET',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Loop Resistance Bands (LRB)',
    subtitle: 'Glute activation & IT-band stability',
    priceNum: 299,
    price: '₹299',
    weightKg: 0.2,
    icon: '↻',
  },
  {
    id: 'nt-flat-pink',
    sku: 'NT-FLAT-PNK',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Flat Band – Pink',
    subtitle: 'Soft flat band for rehab & warmups',
    priceNum: 349,
    price: '₹349',
    weightKg: 0.15,
    icon: '—',
  },
  {
    id: 'nt-flat-black',
    sku: 'NT-FLAT-BLK',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Flat Band – Black',
    subtitle: 'Upper-back tension control',
    priceNum: 349,
    price: '₹349',
    weightKg: 0.15,
    icon: '—',
  },
  {
    id: 'nt-flat-yellow',
    sku: 'NT-FLAT-YLW',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Flat Band – Yellow',
    subtitle: 'Full-body somatic toning',
    priceNum: 399,
    price: '₹399',
    weightKg: 0.15,
    icon: '—',
  },
  {
    id: 'nt-flat-green',
    sku: 'NT-FLAT-GRN',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Flat Band – Green',
    subtitle: 'Progressive hip & shoulder resistance',
    priceNum: 449,
    price: '₹449',
    weightKg: 0.18,
    icon: '—',
  },
  {
    id: 'nt-flat-blue',
    sku: 'NT-FLAT-BLU',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'bands',
    name: 'nEUtRO Flat Band – Blue',
    subtitle: 'Firm flat-band conditioning',
    priceNum: 499,
    price: '₹499',
    weightKg: 0.2,
    icon: '—',
  },
  {
    id: 'nt-tube-single',
    sku: 'NT-TUBE-SGL',
    partner: 'neutro',
    fulfillment: 'dropship',
    category: 'tubes',
    name: 'nEUtRO Single Resistance Tube',
    subtitle: 'Handles for chest, back & rotator cuff',
    priceNum: 350,
    price: '₹350',
    weightKg: 0.35,
    icon: '⟿',
  },
];

const NEUTRO_PRODUCTS = NEUTRO_PRODUCTS_RAW.map((item) => ({
  ...item,
  image: NEUTRO_IMAGES[item.sku] || null,
}));

const SHATKONA_WOOD_PRODUCTS = [
  {
    id: 'tool-wooden-fascia-01',
    sku: 'SL-WFT-01',
    partner: 'shatkona',
    fulfillment: 'direct',
    category: 'shatkona',
    name: 'Handcrafted Wooden Fascia Release Tool',
    subtitle: 'Ergonomic solid hardwood myofascial contour tool • Ready to ship',
    priceNum: 899,
    price: '₹899',
    weightKg: 0.45,
    icon: '🪵',
    image: WOODEN_FASCIA_TOOL_IMAGE,
  },
  {
    id: 'tool-wooden-wand-02',
    sku: 'SL-WTW-02',
    partner: 'shatkona',
    fulfillment: 'direct',
    category: 'shatkona',
    name: 'Wooden Trigger-Point & Deep Release Wand',
    subtitle: 'Precision-turned hardwood somatic release tool • Ready to ship',
    priceNum: 699,
    price: '₹699',
    weightKg: 0.35,
    icon: '✦',
    image: WOODEN_FASCIA_TOOL_IMAGE,
  },
];

const FULL_CATALOG = [...NEUTRO_PRODUCTS, ...SHATKONA_WOOD_PRODUCTS];

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'mats_balls', label: 'nEUtRO Mats & Balls' },
  { key: 'bands', label: 'nEUtRO Bands' },
  { key: 'tubes', label: 'nEUtRO Tubes' },
  { key: 'shatkona', label: 'Shatkona Wood' },
];

const PARTNER_FILTERS = [
  { key: 'neutro', label: 'nEUtRO First' },
  { key: 'all', label: 'All Gear' },
  { key: 'shatkona', label: 'Shatkona' },
];

function ProductThumb({ item, style }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (item.image && !imgFailed) {
    return (
      <img
        src={item.image}
        alt={item.name}
        style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#EAF3EF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        ...style,
      }}
    >
      <span style={{ fontSize: 28, color: '#1B4D3E' }}>{item.icon || '◻'}</span>
      <span style={{ fontSize: 10, fontWeight: 700, color: '#5B7167' }}>PNG soon</span>
    </div>
  );
}

export default function StoreScreen() {
  const { addToCart } = useCart();

  const [partnerFilter, setPartnerFilter] = useState('neutro');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FULL_CATALOG.filter((item) => {
      const partnerMatch =
        partnerFilter === 'all' ||
        partnerFilter === 'neutro' ||
        item.partner === partnerFilter;
      const catMatch = selectedCategory === 'all' || item.category === selectedCategory;
      const qMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q);
      return partnerMatch && catMatch && qMatch;
    });
  }, [partnerFilter, selectedCategory, searchQuery]);

  const orderedCatalog = useMemo(() => {
    if (partnerFilter !== 'neutro') return filteredCatalog;
    return [
      ...filteredCatalog.filter((p) => p.partner === 'neutro'),
      ...filteredCatalog.filter((p) => p.partner !== 'neutro'),
    ];
  }, [filteredCatalog, partnerFilter]);

  const neutroMatsBalls = useMemo(
    () =>
      partnerFilter === 'shatkona'
        ? []
        : orderedCatalog.filter((p) => p.partner === 'neutro' && p.category === 'mats_balls'),
    [orderedCatalog, partnerFilter]
  );

  const neutroBandsAndTubes = useMemo(
    () =>
      partnerFilter === 'shatkona'
        ? []
        : orderedCatalog.filter(
            (p) => p.partner === 'neutro' && (p.category === 'bands' || p.category === 'tubes')
          ),
    [orderedCatalog, partnerFilter]
  );

  const shatkonaWoodItems = useMemo(
    () => orderedCatalog.filter((p) => p.partner === 'shatkona'),
    [orderedCatalog]
  );

  const showcaseProducts = useMemo(
    () => (orderedCatalog.length > 0 ? orderedCatalog.slice(0, 8) : NEUTRO_PRODUCTS.slice(0, 6)),
    [orderedCatalog]
  );

  const handleAddToCart = (product) => {
    addToCart(product);
    setToast(`Added ${product.name} to cart.`);
    window.clearTimeout(window.__shatkonaToastTimer);
    window.__shatkonaToastTimer = window.setTimeout(() => setToast(''), 2200);
  };

  const renderProductRow = (title, badgeLabel, items) => {
    if (!items.length) return null;
    return (
      <section style={{ marginBottom: 20 }}>
        <div style={styles.rowHeader}>
          <strong style={styles.rowTitle}>{title}</strong>
          {badgeLabel ? <span style={styles.rowBadge}>{badgeLabel}</span> : null}
        </div>
        <div style={styles.horizontalRow}>
          {items.map((item) => (
            <div key={item.id} style={styles.rowCard}>
              <div style={styles.rowPhoto}>
                <ProductThumb item={item} />
                <span style={styles.pricePill}>{item.price}</span>
              </div>
              <div style={styles.rowBody}>
                <div style={styles.rowName}>{item.name}</div>
                <div style={styles.rowSub}>{item.subtitle}</div>
                <button
                  type="button"
                  style={styles.addBtn}
                  onClick={() => handleAddToCart(item)}
                >
                  + Add
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div style={styles.page}>
      <main style={styles.main}>
        {toast ? <div style={styles.toast}>{toast}</div> : null}

        <div style={styles.partnerSwitchRow}>
          {PARTNER_FILTERS.map((pf) => {
            const active = partnerFilter === pf.key;
            return (
              <button
                key={pf.key}
                type="button"
                onClick={() => setPartnerFilter(pf.key)}
                style={{
                  ...styles.switchChip,
                  ...(active ? styles.switchChipActive : null),
                }}
              >
                {pf.label}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search nEUtRO mats, bands, Shatkona wood..."
          style={styles.searchInput}
        />

        <div style={styles.chipsRow}>
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                style={{
                  ...styles.catChip,
                  ...(active ? styles.catChipActive : null),
                }}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div style={styles.showcaseRow}>
          {showcaseProducts.map((item) => (
            <div key={item.id} style={styles.showcaseCard}>
              <ProductThumb item={item} />
              {item.partner === 'neutro' ? (
                <span style={styles.partnerTag}>nEUtRO</span>
              ) : null}
              <div style={styles.showcaseOverlay}>
                <div style={styles.showcaseTitle}>{item.name}</div>
                <div style={styles.showcaseBottom}>
                  <strong style={styles.showcasePrice}>{item.price}</strong>
                  <button
                    type="button"
                    style={styles.showcaseAddBtn}
                    onClick={() => handleAddToCart(item)}
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={styles.banner}>
          <strong style={{ color: '#1E2D28', fontSize: 15, letterSpacing: 0.6 }}>
            nEUtRO &amp; SHATKONA CARE
          </strong>
          <span style={styles.shippingPill}>✓ COD &amp; Prepaid</span>
        </div>

        {renderProductRow('nEUtRO Mats & Gym Balls', 'TOP PICK', neutroMatsBalls)}
        {renderProductRow('nEUtRO Bands & Tubes', 'DROPSHIP', neutroBandsAndTubes)}
        {renderProductRow('Wooden Fascia Release Tools', 'SHATKONA', shatkonaWoodItems)}
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: `radial-gradient(circle at 12% 10%, rgba(195,228,218,0.85) 0%, transparent 55%), radial-gradient(circle at 90% 14%, rgba(228,242,191,0.92) 0%, transparent 58%), linear-gradient(180deg, #D7ECE5 0%, #EAF3EF 34%, ${BOTTOM_BONE_WHITE} 62%)`,
  },
  main: { maxWidth: 980, margin: '0 auto', padding: '16px 18px 48px' },
  toast: {
    background: '#FFFFFF',
    border: '1px solid #C8DBD2',
    color: '#1B4D3E',
    borderRadius: 12,
    padding: '10px 14px',
    marginBottom: 14,
    fontWeight: 700,
    fontSize: 13,
  },
  partnerSwitchRow: { display: 'flex', gap: 8, marginBottom: 10 },
  switchChip: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: 12,
    border: '1px solid #C8DBD2',
    background: 'rgba(255,255,255,0.88)',
    color: '#4B6359',
    fontWeight: 800,
    fontSize: 12,
    cursor: 'pointer',
  },
  switchChipActive: { background: '#1B4D3E', borderColor: '#1B4D3E', color: '#F5DEC0' },
  searchInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 14px',
    borderRadius: 14,
    border: '1px solid #C8DBD2',
    background: 'rgba(255,255,255,0.94)',
    color: '#1E2D28',
    fontSize: 13.5,
    marginBottom: 10,
  },
  chipsRow: { display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 },
  catChip: {
    padding: '6px 13px',
    borderRadius: 999,
    border: '1px solid #C8DBD2',
    background: 'rgba(255,255,255,0.9)',
    color: '#4B6359',
    fontSize: 12,
    fontWeight: 700,
    cursor: 'pointer',
  },
  catChipActive: { background: '#1B4D3E', borderColor: '#1B4D3E', color: '#FFFFFF' },
  showcaseRow: {
    display: 'flex',
    gap: 12,
    overflowX: 'auto',
    paddingBottom: 6,
    marginBottom: 18,
  },
  showcaseCard: {
    position: 'relative',
    flex: '0 0 220px',
    height: 220,
    borderRadius: 18,
    overflow: 'hidden',
    border: '1px solid #D6E4DD',
    background: '#EAF3EF',
  },
  partnerTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    background: 'rgba(27,77,62,0.9)',
    color: '#F5DEC0',
    fontSize: 9.5,
    fontWeight: 800,
    padding: '3px 7px',
    borderRadius: 6,
  },
  showcaseOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: '24px 12px 10px',
    background: 'linear-gradient(transparent, rgba(18,30,26,0.86))',
  },
  showcaseTitle: { color: '#FFFFFF', fontSize: 12.5, fontWeight: 800 },
  showcaseBottom: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  showcasePrice: { color: '#F5DEC0', fontSize: 13 },
  showcaseAddBtn: {
    background: '#4E8D1C',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 8,
    padding: '4px 10px',
    fontSize: 11,
    fontWeight: 800,
    cursor: 'pointer',
  },
  banner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  shippingPill: {
    background: 'rgba(255,255,255,0.92)',
    border: '1px solid #C8DBD2',
    color: '#1F7A4C',
    borderRadius: 999,
    padding: '4px 10px',
    fontSize: 11.5,
    fontWeight: 800,
  },
  rowHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  rowTitle: { color: '#1E2D28', fontSize: 14.5 },
  rowBadge: {
    background: '#EAF5DF',
    border: '1px solid #B8D8A8',
    color: '#1F5C16',
    borderRadius: 6,
    padding: '2px 8px',
    fontSize: 10,
    fontWeight: 800,
  },
  horizontalRow: { display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 6 },
  rowCard: {
    flex: '0 0 220px',
    background: 'rgba(255,255,255,0.96)',
    borderRadius: 16,
    border: '1px solid #D6E4DD',
    overflow: 'hidden',
  },
  rowPhoto: { position: 'relative', height: 144, background: '#EAF3EF' },
  pricePill: {
    position: 'absolute',
    top: 8,
    right: 8,
    background: 'rgba(27,77,62,0.92)',
    color: '#F5DEC0',
    fontSize: 12,
    fontWeight: 900,
    padding: '3px 8px',
    borderRadius: 8,
  },
  rowBody: { padding: 11 },
  rowName: { color: '#1E2D28', fontSize: 12.5, fontWeight: 800, marginBottom: 4 },
  rowSub: { color: '#5B7167', fontSize: 11, lineHeight: 1.35, marginBottom: 10 },
  addBtn: {
    width: '100%',
    background: '#4E8D1C',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 10,
    padding: '8px 10px',
    fontSize: 12,
    fontWeight: 800,
    cursor: 'pointer',
  },
};
