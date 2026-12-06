import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BatchRunSnapshot } from '../lib/batchStorage';
import { createDemoSeedEvaluations } from '../lib/storage';
import {
  BIAS_CHECK_STORE_KEY,
  RESPONSIBLE_AI_CHECKLIST_KEY,
  buildSampleSetRecords,
  createDefaultRubric,
  createDefaultSessionName,
  createInitialPromptVersions,
  loadActiveRubric,
  loadActiveSessionId,
  loadClassMetadata,
  loadPromptVersions,
  loadRubricsHistory,
  loadSessions,
  loadUnifiedBatchRuns,
  loadUnifiedEvaluations,
  measureLocalStorageBytes,
  normalizeEvaluationRecord,
  registerStorageQuotaListener,
  runSafeMigration,
  safeWriteJson,
  saveActiveRubric,
  saveActiveSessionId,
  saveClassMetadata,
  savePromptVersions,
  saveRubricsHistory,
  saveSessions,
  saveUnifiedBatchRuns,
  saveUnifiedEvaluations,
} from '../lib/unifiedStore';
import type {
  ClassMetadata,
  EvaluationRecord,
  EvaluationSession,
  FacultyVerification,
  MigrationResult,
  PromptVersion,
  RubriCheckBackupBundle,
  Rubric,
} from '../types/rubricheck';
import { useDemoMode } from './DemoModeContext';
import { useToast } from './ToastContext';

interface StorageUsageInfo {
  bytes: number;
  kb: number;
  quotaPercent: number;
}

interface WorkspaceContextValue {
  rubric: Rubric;
  rubricsHistory: Rubric[];
  setRubric: (next: Rubric) => void;
  resetRubricToDefault: () => void;

  promptVersions: PromptVersion[];
  activePromptVersion: PromptVersion;
  saveNewPromptVersion: (promptText: string, changeNote: string) => PromptVersion;
  restorePromptVersion: (versionId: string) => void;

  sessions: EvaluationSession[];
  activeSessionId: string;
  activeSession: EvaluationSession;
  setActiveSessionId: (id: string) => void;
  startNewSession: (name?: string) => EvaluationSession;
  renameSession: (id: string, name: string) => void;

  evaluations: EvaluationRecord[];
  activeSessionEvaluations: EvaluationRecord[];
  selectedEvaluationId: string | null;
  setSelectedEvaluationId: (id: string | null) => void;
  addEvaluation: (record: EvaluationRecord) => EvaluationRecord;
  upsertEvaluation: (record: EvaluationRecord) => EvaluationRecord;
  updateEvaluation: (
    id: string,
    updater: (prev: EvaluationRecord) => EvaluationRecord,
  ) => void;
  verifyEvaluation: (id: string, verification: FacultyVerification) => void;
  deleteEvaluations: (ids: string[]) => void;
  importEvaluationRecords: (records: EvaluationRecord[]) => void;
  loadSampleSet15: () => number;
  removeSampleRows: () => number;

  batchRuns: BatchRunSnapshot[];
  addBatchRun: (snapshot: BatchRunSnapshot) => void;
  clearBatchRuns: () => void;

  classMeta: ClassMetadata;
  setClassMeta: (meta: ClassMetadata) => void;

  clearAllStudentData: () => void;
  restoreFromBackup: (bundle: RubriCheckBackupBundle) => void;
  loadDemoData: () => void;

  storageUsage: StorageUsageInfo;
  migrationResult: MigrationResult;
  retryMigration: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(
  undefined,
);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { isDemoMode, setDemoMode } = useDemoMode();
  const { showToast } = useToast();

  // Run safe migration synchronously once before loading unified state
  const [migrationResult, setMigrationResult] = useState<MigrationResult>(() =>
    runSafeMigration(),
  );

