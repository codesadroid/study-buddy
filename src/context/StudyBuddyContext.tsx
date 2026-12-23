"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, firestore, isFirebaseConfigured } from "@/lib/firebase";
import {
  DEMO_CONNECTIONS,
  DEMO_CONVERSATIONS,
  DEMO_CURRENT_USER,
  DEMO_DIRECT_MESSAGES,
  DEMO_FOCUS_ROOMS,
  DEMO_GOALS,
  DEMO_GROUPS,
  DEMO_GROUP_MESSAGES,
  DEMO_SESSIONS,
  DEMO_STUDENTS,
} from "@/lib/demo-data";
import { getConversationId, getUserTimeZone } from "@/lib/utils";
import type {
  Connection,
  Conversation,
  DirectMessage,
  FocusRoom,
  GroupMessage,
  PomodoroPhase,
  SessionRsvpStatus,
  StudentProfile,
  StudyGoal,
  StudyGroup,
  StudySession,
} from "@/types";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  type: "success" | "error" | "info";
}

interface PersistedState {
  currentUser: StudentProfile | null;
  isDemoMode: boolean;
  students: StudentProfile[];
  connections: Connection[];
  groups: StudyGroup[];
  groupMessages: GroupMessage[];
  sessions: StudySession[];
  conversations: Conversation[];
  directMessages: DirectMessage[];
  focusRooms: FocusRoom[];
  goals: StudyGoal[];
}

const STORAGE_KEY = "studybuddy_mvp_state_v1";

function defaultDemoState(): PersistedState {
  return {
    currentUser: DEMO_CURRENT_USER,
    isDemoMode: true,
    students: DEMO_STUDENTS,
    connections: DEMO_CONNECTIONS,
    groups: DEMO_GROUPS,
    groupMessages: DEMO_GROUP_MESSAGES,
    sessions: DEMO_SESSIONS,
    conversations: DEMO_CONVERSATIONS,
    directMessages: DEMO_DIRECT_MESSAGES,
    focusRooms: DEMO_FOCUS_ROOMS,
    goals: DEMO_GOALS,
  };
}

interface StudyBuddyContextValue {
  hydrated: boolean;
  isFirebaseConfigured: boolean;
  isDemoMode: boolean;
  currentUser: StudentProfile | null;
  students: StudentProfile[];
  connections: Connection[];
  groups: StudyGroup[];
  groupMessages: GroupMessage[];
  sessions: StudySession[];
  conversations: Conversation[];
  directMessages: DirectMessage[];
  focusRooms: FocusRoom[];
  goals: StudyGoal[];
  toasts: ToastItem[];
  showToast: (title: string, description?: string, type?: ToastItem["type"]) => void;
  dismissToast: (id: string) => void;

  // Auth
  loginWithDemo: () => void;
  loginWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signupWithEmail: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateCurrentUser: (patch: Partial<StudentProfile>) => Promise<void>;
  toggleStudyNow: (enabled: boolean, subject?: string, durationMinutes?: number) => void;

  // Discovery & Connections
  getStudentById: (id: string) => StudentProfile | undefined;
  getConnectionWith: (otherUserId: string) => Connection | undefined;
  sendConnectionRequest: (toUserId: string) => void;
  acceptConnectionRequest: (connectionId: string) => void;
  rejectConnectionRequest: (connectionId: string) => void;
  cancelOrRemoveConnection: (connectionId: string) => void;

  // Groups
  createGroup: (input: Omit<StudyGroup, "id" | "ownerId" | "memberIds" | "pendingRequestIds" | "createdAt" | "lastActivityAt">) => StudyGroup;
  joinGroup: (groupId: string) => void;
  leaveGroup: (groupId: string) => void;
  sendGroupMessage: (groupId: string, content: string) => void;

  // Sessions
  createSession: (input: Omit<StudySession, "id" | "hostId" | "createdAt" | "participants">, inviteeIds: string[]) => StudySession;
  rsvpSession: (sessionId: string, status: SessionRsvpStatus) => void;

  // Direct Messages
  getOrCreateConversation: (otherUserId: string) => Conversation;
  sendDirectMessage: (conversationId: string, content: string) => void;
  markConversationRead: (conversationId: string) => void;

