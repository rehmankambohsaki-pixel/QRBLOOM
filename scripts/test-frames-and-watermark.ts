import assert from 'node:assert/strict';
import { Resvg } from '@resvg/resvg-js';
import jsQR from 'jsqr';
import { jsPDF } from 'jspdf';
import {
  FRAME_COUNTS,
  QR_FRAMES,
  canUseFrame,
  getFrameTier,
  getRequiredPlanForFrame,
} from '../src/config/frames';
import {
  enforcePlanStyle,
  isWatermarkMandatory,
  validateStyleForPlan,
} from '../src/config/entitlementEnforcer';
import { DEFAULT_QR_STYLE, buildQRSvg } from '../src/utils/qrSvgCore';
import type { FrameStyle, QRStyleConfig } from '../src/types/qr';

const TEST_PAYLOADS: Array<{ name: string; payload: string }> = [
  { name: 'URL', payload: 'https://qrbloom.online/pricing?ref=frame-test' },
  { name: 'WiFi', payload: 'WIFI:T:WPA;S:QRBloomGuest;P:BloomSafe2027;;' },
  {
    name: 'vCard',
    payload: 'BEGIN:VCARD\nVERSION:3.0\nN:Khan;Sara;;;\nFN:Sara Khan\nTEL:+923001234567\nEND:VCARD',
  },
  { name: 'Text', payload: 'QRBloom Official Frame & Watermark Verification 2027' },
];

function decodeSvgWithJsQr(svg: string, width = 640): string | null {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    background: '#FFFFFF',
  });
  const rendered = resvg.render();
  const rgba = new Uint8ClampedArray(rendered.pixels);
  const decoded = jsQR(rgba, rendered.width, rendered.height, {
    inversionAttempts: 'attemptBoth',
  });
  return decoded?.data ?? null;
}

console.log('=== QRBloom 30 Frames + Watermark + Security Decode Test ===\n');

// 1. Frame registry counts & uniqueness
assert.equal(FRAME_COUNTS.total, 30, `Expected exactly 30 frames, got ${FRAME_COUNTS.total}`);
assert.equal(FRAME_COUNTS.free, 5, `Expected 5 Free frames, got ${FRAME_COUNTS.free}`);
assert.equal(FRAME_COUNTS.pro, 10, `Expected 10 Pro frames, got ${FRAME_COUNTS.pro}`);
assert.equal(FRAME_COUNTS.premium, 15, `Expected 15 Premium frames, got ${FRAME_COUNTS.premium}`);

const uniqueIds = new Set(QR_FRAMES.map((f) => f.id));
assert.equal(uniqueIds.size, 30, 'All 30 frame IDs must be unique');
console.log(
  `PASS: Frame registry has exactly 30 unique frames (${FRAME_COUNTS.free} Free, ${FRAME_COUNTS.pro} Pro, ${FRAME_COUNTS.premium} Premium).`
);

// 2. Plan-based frame & watermark authorization checks
assert.equal(isWatermarkMandatory('guest'), true);
assert.equal(isWatermarkMandatory('free'), true);
assert.equal(isWatermarkMandatory('pro'), false);
assert.equal(isWatermarkMandatory('premium'), false);

for (const frame of QR_FRAMES) {
  const tier = getFrameTier(frame.id);
  assert.equal(canUseFrame('guest', frame.id), tier === 'free', `guest access mismatch for ${frame.id}`);
  assert.equal(canUseFrame('free', frame.id), tier === 'free', `free access mismatch for ${frame.id}`);
  assert.equal(
    canUseFrame('pro', frame.id),
    tier === 'free' || tier === 'pro',
    `pro access mismatch for ${frame.id}`
  );
  assert.equal(canUseFrame('premium', frame.id), true, `premium access mismatch for ${frame.id}`);

  if (tier === 'pro') {
    assert.equal(getRequiredPlanForFrame(frame.id), 'pro');
    const freeViolations = validateStyleForPlan({ frameStyle: frame.id }, 'free', 'png');
    assert.ok(freeViolations.some((v) => v.code === 'frame_locked'));
  } else if (tier === 'premium') {
    assert.equal(getRequiredPlanForFrame(frame.id), 'premium');
    const proViolations = validateStyleForPlan({ frameStyle: frame.id }, 'pro', 'png');
    assert.ok(proViolations.some((v) => v.code === 'frame_locked' && v.requiredPlan === 'premium'));
  }
}

assert.ok(
  validateStyleForPlan({ showWatermark: false }, 'free', 'png').some(
    (v) => v.code === 'watermark_removal_locked'
  )
);
assert.ok(
  validateStyleForPlan({ showWatermark: false }, 'guest', 'png').some(
    (v) => v.code === 'watermark_removal_locked'
  )
);
assert.equal(
  validateStyleForPlan({ showWatermark: false }, 'pro', 'png').length,
  0
);
const forcedFree = enforcePlanStyle(
  {
    ...DEFAULT_QR_STYLE,
    frameStyle: 'vip-crest',
    showWatermark: false,
    exportSize: 4000,
    transparentBg: true,
    bgMode: 'transparent',
  },
  'free'
);
assert.equal(forcedFree.frameStyle, 'none');
assert.equal(forcedFree.showWatermark, true);
assert.equal(forcedFree.exportSize, 1024);
assert.equal(forcedFree.transparentBg, false);
console.log('PASS: Frame tier access, watermark mandate, and style enforcement verified.');

