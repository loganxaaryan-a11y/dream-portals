// Dream Portals+ Membership & Stripe-ready Unlock Engine
// Single `isPro()` gate designed for Web (Stripe Payment Links w/ Apple Pay & Google Pay)
// and future native iOS/Android wrappers (Capacitor + RevenueCat).

export const STRIPE_CONFIG = {
  // Paste your live Stripe Payment Link URLs here once created in Stripe Dashboard.
  // Configure each Stripe Payment Link's "After payment" redirect to:
  //   https://yourdomain.com/?dream_pass=pro&plan=annual&session_id={CHECKOUT_SESSION_ID}
  monthlyUrl: '',
  annualUrl: '',
  lifetimeUrl: '',
  portalUrl: '',
};

export const PLANS = [
  {
    id: 'annual',
    name: 'Annual',
    price: '$29.99',
    cadence: '/ year',
    sub: '$2.50 / mo · 30-day free trial',
    badge: 'Most Popular',
    cta: 'Start 30-Day Free Trial',
  },
  {
    id: 'monthly',
    name: 'Monthly',
    price: '$3.99',
    cadence: '/ month',
    sub: 'Cancel anytime · Apple Pay & cards',
    badge: null,
    cta: 'Subscribe Monthly',
  },
  {
    id: 'lifetime',
    name: 'Lifetime Pass',
    price: '$120',
    cadence: 'once',
    sub: 'Every future session included · No subscription ever',
    badge: 'Limited',
    cta: 'Unlock Lifetime Access',
  },
];

// Generous free tier so every visitor experiences the full craft across every category
export const FREE_PORTAL_IDS = new Set([
  'moon_bus',
  'attic_library',
  'rainforest',
  'sailboat',
]);

export const FREE_EPISODE_IDS = new Set([
  'nidra_deep_sleep',
  'savasana_winddown',
  'stoic_evening',
  'silk_road_caravans',
  'sleeping_brain',
  'voyager_interstellar',
  'deep_sea_trenches',
  'bamboo_cutter',
]);

const STORAGE_KEY = 'dream-portals-membership-v1';
const TRIAL_DAYS = 30;

export function getMembership() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (raw.tier === 'pro') {
      return { tier: 'pro', plan: raw.plan || 'lifetime', since: raw.since || Date.now(), daysLeft: null };
    }
    if (raw.tier === 'trial' && raw.expiresAt) {
      const remaining = raw.expiresAt - Date.now();
      if (remaining > 0) {
        return {
          tier: 'trial',
          plan: 'trial',
          since: raw.since || Date.now(),
          expiresAt: raw.expiresAt,
          daysLeft: Math.max(1, Math.ceil(remaining / 86_400_000)),
        };
      }
    }
  } catch {}
  return { tier: 'free', plan: 'free', since: null, daysLeft: 0 };
}

export function isPro() {
  const m = getMembership();
  return m.tier === 'pro' || m.tier === 'trial';
}

export function isPortalLocked(portalId) {
  if (isPro()) return false;
  return !FREE_PORTAL_IDS.has(portalId);
}

export function isEpisodeLocked(episodeId) {
  if (isPro()) return false;
  return !FREE_EPISODE_IDS.has(episodeId);
}

export function startFreeTrial() {
  const now = Date.now();
  const payload = {
    tier: 'trial',
    plan: 'trial',
    since: now,
    expiresAt: now + TRIAL_DAYS * 86_400_000,
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {}
  return getMembership();
}

export function activatePro(plan = 'annual', source = 'stripe') {
  const payload = {
    tier: 'pro',
    plan,
    source,
    since: Date.now(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {}
  return getMembership();
}

export function redeemPassCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code) return { ok: false, message: 'Enter a pass code to unlock.' };
  // Supports founder codes and structured Stripe/Lemon Squeezy pass keys (DP-XXXX-XXXX)
  const validFormat =
    /^DP-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code) ||
    code === 'DREAMPORTALS-FOUNDER' ||
    code === 'NIDRA-VIP';
  if (!validFormat) {
    return { ok: false, message: 'Code not recognized. Check your confirmation email or start a 30-day trial.' };
  }
  activatePro('lifetime', 'pass-code');
  return { ok: true, message: 'Dream Portals+ unlocked. Welcome to full rest.' };
}

export function getCheckoutUrl(planId) {
  if (planId === 'monthly') return STRIPE_CONFIG.monthlyUrl;
  if (planId === 'lifetime') return STRIPE_CONFIG.lifetimeUrl;
  return STRIPE_CONFIG.annualUrl;
}

/** Auto-unlock when returning from a Stripe Payment Link success redirect. */
export function checkUrlUnlock() {
  try {
    const params = new URLSearchParams(window.location.search);
    const pass = params.get('dream_pass');
    const sessionId = params.get('session_id');
    const plan = params.get('plan') || 'annual';
    if (pass === 'pro' || (sessionId && sessionId.startsWith('cs_'))) {
      activatePro(plan, 'stripe-redirect');
      params.delete('dream_pass');
      params.delete('session_id');
      params.delete('plan');
      const clean = params.toString();
      const nextUrl = `${window.location.pathname}${clean ? `?${clean}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
      return true;
    }
  } catch {}
  return false;
}
