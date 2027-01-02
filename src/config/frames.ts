import type { AccountPlan } from './plans';
import type { FrameStyle } from '../types/qr';

export type FrameTier = 'free' | 'pro' | 'premium';

export type FrameCategory =
  | 'Minimal'
  | 'Modern'
  | 'Business'
  | 'Social'
  | 'Marketing'
  | 'Hospitality'
  | 'Retail'
  | 'Events'
  | 'Celebration'
  | 'Geometric'
  | 'Classic';

export interface QRFrameOption {
  id: Exclude<FrameStyle, 'none'>;
  label: string;
  category: FrameCategory;
  tier: FrameTier;
  description: string;
  defaultLabel: string;
}

/**
 * Exactly 30 professionally designed QR Canvas frames:
 * - Free: 5 frames
 * - Pro: 10 additional frames
 * - Premium: 15 additional exclusive frames
 * ('none' is rendered separately as the no-frame baseline.)
 */
export const QR_FRAMES: readonly QRFrameOption[] = [
  // ── FREE (5) ──────────────────────────────────────────────
  {
    id: 'bottom',
    label: 'Bottom Bar',
    category: 'Minimal',
    tier: 'free',
    description: 'Clean solid footer bar beneath the QR code.',
    defaultLabel: 'Scan me',
  },
  {
    id: 'card',
    label: 'Outline Card',
    category: 'Minimal',
    tier: 'free',
    description: 'Crisp single-line bordered card with bottom caption.',
    defaultLabel: 'Scan me',
  },
  {
    id: 'rounded-card',
    label: 'Soft Pill',
    category: 'Modern',
    tier: 'free',
    description: 'Tinted rounded card with floating capsule CTA.',
    defaultLabel: 'Scan me',
  },
  {
    id: 'brackets',
    label: 'Corner Brackets',
    category: 'Minimal',
    tier: 'free',
    description: 'Viewfinder-style corner guides around the quiet zone.',
    defaultLabel: 'Scan me',
  },
  {
    id: 'minimal-line',
    label: 'Minimal Rule',
    category: 'Minimal',
    tier: 'free',
    description: 'Editorial hairline top & bottom accent rule.',
    defaultLabel: 'Scan me',
  },

  // ── PRO (10) ──────────────────────────────────────────────
  {
    id: 'banner',
    label: 'Top & Bottom Banner',
    category: 'Marketing',
    tier: 'pro',
    description: 'Bold dual-bar marketing frame with top header.',
    defaultLabel: 'Scan me',
  },
  {
    id: 'badge',
    label: 'Header Badge',
    category: 'Business',
    tier: 'pro',
    description: 'Corporate bordered badge with top SCAN pill.',
    defaultLabel: 'Scan now',
  },
  {
    id: 'speech-bubble',
    label: 'Speech Bubble',
    category: 'Social',
    tier: 'pro',
    description: 'Friendly pointed callout bubble for chats & reviews.',
    defaultLabel: 'Chat with us',
  },
  {
    id: 'ticket',
    label: 'Ticket Stub',
    category: 'Events',
    tier: 'pro',
    description: 'Perforated stub with side notches and dashed tear line.',
    defaultLabel: 'Admit one',
  },
  {
    id: 'phone-frame',
    label: 'Phone Mockup',
    category: 'Modern',
    tier: 'pro',
    description: 'Sleek smartphone silhouette with speaker notch.',
    defaultLabel: 'Open on phone',
  },
  {
    id: 'ribbon-banner',
    label: 'Ribbon Banner',
    category: 'Marketing',
    tier: 'pro',
    description: 'Overhanging notched ribbon bar across the footer.',
    defaultLabel: 'Special offer',
  },
  {
    id: 'dashed-border',
    label: 'Dashed Stitch',
    category: 'Marketing',
    tier: 'pro',
    description: 'Coupon-style stitched border with rounded label.',
    defaultLabel: 'Claim coupon',
  },
  {
    id: 'shadow-card',
    label: 'Offset Shadow',
    category: 'Modern',
    tier: 'pro',
    description: 'Tactile neo-brutalist card with solid drop shadow.',
    defaultLabel: 'Scan me',
  },
  {
    id: 'double-border',
    label: 'Double Frame',
    category: 'Business',
    tier: 'pro',
    description: 'Executive concentric double-line border design.',
    defaultLabel: 'Visit website',
  },
  {
    id: 'menu-card',
    label: 'Bistro Menu',
    category: 'Hospitality',
    tier: 'pro',
    description: 'Restaurant-ready framed card with top divider accent.',
    defaultLabel: 'View menu',
  },

  // ── PREMIUM (15) ──────────────────────────────────────────
  {
    id: 'geometric-tech',
    label: 'Tech Grid',
    category: 'Geometric',
    tier: 'premium',
    description: 'Futuristic chamfered corners with HUD ticks.',
    defaultLabel: 'Launch app',
  },
  {
    id: 'gift-tag',
    label: 'Gift Ribbon',
    category: 'Celebration',
    tier: 'premium',
    description: 'Celebration hang-tag with bow accent and eyelet.',
    defaultLabel: 'Open gift',
  },
  {
    id: 'polaroid-frame',
    label: 'Polaroid Print',
    category: 'Social',
    tier: 'premium',
    description: 'Instant-photo layout with generous caption shelf.',
    defaultLabel: 'See photos',
  },
  {
    id: 'shopping-bag',
    label: 'Retail Bag',
    category: 'Retail',
    tier: 'premium',
    description: 'Boutique shopping bag silhouette with curved handle.',
    defaultLabel: 'Shop now',
  },
  {
    id: 'event-pass',
    label: 'Event Pass',
    category: 'Events',
    tier: 'premium',
    description: 'Conference lanyard badge with punched slot hole.',
    defaultLabel: 'VIP check-in',
  },
  {
    id: 'vip-crest',
    label: 'VIP Crest',
    category: 'Classic',
    tier: 'premium',
    description: 'Elevated crest border with diamond corner accents.',
    defaultLabel: 'Exclusive access',
  },
  {
    id: 'magazine-cover',
    label: 'Editorial Cover',
    category: 'Modern',
    tier: 'premium',
    description: 'Publication masthead bar with crisp bottom rule.',
    defaultLabel: 'Read story',
  },
  {
    id: 'social-post',
    label: 'Social Card',
    category: 'Social',
    tier: 'premium',
    description: 'Clean profile post card with header dots & CTA.',
    defaultLabel: 'Follow us',
  },
  {
    id: 'table-tent',
    label: 'Table Stand',
    category: 'Hospitality',
    tier: 'premium',
    description: 'Café counter stand with angled base foot.',
    defaultLabel: 'Order at table',
  },
  {
    id: 'promo-burst',
    label: 'Promo Starburst',
    category: 'Marketing',
    tier: 'premium',
    description: 'High-impact campaign frame with starburst badge.',
    defaultLabel: 'Save 20% today',
  },
  {
    id: 'certificate',
    label: 'Seal Certificate',
    category: 'Business',
    tier: 'premium',
    description: 'Formal ornamental border with corner rosettes.',
    defaultLabel: 'Verify credential',
  },
  {
    id: 'neon-glow',
    label: 'Neon Halo',
    category: 'Geometric',
    tier: 'premium',
    description: 'High-contrast halo outline with dual-tone edge.',
    defaultLabel: 'Scan to connect',
  },
  {
    id: 'stamp-edge',
    label: 'Postage Stamp',
    category: 'Classic',
    tier: 'premium',
    description: 'Scalloped perforated stamp silhouette.',
    defaultLabel: 'Track parcel',
  },
  {
    id: 'arch-window',
    label: 'Classic Arch',
    category: 'Events',
    tier: 'premium',
    description: 'Graceful arched header frame for invitations.',
    defaultLabel: 'RSVP here',
  },
  {
    id: 'luxe-monogram',
    label: 'Luxe Emblem',
    category: 'Classic',
    tier: 'premium',
    description: 'Layered architectural frame with top emblem crest.',
    defaultLabel: 'Discover more',
  },
];