// 3. Decode ALL 30 frames + 'none' with jsQR across watermark ON & OFF
const framesToTest: FrameStyle[] = ['none', ...QR_FRAMES.map((f) => f.id)];
let totalDecodes = 0;
let passedDecodes = 0;
const failures: string[] = [];

for (const frameId of framesToTest) {
  for (const showWatermark of [true, false]) {
    const primaryPayload = TEST_PAYLOADS[0];
    const style: QRStyleConfig = {
      ...DEFAULT_QR_STYLE,
      frameStyle: frameId,
      frameText: 'Scan me',
      showWatermark,
    };
    const svg = buildQRSvg(primaryPayload.payload, style, 640);
    if (showWatermark) {
      assert.ok(svg.includes('id="qrbloom-watermark"'), `Watermark element missing for ${frameId}`);
      assert.ok(svg.includes('data:image/png;base64,'), `Official logo data URL missing in watermark for ${frameId}`);
    } else {
      assert.ok(!svg.includes('id="qrbloom-watermark"'), `Watermark should be omitted when off for ${frameId}`);
    }

    totalDecodes++;
    const decoded = decodeSvgWithJsQr(svg, 640);
    if (decoded === primaryPayload.payload) {
      passedDecodes++;
    } else {
      failures.push(`${frameId} (watermark=${showWatermark}, payload=${primaryPayload.name}) -> got ${String(decoded)}`);
    }
  }
}

// 4. Test additional payload types (WiFi, vCard, Text) across Free/Pro/Premium sample frames with watermark ON
const multiPayloadFrames: FrameStyle[] = [
  'none',
  'bottom',
  'minimal-line',
  'banner',
  'double-border',
  'menu-card',
  'geometric-tech',
  'polaroid-frame',
  'shopping-bag',
  'event-pass',
  'arch-window',
  'luxe-monogram',
];

for (const frameId of multiPayloadFrames) {
  for (const { name, payload } of TEST_PAYLOADS.slice(1)) {
    const style: QRStyleConfig = {
      ...DEFAULT_QR_STYLE,
      frameStyle: frameId,
      frameText: 'Scan me',
      showWatermark: true,
    };
    const svg = buildQRSvg(payload, style, 640);
    totalDecodes++;
    const decoded = decodeSvgWithJsQr(svg, 640);
    if (decoded === payload) {
      passedDecodes++;
    } else {
      failures.push(`${frameId} (watermark=true, payload=${name}) -> got ${String(decoded)}`);
    }
  }
}

// 5. Verify PNG/SVG/PDF export pipeline with watermark ON for a Free frame & Pro frame
const pdfSvg = buildQRSvg(
  TEST_PAYLOADS[0].payload,
  { ...DEFAULT_QR_STYLE, frameStyle: 'rounded-card', showWatermark: true },
  800
);
const pdfResvg = new Resvg(pdfSvg, { fitTo: { mode: 'width', value: 800 }, background: '#FFFFFF' });
const pdfPng = Buffer.from(pdfResvg.render().asPng());
assert.ok(pdfPng.length > 5000, 'Rendered PNG should be non-empty');
const pdfDoc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [880, 880] });
pdfDoc.addImage(`data:image/png;base64,${pdfPng.toString('base64')}`, 'PNG', 40, 40, 800, 800);
const pdfBytes = Buffer.from(pdfDoc.output('arraybuffer'));
assert.ok(pdfBytes.slice(0, 5).toString('ascii') === '%PDF-', 'Generated PDF must start with %PDF-');
console.log(`PASS: Export verification (SVG=${pdfSvg.length}B, PNG=${pdfPng.length}B, PDF=${pdfBytes.length}B).`);

// 6. Test smaller preview width (360px) with watermark ON across all 5 Free frames
for (const freeFrame of ['none', 'bottom', 'card', 'rounded-card', 'brackets', 'minimal-line'] as FrameStyle[]) {
  const svg = buildQRSvg(
    TEST_PAYLOADS[0].payload,
    { ...DEFAULT_QR_STYLE, frameStyle: freeFrame, showWatermark: true },
    360
  );
  totalDecodes++;
  const decoded = decodeSvgWithJsQr(svg, 360);
  if (decoded === TEST_PAYLOADS[0].payload) {
    passedDecodes++;
  } else {
    failures.push(`${freeFrame} (360px preview, watermark=true) -> got ${String(decoded)}`);
  }
}

console.log(`\nDecode summary: ${passedDecodes} / ${totalDecodes} exact jsQR matches.`);
if (failures.length > 0) {
  console.error('FAILURES:');
  for (const f of failures) console.error(' -', f);
  process.exit(1);
}
console.log('ALL 30 FRAMES + WATERMARK + SECURITY + EXPORT CHECKS PASSED.');
