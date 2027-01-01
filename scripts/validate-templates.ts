import { Resvg } from '@resvg/resvg-js';
import jsQR from 'jsqr';
import { ALL_QR_TYPES } from '../src/data/formatCatalog.js';
import { QR_TEMPLATES } from '../src/data/templates';
import { buildQRPayload, INITIAL_QR_INPUTS } from '../src/utils/qrPayload';
import {
  buildQRSvg,
  createQRMatrix,
  getEffectiveLogoUrl,
  getLayoutMetrics,
} from '../src/utils/qrSvgCore';

interface TemplateReportRow {
  id: string;
  title: string;
  category: string;
  qrType: string;
  payloadOk: boolean;
  noQrBloomHijack: boolean;
  quietZoneModules: number;
  logoEcOk: boolean;
  sizes: Record<string, string>;
  overall: 'PASS' | 'FAIL';
  notes: string[];
}

function decodeSvg(svg: string, expected: string): { ok: boolean; reason?: string } {
  const rendered = new Resvg(svg, { fitTo: { mode: 'original' } }).render();
  const data = new Uint8ClampedArray(
    rendered.pixels.buffer,
    rendered.pixels.byteOffset,
    rendered.pixels.byteLength
  );
  const decoded = jsQR(data, rendered.width, rendered.height, {
    inversionAttempts: 'attemptBoth',
  });
  if (!decoded) return { ok: false, reason: 'DECODE_FAILED' };
  if (decoded.data !== expected) return { ok: false, reason: 'PAYLOAD_MISMATCH' };
  return { ok: true };
}

function main() {
  const sizesToTest = [320, 512, 1024];
  const rows: TemplateReportRow[] = [];
  let passedTemplates = 0;
  let failedTemplates = 0;

  for (const tpl of QR_TEMPLATES) {
    const mergedInputs = { ...INITIAL_QR_INPUTS, ...tpl.inputPatch };
    const payload = buildQRPayload(tpl.qrType, mergedInputs);
    const notes: string[] = [];

    const noQrBloomHijack = !/https?:\/\/(www\.)?qrbloom\.online/i.test(payload);
    if (!noQrBloomHijack) notes.push('Contains qrbloom.online URL in sample payload');

    const matrix = createQRMatrix(payload, tpl.style.errorCorrection);
    const metrics = getLayoutMetrics(512, tpl.style, matrix.size);
    const modulePx = metrics.qrInnerSize / matrix.size;
    const quietZoneModules = Number((metrics.pad / modulePx).toFixed(2));
    if (quietZoneModules < 4) {
      notes.push(`Quiet zone ${quietZoneModules} < 4 modules`);
    }

    const hasLogo = Boolean(getEffectiveLogoUrl(tpl.style));
    const logoEcOk = !hasLogo || tpl.style.errorCorrection === 'H';
    if (!logoEcOk) notes.push('Logo present without EC level H');

    const sizes: Record<string, string> = {};
    let allSizesOk = true;
    for (const sz of sizesToTest) {
      const svg = buildQRSvg(payload, tpl.style, sz);
      const res = decodeSvg(svg, payload);
      sizes[`${sz}px`] = res.ok ? 'PASS' : res.reason || 'FAIL';
      if (!res.ok) {
        allSizesOk = false;
        notes.push(`${sz}px: ${res.reason}`);
      }
    }

    // Also test with transparent background rendered on white canvas check (SVG structural validity)
    const svgCheck = buildQRSvg(payload, { ...tpl.style, bgMode: 'solid' }, 512);
    const payloadOk = svgCheck.startsWith('<svg') && svgCheck.endsWith('</svg>');

    const overall: 'PASS' | 'FAIL' =
      payloadOk && noQrBloomHijack && quietZoneModules >= 4 && logoEcOk && allSizesOk
        ? 'PASS'
        : 'FAIL';

    if (overall === 'PASS') passedTemplates++;
    else failedTemplates++;

    rows.push({
      id: tpl.id,
      title: tpl.title,
      category: tpl.category,
      qrType: tpl.qrType,
      payloadOk,
      noQrBloomHijack,
      quietZoneModules,
      logoEcOk,
      sizes,
      overall,
      notes,
    });
  }

  // Test all 36 QR format payloads via ISO-safe square rendering at 512px
  const formatPass: string[] = [];
  const formatFail: { type: string; reason: string }[] = [];
  for (const type of ALL_QR_TYPES) {
    const payload = buildQRPayload(type as Parameters<typeof buildQRPayload>[0], INITIAL_QR_INPUTS);
    const svg = buildQRSvg(
      payload,
      {
        dotShape: 'square',
        eyeFrameShape: 'square',
        eyeCenterShape: 'square',
        fgColor: '#000000',
        bgColor: '#FFFFFF',
        transparentBg: false,
        bgMode: 'solid',
        bgGradientColor2: '#FFFFFF',
        bgGradientAngle: 135,
        bgPattern: 'none',
        bgCardRounded: false,
        bgCardPadding: 0,
        bgPresetId: 'none',
        bgImageDataUrl: null,
        bgImageBlur: 0,
        bgImageBrightness: 100,
        qrPanelColor: '#FFFFFF',
        gradientMode: 'none',
        gradientColor2: '#000000',
        gradientAngle: 135,
        customEyeColors: false,
        eyeFrameColor: '#000000',
        eyeCenterColor: '#000000',
        logoDataUrl: null,
        stickerId: null,
        logoShape: 'square',
        logoSizePercent: 18,
        logoPadding: true,
        logoPaddingPercent: 16,
        logoBgEnabled: true,
        frameStyle: 'none',
        frameText: 'Scan me',
        frameColor: '#0F172A',
        frameTextColor: '#FFFFFF',
        frameFontSize: 'md',
        exportSize: 1024,
        errorCorrection: 'M',
      },
      512
    );
    const res = decodeSvg(svg, payload);
    if (res.ok) formatPass.push(type);
    else formatFail.push({ type, reason: res.reason || 'FAIL' });
  }

  console.log(
    JSON.stringify(
      {
        summary: {
          templatesTotal: QR_TEMPLATES.length,
          templatesPassed: passedTemplates,
          templatesFailed: failedTemplates,
          formatsTotal: ALL_QR_TYPES.length,
          formatsPassed: formatPass.length,
          formatsFailed: formatFail.length,
        },
        failedTemplates: rows.filter((r) => r.overall === 'FAIL'),
        formatFailures: formatFail,
        allTemplates: rows,
      },
      null,
      2
    )
  );

  if (failedTemplates > 0 || formatFail.length > 0) {
    process.exit(1);
  }
}

main();
