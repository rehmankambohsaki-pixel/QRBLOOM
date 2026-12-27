import { isGeminiConfigured } from '../server/geminiAssistant.js';

interface VercelRequest {
  method?: string;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (payload: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  res.status(200).json({
    status: 'ok',
    service: 'qrbloom-api',
    aiAssistant: isGeminiConfigured() ? 'configured' : 'unconfigured',
    timestamp: new Date().toISOString(),
  });
}
