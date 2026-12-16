import { TOOL_PAGES_DATA } from '../data/toolPagesData';
import { ToolPageShell } from './tools/ToolPageShell';
import { ToolsBarcodeTab } from './tools/ToolsBarcodeTab';

interface BarcodeGeneratorPageProps {
  adsenseEnabled?: boolean;
}

const BARCODE_PAGE_DATA = TOOL_PAGES_DATA.find(
  (item) => item.path === '/barcode-generator'
)!;

export function BarcodeGeneratorPage({
  adsenseEnabled = true,
}: BarcodeGeneratorPageProps) {
  return (
    <ToolPageShell data={BARCODE_PAGE_DATA} adsenseEnabled={adsenseEnabled}>
      <ToolsBarcodeTab />
    </ToolPageShell>
  );
}
