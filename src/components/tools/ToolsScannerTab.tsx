import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Camera,
  CameraOff,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Flashlight,
  FlashlightOff,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  SwitchCamera,
  Upload,
} from 'lucide-react';
import { classifyScannedPayload } from '../../utils/scannerSecurity';

interface ToolsScannerTabProps {
  onSendToGenerator: (decodedText: string) => void;
}

type ScanMode = 'upload' | 'camera';

type BarcodeDetectorLike = {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
};

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => BarcodeDetectorLike;

type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };
type TorchConstraintSet = MediaTrackConstraintSet & { torch?: boolean };

async function decodeImageFile(file: File | Blob): Promise<{
  text: string | null;
  previewUrl: string;
}> {
  const previewUrl = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = previewUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { text: null, previewUrl };

  try {
    const { default: jsQR } = await import('jsqr');

    const scales = [
      1,
      800 / Math.max(img.width, img.height, 1),
      420 / Math.max(img.width, img.height, 1),
    ];
    for (const scale of scales) {
      const w = Math.max(64, Math.round(img.width * scale));
      const h = Math.max(64, Math.round(img.height * scale));
      const pad = 24;
      canvas.width = w + pad * 2;
      canvas.height = h + pad * 2;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, pad, pad, w, h);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (result?.data) {
        return { text: result.data, previewUrl };
      }
    }
    return { text: null, previewUrl };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

function getCameraErrorMessage(err: unknown): string {
  if (!err || typeof err !== 'object') {
    return 'Unable to start the camera. You can still upload a QR code image instead.';
  }
  const name = 'name' in err ? String((err as { name?: unknown }).name) : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera permission was denied. Please allow camera access in your browser settings and tap Retry, or switch to Upload Image.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was found on this device. Switch to Upload Image to scan a saved photo or screenshot.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Your camera is currently busy in another app. Close other camera apps and tap Retry.';
  }
  if (name === 'OverconstrainedError') {
    return 'The requested camera lens is unavailable on this device. Try switching cameras or uploading an image.';
  }
  if (name === 'SecurityError') {
    return 'Camera access requires a secure HTTPS connection. Open https://qrbloom.online/qr-code-scanner or use Upload Image.';
  }
  return 'Could not access the camera on this device. Please try Upload Image instead.';
}

