import React, { useEffect, useMemo, useState } from 'react';
import { useCart } from '../contexts/CartContext';

const BOTTOM_BONE_WHITE = '#F7F8F6';
const WOODEN_FASCIA_TOOL_IMAGE = '/assets/store/wooden-fascia-tool.jpg';

const HERO_IMAGES = {
  0: '/assets/store/hero-fitness-1.jpg',
  1: '/assets/store/hero-fitness-2.jpg',
};

const NEUTRO_IMAGES = {
  'NT-MAT-TPE': '/assets/neutro/tpe-yoga-mat.png',
  'NT-MAT-NBR': '/assets/neutro/nbr-yoga-mat.png',
  'NT-BALL-SM': '/assets/neutro/smooth-gym-ball.png',
  'NT-BALL-FR': '/assets/neutro/frosted-gym-ball.png',
  'NT-BALL-BOSU': '/assets/neutro/bosu-balance-ball.png',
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
    badge: 'Anti-Slip',
    name: 'nEUtRO TPE Yoga Mat',
    subtitle: 'High-grip cushion for floor release • nEUtRO dropship',
    priceNum: 950,
    price: '₹950',
    compareAt: '₹1,199',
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
    badge: 'Bestseller',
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
    badge: 'Newly Launched',
    name: 'nEUtRO Frosted Gym Ball',
    subtitle: 'Anti-slip core & pelvic stability • nEUtRO dropship',
    priceNum: 669,
    price: '₹669',
    compareAt: '₹799',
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
    badge: 'Bestseller',
    name: 'nEUtRO Blue Jumbo Loop',
    subtitle: 'Heavy strength & assisted drills',
    priceNum: 1500,
    price: '₹1,499.99',
    compareAt: '₹2,000.00',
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
    badge: 'Bestseller',
    name: 'nEUtRO Flat Band – Yellow',
    subtitle: 'Full-body somatic toning',
    priceNum: 399,
    price: '₹399',
    compareAt: '₹549.00',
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
    badge: 'Shatkona Craft',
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
    badge: 'Shatkona Craft',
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

const HERO_SLIDES = [
  {
    eyebrow: 'Welcome to nEUtRO & Shatkona',
    title: 'Your Essentials for a Perfect Home Workout',
    copy: 'Being healthy means having the strength, energy, and confidence to live life fully—built through daily consistency.',
    cta: 'Shop Now',
    category: 'all',
    image: HERO_IMAGES[0],
    imageAlt: 'Fitness woman training at home with resistance gear',
    gradient: 'linear-gradient(120deg, #102A43 0%, #1B4D3E 58%, #3B6E4C 100%)',
  },
  {
    eyebrow: 'Bulk & Clinic Orders',
    title: 'Get up to 25% Off on Bulk Orders',
    copy: 'Physiotherapy clinics, studios, and somatic centers—stock bands, mats, and balance tools in one cart.',
    cta: 'Explore Bands',
    category: 'bands',
    image: HERO_IMAGES[1],
    imageAlt: 'Female athlete stretching on mat in studio',
    gradient: 'linear-gradient(120deg, #1B4D3E 0%, #2C5E4F 55%, #8C6D2F 100%)',
  },
];

const NAV_TABS = [
  { key: 'all', label: 'All Products' },
  { key: 'mats_balls', label: 'Best for Physiotherapy' },
  { key: 'bands', label: 'Best Seller' },
  { key: 'tubes', label: 'Resistance Tubes' },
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
        loading="lazy"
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
        background: 'linear-gradient(135deg, #E2EFEA 0%, #F4F7E6 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        ...style,
      }}
    >
      <span style={{ fontSize: 30, color: '#1B4D3E' }}>{item.icon || '◻'}</span>
      <span style={{ fontSize: 10, fontWeight: 800, color: '#4B6359', letterSpacing: 0.4 }}>
        {item.sku}
      </span>
    </div>
  );
}

