/**
 * Econify Pro Billing Configuration (Stripe Payment Links + Customer Portal)
 *
 * After creating your Monthly (CA$4.99/mo) and Yearly (CA$45/yr) Payment Links
 * in the Stripe Dashboard, paste their URLs below.
 *
 * TIP: Start with Stripe Test Mode links (https://buy.stripe.com/test_...)
 * while testing, then swap to your Live Mode links when ready to accept real cards.
 */
export const BILLING_CONFIG = {
  // Monthly subscription: CA$4.99 / month
  monthlyPaymentLink: 'https://buy.stripe.com/test_eVq5kD5TL3xjdl8eh2cMM01',

  // Yearly subscription: CA$45 / year (Save 25%)
  yearlyPaymentLink: 'https://buy.stripe.com/test_14AeVd4PHfg1bd0a0McMM00',

  // Optional: Stripe Customer Portal link (Settings -> Billing -> Customer portal)
  // Lets Pro users cancel, update cards, or switch Monthly <-> Yearly themselves.
  customerPortalUrl: 'https://billing.stripe.com/p/login/test_14AeVd4PHfg1bd0a0McMM00',

  // Cloudflare Worker /tutor endpoint for the Pro AI Econ Tutor chatbot
  tutorWorkerUrl: 'https://econify-stripe-webhook.ynaasly-218.workers.dev/tutor'
};

export const FREE_SAVED_GRAPH_LIMIT = 3;

export function isBillingConfigured() {
  return Boolean(
    (BILLING_CONFIG.monthlyPaymentLink || '').trim() ||
    (BILLING_CONFIG.yearlyPaymentLink || '').trim()
  );
}

export function getStripeCheckoutUrl(interval = 'monthly', user = null) {
  const base = interval === 'yearly'
    ? (BILLING_CONFIG.yearlyPaymentLink || BILLING_CONFIG.monthlyPaymentLink || '').trim()
    : (BILLING_CONFIG.monthlyPaymentLink || BILLING_CONFIG.yearlyPaymentLink || '').trim();
  if (!base) return '';

  try {
    const url = new URL(base);
    if (user?.id) {
      url.searchParams.set('client_reference_id', String(user.id));
    }
    if (user?.email) {
      url.searchParams.set('locked_prefilled_email', String(user.email));
    }
    return url.toString();
  } catch {
    return base;
  }
}

export function getStripePortalUrl(user = null) {
  const base = (BILLING_CONFIG.customerPortalUrl || '').trim();
  if (!base) return '';
  try {
    const url = new URL(base);
    if (user?.email) {
      url.searchParams.set('prefilled_email', String(user.email));
    }
    return url.toString();
  } catch {
    return base;
  }
}

export function getTutorWorkerUrl() {
  return (BILLING_CONFIG.tutorWorkerUrl || '').trim();
}

function getWorkerEndpointUrl(pathname) {
  const base = getTutorWorkerUrl();
  if (!base) return '';
  try {
    return new URL(pathname, base).toString();
  } catch {
    return '';
  }
}

export function getRedeemCodeWorkerUrl() {
  return getWorkerEndpointUrl('/redeem-code');
}

export function getAdminCodesWorkerUrl() {
  return getWorkerEndpointUrl('/admin/codes');
}
