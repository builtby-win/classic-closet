/** Single source for how banners are grouped, ordered and labelled, shared by the left rail and the right-hand chip bar. */

export type BannerType = 'crate' | 'style-coupon' | 'shop' | 'covers';
export type BannerPhase = 'live' | 'upcoming' | 'past';

interface PhasedBanner {
  id: string;
  type: BannerType;
  daysLeft: number | null;
  isActive: boolean;
  isUpcoming?: boolean;
}

/** Crate banners get a short label, an icon and the catalog group their equips filter by. */
export const CRATE_CHIPS = [
  { bannerId: 'halloween-crate-oct26', group: 'halloween-crate', icon: '🎃', label: 'Halloween' },
  { bannerId: 'mystery-crate-nov26', group: 'mystery-crate', icon: '📦', label: 'Mystery' },
  { bannerId: 'mystery-crate-nov4', group: 'mystery-crate-2', icon: '🧸', label: 'Mystery · Nov 4' },
  { bannerId: 'mystery-crate-nov18', group: 'mystery-crate-3', icon: '🎁', label: 'Mystery · Nov 18' },
  { bannerId: 'mystery-crate-dec2', group: 'mystery-crate-4', icon: '🎄', label: 'Mystery · Dec 2' },
  { bannerId: 'mystery-crate-dec23', group: 'mystery-crate-5', icon: '❄️', label: 'Mystery · Dec 23' },
  { bannerId: 'black-friday-crate-nov25', group: 'black-friday-crate', icon: '🖤', label: 'Black Friday' },
  { bannerId: 'holiday-crate-dec16', group: 'holiday-crate', icon: '🎅', label: 'Holiday' },
  { bannerId: 'founder-crate-oct26', group: 'founder-crate', icon: '🎖️', label: "Founder's" },
] as const;

const TYPE_ICONS: Record<BannerType, string> = { crate: '📦', 'style-coupon': '💇', shop: '🍁', covers: '🧢' };

export function bannerPhase(card: PhasedBanner): BannerPhase {
  return card.isUpcoming ? 'upcoming' : card.isActive ? 'live' : 'past';
}

/** Live (soonest-ending first), then upcoming, then past: the order both sidebars show. */
export function groupBanners<T extends PhasedBanner>(cards: T[]): Record<BannerPhase, T[]> {
  return {
    live: cards.filter((c) => bannerPhase(c) === 'live').sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999)),
    upcoming: cards.filter((c) => bannerPhase(c) === 'upcoming'),
    past: cards.filter((c) => bannerPhase(c) === 'past'),
  };
}

export function bannerChipMeta(card: PhasedBanner & { label: string }): { icon: string; label: string; group?: string } {
  const chip = CRATE_CHIPS.find((c) => c.bannerId === card.id);
  return { icon: chip?.icon ?? TYPE_ICONS[card.type], label: chip?.label ?? card.label, group: chip?.group };
}

export function crateGroupOf(bannerId: string | null): string | undefined {
  return CRATE_CHIPS.find((c) => c.bannerId === bannerId)?.group;
}
