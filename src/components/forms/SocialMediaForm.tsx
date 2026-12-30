import {
  Bookmark,
  Facebook,
  Gamepad2,
  Ghost,
  Github,
  Instagram,
  Link2,
  Linkedin,
  MessageSquare,
  Music2,
  Radio,
  Twitter,
  Youtube,
} from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QRType, SocialPlatformType } from '../../types/qr';
import { SOCIAL_QR_TYPES } from '../../data/formatCatalog';
import { getPlatformIconDataUrl } from '../../utils/platformIcons';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export const SOCIAL_PLATFORM_TABS: {
  id: SocialPlatformType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
  sample: string;
}[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    icon: Instagram,
    placeholder: '@username or https://instagram.com/username',
    sample: '@qrbloom',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    icon: Youtube,
    placeholder: '@channel or https://youtube.com/@channel',
    sample: '@qrbloom',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: Facebook,
    placeholder: 'page-name or https://facebook.com/page',
    sample: 'qrbloom',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: Music2,
    placeholder: '@username or https://tiktok.com/@user',
    sample: '@qrbloom',
  },
  {
    id: 'twitter',
    label: 'X (Twitter)',
    icon: Twitter,
    placeholder: '@handle or https://x.com/handle',
    sample: '@qrbloom',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: Linkedin,
    placeholder: 'username or https://linkedin.com/in/username',
    sample: 'qrbloom-studio',
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    icon: Ghost,
    placeholder: 'username or https://snapchat.com/add/user',
    sample: 'qrbloom',
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    icon: Bookmark,
    placeholder: 'username or https://pinterest.com/username',
    sample: 'qrbloom',
  },
  {
    id: 'spotify',
    label: 'Spotify',
    icon: Radio,
    placeholder: 'https://open.spotify.com/artist/... or playlist link',
    sample: 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M',
  },
  {
    id: 'discord',
    label: 'Discord',
    icon: MessageSquare,
    placeholder: 'invite code or https://discord.gg/invite',
    sample: 'https://discord.gg/yourserver',
  },
  {
    id: 'twitch',
    label: 'Twitch',
    icon: Gamepad2,
    placeholder: 'channel or https://twitch.tv/channel',
    sample: 'qrbloom',
  },
  {
    id: 'github',
    label: 'GitHub',
    icon: Github,
    placeholder: 'username or https://github.com/username/repo',
    sample: 'qrbloom',
  },
  {
    id: 'linkinbio',
    label: 'Link in Bio',
    icon: Link2,
    placeholder: 'https://your-link-in-bio.com/you',
    sample: 'https://qrbloom.online',
  },
];

export const SOCIAL_PLATFORM_IDS = new Set<string>(SOCIAL_QR_TYPES);

interface SocialMediaFormProps extends DedicatedFormProps {
  activeType: QRType;
  onTypeChange: (type: QRType) => void;
}

export function SocialMediaForm({
  activeType,
  onTypeChange,
  inputs,
  onChange,
  onApplyPlatformIcon,
}: SocialMediaFormProps) {
  const [, setSearchParams] = useSearchParams();

  const activePlatform: SocialPlatformType = SOCIAL_PLATFORM_IDS.has(activeType)
    ? (activeType as SocialPlatformType)
    : 'instagram';

  const socialMeta =
    SOCIAL_PLATFORM_TABS.find((s) => s.id === activePlatform) ??
    SOCIAL_PLATFORM_TABS[0];

  const currentVal = inputs[socialMeta.id].handleOrUrl;
  const validationNotice = useMemo(() => {
    const trimmed = currentVal.trim();
    if (!trimmed) return null;
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
      return 'Only safe profile handles or https:// links are allowed.';
    }
    if (
      (socialMeta.id === 'linkinbio' || socialMeta.id === 'spotify') &&
      !/^https?:\/\//i.test(trimmed) &&
      !trimmed.includes('.')
    ) {
      return `Paste a full ${socialMeta.label} URL starting with https:// for best compatibility.`;
    }
    return null;
  }, [currentVal, socialMeta.id, socialMeta.label]);

  const handleSelectPlatform = (tabId: SocialPlatformType) => {
    onTypeChange(tabId);
    setSearchParams({ platform: tabId }, { replace: true });
    if (inputs[tabId].includeIcon) {
      onApplyPlatformIcon(getPlatformIconDataUrl(tabId));
    }
  };

  return (
    <SingleTypeFormShell
      title={`${socialMeta.label} QR Code`}
      onLoadSample={() => {
        onChange({
          ...inputs,
          [socialMeta.id]: {
            ...inputs[socialMeta.id],
            handleOrUrl: socialMeta.sample,
          },
        });
        if (inputs[socialMeta.id].includeIcon) {
          onApplyPlatformIcon(getPlatformIconDataUrl(socialMeta.id));
        }
      }}
      onClear={() =>
        onChange({
          ...inputs,
          [socialMeta.id]: { ...inputs[socialMeta.id], handleOrUrl: '' },
        })
      }
      headerSlot={
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
            Select Social or Link Channel ({SOCIAL_PLATFORM_TABS.length})
          </span>
          <div
            role="tablist"
            aria-label="Social Media Channels"
            className="flex flex-wrap gap-1.5"
          >
            {SOCIAL_PLATFORM_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activePlatform === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  data-active={active ? 'true' : 'false'}
                  aria-selected={active}
                  onClick={() => handleSelectPlatform(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      }
    >
      <div className="space-y-3.5">
        <div>
          <label
            htmlFor={`social-${socialMeta.id}`}
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            {socialMeta.id === 'linkinbio'
              ? 'Link in Bio URL'
              : socialMeta.id === 'discord'
                ? 'Discord Invite Link or Code'
                : `${socialMeta.label} Username or Profile URL`}
          </label>
          <input
            id={`social-${socialMeta.id}`}
            type="text"
            value={currentVal}
            onChange={(e) =>
              onChange({
                ...inputs,
                [socialMeta.id]: {
                  ...inputs[socialMeta.id],
                  handleOrUrl: e.target.value,
                },
              })
            }
            placeholder={socialMeta.placeholder}
            className="w-full px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
          />
          {validationNotice && (
            <p className="mt-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
              {validationNotice}
            </p>
          )}
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={inputs[socialMeta.id].includeIcon}
            onChange={(e) => {
              const checked = e.target.checked;
              onChange({
                ...inputs,
                [socialMeta.id]: {
                  ...inputs[socialMeta.id],
                  includeIcon: checked,
                },
              });
              onApplyPlatformIcon(
                checked ? getPlatformIconDataUrl(socialMeta.id) : null
              );
            }}
            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
          />
          <span>Place {socialMeta.label} icon in the center of the QR code</span>
        </label>
      </div>
    </SingleTypeFormShell>
  );
}