  const [rubric, setRubricState] = useState<Rubric>(() => loadActiveRubric());
  const [rubricsHistory, setRubricsHistory] = useState<Rubric[]>(() =>
    loadRubricsHistory(),
  );
  const [promptVersions, setPromptVersions] = useState<PromptVersion[]>(() =>
    loadPromptVersions(),
  );
  const [sessions, setSessions] = useState<EvaluationSession[]>(() =>
    loadSessions(loadActiveRubric()),
  );
  const [activeSessionId, setActiveSessionIdState] = useState<string>(() =>
    loadActiveSessionId(loadSessions(loadActiveRubric())),
  );
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>(() => {
    const initialRubric = loadActiveRubric();
    const initialSessions = loadSessions(initialRubric);
    const initialSessionId = loadActiveSessionId(initialSessions);
    return loadUnifiedEvaluations(initialSessionId, initialRubric);
  });
  const [batchRuns, setBatchRuns] = useState<BatchRunSnapshot[]>(() =>
    loadUnifiedBatchRuns(),
  );
  const [classMeta, setClassMetaState] = useState<ClassMetadata>(() =>
    loadClassMetadata(),
  );
  const [selectedEvaluationId, setSelectedEvaluationId] = useState<
    string | null
  >(null);
  const [storageUsage, setStorageUsage] = useState<StorageUsageInfo>(() =>
    measureLocalStorageBytes(),
  );

  const refreshStorageUsage = useCallback(() => {
    setStorageUsage(measureLocalStorageBytes());
  }, []);

  const retryMigration = useCallback(() => {
    const res = runSafeMigration();
    setMigrationResult(res);
    if (res.status === 'failed') {
      showToast({
        title: 'Migration failed',
        description:
          res.error ?? 'Previous browser data could not be migrated safely.',
        tone: 'warning',
        action: {
          label: 'Retry migration',
          onClick: () => retryMigration(),
        },
      });
      return;
    }

    const latestRubric = loadActiveRubric();
    const latestSessions = loadSessions(latestRubric);
    const latestSessionId = loadActiveSessionId(latestSessions);
    setRubricState(latestRubric);
    setRubricsHistory(loadRubricsHistory());
    setPromptVersions(loadPromptVersions());
    setSessions(latestSessions);
    setActiveSessionIdState(latestSessionId);
    setEvaluations(loadUnifiedEvaluations(latestSessionId, latestRubric));
    setBatchRuns(loadUnifiedBatchRuns());
    refreshStorageUsage();

    showToast({
      title: 'Migration succeeded',
      description: `Merged ${res.migratedCount} saved record${res.migratedCount === 1 ? '' : 's'} into unified storage.`,
      tone: 'success',
    });
  }, [refreshStorageUsage, showToast]);

  useEffect(() => {
    registerStorageQuotaListener((message) => {
      showToast({
        title: 'Storage limit warning',
        description: message,
        tone: 'warning',
      });
    });
    return () => registerStorageQuotaListener(null);
  }, [showToast]);

  useEffect(() => {
    if (migrationResult.status === 'failed') {
      showToast({
        title: 'Data migration paused',
        description:
          migrationResult.error ??
          'Your previous records are intact. Click Retry migration to try again.',
        tone: 'warning',
        action: {
          label: 'Retry migration',
          onClick: () => retryMigration(),
        },
      });
    } else if (
      migrationResult.status === 'migrated' &&
      migrationResult.migratedCount > 0
    ) {
      showToast({
        title: 'Previous records preserved',
        description: `Safely migrated ${migrationResult.migratedCount} record${migrationResult.migratedCount === 1 ? '' : 's'} into Saved Records.`,
        tone: 'info',
      });
    }
    // Notify once on initial migration result
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try {
      localStorage.removeItem('rubricheck:onboarding-dismissed');
    } catch {
      // Ignore storage failures.
    }
  }, []);

  useEffect(() => {
    saveActiveRubric(rubric);
    setRubricsHistory(loadRubricsHistory());
    refreshStorageUsage();
  }, [rubric, refreshStorageUsage]);

  useEffect(() => {
    savePromptVersions(promptVersions);
    refreshStorageUsage();
  }, [promptVersions, refreshStorageUsage]);

  useEffect(() => {
    saveSessions(sessions);
    refreshStorageUsage();
  }, [sessions, refreshStorageUsage]);

  useEffect(() => {
    if (activeSessionId) {
      saveActiveSessionId(activeSessionId);
    }
  }, [activeSessionId]);