export default function StoreScreen() {
  const { addToCart } = useCart();

  const [partnerFilter, setPartnerFilter] = useState('neutro');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [toast, setToast] = useState('');
  const [cookieDismissed, setCookieDismissed] = useState(false);

  const returnTo = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const raw = params.get('returnTo');
      if (!raw) return null;
      const parsed = new URL(raw);
      if (parsed.hostname.endsWith('shatkonalife.com')) return parsed.toString();
      return null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    try {
      const sku = new URLSearchParams(window.location.search).get('sku');
      if (sku) setSearchQuery(sku);
    } catch {
      // ignore malformed query
    }
  }, []);

  useEffect(() => {
    setHeroImgFailed(false);
  }, [heroIdx]);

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

  const bestsellers = useMemo(
    () => orderedCatalog.slice(0, 4),
    [orderedCatalog]
  );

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

  const handleAddToCart = (product) => {
    addToCart(product);
    setToast(`Added ${product.name} to cart.`);
    window.clearTimeout(window.__shatkonaToastTimer);
    window.__shatkonaToastTimer = window.setTimeout(() => setToast(''), 2200);
  };

  const activeHero = HERO_SLIDES[heroIdx];

  const renderGridSection = (title, badgeLabel, items) => {
    if (!items.length) return null;
    return (
      <section style={styles.sectionBlock}>
        <div style={styles.sectionHeadingRow}>
          <div style={styles.sectionTitleWrap}>
            <h2 style={styles.sectionHeading}>{title}</h2>
            {badgeLabel ? <span style={styles.sectionTag}>{badgeLabel}</span> : null}
          </div>
          <span style={styles.countText}>{items.length} items</span>
        </div>

        <div style={styles.bestsellerGrid}>
          {items.map((item) => (
            <article key={item.id} style={styles.productCard}>
              <div style={styles.productMedia}>
                <ProductThumb item={item} />
                {item.badge ? <span style={styles.cornerBadge}>{item.badge}</span> : null}
                {item.partner === 'neutro' ? (
                  <span style={styles.brandChip}>nEUtRO</span>
                ) : null}
              </div>
              <div style={styles.productBody}>
                <div style={styles.productName}>{item.name}</div>
                <div style={styles.productSub}>{item.subtitle}</div>
                <div style={styles.priceRow}>
                  <strong style={styles.priceMain}>{item.price}</strong>
                  {item.compareAt ? (
                    <span style={styles.priceCompare}>{item.compareAt}</span>
                  ) : null}
                </div>
                <button
                  type="button"
                  style={styles.cardBtn}
                  onClick={() => handleAddToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.promoBar}>
        <span>25% Off on Bulk Orders • COD &amp; Prepaid across India</span>
        {returnTo ? (
          <a href={returnTo} style={styles.returnLink}>
            &larr; Back to Shatkona Life
          </a>
        ) : null}
      </div>

      <header style={styles.storeHeader}>
        <div style={styles.headerInner}>
          <div style={styles.brandLockup}>
            <span style={styles.brandMark}>nEUtRO</span>
            <span style={styles.brandDivider}>×</span>
            <span style={styles.brandSub}>Shatkona Store</span>
          </div>

          <nav aria-label="Store categories" style={styles.topNav}>
            {NAV_TABS.map((tab) => {
              const active = selectedCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSelectedCategory(tab.key)}
                  style={{
                    ...styles.navTab,
                    ...(active ? styles.navTabActive : null),
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main style={styles.main}>
        {toast ? <div style={styles.toast}>{toast}</div> : null}

        <section style={{ ...styles.heroBanner, background: activeHero.gradient }}>
          {activeHero.image && !heroImgFailed ? (
            <img
              src={activeHero.image}
              alt={activeHero.imageAlt}
              style={styles.heroBgImage}
              onError={() => setHeroImgFailed(true)}
            />
          ) : (
            <div style={styles.heroPlaceholderBadge} aria-hidden="true">
              HERO SLOT {heroIdx + 1}
            </div>
          )}
          <div style={styles.heroScrim} />
          <div style={styles.heroContent}>
            <span style={styles.heroEyebrow}>{activeHero.eyebrow}</span>
            <h1 style={styles.heroTitle}>{activeHero.title}</h1>
            <p style={styles.heroCopy}>{activeHero.copy}</p>
            <div style={styles.heroCtaRow}>
              <button
                type="button"
                style={styles.heroPrimaryBtn}
                onClick={() => setSelectedCategory(activeHero.category)}
              >
                {activeHero.cta}
              </button>
              <button
                type="button"
                style={styles.heroGhostBtn}
                onClick={() => setHeroIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              >
                Next Banner &rarr;
              </button>
            </div>
          </div>
        </section>

        <section style={styles.editorialStrip}>
          <div style={styles.editorialCard}>
            <span style={styles.editorialKicker}>Rehab &amp; Mobility</span>
            <strong>Bands, Loops &amp; Tubes</strong>
            <p style={styles.editorialCardP}>Progressive tension for shoulder, hip, and glute stability.</p>
          </div>
          <div style={styles.editorialCard}>
            <span style={styles.editorialKicker}>Floor &amp; Balance</span>
            <strong>Mats, Balls &amp; BOSU</strong>
            <p style={styles.editorialCardP}>Joint-friendly cushioning and proprioception gear.</p>
          </div>
          <div style={styles.editorialCard}>
            <span style={styles.editorialKicker}>Shatkona Craft</span>
            <strong>Hardwood Release Tools</strong>
            <p style={styles.editorialCardP}>Handcrafted fascia contour tools and trigger-point wands.</p>
          </div>
        </section>

        <div style={styles.toolbar}>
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
            placeholder="Search nEUtRO mats, bands, SKU, Shatkona wood..."
            style={styles.searchInput}
          />
        </div>

        {renderGridSection('Our Bestsellers', 'TOP PICK', bestsellers)}
        {renderGridSection('nEUtRO Mats & Gym Balls', 'PHYSIO GEAR', neutroMatsBalls)}
        {renderGridSection('nEUtRO Bands & Tubes', 'DROPSHIP', neutroBandsAndTubes)}
        {renderGridSection('Wooden Fascia Release Tools', 'SHATKONA', shatkonaWoodItems)}
      </main>

      <footer style={styles.footer}>
        <div style={styles.footerInner}>
          <div style={styles.footerBrandCol}>
            <div style={styles.brandLockup}>
              <span style={styles.brandMark}>nEUtRO</span>
              <span style={styles.brandDivider}>×</span>
              <span style={styles.brandSub}>Shatkona Life</span>
            </div>
            <p style={styles.footerCopy}>
              Non-clinical somatic self-care education &amp; curated recovery gear
              by Fasciamax Shatvayu Pvt Ltd.
            </p>
            <div style={styles.footerBtnRow}>
              <a
                href="https://app.shatkonalife.com/intake?returnTo=https%3A%2F%2Fapp.shatkonalife.com%2F"
                style={styles.footerPrimaryBtn}
              >
                Get Started
              </a>
              <a
                href="https://app.shatkonalife.com/login?returnTo=https%3A%2F%2Fapp.shatkonalife.com%2F"
                style={styles.footerSecondaryBtn}
              >
                Log in
              </a>
              <a
                href="https://app.shatkonalife.com/partner?returnTo=https%3A%2F%2Fapp.shatkonalife.com%2F"
                style={styles.footerSecondaryBtn}
              >
                Partner Portal
              </a>
              {returnTo ? (
                <a href={returnTo} style={styles.footerSecondaryBtn}>
                  Back to Shatkona Life
                </a>
              ) : null}
            </div>
          </div>

          <div style={styles.footerCol}>
            <h3 style={styles.footerHeading}>Store &amp; Ecosystem</h3>
            <button
              type="button"
              style={styles.footerLinkBtn}
              onClick={() => setSelectedCategory('all')}
            >
              Shop All Gear
            </button>
            <a
              href="https://www.somaticbharat.org"
              target="_blank"
              rel="noopener noreferrer"
              style={styles.footerLink}
            >
              Somatic Bharat
            </a>
            <a href="https://www.shatkonalife.com/help" style={styles.footerLink}>
              Shipping &amp; Returns
            </a>
            <a href="https://www.shatkonalife.com/terms.html" style={styles.footerLink}>
              Terms &amp; Conditions
            </a>
            <a href="https://www.shatkonalife.com/privacy.html" style={styles.footerLink}>
              Privacy Policy
            </a>
          </div>

          <div style={styles.footerCol}>
            <h3 style={styles.footerHeading}>Contact Us</h3>
            <div style={styles.footerActionStack}>
              <a
                href="https://wa.me/919395503196"
                target="_blank"
                rel="noopener noreferrer"
                style={styles.footerContactBtn}
              >
                WhatsApp +91 93955 03196
              </a>
              <a
                href="mailto:support@shatkonalife.com"
                style={styles.footerContactBtn}
              >
                Email support@shatkonalife.com
              </a>
            </div>
            <p style={styles.footerAddress}>
              Beltola, Guwahati, Assam - 781028
            </p>
          </div>
        </div>
      </footer>

      {!cookieDismissed ? (
        <div style={styles.cookieBar} role="region" aria-label="Cookie notice">
          <span>
            We use essential cookies to keep your cart and return-to-app routing working.
          </span>
          <div style={styles.cookieActions}>
            <button
              type="button"
              style={styles.cookieGhost}
              onClick={() => setCookieDismissed(true)}
            >
              Decline
            </button>
            <button
              type="button"
              style={styles.cookieAccept}
              onClick={() => setCookieDismissed(true)}
            >
              Accept
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    background: `radial-gradient(circle at 12% 8%, rgba(195,228,218,0.65) 0%, transparent 50%), linear-gradient(180deg, #EEF5F2 0%, ${BOTTOM_BONE_WHITE} 42%)`,
    color: '#1E2D28',
  },
  promoBar: {
    background: '#102A43',
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: 600,
    padding: '8px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  returnLink: {
    color: '#A7F3D0',
    textDecoration: 'none',
    fontWeight: 700,
  },
  storeHeader: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(8px)',
    borderBottom: '1px solid #DCE7E2',
  },
  headerInner: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '12px 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    flexWrap: 'wrap',
  },
  brandLockup: { display: 'flex', alignItems: 'center', gap: 6 },
  brandMark: {
    background: '#1B4D3E',
    color: '#F5DEC0',
    fontWeight: 900,
    fontSize: 14,
    padding: '5px 10px',
    borderRadius: 8,
    letterSpacing: 0.5,
  },
  brandDivider: { color: '#64748B', fontWeight: 700 },
  brandSub: { fontWeight: 800, fontSize: 14, color: '#102A43' },
  topNav: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  navTab: {
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: 999,
    padding: '7px 13px',
    fontSize: 12.5,
    fontWeight: 700,
    color: '#334155',
    cursor: 'pointer',
  },
  navTabActive: {
    background: '#1B4D3E',
    color: '#FFFFFF',
  },
  main: { maxWidth: 1200, margin: '0 auto', padding: '20px 20px 72px' },
  toast: {
    background: '#FFFFFF',
    border: '1px solid #B8D8A8',
    color: '#1B4D3E',
    borderRadius: 12,
    padding: '10px 14px',
    marginBottom: 16,
    fontWeight: 700,
    fontSize: 13,
  },
  heroBanner: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 22,
    padding: '44px 36px',
    color: '#FFFFFF',
    marginBottom: 18,
    boxShadow: '0 16px 36px rgba(16, 42, 67, 0.14)',
  },
  heroBgImage: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center top',
    zIndex: 0,
  },
  heroPlaceholderBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 2,
    background: 'rgba(16, 42, 67, 0.72)',
    border: '1px dashed rgba(245, 222, 192, 0.65)',
    color: '#F5DEC0',
    fontSize: 10.5,
    fontWeight: 800,
    letterSpacing: 0.6,
    padding: '5px 10px',
    borderRadius: 8,
  },
  heroScrim: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(95deg, rgba(16, 42, 67, 0.86) 0%, rgba(27, 77, 62, 0.66) 55%, rgba(16, 42, 67, 0.35) 100%)',
    zIndex: 1,
  },
  heroContent: { position: 'relative', zIndex: 2, maxWidth: 640 },
  heroEyebrow: {
    display: 'inline-block',
    background: 'rgba(255, 255, 255, 0.16)',
    padding: '5px 12px',
    borderRadius: 999,
    fontSize: 11.5,
    fontWeight: 700,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 'clamp(1.75rem, 3.4vw, 2.6rem)',
    lineHeight: 1.15,
    margin: '0 0 10px',
    fontWeight: 900,
  },
  heroCopy: {
    margin: '0 0 20px',
    fontSize: 14.5,
    lineHeight: 1.55,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  heroCtaRow: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  heroPrimaryBtn: {
    background: '#4E8D1C',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 10,
    padding: '11px 20px',
    fontWeight: 800,
    fontSize: 13.5,
    cursor: 'pointer',
  },
  heroGhostBtn: {
    background: 'rgba(255, 255, 255, 0.14)',
    color: '#FFFFFF',
    border: '1px solid rgba(255, 255, 255, 0.35)',
    borderRadius: 10,
    padding: '11px 16px',
    fontWeight: 700,
    fontSize: 13,
    cursor: 'pointer',
  },
  editorialStrip: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 12,
    marginBottom: 18,
  },
  editorialCard: {
    background: '#FFFFFF',
    border: '1px solid #DCE7E2',
    borderRadius: 16,
    padding: '16px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  editorialKicker: {
    fontSize: 10.5,
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: '#1B4D3E',
  },
  editorialCardP: { margin: 0, fontSize: 12.5, color: '#5B7167' },
  toolbar: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 10,
    marginBottom: 24,
  },
  partnerSwitchRow: { display: 'flex', gap: 8 },
  switchChip: {
    flex: 1,
    padding: '10px 12px',
    borderRadius: 12,
    border: '1px solid #C8DBD2',
    background: '#FFFFFF',
    color: '#4B6359',
    fontWeight: 800,
    fontSize: 12.5,
    cursor: 'pointer',
  },
  switchChipActive: {
    background: '#1B4D3E',
    borderColor: '#1B4D3E',
    color: '#F5DEC0',
  },
  searchInput: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '10px 14px',
    borderRadius: 12,
    border: '1px solid #C8DBD2',
    background: '#FFFFFF',
    color: '#1E2D28',
    fontSize: 13.5,
  },
  sectionBlock: { marginBottom: 32 },
  sectionHeadingRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionTitleWrap: { display: 'flex', alignItems: 'center', gap: 10 },
  sectionHeading: { margin: 0, fontSize: 20, fontWeight: 900, color: '#102A43' },
  sectionTag: {
    background: '#EAF5DF',
    border: '1px solid #B8D8A8',
    color: '#1F5C16',
    borderRadius: 999,
    padding: '3px 10px',
    fontSize: 10.5,
    fontWeight: 800,
  },
  countText: { fontSize: 12.5, color: '#5B7167', fontWeight: 700 },
  bestsellerGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
    gap: 16,
  },
  productCard: {
    background: '#FFFFFF',
    borderRadius: 16,
    border: '1px solid #DCE7E2',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 6px 18px rgba(16, 42, 67, 0.05)',
  },
  productMedia: {
    position: 'relative',
    height: 196,
    background: '#EAF3EF',
  },
  cornerBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    background: '#102A43',
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 800,
    padding: '4px 9px',
    borderRadius: 6,
  },
  brandChip: {
    position: 'absolute',
    top: 10,
    right: 10,
    background: 'rgba(27, 77, 62, 0.92)',
    color: '#F5DEC0',
    fontSize: 10,
    fontWeight: 800,
    padding: '4px 8px',
    borderRadius: 6,
  },
  productBody: {
    padding: 14,
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  productName: { fontSize: 14, fontWeight: 800, color: '#102A43', marginBottom: 4 },
  productSub: { fontSize: 12, color: '#5B7167', lineHeight: 1.4, marginBottom: 12 },
  priceRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 'auto',
    marginBottom: 10,
  },
  priceMain: { fontSize: 15.5, fontWeight: 900, color: '#1B4D3E' },
  priceCompare: { fontSize: 12, color: '#94A3B8', textDecoration: 'line-through' },
  cardBtn: {
    width: '100%',
    background: '#4E8D1C',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 10,
    padding: '10px 12px',
    fontSize: 12.5,
    fontWeight: 800,
    cursor: 'pointer',
  },
  footer: {
    background: '#F2F5F3',
    borderTop: '1px solid #DCE7E2',
    padding: '36px 20px 84px',
  },
  footerInner: {
    maxWidth: 1200,
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 28,
    alignItems: 'start',
  },
  footerBrandCol: { display: 'flex', flexDirection: 'column', gap: 12 },
  footerCopy: { margin: 0, fontSize: 13, lineHeight: 1.55, color: '#4B6359' },
  footerBtnRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  footerPrimaryBtn: {
    background: '#1B4D3E',
    color: '#FFFFFF',
    textDecoration: 'none',
    borderRadius: 10,
    padding: '9px 14px',
    fontSize: 12.5,
    fontWeight: 800,
  },
  footerSecondaryBtn: {
    background: '#FFFFFF',
    color: '#102A43',
    textDecoration: 'none',
    border: '1px solid #C8DBD2',
    borderRadius: 10,
    padding: '9px 14px',
    fontSize: 12.5,
    fontWeight: 700,
  },
  footerCol: { display: 'flex', flexDirection: 'column', gap: 8 },
  footerHeading: { margin: '0 0 4px', fontSize: 15, fontWeight: 900, color: '#102A43' },
  footerLink: { color: '#334155', textDecoration: 'none', fontSize: 13, fontWeight: 600 },
  footerLinkBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    textAlign: 'left',
    color: '#334155',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  footerActionStack: { display: 'flex', flexDirection: 'column', gap: 8 },
  footerContactBtn: {
    background: '#FFFFFF',
    color: '#1B4D3E',
    textDecoration: 'none',
    border: '1px solid #C8DBD2',
    borderRadius: 10,
    padding: '9px 12px',
    fontSize: 12.5,
    fontWeight: 700,
  },
  footerAddress: { margin: '4px 0 0', fontSize: 12, color: '#5B7167' },
  cookieBar: {
    position: 'fixed',
    left: 16,
    right: 16,
    bottom: 14,
    zIndex: 30,
    maxWidth: 1168,
    margin: '0 auto',
    background: '#102A43',
    color: '#F8FAFC',
    borderRadius: 14,
    padding: '12px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    fontSize: 12.5,
    boxShadow: '0 14px 32px rgba(15, 23, 42, 0.28)',
  },
  cookieActions: { display: 'flex', gap: 8 },
  cookieGhost: {
    background: 'transparent',
    color: '#CBD5E1',
    border: '1px solid #475569',
    borderRadius: 8,
    padding: '6px 12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  cookieAccept: {
    background: '#4E8D1C',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 8,
    padding: '6px 14px',
    fontWeight: 800,
    cursor: 'pointer',
  },
};
