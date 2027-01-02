import type { QRStyleConfig } from '../types/qr';
import { AccountPlan, canUseFeature, getEntitlements } from './plans';
import { canUseFrame, getRequiredPlanForFrame, isValidFrameStyle } from './frames';

export interface StyleViolation {
  code:
    | 'frame_locked'
    | 'watermark_removal_locked'
    | 'transparent_bg_locked'
    | 'gradient_locked'
    | 'custom_eyes_locked'
    | 'custom_bg_locked'
    | 'custom_logo_locked'
    | 'export_size_exceeded'
    | 'export_format_locked';
  message: string;
  requiredPlan: 'pro' | 'premium';
}

export type ExportFormat = 'png' | 'transparent-png' | 'svg' | 'pdf';

export function isWatermarkMandatory(plan: AccountPlan): boolean {
  return !canUseFeature(plan, 'watermarkRemoval');
}

/**
 * Validates requested QR style & export format against authoritative plan entitlements.
 * Used both on the client (for UX feedback) and on the backend (returning HTTP 403).
 */
export function validateStyleForPlan(
  style: Partial<QRStyleConfig>,
  plan: AccountPlan,
  format: ExportFormat = 'png'
): StyleViolation[] {
  const violations: StyleViolation[] = [];
  const entitlements = getEntitlements(plan);

  if (format === 'svg' && !entitlements.features.svgExport) {
    violations.push({
      code: 'export_format_locked',
      message: 'SVG vector export requires a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  } else if (format === 'pdf' && !entitlements.features.pdfExport) {
    violations.push({
      code: 'export_format_locked',
      message: 'PDF print export requires a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  } else if (format === 'transparent-png' && !entitlements.features.transparentPngExport) {
    violations.push({
      code: 'export_format_locked',
      message: 'Transparent PNG export requires a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (style.frameStyle && style.frameStyle !== 'none') {
    if (!isValidFrameStyle(style.frameStyle) || !canUseFrame(plan, style.frameStyle)) {
      const req = getRequiredPlanForFrame(style.frameStyle) ?? 'premium';
      violations.push({
        code: 'frame_locked',
        message: `Frame "${style.frameStyle}" requires a ${req === 'premium' ? 'Premium' : 'Pro'} plan.`,
        requiredPlan: req,
      });
    }
  }

  if (isWatermarkMandatory(plan) && style.showWatermark === false) {
    violations.push({
      code: 'watermark_removal_locked',
      message: 'Removing the QRBloom watermark requires a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (
    (style.transparentBg === true || style.bgMode === 'transparent') &&
    !entitlements.features.transparentPngExport
  ) {
    violations.push({
      code: 'transparent_bg_locked',
      message: 'Transparent backgrounds require a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (
    style.gradientMode &&
    style.gradientMode !== 'none' &&
    !entitlements.features.customGradients
  ) {
    violations.push({
      code: 'gradient_locked',
      message: 'Custom gradients require a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (style.customEyeColors === true && !entitlements.features.customEyeColors) {
    violations.push({
      code: 'custom_eyes_locked',
      message: 'Custom eye colors require a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (
    ((style.bgMode === 'gradient' || style.bgMode === 'preset' || style.bgMode === 'image') ||
      (style.bgPattern && style.bgPattern !== 'none') ||
      (style.bgPresetId && style.bgPresetId !== 'none') ||
      Boolean(style.bgImageDataUrl)) &&
    !entitlements.features.customBackgrounds
  ) {
    violations.push({
      code: 'custom_bg_locked',
      message: 'QR Canvas backgrounds and patterns require a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (
    (Boolean(style.logoDataUrl) || Boolean(style.stickerId)) &&
    !entitlements.features.customLogo
  ) {
    violations.push({
      code: 'custom_logo_locked',
      message: 'Custom center logos and icons require a Pro or Premium plan.',
      requiredPlan: 'pro',
    });
  }

  if (
    typeof style.exportSize === 'number' &&
    Number.isFinite(style.exportSize) &&
    style.exportSize > entitlements.maxExportSize
  ) {
    violations.push({
      code: 'export_size_exceeded',
      message: `Export size ${style.exportSize}px exceeds the ${entitlements.label} plan limit (${entitlements.maxExportSize}px).`,
      requiredPlan: style.exportSize > 2048 ? 'premium' : 'pro',
    });
  }

  return violations;
}

/**
 * Returns a strictly plan-compliant QRStyleConfig.
 * Guest & Free plans ALWAYS get showWatermark: true and allowed frames/sizes/options only.
 */
export function enforcePlanStyle(
  style: QRStyleConfig,
  plan: AccountPlan
): QRStyleConfig {
  const entitlements = getEntitlements(plan);
  const next: QRStyleConfig = { ...style };

  // Frame restriction
  if (!isValidFrameStyle(next.frameStyle) || !canUseFrame(plan, next.frameStyle)) {
    next.frameStyle = 'none';
  }

  // Watermark enforcement (Guest & Free MUST always include watermark)
  if (isWatermarkMandatory(plan)) {
    next.showWatermark = true;
    next.watermarkScale = 1;
  } else {
    next.showWatermark = next.showWatermark === true;
    next.watermarkScale =
      typeof next.watermarkScale === 'number' && Number.isFinite(next.watermarkScale)
        ? Math.max(0.7, Math.min(1.0, next.watermarkScale))
        : 1;
  }

  // Pro/Premium styling restrictions
  if (!entitlements.features.customGradients) {
    next.gradientMode = 'none';
  }
  if (!entitlements.features.customEyeColors) {
    next.customEyeColors = false;
  }
  if (!entitlements.features.customLogo) {
    next.logoDataUrl = null;
    next.stickerId = null;
  }
  if (!entitlements.features.customBackgrounds) {
    next.bgPattern = 'none';
    next.bgPresetId = 'none';
    next.bgImageDataUrl = null;
    if (next.bgMode === 'gradient' || next.bgMode === 'preset' || next.bgMode === 'image') {
      next.bgMode = 'solid';
    }
  }
  if (!entitlements.features.transparentPngExport) {
    next.transparentBg = false;
    if (next.bgMode === 'transparent') {
      next.bgMode = 'solid';
    }
  }

  // Export size clamp
  const safeSize = Number.isFinite(next.exportSize) ? Math.round(next.exportSize) : 1024;
  next.exportSize = Math.max(256, Math.min(entitlements.maxExportSize, safeSize));

  return next;
}
