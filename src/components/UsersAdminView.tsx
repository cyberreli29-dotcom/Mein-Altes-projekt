import React, { useMemo, useState } from 'react';
import {
  Activity,
  Ban,
  CheckCircle2,
  Clock,
  LogIn,
  RefreshCw,
  ShieldAlert,
  Timer,
  Users,
} from 'lucide-react';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  GLOW_STYLES,
  TITLE_PRESETS,
} from '../constants/subjects';
import type {
  ActivityEventType,
  ActivityLogItem,
  AdminUserEntry,
  GlowStyleId,
  ModerationStatus,
} from '../types';
import {
  BLUEPRINT_LIMITS,
  formatDurationGerman,
  formatRelativeActivity,
  formatTimeoutRemaining,
} from '../utils/validation';
import { AvatarCanvas } from './AvatarCanvas';

interface UsersAdminViewProps {
  users: AdminUserEntry[];
  loading: boolean;
  activityLogs: ActivityLogItem[];
  logsLoading: boolean;
  currentUid: string;
  onRefresh: () => Promise<void>;
  onSaveUser: (
    targetUid: string,
    username: string,
    titleText: string,
    titleGlow: GlowStyleId,
    makeAdmin: boolean
  ) => Promise<void>;
  onModerateUser: (
    targetUid: string,
    targetName: string,
    status: ModerationStatus,
    timeoutMinutes: number | null,
    reason: string
  ) => Promise<void>;
}

const EVENT_LABELS: Record<
  ActivityEventType,
  { label: string; badgeClass: string }
