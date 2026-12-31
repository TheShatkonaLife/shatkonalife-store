let razorpayScriptPromise = null;

export function loadRazorpayCheckout() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Razorpay requires a browser environment.'));
  }
  if (window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-razorpay-checkout="true"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.Razorpay), { once: true });
        existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay Checkout.')), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.dataset.razorpayCheckout = 'true';
      script.onload = () => resolve(window.Razorpay);
      script.onerror = () => reject(new Error('Failed to load Razorpay Checkout.'));
      document.body.appendChild(script);
    });
  }
  return razorpayScriptPromise;
}

export async function openRazorpayModal(options) {
  const RazorpayCtor = await loadRazorpayCheckout();
  return new Promise((resolve, reject) => {
    const rzp = new RazorpayCtor({
      ...options,
      handler: (response) => resolve({ status: 'success', response }),
      modal: {
        ondismiss: () => resolve({ status: 'dismissed' }),
      },
    });
    rzp.on('payment.failed', (err) => reject(err?.error || err));
    rzp.open();
  });
}
