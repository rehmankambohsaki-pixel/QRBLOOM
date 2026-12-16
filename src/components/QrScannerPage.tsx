import { TOOL_PAGES_DATA } from '../data/toolPagesData';
import { ToolPageShell } from './tools/ToolPageShell';
import { ToolsScannerTab } from './tools/ToolsScannerTab';

interface QrScannerPageProps {
  onSendToGenerator: (decodedText: string) => void;
  adsenseEnabled?: boolean;
}

const SCANNER_PAGE_DATA = TOOL_PAGES_DATA.find(
  (item) => item.path === '/qr-code-scanner'
)!;

export function QrScannerPage({
  onSendToGenerator,
  adsenseEnabled = true,
}: QrScannerPageProps) {
  return (
    <ToolPageShell data={SCANNER_PAGE_DATA} adsenseEnabled={adsenseEnabled}>
      <ToolsScannerTab onSendToGenerator={onSendToGenerator} />
    </ToolPageShell>
  );
}
