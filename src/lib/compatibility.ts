import type {
  CompatibilityBreakdown,
  DayOfWeek,
  StudentProfile,
  TimeSlot,
} from "@/types";

function jaccardSimilarity<T>(a: T[], b: T[]): number {
  if (a.length === 0 && b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : intersection / union;
}

function overlapRatio<T>(a: T[], b: T[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setB = new Set(b);
  const matches = a.filter((item) => setB.has(item)).length;
  return matches / Math.min(a.length, b.length);
}

export function calculateCompatibility(
  me: StudentProfile,
  other: StudentProfile
): CompatibilityBreakdown {
  // 1. Subject overlap (35%)
  const sharedSubjects = me.subjects.filter((s) => other.subjects.includes(s));
  const subjectRaw =
    sharedSubjects.length > 0
      ? Math.min(1, overlapRatio(me.subjects, other.subjects) * 0.8 + jaccardSimilarity(me.subjects, other.subjects) * 0.2)
      : 0;
  const subjectScore = Math.round(subjectRaw * 100);

  // 2. Availability overlap (25%)
  const sharedDays = me.availableDays.filter((d) =>
    other.availableDays.includes(d)
  ) as DayOfWeek[];
  const sharedTimeSlots = me.availableTimeSlots.filter((t) =>
    other.availableTimeSlots.includes(t)
  ) as TimeSlot[];
  const dayScore = overlapRatio(me.availableDays, other.availableDays);
  const slotScore = overlapRatio(me.availableTimeSlots, other.availableTimeSlots);
  const availabilityScore = Math.round((dayScore * 0.55 + slotScore * 0.45) * 100);

  // 3. Learning style compatibility (20%)
  let styleRaw = 0.5;
  if (me.learningStyle === other.learningStyle) {
    styleRaw = 1.0;
  } else if (
    (me.learningStyle === "Visual" && other.learningStyle === "Reading/Writing") ||
    (me.learningStyle === "Reading/Writing" && other.learningStyle === "Visual") ||
    (me.learningStyle === "Practice-heavy" && other.learningStyle === "Kinesthetic") ||
    (me.learningStyle === "Kinesthetic" && other.learningStyle === "Practice-heavy")
  ) {
    styleRaw = 0.82;
  } else if (me.learningStyle === "Auditory" || other.learningStyle === "Auditory") {
    styleRaw = 0.65;
  }

  // Format bonus/penalty inside learning compatibility
  if (
    me.studyFormat === other.studyFormat ||
    me.studyFormat === "hybrid" ||
    other.studyFormat === "hybrid"
  ) {
    styleRaw = Math.min(1, styleRaw + 0.08);
  }
  const learningStyleScore = Math.round(styleRaw * 100);

  // 4. Shared interests (10%)
  const sharedInterests = me.interests.filter((i) => other.interests.includes(i));
  const interestsScore = Math.round(
    overlapRatio(me.interests, other.interests) * 100
  );

  // 5. Study goal similarity (10%)
  const meGoalWords = new Set(
    me.academicGoals
      .join(" ")
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
  );
  const otherGoalWords = new Set(
    other.academicGoals
      .join(" ")
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3)
  );
  let goalMatches = 0;
  for (const w of meGoalWords) {
    if (otherGoalWords.has(w)) goalMatches++;
  }
  const wordSimilarity =
    meGoalWords.size > 0 && otherGoalWords.size > 0
      ? goalMatches / Math.min(meGoalWords.size, otherGoalWords.size)
      : 0.4;
  const targetDiff = Math.abs(me.dailyStudyTargetHours - other.dailyStudyTargetHours);
  const targetSimilarity = Math.max(0, 1 - targetDiff / 6);
  const goalScore = Math.round((wordSimilarity * 0.5 + targetSimilarity * 0.5) * 100);

  // Weighted overall formula
  const overall = Math.round(
    subjectScore * 0.35 +
      availabilityScore * 0.25 +
      learningStyleScore * 0.2 +
      interestsScore * 0.1 +
      goalScore * 0.1
  );

  // Build transparent explanation
  const parts: string[] = [];
  if (sharedSubjects.length > 0) {
    parts.push(
      `shares ${sharedSubjects.slice(0, 2).join(" & ")}${
        sharedSubjects.length > 2 ? ` +${sharedSubjects.length - 2} more` : ""
      }`
    );
  }
  if (sharedTimeSlots.length > 0 && sharedDays.length > 0) {
    parts.push(`free ${sharedTimeSlots[0].toLowerCase()}s on ${sharedDays.slice(0, 3).join(", ")}`);
  }
  if (me.learningStyle === other.learningStyle) {
    parts.push(`same ${me.learningStyle.toLowerCase()} learning style`);
  }

  const explanation =
    parts.length > 0
      ? `Great match because ${parts.join(", ")}.`
      : `Compatible study pace (${other.dailyStudyTargetHours}h/day) and flexible format.`;

  return {
    overall: Math.max(0, Math.min(100, overall)),
    subjectScore,
    availabilityScore,
    learningStyleScore,
    interestsScore,
    goalScore,
    sharedSubjects,
    sharedDays,
    sharedTimeSlots,
    sharedInterests,
    explanation,
  };
}