  // Focus Rooms
  createFocusRoom: (input: { name: string; subject: string; privacy: "public" | "private"; focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number }) => FocusRoom;
  joinFocusRoom: (roomId: string) => void;
  leaveFocusRoom: (roomId: string) => void;
  toggleFocusRoomTimer: (roomId: string) => void;
  resetFocusRoomTimer: (roomId: string, phase?: PomodoroPhase) => void;
  completeFocusRoomRound: (roomId: string) => void;

  // Goals
  createGoal: (input: Omit<StudyGoal, "id" | "ownerId" | "completed" | "createdAt">) => StudyGoal;
  updateGoalProgress: (goalId: string, nextValue: number) => void;
  toggleGoalComplete: (goalId: string) => void;
  deleteGoal: (goalId: string) => void;

  // Demo reset
  resetDemoData: () => void;
}

const StudyBuddyContext = createContext<StudyBuddyContextValue | null>(null);

export function StudyBuddyProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedState>(() => ({
    currentUser: null,
    isDemoMode: true,
    students: DEMO_STUDENTS,
    connections: DEMO_CONNECTIONS,
    groups: DEMO_GROUPS,
    groupMessages: DEMO_GROUP_MESSAGES,
    sessions: DEMO_SESSIONS,
    conversations: DEMO_CONVERSATIONS,
    directMessages: DEMO_DIRECT_MESSAGES,
    focusRooms: DEMO_FOCUS_ROOMS,
    goals: DEMO_GOALS,
  }));
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback(
    (title: string, description?: string, type: ToastItem["type"] = "info") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load persisted state on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedState;
        setState((prev) => ({
          ...prev,
          ...parsed,
          students: parsed.students?.length ? parsed.students : DEMO_STUDENTS,
        }));
      }
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist changes to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  // Listen to Firebase Auth state if configured
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      try {
        if (firestore) {
          const snap = await getDoc(doc(firestore, "users", fbUser.uid));
          if (snap.exists()) {
            const profile = snap.data() as StudentProfile;
            setState((prev) => ({
              ...prev,
              currentUser: profile,
              isDemoMode: false,
            }));
            return;
          }
        }
        const fallbackProfile: StudentProfile = {
          ...DEMO_CURRENT_USER,
          id: fbUser.uid,
          fullName: fbUser.displayName || fbUser.email?.split("@")[0] || "Student",
          email: fbUser.email || "",
          university: "",
          stream: "",
          bio: "",
          subjects: [],
          interests: [],
          academicGoals: [],
          availableDays: ["Mon", "Wed", "Fri"],
          availableTimeSlots: ["Evening"],
          timeZone: getUserTimeZone(),
          onboardingCompleted: false,
          isStudyingNow: false,
          streakCurrent: 1,
          streakLongest: 1,
          weeklyStudyHours: [0, 0, 0, 0, 0, 0, 0],
          totalFocusMinutes: 0,
          joinedAt: new Date().toISOString(),
          isDemo: false,
        };
        setState((prev) => ({
          ...prev,
          currentUser: fallbackProfile,
          isDemoMode: false,
        }));
      } catch (err) {
        console.warn("Could not load Firebase profile:", err);
      }
    });
    return () => unsub();
  }, []);

  // Auth actions
  const loginWithDemo = useCallback(() => {
    const demo = defaultDemoState();
    setState(demo);
    showToast("Welcome to Demo Mode!", "Explore StudyBuddy with realistic sample data.", "success");
  }, [showToast]);

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      if (!isFirebaseConfigured || !auth) {
        return { ok: false, error: "Firebase is not configured. Use Demo Mode to explore." };
      }
      try {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (firestore) {
          const snap = await getDoc(doc(firestore, "users", cred.user.uid));
          if (snap.exists()) {
            setState((prev) => ({
              ...prev,
              currentUser: snap.data() as StudentProfile,
              isDemoMode: false,
            }));
          }
        }
        showToast("Welcome back!", `Signed in as ${cred.user.email}`, "success");
        return { ok: true };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to sign in.";
        return { ok: false, error: message };
      }
    },
    [showToast]
  );

  const signupWithEmail = useCallback(
    async (
      fullName: string,
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!isFirebaseConfigured || !auth) {
        return { ok: false, error: "Firebase is not configured. Use Demo Mode to explore." };
      }
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateFirebaseProfile(cred.user, { displayName: fullName });
        const profile: StudentProfile = {
          id: cred.user.uid,
          fullName,
          email,
          avatarUrl: "",
          university: "",
          academicLevel: "Undergraduate",
          stream: "",
          bio: "",
          subjects: [],
          interests: [],
          studyPreference: "both",
          studyFormat: "online",
          learningStyle: "Practice-heavy",
          sessionDurationMinutes: 25,
          availableDays: ["Mon", "Wed", "Fri"],
          availableTimeSlots: ["Evening"],
          timeZone: getUserTimeZone(),
          academicGoals: [],
          dailyStudyTargetHours: 2,
          priorities: "",
          onboardingCompleted: false,
          isStudyingNow: false,
          streakCurrent: 1,
          streakLongest: 1,
          weeklyStudyHours: [0, 0, 0, 0, 0, 0, 0],
          totalFocusMinutes: 0,
          joinedAt: new Date().toISOString(),
          isDemo: false,
        };
        if (firestore) {
          await setDoc(doc(firestore, "users", cred.user.uid), profile);
        }
        setState((prev) => ({
          ...prev,
          currentUser: profile,
          isDemoMode: false,
        }));
        showToast("Account created!", "Let's personalize your study profile.", "success");
        return { ok: true };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Failed to create account.";
        return { ok: false, error: message };
      }
    },
    [showToast]
  );

  const resetPassword = useCallback(async (email: string) => {
    if (!isFirebaseConfigured || !auth) {
      return { ok: false, error: "Firebase is not configured." };
    }
    try {
      await sendPasswordResetEmail(auth, email);
      return { ok: true };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not send reset email.";
      return { ok: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    if (isFirebaseConfigured && auth && !state.isDemoMode) {
      try {
        await signOut(auth);
      } catch {
        // ignore
      }
    }
    setState((prev) => ({
      ...prev,
      currentUser: null,
    }));
    showToast("Signed out", "Come back soon to keep your streak alive!", "info");
  }, [state.isDemoMode, showToast]);

  const updateCurrentUser = useCallback(
    async (patch: Partial<StudentProfile>) => {
      setState((prev) => {
        if (!prev.currentUser) return prev;
        const updated = { ...prev.currentUser, ...patch };
        return { ...prev, currentUser: updated };
      });
      if (isFirebaseConfigured && firestore && state.currentUser && !state.isDemoMode) {
        try {
          await updateDoc(doc(firestore, "users", state.currentUser.id), patch);
        } catch (err) {
          console.warn("Firebase profile sync warning:", err);
        }
      }
    },
    [state.currentUser, state.isDemoMode]
  );

  const toggleStudyNow = useCallback(
    (enabled: boolean, subject?: string, durationMinutes = 60) => {
      setState((prev) => {
        if (!prev.currentUser) return prev;
        return {
          ...prev,
          currentUser: {
            ...prev.currentUser,
            isStudyingNow: enabled,
            studyingSubject: enabled
              ? subject || prev.currentUser.subjects[0] || "General Study"
              : undefined,
            studyingUntil: enabled
              ? Date.now() + durationMinutes * 60 * 1000
              : undefined,
          },
        };
      });
      showToast(
        enabled ? "You're live in Study Now!" : "Study Now turned off",
        enabled
          ? `Visible to buddies for the next ${durationMinutes} min.`
          : "Your status is now set to offline.",
        enabled ? "success" : "info"
      );
    },
    [showToast]
  );

  const getStudentById = useCallback(
    (id: string) => {
      if (state.currentUser?.id === id) return state.currentUser;
      return state.students.find((s) => s.id === id);
    },
    [state.currentUser, state.students]
  );

  const getConnectionWith = useCallback(
    (otherUserId: string) => {
      const me = state.currentUser?.id;
      if (!me) return undefined;
      return state.connections.find(
        (c) =>
          (c.fromUserId === me && c.toUserId === otherUserId) ||
          (c.fromUserId === otherUserId && c.toUserId === me)
      );
    },
    [state.connections, state.currentUser]
  );

  const sendConnectionRequest = useCallback(
    (toUserId: string) => {
      const me = state.currentUser?.id;
      if (!me || me === toUserId) return;
      const existing = state.connections.find(
        (c) =>
          (c.fromUserId === me && c.toUserId === toUserId) ||
          (c.fromUserId === toUserId && c.toUserId === me)
      );
      if (existing) {
        showToast("Request already exists", "Check your connections status.", "info");
        return;
      }
      const nowIso = new Date().toISOString();
      const newConn: Connection = {
        id: `conn-${Date.now()}`,
        fromUserId: me,
        toUserId,
        status: "pending",
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        connections: [newConn, ...prev.connections],
      }));
      const target = getStudentById(toUserId);
      showToast(
        "Request sent!",
        target ? `Invited ${target.fullName} to connect.` : "Connection request sent.",
        "success"
      );
    },
    [state.currentUser, state.connections, getStudentById, showToast]
  );

  const acceptConnectionRequest = useCallback(
    (connectionId: string) => {
      setState((prev) => ({
        ...prev,
        connections: prev.connections.map((c) =>
          c.id === connectionId
            ? { ...c, status: "accepted", updatedAt: new Date().toISOString() }
            : c
        ),
      }));
      showToast("Connected!", "You can now message and schedule sessions together.", "success");
    },
    [showToast]
  );

  const rejectConnectionRequest = useCallback(
    (connectionId: string) => {
      setState((prev) => ({
        ...prev,
        connections: prev.connections.filter((c) => c.id !== connectionId),
      }));
      showToast("Request declined", undefined, "info");
    },
    [showToast]
  );

  const cancelOrRemoveConnection = useCallback(
    (connectionId: string) => {
      setState((prev) => ({
        ...prev,
        connections: prev.connections.filter((c) => c.id !== connectionId),
      }));
      showToast("Connection removed", undefined, "info");
    },
    [showToast]
  );

  // Groups
  const createGroup = useCallback(
    (
      input: Omit<
        StudyGroup,
        "id" | "ownerId" | "memberIds" | "pendingRequestIds" | "createdAt" | "lastActivityAt"
      >
    ) => {
      const me = state.currentUser?.id || "user-demo-me";
      const nowIso = new Date().toISOString();
      const group: StudyGroup = {
        ...input,
        id: `grp-${Date.now()}`,
        ownerId: me,
        memberIds: [me],
        pendingRequestIds: [],
        createdAt: nowIso,
        lastActivityAt: nowIso,
      };
      setState((prev) => ({ ...prev, groups: [group, ...prev.groups] }));
      showToast("Group created!", `${group.name} is ready for members.`, "success");
      return group;
    },
    [state.currentUser, showToast]
  );

  const joinGroup = useCallback(
    (groupId: string) => {
      const me = state.currentUser?.id;
      if (!me) return;
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) => {
          if (g.id !== groupId) return g;
          if (g.memberIds.includes(me)) return g;
          if (g.privacy === "private") {
            if (g.pendingRequestIds.includes(me)) return g;
            return { ...g, pendingRequestIds: [...g.pendingRequestIds, me] };
          }
          return {
            ...g,
            memberIds: [...g.memberIds, me],
            lastActivityAt: new Date().toISOString(),
          };
        }),
      }));
      const group = state.groups.find((g) => g.id === groupId);
      if (group?.privacy === "private") {
        showToast("Access requested", `Asked to join ${group.name}.`, "info");
      } else {
        showToast("Joined group!", `Welcome to ${group?.name ?? "the group"}.`, "success");
      }
    },
    [state.currentUser, state.groups, showToast]
  );

  const leaveGroup = useCallback(
    (groupId: string) => {
      const me = state.currentUser?.id;
      if (!me) return;
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId
            ? {
                ...g,
                memberIds: g.memberIds.filter((id) => id !== me),
                pendingRequestIds: g.pendingRequestIds.filter((id) => id !== me),
              }
            : g
        ),
      }));
      showToast("Left group", undefined, "info");
    },
    [state.currentUser, showToast]
  );

  const sendGroupMessage = useCallback(
    (groupId: string, content: string) => {
      if (!state.currentUser || !content.trim()) return;
      const msg: GroupMessage = {
        id: `gmsg-${Date.now()}`,
        groupId,
        senderId: state.currentUser.id,
        senderName: state.currentUser.fullName,
        senderAvatar: state.currentUser.avatarUrl,
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        groupMessages: [...prev.groupMessages, msg],
        groups: prev.groups.map((g) =>
          g.id === groupId ? { ...g, lastActivityAt: msg.createdAt } : g
        ),
      }));
    },
    [state.currentUser]
  );

  // Sessions
  const createSession = useCallback(
    (
      input: Omit<StudySession, "id" | "hostId" | "createdAt" | "participants">,
      inviteeIds: string[]
    ) => {
      const me = state.currentUser?.id || "user-demo-me";
      const participants: Record<string, SessionRsvpStatus> = { [me]: "accepted" };
      for (const id of inviteeIds) {
        if (id !== me) participants[id] = "invited";
      }
      const session: StudySession = {
        ...input,
        id: `sess-${Date.now()}`,
        hostId: me,
        participants,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, sessions: [session, ...prev.sessions] }));
      showToast("Session scheduled!", session.title, "success");
      return session;
    },
    [state.currentUser, showToast]
  );

  const rsvpSession = useCallback(
    (sessionId: string, status: SessionRsvpStatus) => {
      const me = state.currentUser?.id;
      if (!me) return;
      setState((prev) => ({
        ...prev,
        sessions: prev.sessions.map((s) =>
          s.id === sessionId
            ? { ...s, participants: { ...s.participants, [me]: status } }
            : s
        ),
      }));
      showToast(
        status === "accepted" ? "RSVP confirmed!" : "Invitation declined",
        undefined,
        status === "accepted" ? "success" : "info"
      );
    },
    [state.currentUser, showToast]
  );

  // Messaging
  const getOrCreateConversation = useCallback(
    (otherUserId: string): Conversation => {
      const me = state.currentUser?.id || "user-demo-me";
      const id = getConversationId(me, otherUserId);
      const existing = state.conversations.find((c) => c.id === id);
      if (existing) return existing;
      const conv: Conversation = {
        id,
        participantIds: [me, otherUserId],
        lastMessageAt: new Date().toISOString(),
        unreadCount: { [me]: 0, [otherUserId]: 0 },
      };
      setState((prev) => {
        if (prev.conversations.some((c) => c.id === id)) return prev;
        return { ...prev, conversations: [conv, ...prev.conversations] };
      });
      return conv;
    },
    [state.currentUser, state.conversations]
  );

  const sendDirectMessage = useCallback(
    (conversationId: string, content: string) => {
      const me = state.currentUser?.id;
      if (!me || !content.trim()) return;
      const msg: DirectMessage = {
        id: `dm-${Date.now()}`,
        conversationId,
        senderId: me,
        content: content.trim(),
        createdAt: new Date().toISOString(),
        read: false,
      };
      setState((prev) => ({
        ...prev,
        directMessages: [...prev.directMessages, msg],
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? { ...c, lastMessage: msg.content, lastMessageAt: msg.createdAt }
            : c
        ),
      }));
    },
    [state.currentUser]
  );

  const markConversationRead = useCallback(
    (conversationId: string) => {
      const me = state.currentUser?.id;
      if (!me) return;
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? { ...c, unreadCount: { ...c.unreadCount, [me]: 0 } }
            : c
        ),
      }));
    },
    [state.currentUser]
  );

  // Focus Rooms
  const createFocusRoom = useCallback(
    (input: {
      name: string;
      subject: string;
      privacy: "public" | "private";
      focusMinutes: number;
      shortBreakMinutes: number;
      longBreakMinutes: number;
    }) => {
      const me = state.currentUser?.id || "user-demo-me";
      const room: FocusRoom = {
        id: `room-${Date.now()}`,
        name: input.name,
        subject: input.subject,
        hostId: me,
        privacy: input.privacy,
        participantIds: [me],
        phase: "focus",
        focusMinutes: input.focusMinutes,
        shortBreakMinutes: input.shortBreakMinutes,
        longBreakMinutes: input.longBreakMinutes,
        isRunning: false,
        phaseEndsAt: null,
        remainingSecondsWhenPaused: input.focusMinutes * 60,
        completedRounds: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, focusRooms: [room, ...prev.focusRooms] }));
      showToast("Focus room created!", room.name, "success");
      return room;
    },
    [state.currentUser, showToast]
  );

  const joinFocusRoom = useCallback(
    (roomId: string) => {
      const me = state.currentUser?.id;
      if (!me) return;
      setState((prev) => ({
        ...prev,
        focusRooms: prev.focusRooms.map((r) =>
          r.id === roomId && !r.participantIds.includes(me)
            ? { ...r, participantIds: [...r.participantIds, me] }
            : r
        ),
      }));
    },
    [state.currentUser]
  );

  const leaveFocusRoom = useCallback(
    (roomId: string) => {
      const me = state.currentUser?.id;
      if (!me) return;
      setState((prev) => ({
        ...prev,
        focusRooms: prev.focusRooms.map((r) =>
          r.id === roomId
            ? { ...r, participantIds: r.participantIds.filter((id) => id !== me) }
            : r
        ),
      }));
    },
    [state.currentUser]
  );

  const toggleFocusRoomTimer = useCallback((roomId: string) => {
    setState((prev) => ({
      ...prev,
      focusRooms: prev.focusRooms.map((r) => {
        if (r.id !== roomId) return r;
        if (r.isRunning) {
          const remaining = r.phaseEndsAt
            ? Math.max(0, Math.round((r.phaseEndsAt - Date.now()) / 1000))
            : r.remainingSecondsWhenPaused;
          return {
            ...r,
            isRunning: false,
            phaseEndsAt: null,
            remainingSecondsWhenPaused: remaining,
          };
        }
        return {
          ...r,
          isRunning: true,
          phaseEndsAt: Date.now() + r.remainingSecondsWhenPaused * 1000,
        };
      }),
    }));
  }, []);

  const resetFocusRoomTimer = useCallback(
    (roomId: string, nextPhase?: PomodoroPhase) => {
      setState((prev) => ({
        ...prev,
        focusRooms: prev.focusRooms.map((r) => {
          if (r.id !== roomId) return r;
          const phase = nextPhase ?? r.phase;
          const mins =
            phase === "focus"
              ? r.focusMinutes
              : phase === "shortBreak"
              ? r.shortBreakMinutes
              : r.longBreakMinutes;
          return {
            ...r,
            phase,
            isRunning: false,
            phaseEndsAt: null,
            remainingSecondsWhenPaused: mins * 60,
          };
        }),
      }));
    },
    []
  );

  const completeFocusRoomRound = useCallback(
    (roomId: string) => {
      setState((prev) => {
        const room = prev.focusRooms.find((r) => r.id === roomId);
        if (!room) return prev;
        const addedMinutes = room.phase === "focus" ? room.focusMinutes : 0;
        const nextPhase: PomodoroPhase =
          room.phase === "focus"
            ? (room.completedRounds + 1) % 4 === 0
              ? "longBreak"
              : "shortBreak"
            : "focus";
        const nextMins =
          nextPhase === "focus"
            ? room.focusMinutes
            : nextPhase === "shortBreak"
            ? room.shortBreakMinutes
            : room.longBreakMinutes;
        return {
          ...prev,
          currentUser: prev.currentUser
            ? {
                ...prev.currentUser,
                totalFocusMinutes:
                  prev.currentUser.totalFocusMinutes + addedMinutes,
              }
            : null,
          focusRooms: prev.focusRooms.map((r) =>
            r.id === roomId
              ? {
                  ...r,
                  phase: nextPhase,
                  isRunning: false,
                  phaseEndsAt: null,
                  remainingSecondsWhenPaused: nextMins * 60,
                  completedRounds:
                    room.phase === "focus"
                      ? r.completedRounds + 1
                      : r.completedRounds,
                }
              : r
          ),
        };
      });
      showToast("Session phase complete! 🎉", "Take a quick breather or start the next round.", "success");
    },
    [showToast]
  );

  // Goals
  const createGoal = useCallback(
    (input: Omit<StudyGoal, "id" | "ownerId" | "completed" | "createdAt">) => {
      const me = state.currentUser?.id || "user-demo-me";
      const goal: StudyGoal = {
        ...input,
        id: `goal-${Date.now()}`,
        ownerId: me,
        completed: input.currentValue >= input.targetValue,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, goals: [goal, ...prev.goals] }));
      showToast("Goal created!", goal.title, "success");
      return goal;
    },
    [state.currentUser, showToast]
  );

  const updateGoalProgress = useCallback((goalId: string, nextValue: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const clamped = Math.max(0, Math.min(g.targetValue, nextValue));
        const completed = clamped >= g.targetValue;
        return {
          ...g,
          currentValue: clamped,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
        };
      }),
    }));
  }, []);

  const toggleGoalComplete = useCallback(
    (goalId: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) => {
          if (g.id !== goalId) return g;
          const nextCompleted = !g.completed;
          return {
            ...g,
            completed: nextCompleted,
            currentValue: nextCompleted ? g.targetValue : Math.min(g.currentValue, g.targetValue - 1),
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }),
      }));
      showToast("Goal updated!", undefined, "success");
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (goalId: string) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.filter((g) => g.id !== goalId),
      }));
      showToast("Goal removed", undefined, "info");
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const demo = defaultDemoState();
    setState(demo);
    showToast("Demo data reset", "Restored fresh sample students, groups & goals.", "success");
  }, [showToast]);

  const value = useMemo<StudyBuddyContextValue>(
    () => ({
      hydrated,
      isFirebaseConfigured,
      isDemoMode: state.isDemoMode,
      currentUser: state.currentUser,
      students: state.students,
      connections: state.connections,
      groups: state.groups,
      groupMessages: state.groupMessages,
      sessions: state.sessions,
      conversations: state.conversations,
      directMessages: state.directMessages,
      focusRooms: state.focusRooms,
      goals: state.goals,
      toasts,
      showToast,
      dismissToast,
      loginWithDemo,
      loginWithEmail,
      signupWithEmail,
      resetPassword,
      logout,
      updateCurrentUser,
      toggleStudyNow,
      getStudentById,
      getConnectionWith,
      sendConnectionRequest,
      acceptConnectionRequest,
      rejectConnectionRequest,
      cancelOrRemoveConnection,
      createGroup,
      joinGroup,
      leaveGroup,
      sendGroupMessage,
      createSession,
      rsvpSession,
      getOrCreateConversation,
      sendDirectMessage,
      markConversationRead,
      createFocusRoom,
      joinFocusRoom,
      leaveFocusRoom,
      toggleFocusRoomTimer,
      resetFocusRoomTimer,
      completeFocusRoomRound,
      createGoal,
      updateGoalProgress,
      toggleGoalComplete,
      deleteGoal,
      resetDemoData,
    }),
    [
      hydrated,
      state,
      toasts,
      showToast,
      dismissToast,
      loginWithDemo,
      loginWithEmail,
      signupWithEmail,
      resetPassword,
      logout,
      updateCurrentUser,
      toggleStudyNow,
      getStudentById,
      getConnectionWith,
      sendConnectionRequest,
      acceptConnectionRequest,
      rejectConnectionRequest,
      cancelOrRemoveConnection,
      createGroup,
      joinGroup,
      leaveGroup,
      sendGroupMessage,
      createSession,
      rsvpSession,
      getOrCreateConversation,
      sendDirectMessage,
      markConversationRead,
      createFocusRoom,
      joinFocusRoom,
      leaveFocusRoom,
      toggleFocusRoomTimer,
      resetFocusRoomTimer,
      completeFocusRoomRound,
      createGoal,
      updateGoalProgress,
      toggleGoalComplete,
      deleteGoal,
      resetDemoData,
    ]
  );

  return (
    <StudyBuddyContext.Provider value={value}>
      {children}
    </StudyBuddyContext.Provider>
  );
}

export function useStudyBuddy() {
  const ctx = useContext(StudyBuddyContext);
  if (!ctx) {
    throw new Error("useStudyBuddy must be used within StudyBuddyProvider");
  }
  return ctx;
}
