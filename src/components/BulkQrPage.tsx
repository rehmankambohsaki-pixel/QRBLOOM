import { TOOL_PAGES_DATA } from '../data/toolPagesData';
import { ToolPageShell } from './tools/ToolPageShell';
import { ToolsBulkTab } from './tools/ToolsBulkTab';

interface BulkQrPageProps {
  maxBulkItems?: number;
  adsenseEnabled?: boolean;
}

const BULK_PAGE_DATA = TOOL_PAGES_DATA.find(
  (item) => item.path === '/bulk-qr-code-generator'
)!;

export function BulkQrPage({
  maxBulkItems = 200,
  adsenseEnabled = true,
}: BulkQrPageProps) {
  return (
    <ToolPageShell data={BULK_PAGE_DATA} adsenseEnabled={adsenseEnabled}>
      <ToolsBulkTab maxBulkItems={maxBulkItems} />
    </ToolPageShell>
  );
}
