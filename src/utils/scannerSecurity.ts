export interface ScannedPayloadAnalysis {
  kind: 'url' | 'blocked' | 'wifi' | 'vcard' | 'event' | 'upi' | 'mailto' | 'tel' | 'text';
  categoryLabel: string;
  canOpenExternally: boolean;
  blockedReason: string | null;
  hostname: string | null;
  protocol: string | null;
  warnings: string[];
}

const SHORTENER_HOSTS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'goo.gl',
  'rb.gy',
  'shorturl.at',
  'is.gd',
  'ow.ly',
  'tiny.cc',
  'rebrand.ly',
  'buff.ly',
]);

const EXECUTABLE_EXT_RE = /\.(apk|exe|msi|bat|cmd|scr|vbs|ps1|dmg|pkg|sh)(\?|#|$)/i;
const IPV4_HOST_RE = /^\d{1,3}(\.\d{1,3}){3}$/;

export function classifyScannedPayload(rawText: string): ScannedPayloadAnalysis {
  const trimmed = rawText.trim();
  const lower = trimmed.toLowerCase();

  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    const scheme = lower.split(':')[0] || 'unknown';
    return {
      kind: 'blocked',
      categoryLabel: 'Unsafe Script / Data URI',
      canOpenExternally: false,
      blockedReason: `Blocked potentially unsafe "${scheme}:" URI scheme. Do not execute untrusted script or data links from QR codes.`,
      hostname: null,
      protocol: `${scheme}:`,
      warnings: ['Dangerous URI scheme blocked from opening.'],
    };
  }

  if (/^WIFI:/i.test(trimmed)) {
    return {
      kind: 'wifi',
      categoryLabel: 'WiFi Credentials',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: null,
      warnings: [],
    };
  }
  if (/^BEGIN:VCARD/i.test(trimmed)) {
    return {
      kind: 'vcard',
      categoryLabel: 'Contact vCard',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: null,
      warnings: [],
    };
  }
  if (/^MECARD:/i.test(trimmed)) {
    return {
      kind: 'vcard',
      categoryLabel: 'Contact MeCard',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: null,
      warnings: [],
    };
  }
  if (/^BEGIN:VCALENDAR/i.test(trimmed)) {
    return {
      kind: 'event',
      categoryLabel: 'Calendar Event',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: null,
      warnings: [],
    };
  }
  if (/^upi:\/\/pay/i.test(trimmed)) {
    return {
      kind: 'upi',
      categoryLabel: 'UPI Payment Link',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: 'upi:',
      warnings: [
        'Verify the payee name and UPI VPA carefully before authorizing any payment.',
      ],
    };
  }
  if (/^mailto:/i.test(trimmed)) {
    return {
      kind: 'mailto',
      categoryLabel: 'Email Link',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: 'mailto:',
      warnings: [],
    };
  }
  if (/^tel:/i.test(trimmed)) {
    return {
      kind: 'tel',
      categoryLabel: 'Phone Number',
      canOpenExternally: false,
      blockedReason: null,
      hostname: null,
      protocol: 'tel:',
      warnings: [],
    };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const hostname = parsed.hostname.toLowerCase();
      const protocol = parsed.protocol.toLowerCase();
      const warnings: string[] = [];

      if (protocol === 'http:') {
        warnings.push('Uses unencrypted http:// instead of https://.');
      }
      if (parsed.username || parsed.password) {
        warnings.push(
          'Contains "@" credential syntax in URL, which is commonly used to disguise the real domain.'
        );
      }
      if (IPV4_HOST_RE.test(hostname) || hostname.startsWith('[')) {
        warnings.push('Points to a raw IP address instead of a named domain.');
      }
      if (hostname.split('.').some((label) => label.startsWith('xn--'))) {
        warnings.push(
          'Uses an internationalized punycode (xn--) domain; verify spelling carefully for lookalike domains.'
        );
      }
      if (SHORTENER_HOSTS.has(hostname)) {
        warnings.push(
          `Uses link shortener (${hostname}), which hides the final destination until opened.`
        );
      }
      if (EXECUTABLE_EXT_RE.test(parsed.pathname)) {
        warnings.push('URL path points to an executable or installer download.');
      }
      if (hostname.split('.').length >= 5 || trimmed.length > 220) {
        warnings.push('Unusually long or deeply nested URL; review destination host carefully.');
      }

      return {
        kind: 'url',
        categoryLabel: 'Website URL',
        canOpenExternally: true,
        blockedReason: null,
        hostname,
        protocol,
        warnings,
      };
    } catch {
      return {
        kind: 'text',
        categoryLabel: 'Malformed URL / Text',
        canOpenExternally: false,
        blockedReason: 'URL syntax could not be verified safely.',
        hostname: null,
        protocol: null,
        warnings: ['Malformed URL syntax; external opening disabled.'],
      };
    }
  }

  return {
    kind: 'text',
    categoryLabel: 'Plain Text',
    canOpenExternally: false,
    blockedReason: null,
    hostname: null,
    protocol: null,
    warnings: [],
  };
}