export function ToolsScannerTab({ onSendToGenerator }: ToolsScannerTabProps) {
  const [scanMode, setScanMode] = useState<ScanMode>('upload');
  const scanInputRef = useRef<HTMLInputElement | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedScan, setCopiedScan] = useState(false);
  const [confirmOpenLink, setConfirmOpenLink] = useState(false);

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const detectorRef = useRef<BarcodeDetectorLike | null>(null);
  const jsQrRef = useRef<typeof import('jsqr').default | null>(null);
  const scanningActiveRef = useRef(false);
  const startIdRef = useRef(0);

  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [decoderEngine, setDecoderEngine] = useState<'BarcodeDetector' | 'jsQR' | null>(null);

  const analysis = useMemo(
    () => (scanResult ? classifyScannedPayload(scanResult) : null),
    [scanResult]
  );

  // Revoke previous/unmounted blob preview URL cleanly
  useEffect(() => {
    return () => {
      if (scanPreviewUrl) {
        URL.revokeObjectURL(scanPreviewUrl);
      }
    };
  }, [scanPreviewUrl]);

  const stopCamera = useCallback(() => {
    startIdRef.current += 1;
    scanningActiveRef.current = false;

    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }

    const stream = streamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // ignore track shutdown errors
        }
      });
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    if (canvasRef.current) {
      canvasRef.current.width = 0;
      canvasRef.current.height = 0;
    }

    setCameraActive(false);
    setCameraStarting(false);
    setTorchSupported(false);
    setTorchOn(false);
  }, []);

  const scheduleNextScan = useCallback(() => {
    if (!scanningActiveRef.current) return;
    scanTimerRef.current = window.setTimeout(async () => {
      if (!scanningActiveRef.current) return;
      const video = videoRef.current;
      if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
        scheduleNextScan();
        return;
      }

      try {
        let detectedText: string | null = null;

        if (detectorRef.current) {
          try {
            const codes = await detectorRef.current.detect(video);
            if (codes.length > 0 && codes[0]?.rawValue) {
              detectedText = codes[0].rawValue;
            }
          } catch {
            // Fall back to jsQR if BarcodeDetector throws on this frame/browser
            detectorRef.current = null;
          }
        }

        if (!detectedText && !detectorRef.current) {
          if (!jsQrRef.current) {
            const mod = await import('jsqr');
            jsQrRef.current = mod.default;
            setDecoderEngine('jsQR');
          }
          if (!scanningActiveRef.current) return;

          if (!canvasRef.current) {
            canvasRef.current = document.createElement('canvas');
          }
          const canvas = canvasRef.current;
          const maxDim = 640;
          const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
          const w = Math.max(64, Math.round(video.videoWidth * scale));
          const h = Math.max(64, Math.round(video.videoHeight * scale));
          if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
          }
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(video, 0, 0, w, h);
            const imgData = ctx.getImageData(0, 0, w, h);
            const decoded = jsQrRef.current(imgData.data, w, h, {
              inversionAttempts: 'attemptBoth',
            });
            if (decoded?.data) {
              detectedText = decoded.data;
            }
          }
        }

        if (detectedText && scanningActiveRef.current) {
          setScanResult(detectedText);
          setScanError(null);
          setConfirmOpenLink(false);
          stopCamera();
          return;
        }
      } catch {
        // Keep scanning on transient frame errors
      }

      scheduleNextScan();
    }, 180);
  }, [stopCamera]);

  const startCamera = useCallback(
    async (requestedFacing: 'environment' | 'user') => {
      stopCamera();
      const myStartId = startIdRef.current;
      setCameraError(null);

      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setCameraError(
          'Live camera scanning requires a secure HTTPS connection. Open this page over HTTPS or switch to Upload Image.'
        );
        return;
      }

      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Your browser does not support live camera access. Switch to Upload Image to scan a QR photo or screenshot.'
        );
        return;
      }

      setCameraStarting(true);

      // Prepare BarcodeDetector when supported; otherwise lazy-load jsQR on demand
      const win = window as Window & { BarcodeDetector?: BarcodeDetectorCtor };
      detectorRef.current = null;
      if (typeof win.BarcodeDetector === 'function') {
        try {
          detectorRef.current = new win.BarcodeDetector({ formats: ['qr_code'] });
          setDecoderEngine('BarcodeDetector');
        } catch {
          detectorRef.current = null;
        }
      }
      if (!detectorRef.current) {
        setDecoderEngine('jsQR');
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: {
              facingMode: { ideal: requestedFacing },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
          });
        } catch {
          // Retry with minimal constraints for older Android browsers/webcams
          stream = await navigator.mediaDevices.getUserMedia({
            audio: false,
            video: { facingMode: requestedFacing },
          });
        }

        if (myStartId !== startIdRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          video.setAttribute('playsinline', 'true');
          await video.play().catch(() => {});
        }

        // Detect torch support on the active video track
        const track = stream.getVideoTracks()[0];
        if (track && typeof track.getCapabilities === 'function') {
          try {
            const caps = track.getCapabilities() as TorchCapabilities;
            setTorchSupported(Boolean(caps.torch));
          } catch {
            setTorchSupported(false);
          }
        } else {
          setTorchSupported(false);
        }

        setCameraStarting(false);
        setCameraActive(true);
        setTorchOn(false);
        scanningActiveRef.current = true;
        scheduleNextScan();
      } catch (err) {
        if (myStartId === startIdRef.current) {
          setCameraStarting(false);
          setCameraActive(false);
          setCameraError(getCameraErrorMessage(err));
        }
      }
    },
    [scheduleNextScan, stopCamera]
  );

  const handleToggleTorch = useCallback(async () => {
    const stream = streamRef.current;
    const track = stream?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    const next = !torchOn;
    try {
      const constraints: MediaTrackConstraints = {
        advanced: [{ torch: next } as TorchConstraintSet],
      };
      await track.applyConstraints(constraints);
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
      setTorchOn(false);
    }
  }, [torchOn, torchSupported]);

  const handleSwitchCamera = useCallback(() => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    void startCamera(nextFacing);
  }, [facingMode, startCamera]);

  const handleModeSwitch = useCallback(
    (mode: ScanMode) => {
      if (mode === scanMode) return;
      setScanMode(mode);
      setScanError(null);
      setConfirmOpenLink(false);
      if (mode === 'upload') {
        stopCamera();
      } else {
        setCameraError(null);
        setScanResult(null);
        void startCamera(facingMode);
      }
    },
    [facingMode, scanMode, startCamera, stopCamera]
  );

  // Release camera tracks when tab becomes hidden or when leaving scanner page
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && scanMode === 'camera') {
        stopCamera();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      stopCamera();
    };
  }, [scanMode, stopCamera]);

  const handleScanFile = useCallback(async (file: File | Blob | undefined) => {
    if (!file) return;
    setScanError(null);
    setScanResult(null);
    setConfirmOpenLink(false);
    try {
      const { text, previewUrl } = await decodeImageFile(file);
      setScanPreviewUrl(previewUrl);
      if (text) {
        setScanResult(text);
      } else {
        setScanError(
          'No QR code detected in this image. Ensure the QR code is clear, uncropped, and has good contrast.'
        );
      }
    } catch {
      setScanError('Could not read the selected image file.');
    }
  }, []);

  useEffect(() => {
    if (scanMode !== 'upload') return;
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) =>
        i.type.startsWith('image/')
      );
      if (item) {
        const blob = item.getAsFile();
        if (blob) void handleScanFile(blob);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleScanFile, scanMode]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="QR Scanner Input Mode"
          className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scanMode === 'upload'}
            onClick={() => handleModeSwitch('upload')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              scanMode === 'upload'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>Upload Image</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={scanMode === 'camera'}
            onClick={() => handleModeSwitch('camera')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
              scanMode === 'camera'
                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4 shrink-0" />
            <span>Scan with Camera</span>
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>100% local in your browser · Nothing is uploaded</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          {scanMode === 'upload' ? (
            <>
              <input
                ref={scanInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                className="hidden"
                onChange={(e) => void handleScanFile(e.target.files?.[0])}
              />

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleScanFile(e.dataTransfer.files?.[0]);
                }}
                onClick={() => scanInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    scanInputRef.current?.click();
                  }
                }}
                className={`p-8 sm:p-12 rounded-2xl border-2 border-dashed text-center transition-all cursor-pointer min-h-[320px] flex flex-col items-center justify-center ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-blue-500 hover:bg-blue-50/30'
                }`}
              >
                {scanPreviewUrl ? (
                  <div className="space-y-4">
                    <img
                      src={scanPreviewUrl}
                      alt="Uploaded QR code for decoding"
                      width={224}
                      height={224}
                      decoding="async"
                      className="max-h-56 w-auto mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-2 shadow-xs object-contain"
                    />
                    <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                      Click or drop another image to scan again
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-base font-bold text-slate-900 dark:text-slate-100">
                        Upload or drop a QR code image
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Supports PNG, JPG, WebP, SVG, GIF · Or paste an image with Ctrl+V / Cmd+V
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                      <span className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-blue-600 rounded-lg">
                        Choose Image File
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleModeSwitch('camera');
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/60 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Scan with Camera</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden shadow-sm">
              {/* Video stage */}
              <div className="relative aspect-[4/3] w-full bg-slate-950 flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  autoPlay
                  className={`w-full h-full object-cover ${
                    facingMode === 'user' ? 'scale-x-[-1]' : ''
                  } ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
                />

                {/* Scanning reticle frame overlay */}
                {cameraActive && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-2xl shadow-[0_0_0_9999px_rgba(2,6,23,0.45)]">
                      <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-blue-400 rounded-tl-xl" />
                      <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-blue-400 rounded-tr-xl" />
                      <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-blue-400 rounded-bl-xl" />
                      <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-blue-400 rounded-br-xl" />
                    </div>
                  </div>
                )}

                {cameraStarting && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-200 p-6 text-center">
                    <RefreshCw className="w-7 h-7 animate-spin text-blue-400" />
                    <p className="text-sm font-medium">Opening camera…</p>
                  </div>
                )}

                {!cameraActive && !cameraStarting && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center bg-slate-900 text-slate-100">
                    {cameraError ? (
                      <>
                        <CameraOff className="w-9 h-9 text-amber-400" />
                        <p className="text-sm text-slate-200 max-w-sm leading-relaxed">
                          {cameraError}
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => void startCamera(facingMode)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                          >
                            <RefreshCw className="w-4 h-4" />
                            <span>Retry Camera</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleModeSwitch('upload')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg cursor-pointer"
                          >
                            <Upload className="w-4 h-4" />
                            <span>Upload Image</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <Camera className="w-9 h-9 text-blue-400" />
                        <p className="text-sm text-slate-200 max-w-xs leading-relaxed">
                          {scanResult
                            ? 'QR code captured and camera paused.'
                            : 'Camera is paused. Tap below to scan live with your camera.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setScanResult(null);
                            setConfirmOpenLink(false);
                            void startCamera(facingMode);
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                        >
                          <Camera className="w-4 h-4" />
                          <span>{scanResult ? 'Scan Another QR' : 'Start Camera'}</span>
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Camera Controls Bar */}
              <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span className="font-medium">
                  {cameraActive
                    ? 'Point the camera steadily inside the frame.'
                    : 'Camera frames stay on your device.'}
                </span>

                <div className="flex items-center gap-2">
                  {cameraActive && torchSupported && (
                    <button
                      type="button"
                      onClick={() => void handleToggleTorch()}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                        torchOn
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                      }`}
                    >
                      {torchOn ? (
                        <FlashlightOff className="w-3.5 h-3.5" />
                      ) : (
                        <Flashlight className="w-3.5 h-3.5" />
                      )}
                      <span>{torchOn ? 'Torch Off' : 'Torch'}</span>
                    </button>
                  )}

                  {cameraActive && (
                    <button
                      type="button"
                      onClick={handleSwitchCamera}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 font-semibold cursor-pointer"
                    >
                      <SwitchCamera className="w-3.5 h-3.5" />
                      <span>{facingMode === 'environment' ? 'Front' : 'Rear'}</span>
                    </button>
                  )}

                  {cameraActive && (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 text-red-300 border border-slate-700 hover:bg-slate-700 font-semibold cursor-pointer"
                    >
                      <CameraOff className="w-3.5 h-3.5" />
                      <span>Stop</span>
                    </button>
                  )}
                </div>
              </div>
              {cameraActive && decoderEngine && (
                <div className="px-4 py-1.5 bg-slate-950 text-[11px] text-slate-400 border-t border-slate-900">
                  Local decoder: {decoderEngine === 'BarcodeDetector' ? 'Native BarcodeDetector' : 'jsQR (on-device fallback)'}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5 min-h-[320px]">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Decoded Result
              </h2>
              {scanResult && analysis && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                    analysis.kind === 'blocked'
                      ? 'text-red-700 dark:text-red-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {analysis.kind === 'blocked' ? (
                    <ShieldAlert className="w-4 h-4 text-red-600" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                  <span>{analysis.kind === 'blocked' ? 'Blocked URI' : 'QR Decoded'}</span>
                </span>
              )}
            </div>

            {scanError && (
              <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-start gap-3 text-sm text-red-800 dark:text-red-300">
                <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <span>{scanError}</span>
              </div>
            )}

            {!scanResult && !scanError && (
              <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {scanMode === 'camera'
                  ? 'Align a QR code inside the camera frame to decode it automatically. Check the link before opening.'
                  : 'Upload an image containing a QR code—or switch to Scan with Camera—to inspect its hidden URL, domain, WiFi credentials, or text locally before opening anything.'}
              </div>
            )}

            {scanResult && analysis && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>
                    Detected Format:{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {analysis.categoryLabel}
                    </span>
                  </span>
                  {analysis.hostname && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Check the link before opening.</span>
                    </span>
                  )}
                </div>

                {/* Prominent full domain callout BEFORE complete URL */}
                {analysis.kind === 'url' && analysis.hostname && (
                  <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-1">
                    <span className="block text-[11px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                      Destination Domain
                    </span>
                    <p className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 break-all">
                      {analysis.hostname}
                    </p>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Check the link before opening.
                    </p>
                  </div>
                )}

                {analysis.blockedReason && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-900 flex items-start gap-2.5 text-xs text-red-800 dark:text-red-200"
                  >
                    <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{analysis.blockedReason}</span>
                  </div>
                )}

                {analysis.warnings.length > 0 && analysis.kind !== 'blocked' && (
                  <div
                    role="status"
                    className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 space-y-1 text-xs text-amber-900 dark:text-amber-200"
                  >
                    <div className="font-semibold inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Safety Check Notices</span>
                    </div>
                    <ul className="list-disc pl-5 space-y-0.5">
                      {analysis.warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-slate-100 break-all whitespace-pre-wrap">
                  {scanResult}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(scanResult);
                      setCopiedScan(true);
                      setTimeout(() => setCopiedScan(false), 2000);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
                  >
                    {copiedScan ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  {analysis.canOpenExternally && (
                    <button
                      type="button"
                      onClick={() => setConfirmOpenLink((prev) => !prev)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 rounded-xl border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open</span>
                    </button>
                  )}

                  {analysis.kind !== 'blocked' && (
                    <button
                      type="button"
                      onClick={() => onSendToGenerator(scanResult)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 rounded-xl border border-emerald-200 dark:border-emerald-800 transition-colors cursor-pointer"
                    >
                      <span>Customize in Generator</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {confirmOpenLink && analysis.canOpenExternally && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      Check the link before opening.
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      Destination domain:{' '}
                      <strong className="font-mono text-slate-900 dark:text-slate-100">
                        {analysis.hostname}
                      </strong>{' '}
                      ({analysis.protocol})
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <a
                        href={scanResult}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Proceed to External Link</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setConfirmOpenLink(false)}
                        className="px-3 py-2 font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
