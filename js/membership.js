// The public site is a preview. It never verifies payments or issues purchases.
// Native paid access requires a verified StoreKit transaction and is kept separate.
export const FREE_PORTAL_IDS = new Set(['midnight_tokyo','norwegian_cabin','underwater_hotel','moon_bus','attic_library','rainforest','sailboat']);
export const FREE_EPISODE_IDS = new Set([
  'nidra_deep_sleep','savasana_winddown','stoic_evening','silk_road_caravans',
  'sleeping_brain','voyager_interstellar','deep_sea_trenches','bamboo_cutter',
]);
const KEY = 'dream-portals-membership-v1';
const DAY = 86400000;
export function getMembership(now = Date.now()) {
  const free = {tier:'free', daysLeft:0, available:true};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw || raw.tier !== 'trial' || !Number.isFinite(raw.since)) return free;
    const expiresAt = raw.since + 30 * DAY;
    if (now >= expiresAt || now < raw.since) return {...free, available:false};
    return {tier:'trial', available:false, expiresAt, daysLeft:Math.ceil((expiresAt-now)/DAY)};
  } catch { return free; }
}
export const isPro = () => getMembership().tier === 'trial';
export const isPortalLocked = id => !FREE_PORTAL_IDS.has(id) && !isPro();
export const isEpisodeLocked = id => !FREE_EPISODE_IDS.has(id) && !isPro();
export function startFreeTrial() {
  if (!getMembership().available) return false;
  try {
    localStorage.setItem(KEY,JSON.stringify({tier:'trial', since:Date.now()}));
    return isPro();
  } catch { return false; }
}