export const FRAME_MAP: Record<Exclude<FrameStyle, 'none'>, QRFrameOption> = QR_FRAMES.reduce(
  (acc, frame) => {
    acc[frame.id] = frame;
    return acc;
  },
  {} as Record<Exclude<FrameStyle, 'none'>, QRFrameOption>
);

export const FREE_FRAME_IDS: ReadonlySet<FrameStyle> = new Set<FrameStyle>([
  'none',
  ...QR_FRAMES.filter((f) => f.tier === 'free').map((f) => f.id),
]);

export const PRO_FRAME_IDS: ReadonlySet<FrameStyle> = new Set<FrameStyle>([
  'none',
  ...QR_FRAMES.filter((f) => f.tier === 'free' || f.tier === 'pro').map((f) => f.id),
]);

export const ALL_FRAME_IDS: ReadonlySet<FrameStyle> = new Set<FrameStyle>([
  'none',
  ...QR_FRAMES.map((f) => f.id),
]);

export const FRAME_COUNTS = {
  total: QR_FRAMES.length,
  free: QR_FRAMES.filter((f) => f.tier === 'free').length,
  pro: QR_FRAMES.filter((f) => f.tier === 'pro').length,
  premium: QR_FRAMES.filter((f) => f.tier === 'premium').length,
} as const;

export function getFrameOption(frameId: FrameStyle): QRFrameOption | null {
  if (frameId === 'none') return null;
  return FRAME_MAP[frameId] ?? null;
}

export function getFrameTier(frameId: FrameStyle): FrameTier {
  if (frameId === 'none') return 'free';
  return FRAME_MAP[frameId]?.tier ?? 'premium';
}

export function isValidFrameStyle(value: unknown): value is FrameStyle {
  return typeof value === 'string' && ALL_FRAME_IDS.has(value as FrameStyle);
}

export function canUseFrame(plan: AccountPlan, frameId: FrameStyle): boolean {
  if (frameId === 'none') return true;
  if (!ALL_FRAME_IDS.has(frameId)) return false;
  if (plan === 'premium') return true;
  if (plan === 'pro') return PRO_FRAME_IDS.has(frameId);
  return FREE_FRAME_IDS.has(frameId);
}

export function getRequiredPlanForFrame(frameId: FrameStyle): Exclude<FrameTier, 'free'> | null {
  const tier = getFrameTier(frameId);
  return tier === 'free' ? null : tier;
}
