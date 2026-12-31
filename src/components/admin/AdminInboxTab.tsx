import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Mail,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ContactMessageRecord,
  downloadCsvFile,
  formatDateTime,
} from './adminTypes';

interface AdminInboxTabProps {
  messages: ContactMessageRecord[];
  onToggleMessageStatus: (msg: ContactMessageRecord) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
}

export function AdminInboxTab({
  messages,
  onToggleMessageStatus,
  onDeleteMessage,
}: AdminInboxTabProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'resolved'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages
      .filter((m) => {
        if (statusFilter !== 'all' && m.status !== statusFilter) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }, [messages, search, statusFilter]);

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  const handleToggle = async (msg: ContactMessageRecord) => {
    setBusyId(msg.messageId);
    try {
      await onToggleMessageStatus(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (messageId: string) => {
    setBusyId(messageId);
    try {
      await onDeleteMessage(messageId);
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = () => {
    downloadCsvFile(
      `qrbloom-inbox-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Message ID', 'Name', 'Email', 'Status', 'Created At', 'Message'],
      filtered.map((m) => [
        m.messageId,
        m.name,
        m.email,
        m.status,
        m.createdAt ? m.createdAt.toISOString() : '',
        m.message,
      ])
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sender, email, or message..."
            aria-label="Search contact messages"
            className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={filtered.length === 0}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50 whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {(
          [
            { id: 'all', label: `All (${messages.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'resolved', label: `Resolved (${messages.length - unreadCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              statusFilter === tab.id
                ? 'bg-cyan-700 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
          No contact inquiries found in this view. Messages submitted on the Contact page are stored here automatically.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => {
            const isBusy = busyId === msg.messageId;
            return (
              <article
                key={msg.messageId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {msg.name}
                      </h3>
                      <span aria-hidden="true" className="text-slate-400 text-xs">·</span>
                      <a
                        href={`mailto:${msg.email}`}
                        className="text-xs font-medium text-cyan-700 dark:text-cyan-400 hover:underline break-all"
                      >
                        {msg.email}
                      </a>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {formatDateTime(msg.createdAt)} ·{' '}
                      <span
                        className={
                          msg.status === 'unread'
                            ? 'text-amber-700 dark:text-amber-400 font-semibold'
                            : 'text-emerald-700 dark:text-emerald-400 font-semibold'
                        }
                      >
                        {msg.status === 'unread' ? 'Unread' : 'Resolved'}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: Your QRBloom Support Message')}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reply</span>
                    </a>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggle(msg)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-700 hover:bg-cyan-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : msg.status === 'unread' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{msg.status === 'unread' ? 'Mark Resolved' : 'Reopen'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(msg.messageId)}
                      aria-label={`Delete message from ${msg.name}`}
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/70 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap break-words">
                  {msg.message}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
