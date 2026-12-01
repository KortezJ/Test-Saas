import { useCallback, useEffect, useState } from 'react';
import SettingsModal from './SettingsModal.jsx';
import {
  deleteAssistantSession,
  getAssistantSession,
  groupAssistantSessions,
  listAssistantSessions,
  mapAssistantSession,
  appendAssistantMessages,
  persistAssistantSnapshot,
  updateAssistantSummary,
} from '../lib/assistantSessions.js';
import './Dashboard.css';

function ArrowLeft({ size = 18, color = 'currentColor', strokeWidth = 2, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" {...props}>
      <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <line x1="17" y1="10" x2="3" y2="10" />
        <polyline points="8 5 3 10 8 15" />
      </g>
    </svg>
  );
}

function ArrowRight({ size = 18, color = 'currentColor', strokeWidth = 2, ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" {...props}>
      <g stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="10" x2="17" y2="10" />
        <polyline points="12 15 17 10 12 5" />
      </g>
    </svg>
  );
}

function UserFilled({ title = 'Profile', size = 16, color = 'currentColor', ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <g fill={color}>
        <circle cx="10" cy="5.5" fill={color} r="2.5" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
        <path
          d="m14.664,16.455c.947-.221,1.469-1.303.991-2.15-1.114-1.973-3.227-3.305-5.655-3.305s-4.541,1.332-5.655,3.305c-.478.847.044,1.929.991,2.15,3.11.727,6.219.727,9.329,0Z"
          fill={color}
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </g>
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-2.6-6.4L21 8" />
      <polyline points="21 3 21 8 16 8" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeClosedIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function LaunchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h13" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

function TrashFilled({ title = 'Delete session', size = 16, color = 'currentColor', ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <g fill={color}>
        <rect height="2" width="4" fill={color} stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x="8" y="3" />
        <path d="m4.299,8l.358,7.149c.079,1.599,1.396,2.851,2.996,2.851h4.695c1.601,0,2.917-1.252,2.996-2.851l.358-7.149H4.299Z" fill={color} strokeWidth="0" />
        <line fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" x1="17" x2="3" y1="5" y2="5" />
      </g>
    </svg>
  );
}

function MeetingDetail({
  session,
  date,
  activeTab,
  onTabChange,
  notes,
  onNotesChange,
  question,
  onQuestionChange,
  onResume,
  onRegenerate,
  onAsk,
  onCopyTranscript,
  isLoading,
  isAsking,
}) {
  const dateLabel = session.dateLabel || date.replace(/^[^,]+,\s*/, '');
  const summaryText = notes || session.summary || '';

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard?.writeText(summaryText);
    } catch {
      // Clipboard access can be unavailable in the desktop shell.
    }
  };

  const handleAsk = (event) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed || isAsking) return;
    void onAsk?.(trimmed);
  };

  return (
    <div className="meeting-detail-view">
      <div className="meeting-detail-inner">
        <p className="meeting-detail-date">{dateLabel}</p>
        <h1 className="meeting-detail-title">{session.title}</h1>

        <div className="meeting-detail-toolbar">
          <div className="meeting-tabs" role="tablist" aria-label="Lecture details">
            {[
              ['summary', 'Summary'],
              ['transcript', 'Transcript'],
              ['usage', 'Usage'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={activeTab === value}
                className={`meeting-tab ${activeTab === value ? 'is-active' : ''}`}
                onClick={() => onTabChange(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="meeting-detail-actions">
            <button type="button" className="meeting-action-btn" onClick={onRegenerate} disabled={isLoading}>
              <RefreshIcon />
              <span>{isLoading ? 'Working...' : 'Regenerate'}</span>
            </button>
            <button type="button" className="meeting-action-btn" onClick={handleCopySummary}>
              <CopyIcon />
              <span>Copy summary</span>
            </button>
          </div>
        </div>

        {activeTab === 'summary' && (
          <div className="meeting-content-scroll">
            <textarea
              className="meeting-notes"
              value={notes}
              onChange={(event) => onNotesChange(event.target.value)}
              placeholder="No summary yet. Regenerate a summary after recording a transcript."
              aria-label="Lecture notes"
            />
          </div>
        )}

        {activeTab === 'transcript' && (
          <div className="meeting-tab-placeholder meeting-content-scroll">
            {session.transcript?.trim() ? (
              <pre className="meeting-transcript-text">{session.transcript}</pre>
            ) : (
              <p>No transcript is available for this session yet.</p>
            )}
            {session.transcript?.trim() && (
              <button type="button" className="meeting-action-btn" onClick={onCopyTranscript}>
                <CopyIcon />
                <span>Copy transcript</span>
              </button>
            )}
          </div>
        )}

        {activeTab === 'usage' && (
          <div className="meeting-tab-placeholder meeting-content-scroll">
            {Object.keys(session.usage || {}).length > 0 ? (
              <div className="meeting-usage-grid">
                {Object.entries(session.usage).map(([key, value]) => (
                  <div key={key} className="meeting-usage-item">
                    <span>{key.replace(/([A-Z])/g, ' $1')}</span>
                    <strong>{String(value)}</strong>
                  </div>
                ))}
              </div>
            ) : <p>No usage details are available for this session yet.</p>}
          </div>
        )}
      </div>

      <div className="meeting-composer">
        <button type="button" className="meeting-resume-btn" onClick={onResume}>
          <LaunchIcon />
          <span>Resume Session</span>
        </button>
        <form className="meeting-question-form" onSubmit={handleAsk}>
          <input
            type="text"
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            placeholder="Ask about this session..."
            aria-label="Ask about this session"
          />
          <button type="submit" className="meeting-send-btn" aria-label="Ask about this session" disabled={isAsking}>
            {isAsking ? <span className="meeting-send-loading">…</span> : <SendIcon />}
          </button>
        </form>
      </div>
    </div>
  );
}

function displaySessionFromSnapshot(snapshot) {
  if (!snapshot?.clientSessionId) return null;
  return mapAssistantSession({
    id: snapshot.id,
    client_session_id: snapshot.clientSessionId,
    title: snapshot.title,
    status: snapshot.status,
    started_at: snapshot.startedAt,
    paused_at: snapshot.pausedAt,
    stopped_at: snapshot.stoppedAt,
    duration_ms: snapshot.durationMs,
    transcript: snapshot.transcript,
    transcript_segments: snapshot.transcriptSegments,
    usage: snapshot.usage,
    last_error: snapshot.lastError,
    created_at: snapshot.createdAt,
    updated_at: snapshot.updatedAt,
  }, (snapshot.messages || []).map((message) => ({
    id: message.id,
    sequence: message.sequence,
    role: message.role,
    content: message.content,
    metadata: message.metadata,
    created_at: message.createdAt,
  })));
}

export default function Dashboard({ onStart, starting = false, onSignOut, userSession }) {
  const [maximized, setMaximized] = useState(false);
  const [detectable, setDetectable] = useState(false);
  const [restartRequired, setRestartRequired] = useState(false);
  const [trayAvailable, setTrayAvailable] = useState(true);
  const [restartConfirmOpen, setRestartConfirmOpen] = useState(false);
  const [relaunching, setRelaunching] = useState(false);
  const [sessionInProgress, setSessionInProgress] = useState(false);
  const [sessionStatus, setSessionStatus] = useState('idle');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sessionGroups, setSessionGroups] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState('');
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [meetingTab, setMeetingTab] = useState('summary');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [meetingQuestion, setMeetingQuestion] = useState('');
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [isQuestionLoading, setIsQuestionLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const win = window.app?.win;

  useEffect(() => {
    const unsub = win?.onMaximizedChange?.(setMaximized);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [win]);

  useEffect(() => {
    void (async () => {
      try {
        const isProtected = await window.app?.overlay?.getProtection?.();
        if (typeof isProtected === 'boolean') {
          setDetectable(!isProtected);
        }
      } catch {
        // fallback
      }
    })();
    const unsub = window.app?.overlay?.onProtectionChanged?.((isProtected) => {
      setDetectable(!isProtected);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const applyVisibilityState = (state) => {
      if (!mounted || !state) return;
      if (typeof state.restartRequired === 'boolean') setRestartRequired(state.restartRequired);
      if (typeof state.trayAvailable === 'boolean') setTrayAvailable(state.trayAvailable);
    };

    void (async () => {
      try {
        applyVisibilityState(await window.app?.privacy?.getVisibility?.());
      } catch {
        // Older preload builds do not expose the visibility API.
      }
    })();

    const unsub = window.app?.privacy?.onVisibilityChanged?.(applyVisibilityState);
    return () => {
      mounted = false;
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  useEffect(() => {
    if (!restartConfirmOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setRestartConfirmOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [restartConfirmOpen]);

  const userId = userSession?.user?.id || null;

  const mergeSession = useCallback((session) => {
    if (!session?.id && !session?.clientSessionId) return;
    setSessionGroups((previous) => {
      const existing = previous.flatMap((group) => group.sessions);
      const dedupeKey = session.clientSessionId || session.id;
      const next = [
        session,
        ...existing.filter((item) => (item.clientSessionId || item.id) !== dedupeKey),
      ];
      return groupAssistantSessions(next);
    });
  }, []);

  const refreshSessions = useCallback(async () => {
    if (!userId) {
      setSessionGroups([]);
      setSessionsLoading(false);
      return;
    }

    setSessionsLoading(true);
    setSessionsError('');
    try {
      const localSnapshot = await window.app?.session?.get?.();
      if (localSnapshot?.status) {
        setSessionStatus(localSnapshot.status);
        setSessionInProgress(['starting', 'active', 'capturing', 'thinking', 'responding', 'paused'].includes(localSnapshot.status));
      }
      let localSession = displaySessionFromSnapshot(localSnapshot);
      if (localSnapshot?.status && localSnapshot.status !== 'idle' && localSnapshot.clientSessionId) {
        const saved = await persistAssistantSnapshot(userId, localSnapshot);
        if (saved.ok && saved.data) localSession = saved.data;
      }

      const remote = await listAssistantSessions(userId);
      if (remote.error) throw remote.error;
      const remoteSessions = remote.data || [];
      const combined = localSession
        ? [localSession, ...remoteSessions.filter((item) => item.clientSessionId !== localSession.clientSessionId)]
        : remoteSessions;
      setSessionGroups(groupAssistantSessions(combined));
    } catch (error) {
      console.error('[dashboard] Could not load assistant sessions:', error);
      setSessionsError(
        navigator.onLine === false
          ? 'You appear to be offline. Local session recovery is still available.'
          : (error?.message || 'Your saved sessions could not be loaded.'),
      );
      // A local Electron snapshot is still useful while offline or before a
      // migration has been applied.
      try {
        const localSnapshot = await window.app?.session?.get?.();
        const localSession = displaySessionFromSnapshot(localSnapshot);
        setSessionGroups(localSession ? groupAssistantSessions([localSession]) : []);
      } catch {
        setSessionGroups([]);
      }
    } finally {
      setSessionsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let mounted = true;
    void refreshSessions();
    const unsubscribe = window.app?.session?.onState?.((snapshot) => {
      if (!mounted) return;
      const status = snapshot?.status || 'idle';
      setSessionStatus(status);
      setSessionInProgress(['starting', 'active', 'capturing', 'thinking', 'responding', 'paused'].includes(status));
      const mapped = displaySessionFromSnapshot(snapshot);
      if (mapped) {
        mergeSession(mapped);
        if (userId && snapshot.status !== 'idle') {
          void persistAssistantSnapshot(userId, snapshot).then((result) => {
            if (result.ok && result.data) mergeSession(result.data);
          });
        }
        setSelectedSession((current) => {
          if (current && current.clientSessionId === mapped.clientSessionId) {
            return { ...current, ...mapped };
          }
          return current;
        });
      }
    });
    return () => {
      mounted = false;
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [mergeSession, refreshSessions, userId]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    void refreshSessions();
    setTimeout(() => setIsRefreshing(false), 650);
  };

  const handleToggleDetectable = () => {
    const previousDetectable = detectable;
    const nextDetectable = !detectable;
    setDetectable(nextDetectable);
    Promise.resolve(window.app?.overlay?.setProtection?.(!nextDetectable)).catch(() => {
      setDetectable(previousDetectable);
    });
  };

  const performRelaunch = async () => {
    if (relaunching) return;
    setRestartConfirmOpen(false);
    setRelaunching(true);
    try {
      // Persist and close an active session before the process exits so the
      // conversation is recoverable from history after the restart.
      if (sessionInProgress) {
        await window.app?.session?.stop?.();
        await window.app?.overlay?.close?.();
      }
    } catch (error) {
      console.warn('[app] Could not stop the session before restart:', error);
    }
    try {
      const result = await window.app?.relaunch?.();
      if (result && result.ok === false) setRelaunching(false);
    } catch {
      setRelaunching(false);
    }
  };

  const handleRelaunch = () => {
    if (relaunching) return;
    if (sessionInProgress) {
      setRestartConfirmOpen(true);
      return;
    }
    void performRelaunch();
  };

  const handleToggleSession = async () => {
    if (sessionStatus === 'paused') {
      const resumed = await window.app?.session?.resume?.();
      if (resumed?.ok) {
        setSessionInProgress(true);
        setSessionStatus('active');
        await window.app?.overlay?.open?.();
      }
      return;
    }
    if (sessionInProgress) {
      setSessionInProgress(false);
      setSessionStatus('stopped');
      await window.app?.session?.stop?.();
      await window.app?.overlay?.close?.();
    } else {
      setSessionInProgress(true);
      try {
        await onStart?.();
      } catch {
        setSessionInProgress(false);
        setSessionStatus('error');
      }
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (selectedSessionId === sessionId) {
      setSelectedSessionId(null);
      setSelectedSession(null);
    }
    setSessionGroups((prev) =>
      prev
        .map((group) => ({
          ...group,
          sessions: group.sessions.filter((s) => s.id !== sessionId),
        }))
        .filter((group) => group.sessions.length > 0)
    );
    const result = await deleteAssistantSession(sessionId, userId);
    if (!result.ok) {
      setSessionsError(result.error?.message || 'The session could not be deleted.');
      void refreshSessions();
    }
  };

  const handleOpenSession = async (session) => {
    setSelectedSessionId(session.id);
    setSelectedSession(session);
    setMeetingTab('summary');
    setMeetingNotes(session.summary || '');
    setMeetingQuestion('');
    const detail = await getAssistantSession(session.id, userId);
    if (detail.data) {
      setSelectedSession(detail.data);
      setMeetingNotes(detail.data.summary || '');
    }
  };

  const handleBackToSessions = () => {
    setSelectedSessionId(null);
    setSelectedSession(null);
    setMeetingTab('summary');
    setMeetingQuestion('');
  };

  const selectedSessionGroup = sessionGroups.find((group) =>
    group.sessions.some((session) => session.id === selectedSessionId)
  );

  const handleResumeSession = async () => {
    if (!selectedSession) return;
    setSessionInProgress(true);
    setSessionStatus('starting');
    const result = await window.app?.session?.resume?.({
      sessionId: selectedSession.id,
      clientSessionId: selectedSession.clientSessionId,
    });
    if (!result?.ok) {
      setSessionInProgress(false);
      setSessionStatus('error');
      return;
    }
    await window.app?.overlay?.open?.({
      resumeSessionId: selectedSession.clientSessionId,
      sessionId: selectedSession.id,
    });
  };

  const handleRegenerateSummary = async () => {
    if (!selectedSession || isSummaryLoading) return;
    setIsSummaryLoading(true);
    try {
      const result = await window.app?.session?.regenerateSummary?.({
        sessionId: selectedSession.id,
        clientSessionId: selectedSession.clientSessionId,
        transcript: selectedSession.transcript,
        messages: selectedSession.messages,
      });
      if (!result?.ok) throw new Error(result?.error || result?.message || 'The summary could not be generated.');
      setMeetingNotes(result.summary || '');
      setSelectedSession((current) => current ? { ...current, summary: result.summary || '' } : current);
      await updateAssistantSummary(selectedSession.id, userId, result.summary || '');
      await refreshSessions();
    } catch (error) {
      setSessionsError(error?.message || 'The summary could not be generated.');
    } finally {
      setIsSummaryLoading(false);
    }
  };

  const handleAskAboutSession = async (question) => {
    if (!selectedSession || isQuestionLoading) return;
    setIsQuestionLoading(true);
    try {
      const result = await window.app?.session?.ask?.({
        sessionId: selectedSession.id,
        clientSessionId: selectedSession.clientSessionId,
        question,
        transcriptData: selectedSession.transcript,
        messages: selectedSession.messages,
      });
      if (!result?.ok) throw new Error(result?.error || result?.message || 'The assistant could not answer.');
      const currentMessages = selectedSession.messages || [];
      const nextSequence = currentMessages.reduce((max, message) => Math.max(max, Number(message.sequence) || 0), -1) + 1;
      const nextMessages = [
        ...currentMessages,
        { id: `dashboard-${Date.now()}-q`, sequence: nextSequence, role: 'user', content: question, createdAt: new Date().toISOString() },
        { id: `dashboard-${Date.now()}-a`, sequence: nextSequence + 1, role: 'assistant', content: result.answer || '', createdAt: new Date().toISOString() },
      ];
      setSelectedSession((current) => current ? { ...current, messages: nextMessages } : current);
      setMeetingQuestion('');
      await appendAssistantMessages(selectedSession.id, userId, nextMessages.slice(-2));
    } catch (error) {
      setSessionsError(error?.message || 'The assistant could not answer.');
    } finally {
      setIsQuestionLoading(false);
    }
  };

  const handleCopyTranscript = async () => {
    if (!selectedSession?.transcript) return;
    try {
      await navigator.clipboard?.writeText(selectedSession.transcript);
    } catch {
      // Clipboard access can be unavailable in the desktop shell.
    }
  };

  const filteredGroups = sessionGroups
    .map((group) => ({
      ...group,
      sessions: group.sessions.filter((s) =>
        s.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ),
    }))
    .filter((group) => group.sessions.length > 0);

  return (
    <main className="dashboard-root" aria-label="Dashboard">
      {/* Top window bar with drag region & window control buttons */}
      <div className="dashboard-topbar">
        <div className="dashboard-topbar-left">
          <div className="dashboard-nav-arrows">
            <button
              type="button"
              className={`topbar-nav-btn ${selectedSession ? '' : 'is-disabled'}`}
              aria-label="Back"
              title="Back"
              onClick={handleBackToSessions}
            >
              <ArrowLeft />
            </button>
            <button
              type="button"
              className="topbar-nav-btn is-disabled"
              aria-label="Forward"
              title="Forward"
            >
              <ArrowRight />
            </button>
          </div>
        </div>

        <div className="dashboard-topbar-right">
          <button
            type="button"
            className="topbar-profile-btn"
            aria-label="Settings and Profile"
            title="Settings & Profile"
            onClick={() => setIsSettingsOpen(true)}
          >
            <UserFilled />
          </button>

          <div className="dashboard-win-controls" role="group" aria-label="Window controls">
            <button
              type="button"
              className="win-btn win-btn-minimize"
              aria-label="Minimize"
              title="Minimize"
              onClick={() => win?.minimize()}
            >
              <svg width="11" height="1" viewBox="0 0 11 1" fill="currentColor">
                <rect width="11" height="1" rx="0.5" />
              </svg>
            </button>
            <button
              type="button"
              className="win-btn win-btn-maximize"
              aria-label={maximized ? 'Restore' : 'Maximize'}
              title={maximized ? 'Restore' : 'Maximize'}
              onClick={() => win?.toggleMaximize()}
            >
              {maximized ? (
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.1">
                  <path d="M3.5 1.5h6v6M1.5 3.5h6v6h-6z" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.1">
                  <rect x="0.55" y="0.55" width="8.9" height="8.9" rx="1" />
                </svg>
              )}
            </button>
            <button
              type="button"
              className="win-btn win-btn-close"
              aria-label="Close"
              title="Close"
              onClick={() => win?.close()}
            >
              <svg width="10" height="10" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.2">
                <path d="M1 1l8 8M9 1L1 9" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Floating card canvas brought right up near the top bar / action buttons */}
      <div className="dashboard-canvas-wrap">
        <section
          className={`dashboard-canvas ${!detectable && !selectedSession ? 'is-undetectable' : ''} ${selectedSession ? 'meeting-detail-canvas' : ''}`}
          aria-label={selectedSession ? 'Lecture breakdown' : 'Main canvas'}
        >
        {selectedSession ? (
          <MeetingDetail
            session={selectedSession}
            date={selectedSessionGroup?.date || selectedSession.date || ''}
            activeTab={meetingTab}
            onTabChange={setMeetingTab}
            notes={meetingNotes}
            onNotesChange={setMeetingNotes}
            question={meetingQuestion}
            onQuestionChange={setMeetingQuestion}
            onResume={handleResumeSession}
            onRegenerate={handleRegenerateSummary}
            onAsk={handleAskAboutSession}
            onCopyTranscript={handleCopyTranscript}
            isLoading={isSummaryLoading}
            isAsking={isQuestionLoading}
          />
        ) : (
          <>
          {/* Inner top bar styled like reference image */}
          <header className="canvas-topbar">
            <div className="canvas-topbar-inner">
              <div className="canvas-hero-row">
                <div className="canvas-brand-group">
                  <div className="canvas-brand-actions">
                    <h1 className="canvas-title">HeySolvely</h1>
                    <button
                      type="button"
                      className={`canvas-refresh-pill ${isRefreshing ? 'is-spinning' : ''}`}
                      aria-label="Refresh"
                      title="Refresh"
                      onClick={handleRefresh}
                    >
                      <RefreshIcon />
                    </button>
                    <button
                      type="button"
              className={`canvas-toggle-pill ${!detectable ? 'is-active' : ''}`}
                      onClick={handleToggleDetectable}
              aria-label={`Toggle screen-share protection (currently ${detectable ? 'off' : 'on'})`}
                    >
                      {detectable ? <EyeIcon /> : <EyeClosedIcon />}
                      <span className="toggle-label">{detectable ? 'Detectable' : 'Undetectable'}</span>
                <span className={`toggle-track ${!detectable ? 'is-on' : ''}`}>
                        <span className="toggle-thumb" />
                      </span>
                    </button>
                  </div>

                  <p className="canvas-subtitle">
                    <button type="button" className="canvas-subtitle-link" onClick={onStart}>
                      Take a screenshot
                    </button>{' '}
                    or record your screen to get started.
                  </p>
                </div>

                <div className="canvas-start-group">
                  <button
                    type="button"
                    className={`btn-nav-cta ${sessionInProgress ? 'is-in-progress' : ''}`}
                    onClick={handleToggleSession}
                    disabled={starting}
                    aria-label={sessionInProgress ? 'Session in progress' : 'Start HeySolvely'}
                  >
                    {sessionInProgress ? (
                      <>
                        <span className="session-pulsing-dot" />
                        <span>Session in progress</span>
                      </>
                    ) : (
                      <>
                        <LaunchIcon />
                        <span>{starting ? 'Starting...' : 'Start HeySolvely'}</span>
                      </>
                    )}
                  </button>
                  <span className="canvas-start-note">
                    {sessionInProgress ? (sessionStatus === 'paused' ? 'Paused · click to resume' : 'Click to stop') : 'Or 5 Free uses'}
                  </span>
                </div>
              </div>
            </div>
          </header>

          {/* Canvas body content */}
          <div className="canvas-body">
            {sessionsLoading ? (
              <div className="session-empty-state">
                <p className="session-empty-title">Loading sessions…</p>
                <p className="session-empty-subtitle">Syncing your saved assistant sessions.</p>
              </div>
            ) : sessionsError && filteredGroups.length === 0 ? (
              <div className="session-empty-state">
                <p className="session-empty-title">Sessions are temporarily unavailable</p>
                <p className="session-empty-subtitle">{sessionsError}</p>
                <button type="button" className="meeting-action-btn" onClick={() => void refreshSessions()}>
                  <RefreshIcon />
                  <span>Try again</span>
                </button>
              </div>
            ) : filteredGroups.length === 0 ? (
              <div className="session-empty-state">
                {searchQuery.trim() ? (
                  <p className="session-empty-subtitle">
                    No sessions found matching &ldquo;{searchQuery}&rdquo;
                  </p>
                ) : (
                  <>
                    <p className="session-empty-title">No sessions recorded yet</p>
                    <p className="session-empty-subtitle">
                      Start a session or take a screenshot to begin solving. Your past sessions, questions, and solutions will appear here.
                    </p>
                  </>
                )}
              </div>
            ) : (
              <div className="session-groups">
                {filteredGroups.map((group) => (
                  <section key={group.date} className="session-group" aria-label={group.date}>
                    <h2 className="session-group-date">{group.date}</h2>
                    <div className="session-list" role="list">
                      {group.sessions.map((session) => (
                        <div
                          key={session.id}
                          className="session-row"
                          role="listitem"
                          tabIndex={0}
                          onClick={() => handleOpenSession(session)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              handleOpenSession(session);
                            }
                          }}
                        >
                          <span className="session-title">{session.title}</span>
                          <div className="session-meta">
                            <span className="session-duration-badge">{session.duration}</span>
                            <span className="session-time">{session.time}</span>
                            <button
                              type="button"
                              className="session-action-btn session-trash-btn"
                              aria-label="Delete session"
                              title="Delete session"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSession(session.id);
                              }}
                            >
                              <TrashFilled />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
          </>
        )}
        </section>
      </div>

      {restartRequired && (
        <div className="restart-toast" role="status" aria-live="polite">
          <span className="restart-toast-dot" aria-hidden="true" />
          <div className="restart-toast-text">
            <strong>Restart required</strong>
            <span>Your display and window settings will apply on the next launch.</span>
          </div>
          <button
            type="button"
            className="restart-toast-btn"
            onClick={handleRelaunch}
            disabled={relaunching}
          >
            {relaunching ? 'Restarting…' : 'Restart now'}
          </button>
        </div>
      )}

      {restartConfirmOpen && (
        <div
          className="restart-confirm-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="restart-confirm-title"
          onClick={() => setRestartConfirmOpen(false)}
        >
          <div className="restart-confirm-card" onClick={(event) => event.stopPropagation()}>
            <div className="restart-confirm-title" id="restart-confirm-title">Restart HeySolvely?</div>
            <p className="restart-confirm-text">
              A session is in progress. Restarting will stop it and close the overlay. Your
              conversation is saved to history.
            </p>
            <div className="restart-confirm-actions">
              <button
                type="button"
                className="restart-confirm-btn is-secondary"
                onClick={() => setRestartConfirmOpen(false)}
                disabled={relaunching}
              >
                Cancel
              </button>
              <button
                type="button"
                className="restart-confirm-btn is-primary"
                onClick={performRelaunch}
                disabled={relaunching}
              >
                {relaunching ? 'Restarting…' : 'Restart anyway'}
              </button>
            </div>
          </div>
        </div>
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        session={userSession}
        detectable={detectable}
        onToggleDetectable={handleToggleDetectable}
        trayAvailable={trayAvailable}
        restartRequired={restartRequired}
        onRestart={handleRelaunch}
        relaunching={relaunching}
        onSignOut={onSignOut}
      />
    </main>
  );
}
