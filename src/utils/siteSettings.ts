import { ErrorCorrectionLevel } from '../types/qr';
import { ADS_ENABLED } from './adsConfig';

export interface SiteSettings {
  maintenanceMode: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  adsenseEnabled: boolean;
  enableTemplates: boolean;
  enableTools: boolean;
  enableBlog: boolean;
  defaultErrorCorrection: ErrorCorrectionLevel;
  defaultExportSize: 256 | 512 | 1024 | 2048;
  maxBulkItems: number;
  supportEmail: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  maintenanceMode: false,
  announcementEnabled: false,
  announcementText: '',
  adsenseEnabled: ADS_ENABLED,
  enableTemplates: true,
  enableTools: true,
  enableBlog: true,
  defaultErrorCorrection: 'M',
  defaultExportSize: 1024,
  maxBulkItems: 200,
  supportEmail: 'qrbloom.contact@gmail.com',
};

export function getCachedSiteSettings(): SiteSettings {
  return DEFAULT_SITE_SETTINGS;
}