> = {
  login: {
    label: 'Anmeldung',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  google_login: {
    label: 'Google-Login',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  register: {
    label: 'Registrierung',
    badgeClass: 'bg-teal-50 text-teal-900 border-teal-200',
  },
  logout: {
    label: 'Abmeldung',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  donation_created: {
    label: 'Mitschrift',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  profile_updated: {
    label: 'Profil',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  admin_timeout: {
    label: 'Timeout',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  admin_ban: {
    label: 'Gebannt',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
  admin_unban: {
    label: 'Entsperrt',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  admin_role_change: {
    label: 'Admin-Recht',
    badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
  },
  admin_title_change: {
    label: 'Titel',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
};

function formatDateTime(ms: number | null | undefined): string {
  if (!ms) return 'Noch nie';
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(ms));
}

function UserAdminCard({
  entry,
  currentUid,
  onSaveUser,
  onModerateUser,
}: {
  entry: AdminUserEntry;
  currentUid: string;
  onSaveUser: UsersAdminViewProps['onSaveUser'];
  onModerateUser: UsersAdminViewProps['onModerateUser'];
}) {
  const [username, setUsername] = useState(entry.profile.username);
  const [titleText, setTitleText] = useState(entry.profile.titleText);
  const [titleGlow, setTitleGlow] = useState<GlowStyleId>(
    entry.profile.titleGlow
  );
  const [makeAdmin, setMakeAdmin] = useState(entry.isAdmin);
  const [reason, setReason] = useState(entry.moderationReason || '');
  const [saving, setSaving] = useState(false);
  const [modBusy, setModBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const isBootstrapped =
    entry.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();
  const isSelf = entry.profile.uid === currentUid;
  const canModerate = !isBootstrapped && !isSelf;
  const activity = formatRelativeActivity(entry.lastActiveAtMs);

  const handleSave = async () => {
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveUser(
        entry.profile.uid,
        username,
        titleText,
        titleGlow,
        makeAdmin
      );
      setSavedNotice('Gespeichert');
    } finally {
      setSaving(false);
    }
  };

  const handleMod = async (
    status: ModerationStatus,
    minutes: number | null,
    noticeText: string
  ) => {
    setModBusy(true);
    setSavedNotice(null);
    try {
      await onModerateUser(
        entry.profile.uid,
        entry.profile.username,
        status,
        minutes,
        reason
      );
      setSavedNotice(noticeText);
    } finally {
      setModBusy(false);
    }
  };

  return (
    <article className="bg-white rounded-2xl p-5 border border-[#d8e6df] shadow-xs flex flex-col gap-4">
      <div className="flex items-center gap-3.5">
        <AvatarCanvas avatar={entry.profile} className="w-16 h-16" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-bold text-[#0b2545] text-base truncate">
              {username || entry.profile.username}
            </span>
            {entry.moderationStatus === 'banned' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-100 text-red-800 text-[11px] font-bold">
                <Ban className="w-3 h-3" />
                Gebannt
              </span>
            )}
            {entry.moderationStatus === 'timeout' && entry.timeoutUntilMs && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[11px] font-bold">
                <Timer className="w-3 h-3" />
                Timeout · {formatTimeoutRemaining(entry.timeoutUntilMs)}
              </span>
            )}
          </div>
          <div className="mb-1">
            {titleText ? (
              <span className={`player-title ${titleGlow || 'glow-cyber'}`}>
                {titleText}
              </span>
            ) : (
              <span className="text-xs text-slate-400">Kein Titel vergeben</span>
            )}
          </div>
          <div className="text-xs text-slate-500 break-all">
            {entry.isAdmin ? 'Admin · ' : ''}
            {entry.email || entry.profile.uid}
          </div>
        </div>
      </div>

      <div className="bg-[#f4f7f6] border border-[#d8e6df] rounded-xl p-3 text-xs text-slate-600 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0b2545]">
            <span
              className={`w-2 h-2 rounded-full ${
                activity.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {activity.label}
          </span>
          <span className="font-semibold text-[#0b2545] tabular-nums">
            {entry.loginCount}× Logins
          </span>
        </div>
        <div className="flex items-center justify-between gap-2 text-slate-500">
          <span className="inline-flex items-center gap-1">
            <LogIn className="w-3.5 h-3.5 text-[#0d9488]" />
            Letzter Login: {formatDateTime(entry.lastLoginAtMs)}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0b2545] tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#0d9488]" />
            {formatDurationGerman(entry.totalSeconds)}
          </span>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0b2545] mb-1">
          Benutzername ändern
        </label>
        <input
          type="text"
          maxLength={BLUEPRINT_LIMITS.USERNAME_MAX}
          value={username}
          onChange={(e) => {
            setSavedNotice(null);
            setUsername(e.target.value);
          }}
          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0b2545] mb-1">
          Spielertitel
        </label>
        <input
          type="text"
          maxLength={BLUEPRINT_LIMITS.TITLE_TEXT_MAX}
          value={titleText}
          onChange={(e) => {
            setSavedNotice(null);
            setTitleText(e.target.value);
          }}
          placeholder="z.B. Bio-Legende, Spenden-König..."
          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {TITLE_PRESETS.map((preset) => (
            <button
              key={preset.text}
              type="button"
              onClick={() => {
                setSavedNotice(null);
                setTitleText(preset.text);
                setTitleGlow(preset.glow);
              }}
              className="text-xs font-semibold px-2.5 py-1 rounded-full border border-[#d8e6df] bg-[#f4f7f6] text-[#0b2545] hover:bg-emerald-50 cursor-pointer"
            >
              {preset.text}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#0b2545] mb-1">
          Leuchteffekt
        </label>
        <select
          value={titleGlow}
          onChange={(e) => {
            setSavedNotice(null);
            setTitleGlow(e.target.value as GlowStyleId);
          }}
          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-white"
        >
          {GLOW_STYLES.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      {canModerate && (
        <label className="flex items-center gap-2 text-xs font-semibold text-[#0b2545] cursor-pointer">
          <input
            type="checkbox"
            checked={makeAdmin}
            onChange={(e) => {
              setSavedNotice(null);
              setMakeAdmin(e.target.checked);
            }}
            className="rounded border-slate-300"
          />
          <span>Admin-Rechte gewähren</span>
        </label>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={saving || modBusy}
          onClick={handleSave}
          className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white font-semibold text-sm cursor-pointer hover:opacity-95 disabled:opacity-60"
        >
          {saving ? 'Speichert...' : 'Speichern'}
        </button>
        {savedNotice && (
          <span className="text-xs font-bold text-emerald-700">{savedNotice}</span>
        )}
      </div>

      {canModerate && (
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b2545]">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            <span>Moderation (Timeout &amp; Sperre)</span>
          </div>
          <input
            type="text"
            maxLength={BLUEPRINT_LIMITS.MODERATION_REASON_MAX}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Begründung (optional, wird dem Nutzer gezeigt)"
            className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
          />
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '15 Min.', mins: 15 },
              { label: '1 Std.', mins: 60 },
              { label: '24 Std.', mins: 60 * 24 },
              { label: '7 Tage', mins: 60 * 24 * 7 },
            ].map((t) => (
              <button
                key={t.label}
                type="button"
                disabled={modBusy}
                onClick={() =>
                  handleMod('timeout', t.mins, `Timeout (${t.label}) aktiv`)
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Timer className="w-3 h-3" />
                {t.label}
              </button>
            ))}
            <button
              type="button"
              disabled={modBusy}
              onClick={() => handleMod('banned', null, 'Benutzer gebannt')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Ban className="w-3 h-3" />
              Bannen
            </button>
            {entry.moderationStatus !== 'active' && (
              <button
                type="button"
                disabled={modBusy}
                onClick={() => handleMod('active', null, 'Entsperrt')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3 h-3" />
                Aufheben
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export function UsersAdminView({
  users,
  loading,
  activityLogs,
  logsLoading,
  currentUid,
  onRefresh,
  onSaveUser,
  onModerateUser,
}: UsersAdminViewProps) {
  const [subTab, setSubTab] = useState<'users' | 'activity'>('users');
  const [logSearch, setLogSearch] = useState('');
  const [eventFilter, setEventFilter] = useState<'all' | 'logins' | 'actions' | 'moderation'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return activityLogs.filter((item) => {
      if (eventFilter === 'logins') {
        if (
          !['login', 'google_login', 'register', 'logout'].includes(
            item.eventType
          )
        ) {
          return false;
        }
      } else if (eventFilter === 'actions') {
        if (!['donation_created', 'profile_updated'].includes(item.eventType)) {
          return false;
        }
      } else if (eventFilter === 'moderation') {
        if (!item.eventType.startsWith('admin_')) {
          return false;
        }
      }

      if (!q) return true;
      return (
        item.actorName.toLowerCase().includes(q) ||
        item.actorEmail.toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q)
      );
    });
  }, [activityLogs, logSearch, eventFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <section aria-label="Klassen-Accounts, Aktivität und Moderation">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-6 sm:p-7 rounded-3xl mb-6 shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-1.5">
            Klassen-Accounts, Aktivität &amp; Moderation
          </h2>
          <p className="text-sm text-white/90 max-w-2xl">
            Sieh alle Anmeldungen und Aktivitäten in Echtzeit, vergib
            Spielertitel oder Admin-Rechte und sprich Timeouts oder Sperren aus.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0b2545] font-bold text-sm shadow-sm hover:bg-emerald-50 cursor-pointer shrink-0 self-start sm:self-center disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Aktualisieren</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'users'}
          onClick={() => setSubTab('users')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
            subTab === 'users'
              ? 'bg-[#0b2545] text-white border-[#0b2545]'
              : 'bg-white text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Benutzer &amp; Moderation ({users.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={subTab === 'activity'}
          onClick={() => setSubTab('activity')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
            subTab === 'activity'
              ? 'bg-[#0b2545] text-white border-[#0b2545]'
              : 'bg-white text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Aktivitätsprotokoll ({activityLogs.length})</span>
        </button>
      </div>

      {subTab === 'users' ? (
        loading ? (
          <div className="bg-white border border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500 text-sm">
            Benutzer werden geladen...
          </div>
        ) : users.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500">
            Noch keine registrierten Accounts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {users.map((entry) => (
              <UserAdminCard
                key={entry.profile.uid}
                entry={entry}
                currentUid={currentUid}
                onSaveUser={onSaveUser}
                onModerateUser={onModerateUser}
              />
            ))}
          </div>
        )
      ) : (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#d8e6df] shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <input
              type="search"
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              placeholder="Nach Benutzer, E-Mail oder Ereignis suchen..."
              className="flex-1 px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:border-[#0d9488]"
            />
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'Alle' },
                  { id: 'logins', label: 'Logins' },
                  { id: 'actions', label: 'Aktionen' },
                  { id: 'moderation', label: 'Moderation' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setEventFilter(f.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    eventFilter === f.id
                      ? 'bg-[#0b2545] text-white border-[#0b2545]'
                      : 'bg-[#f4f7f6] text-[#0b2545] border-[#d8e6df] hover:bg-emerald-50'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {logsLoading ? (
            <div className="py-10 text-center text-slate-500 text-sm">
              Aktivitäten werden geladen...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="py-10 text-center text-slate-500 text-sm border-2 border-dashed border-[#d8e6df] rounded-2xl">
              Noch keine passenden Aktivitäten protokolliert.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const badge = EVENT_LABELS[log.eventType] || {
                  label: log.eventType,
                  badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                };
                return (
                  <div
                    key={log.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[11px] font-bold ${badge.badgeClass}`}
                        >
                          {badge.label}
                        </span>
                        <span className="font-bold text-sm text-[#0b2545]">
                          {log.actorName}
                        </span>
                        {log.actorEmail && (
                          <span className="text-xs text-slate-500 break-all">
                            ({log.actorEmail})
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {log.details}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-slate-400 tabular-nums shrink-0">
                      {formatDateTime(log.createdAtMs)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