  useEffect(() => {
    saveUnifiedEvaluations(evaluations);
    refreshStorageUsage();
  }, [evaluations, refreshStorageUsage]);

  useEffect(() => {
    saveUnifiedBatchRuns(batchRuns);
    refreshStorageUsage();
  }, [batchRuns, refreshStorageUsage]);

  useEffect(() => {
    saveClassMetadata(classMeta);
    refreshStorageUsage();
  }, [classMeta, refreshStorageUsage]);

  const activeSession = useMemo(
    () =>
      sessions.find((s) => s.id === activeSessionId) ??
      sessions[0] ?? {
        id: 'session-default',
        name: createDefaultSessionName(),
        createdAt: new Date().toISOString(),
        questionId: rubric.id,
        question: rubric.question,
      },
    [activeSessionId, rubric.id, rubric.question, sessions],
  );

  const activeSessionEvaluations = useMemo(
    () => evaluations.filter((e) => e.sessionId === activeSession.id),
    [activeSession.id, evaluations],
  );

  const setRubric = useCallback((next: Rubric) => {
    const stamped: Rubric = {
      ...next,
      id: next.id || `rubric-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setRubricState(stamped);
  }, []);

  const resetRubricToDefault = useCallback(() => {
    setRubricState(createDefaultRubric());
  }, []);

  const activePromptVersion = useMemo(
    () => promptVersions[0] ?? createInitialPromptVersions()[0],
    [promptVersions],
  );

  const saveNewPromptVersion = useCallback(
    (promptText: string, changeNote: string) => {
      const nextVersionNumber =
        promptVersions.reduce((max, item) => Math.max(max, item.version), 0) + 1;
      const entry: PromptVersion = {
        id: `prompt-v${nextVersionNumber}-${Date.now()}`,
        version: nextVersionNumber,
        promptText: promptText.trim(),
        changeNote:
          changeNote.trim() || 'Updated scoring instructions in Prompt Lab.',
        createdAt: new Date().toISOString(),
      };
      setPromptVersions((prev) => [entry, ...prev]);
      return entry;
    },
    [promptVersions],
  );

  const restorePromptVersion = useCallback(
    (versionId: string) => {
      const target = promptVersions.find((v) => v.id === versionId);
      if (!target) return;
      saveNewPromptVersion(
        target.promptText,
        `Restored from v${target.version}: ${target.changeNote}`,
      );
    },
    [promptVersions, saveNewPromptVersion],
  );

  const setActiveSessionId = useCallback((id: string) => {
    setActiveSessionIdState(id);
    setSelectedEvaluationId(null);
  }, []);

  const startNewSession = useCallback(
    (customName?: string) => {
      const existingNames = sessions.map((s) => s.name);
      const created: EvaluationSession = {
        id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name:
          customName?.trim() || createDefaultSessionName(existingNames),
        createdAt: new Date().toISOString(),
        questionId: rubric.id,
        question: rubric.question,
      };
      setSessions((prev) => [created, ...prev]);
      setActiveSessionIdState(created.id);
      setSelectedEvaluationId(null);
      return created;
    },
    [rubric.id, rubric.question, sessions],
  );

  const renameSession = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name: trimmed } : s)),
    );
  }, []);

  const upsertEvaluation = useCallback(
    (record: EvaluationRecord): EvaluationRecord => {
      const normalized = normalizeEvaluationRecord(
        {
          ...record,
          sessionId: record.sessionId || activeSession.id,
        },
        activeSession.id,
        rubric,
      );
      setEvaluations((prev) => {
        const exists = prev.some((item) => item.id === normalized.id);
        if (exists) {
          return prev.map((item) =>
            item.id === normalized.id
              ? { ...normalized, updatedAt: new Date().toISOString() }
              : item,
          );
        }
        return [normalized, ...prev];
      });
      setSelectedEvaluationId(normalized.id);
      return normalized;
    },
    [activeSession.id, rubric],
  );

  const updateEvaluation = useCallback(
    (id: string, updater: (prev: EvaluationRecord) => EvaluationRecord) => {
      setEvaluations((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const updated = updater(item);
          return normalizeEvaluationRecord(
            { ...updated, updatedAt: new Date().toISOString() },
            item.sessionId,
            item.rubricSnapshot,
          );
        }),
      );
    },
    [],
  );

  const verifyEvaluation = useCallback(
    (id: string, verification: FacultyVerification) => {
      setEvaluations((prev) =>
        prev.map((item) =>
          item.id === id
            ? normalizeEvaluationRecord(
                {
                  ...item,
                  verification,
                  facultyStatus: 'verified',
                  teacherMark: verification.finalTotal,
                  updatedAt: new Date().toISOString(),
                },
                item.sessionId,
                item.rubricSnapshot,
              )
            : item,
        ),
      );
    },
    [],
  );

  const deleteEvaluations = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const toDelete = new Set(ids);
      setEvaluations((prev) => prev.filter((item) => !toDelete.has(item.id)));
      setSelectedEvaluationId((prev) => (prev && toDelete.has(prev) ? null : prev));
    },
    [],
  );

  const importEvaluationRecords = useCallback(
    (incoming: EvaluationRecord[]) => {
      if (incoming.length === 0) return;
      setEvaluations((prev) => {
        const byId = new Map(prev.map((item) => [item.id, item]));
        const nextOrdered: EvaluationRecord[] = [...incoming.map((r) =>
          normalizeEvaluationRecord(r, activeSession.id, rubric),
        )];
        const incomingIds = new Set(nextOrdered.map((r) => r.id));
        for (const old of prev) {
          if (!incomingIds.has(old.id)) {
            nextOrdered.push(old);
          } else {
            byId.set(old.id, old);
          }
        }
        return nextOrdered;
      });
    },
    [activeSession.id, rubric],
  );

  const loadSampleSet15 = useCallback(() => {
    const samples = buildSampleSetRecords(
      activeSession.id,
      rubric,
      activePromptVersion.version,
      isDemoMode ? 'demo' : 'live',
    );
    setEvaluations((prev) => [...samples, ...prev]);
    return samples.length;
  }, [activePromptVersion.version, activeSession.id, isDemoMode, rubric]);

  const removeSampleRows = useCallback(() => {
    let removedCount = 0;
    setEvaluations((prev) => {
      const kept = prev.filter((item) => {
        const isSampleInActive =
          item.sessionId === activeSession.id && item.tag === 'Sample';
        if (isSampleInActive) removedCount += 1;
        return !isSampleInActive;
      });
      return kept;
    });
    return removedCount;
  }, [activeSession.id]);

  const addBatchRun = useCallback((snapshot: BatchRunSnapshot) => {
    setBatchRuns((prev) => [snapshot, ...prev.slice(0, 29)]);
  }, []);

  const clearBatchRuns = useCallback(() => {
    setBatchRuns([]);
  }, []);

  const setClassMeta = useCallback((meta: ClassMetadata) => {
    setClassMetaState(meta);
  }, []);

  const clearAllStudentData = useCallback(() => {
    const freshSession: EvaluationSession = {
      id: `session-${Date.now()}`,
      name: createDefaultSessionName(),
      createdAt: new Date().toISOString(),
      questionId: rubric.id,
      question: rubric.question,
    };
    setEvaluations([]);
    setSessions([freshSession]);
    setActiveSessionIdState(freshSession.id);
    setSelectedEvaluationId(null);
    setBatchRuns([]);
  }, [rubric.id, rubric.question]);

  const restoreFromBackup = useCallback(
    (bundle: RubriCheckBackupBundle) => {
      const fallbackRubric = bundle.activeRubric ?? rubric;
      const incomingSessions = Array.isArray(bundle.sessions)
        ? bundle.sessions
        : [];
      const mergedSessionMap = new Map<string, EvaluationSession>();
      for (const s of sessions) mergedSessionMap.set(s.id, s);
      for (const s of incomingSessions) {
        if (s?.id) mergedSessionMap.set(s.id, s);
      }
      const nextSessions = Array.from(mergedSessionMap.values());
      const fallbackSessionId =
        bundle.activeSessionId && mergedSessionMap.has(bundle.activeSessionId)
          ? bundle.activeSessionId
          : (nextSessions[0]?.id ?? activeSession.id);

      setSessions(nextSessions);

      setEvaluations((prev) => {
        const map = new Map(prev.map((item) => [item.id, item]));
        for (const rawItem of bundle.evaluations) {
          if (!rawItem?.id) continue;
          const normalized = normalizeEvaluationRecord(
            rawItem,
            rawItem.sessionId || fallbackSessionId,
            fallbackRubric,
          );
          map.set(normalized.id, normalized);
        }
        return Array.from(map.values()).sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
      });

      if (Array.isArray(bundle.batchRuns)) {
        setBatchRuns((prev) => {
          const map = new Map(prev.map((r) => [r.id, r]));
          for (const rawRun of bundle.batchRuns as BatchRunSnapshot[]) {
            if (rawRun?.id) map.set(rawRun.id, rawRun);
          }
          return Array.from(map.values()).sort(
            (a, b) =>
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          );
        });
      }

      if (Array.isArray(bundle.promptVersions) && bundle.promptVersions.length > 0) {
        setPromptVersions((prev) => {
          const map = new Map(prev.map((p) => [p.id, p]));
          for (const p of bundle.promptVersions) {
            if (p?.id) map.set(p.id, p);
          }
          return Array.from(map.values()).sort((a, b) => b.version - a.version);
        });
      }

      if (Array.isArray(bundle.rubricsHistory) && bundle.rubricsHistory.length > 0) {
        const mergedRubrics = new Map(rubricsHistory.map((r) => [r.id, r]));
        for (const r of bundle.rubricsHistory) {
          if (r?.id) mergedRubrics.set(r.id, r);
        }
        const nextRubrics = Array.from(mergedRubrics.values());
        setRubricsHistory(nextRubrics);
        saveRubricsHistory(nextRubrics);
      }

      if (bundle.activeRubric?.criteria?.length) {
        setRubricState(bundle.activeRubric);
      }

      if (bundle.responsibleAiChecklist) {
        safeWriteJson(RESPONSIBLE_AI_CHECKLIST_KEY, bundle.responsibleAiChecklist);
      }
      if (bundle.biasCheck) {
        safeWriteJson(BIAS_CHECK_STORE_KEY, bundle.biasCheck);
      }
      if (bundle.classMeta) {
        setClassMetaState(bundle.classMeta);
      }

      refreshStorageUsage();
    },
    [activeSession.id, refreshStorageUsage, rubric, rubricsHistory, sessions],
  );

  const loadDemoData = useCallback(() => {
    setDemoMode(true);
    const defaultRubric = createDefaultRubric();
    setRubricState(defaultRubric);
    const seeds = createDemoSeedEvaluations(activeSession.id);
    setEvaluations((prev) => {
      const map = new Map(prev.map((e) => [e.id, e]));
      for (const seed of seeds) {
        map.set(seed.id, seed);
      }
      return Array.from(map.values()).sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    });
    setSelectedEvaluationId(null);
  }, [activeSession.id, setDemoMode]);

  return (
    <WorkspaceContext.Provider
      value={{
        rubric,
        rubricsHistory,
        setRubric,
        resetRubricToDefault,
        promptVersions,
        activePromptVersion,
        saveNewPromptVersion,
        restorePromptVersion,
        sessions,
        activeSessionId: activeSession.id,
        activeSession,
        setActiveSessionId,
        startNewSession,
        renameSession,
        evaluations,
        activeSessionEvaluations,
        selectedEvaluationId,
        setSelectedEvaluationId,
        addEvaluation: upsertEvaluation,
        upsertEvaluation,
        updateEvaluation,
        verifyEvaluation,
        deleteEvaluations,
        importEvaluationRecords,
        loadSampleSet15,
        removeSampleRows,
        batchRuns,
        addBatchRun,
        clearBatchRuns,
        classMeta,
        setClassMeta,
        clearAllStudentData,
        restoreFromBackup,
        loadDemoData,
        storageUsage,
        migrationResult,
        retryMigration,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
