export type AcademicLevel =
  | "High School"
  | "Undergraduate"
  | "Graduate"
  | "PhD"
  | "Independent Learner";

export type StudyFormat = "online" | "in-person" | "hybrid";
export type StudyPreference = "individual" | "group" | "both";
export type LearningStyle =
  | "Visual"
  | "Auditory"
  | "Reading/Writing"
  | "Kinesthetic"
  | "Practice-heavy";

export type DayOfWeek =
  | "Mon"
  | "Tue"
  | "Wed"
  | "Thu"
  | "Fri"
  | "Sat"
  | "Sun";

export type TimeSlot = "Morning" | "Afternoon" | "Evening" | "Late Night";

export interface StudentProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string;
  university: string;
  academicLevel: AcademicLevel;
  stream: string;
  bio: string;
  subjects: string[];
  interests: string[];
  studyPreference: StudyPreference;
  studyFormat: StudyFormat;
  learningStyle: LearningStyle;
  sessionDurationMinutes: number;
  availableDays: DayOfWeek[];
  availableTimeSlots: TimeSlot[];
  timeZone: string;
  academicGoals: string[];
  dailyStudyTargetHours: number;
  priorities: string;
  onboardingCompleted: boolean;
  isStudyingNow: boolean;
  studyingSubject?: string;
  studyingUntil?: number; // Unix timestamp ms for auto-expiration
  streakCurrent: number;
  streakLongest: number;
  weeklyStudyHours: number[];
  totalFocusMinutes: number;
  joinedAt: string;
  isDemo?: boolean;
}

export interface CompatibilityBreakdown {
  overall: number;
  subjectScore: number;
  availabilityScore: number;
  learningStyleScore: number;
  interestsScore: number;
  goalScore: number;
  sharedSubjects: string[];
  sharedDays: DayOfWeek[];
  sharedTimeSlots: TimeSlot[];
  sharedInterests: string[];
  explanation: string;
}

export type ConnectionStatus = "pending" | "accepted" | "rejected";

export interface Connection {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: ConnectionStatus;
  createdAt: string;
  updatedAt: string;
}

export type GroupPrivacy = "public" | "private";

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  subject: string;
  coverGradient: string;
  ownerId: string;
  memberIds: string[];
  pendingRequestIds: string[];
  privacy: GroupPrivacy;
  tags: string[];
  createdAt: string;
  lastActivityAt: string;
}

export interface GroupMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  createdAt: string;
}

export type SessionRsvpStatus = "invited" | "accepted" | "declined";

export interface StudySession {
  id: string;
  title: string;
  description: string;
  subject: string;
  hostId: string;
  groupId?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  timeZone: string;
  format: StudyFormat;
  locationOrLink: string;
  participants: Record<string, SessionRsvpStatus>;
  createdAt: string;
}

export interface DirectMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  lastMessage?: string;
  lastMessageAt: string;
  unreadCount: Record<string, number>;
}

export type PomodoroPhase = "focus" | "shortBreak" | "longBreak";

export interface FocusRoom {
  id: string;
  name: string;
  subject: string;
  hostId: string;
  privacy: GroupPrivacy;
  participantIds: string[];
  phase: PomodoroPhase;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  isRunning: boolean;
  phaseEndsAt: number | null; // Server-authoritative timestamp ms
  remainingSecondsWhenPaused: number;
  completedRounds: number;
  createdAt: string;
}

export interface StudyGoal {
  id: string;
  title: string;
  description: string;
  subject: string;
  ownerId: string;
  sharedWithIds: string[];
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface AIRecommendation {
  studentId: string;
  score: number;
  headline: string;
  reasons: string[];
  suggestedIcebreaker: string;
  source: "openai" | "rule-based";
}

export const SUBJECT_OPTIONS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Programming",
  "Economics",
  "Business",
  "Literature",
  "History",
  "Psychology",
  "Design",
] as const;

export const INTEREST_OPTIONS = [
  "Programming",
  "Problem solving",
  "Design",
  "Reading",
  "Research",
  "Competitive exams",
  "Note-taking",
  "Flashcards",
  "Coding interviews",
  "Academic writing",
  "Group projects",
  "Open source",
] as const;

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
];

export const TIME_SLOTS: TimeSlot[] = [
  "Morning",
  "Afternoon",
  "Evening",
  "Late Night",
];

export const LEARNING_STYLES: LearningStyle[] = [
  "Visual",
  "Auditory",
  "Reading/Writing",
  "Kinesthetic",
  "Practice-heavy",
];

export const ACADEMIC_LEVELS: AcademicLevel[] = [
  "High School",
  "Undergraduate",
  "Graduate",
  "PhD",
  "Independent Learner",
];
