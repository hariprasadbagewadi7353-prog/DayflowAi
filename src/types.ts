export type Priority = 'high' | 'medium' | 'low';

export type Category = 
  | 'College' 
  | 'Exams' 
  | 'Assignments' 
  | 'Work' 
  | 'Personal' 
  | 'Finance' 
  | 'Social' 
  | 'Health'
  | 'Other';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role?: string;
  university?: string;
  major?: string;
  createdAt: string;
  onboardingCompleted?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  university: string;
  major: string;
  graduationYear?: string;
  studyGoal?: string;
  onboardingCompleted: boolean;
  theme?: 'light' | 'dark' | 'system';
  preferredTone?: string;
}

export interface ReminderSetting {
  id: string;
  type: '10_min' | '30_min' | '1_hour' | '1_day' | 'custom';
  customMinutes?: number;
  label: string;
  enabled: boolean;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  deadline?: string; // ISO string e.g. "2026-08-25T17:00:00"
  hasTime?: boolean;
  priority: Priority;
  category: Category;
  completed: boolean;
  completedAt?: string;
  source?: 'drop_text' | 'drop_image' | 'drop_pdf' | 'drop_voice' | 'manual' | 'inbox' | 'notes';
  sourceSnippet?: string;
  peopleMentioned?: string[];
  actionRequired?: string;
  notes?: string;
  isExample?: boolean;
  reminders?: ReminderSetting[];
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: Category;
  tags?: string[];
  isPinned?: boolean;
  source?: 'manual' | 'ocr' | 'voice' | 'import';
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  userId: string;
  title: string;
  description?: string;
  startDate: string;
  endDate?: string;
  allDay?: boolean;
  location?: string;
  category: Category;
  source?: string;
  createdAt: string;
}

export interface InboxItem {
  id: string;
  userId: string;
  title: string;
  rawText?: string;
  description?: string;
  suggestedDeadline?: string;
  suggestedPriority: Priority;
  suggestedCategory: Category;
  sourceType: 'text' | 'image' | 'pdf' | 'voice';
  sourceFileName?: string;
  peopleMentioned?: string[];
  actionRequired?: string;
  notes?: string;
  createdAt: string;
}

export interface UploadedDocument {
  id: string;
  userId: string;
  name: string;
  type: 'image' | 'pdf' | 'audio' | 'text';
  sizeBytes: number;
  extractedItemsCount: number;
  previewUrl?: string;
  createdAt: string;
}

export interface ExtractedItem {
  title: string;
  description: string;
  type: 'task' | 'event' | 'exam' | 'bill' | 'reminder' | 'announcement' | 'note';
  deadline?: string; // e.g. "2026-08-25T17:00:00"
  dateFormatted?: string; // e.g. "Aug 25, 2026"
  timeFormatted?: string; // e.g. "5:00 PM"
  priority: Priority;
  category: Category;
  peopleMentioned?: string[];
  actionRequired?: string;
  usefulNotes?: string;
  confidence: number; // 0-1
  isActionable: boolean;
  missingInformationWarning?: string;
}

export interface AIExtractionResult {
  summary: string;
  isActionable: boolean;
  clarificationNeeded?: string;
  rawExtractedText?: string;
  items: ExtractedItem[];
}

export interface AIBriefing {
  greeting: string;
  headline: string;
  summary: string;
  urgentAlert?: string;
  suggestedFocus: string;
  quote?: string;
  generatedAt: string;
}

export interface ScheduleBlock {
  id: string;
  timeSlot: string; // e.g. "09:00 AM - 10:30 AM"
  title: string;
  type: 'deep_work' | 'meeting' | 'review' | 'break' | 'admin';
  category: Category;
  priority: Priority;
  associatedTaskId?: string;
  notes?: string;
}

export interface AIDailyPlan {
  headline: string;
  rationale: string;
  blocks: ScheduleBlock[];
  topPriorityAdvice: string;
}

export interface FocusSession {
  id: string;
  taskId?: string;
  taskTitle?: string;
  durationMinutes: number;
  completedAt: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actionSuggestions?: Array<{
    label: string;
    actionType: 'create_task' | 'open_focus' | 'view_tasks' | 'plan_day';
    payload?: any;
  }>;
}

export interface UserSettings {
  name?: string;
  university?: string;
  major?: string;
  dailyBriefingTime?: string;
  soundEffectsEnabled?: boolean;
  autoCategorizeWithAI?: boolean;
  briefingTone?: 'focused' | 'encouraging' | 'direct' | 'humorous';
  enableSounds?: boolean;
  enableBrowserNotifications?: boolean;
  defaultCategory?: Category;
  defaultPriority?: Priority;
  defaultReminder?: '10_min' | '1_hour' | '1_day';
  theme?: 'light' | 'dark' | 'system';
}
