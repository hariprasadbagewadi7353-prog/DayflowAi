import { Task, CalendarEvent, InboxItem, User, UserSettings } from '../types';

export const SAMPLE_USER: User = {
  id: 'user-demo-1',
  email: 'alex.rivera@stanford.edu',
  name: 'Alex Rivera',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  role: 'Computer Science Undergrad',
  university: 'Stanford University',
  major: 'B.S. Computer Science & AI',
  createdAt: '2026-08-01T08:00:00Z',
};

export const DEFAULT_SETTINGS: UserSettings = {
  briefingTone: 'focused',
  enableSounds: true,
  enableBrowserNotifications: false,
  defaultCategory: 'College',
  defaultPriority: 'medium',
  defaultReminder: '1_hour',
  theme: 'light',
};

// Current reference date: 2026-08-18 (Tuesday)
export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    userId: 'user-demo-1',
    title: 'DBMS Assignment 3: Query Optimization',
    description: 'Submit SQL optimization report & explain plan analysis on Canvas portal before cutoff.',
    deadline: '2026-08-18T17:00:00',
    hasTime: true,
    priority: 'high',
    category: 'Assignments',
    completed: false,
    source: 'drop_text',
    sourceSnippet: 'DBMS assignment submission is on August 18 at 5 PM.',
    peopleMentioned: ['Prof. Sharma', 'TA Marcus'],
    actionRequired: 'Upload PDF report and SQL source file to Canvas LMS.',
    notes: 'Include execution benchmarks and B-Tree index justification.',
    reminders: [{ id: 'r1', type: '1_hour', label: '1 hour before (4:00 PM)', enabled: true }],
    createdAt: '2026-08-15T10:00:00Z',
    updatedAt: '2026-08-18T08:30:00Z',
  },
  {
    id: 'task-2',
    userId: 'user-demo-1',
    title: 'CS229 Machine Learning Problem Set 2',
    description: 'Gradient descent derivation and PyTorch CNN implementation notebook.',
    deadline: '2026-08-18T23:59:00',
    hasTime: true,
    priority: 'high',
    category: 'Assignments',
    completed: false,
    source: 'drop_pdf',
    sourceSnippet: 'PS2_Instructions.pdf - Due Aug 18 11:59 PM PST',
    peopleMentioned: ['Prof. Andrew'],
    actionRequired: 'Push git repo link and Gradescope autograder submission.',
    notes: 'Verify loss curve plots before exporting zip.',
    reminders: [{ id: 'r2', type: '30_min', label: '30 min before', enabled: true }],
    createdAt: '2026-08-16T12:00:00Z',
    updatedAt: '2026-08-18T08:30:00Z',
  },
  {
    id: 'task-3',
    userId: 'user-demo-1',
    title: 'Pay Campus Electricity & Utility Bill (₹1,240 / $15)',
    description: 'Monthly student housing power utility payment via student portal.',
    deadline: '2026-08-25T18:00:00',
    hasTime: true,
    priority: 'medium',
    category: 'Finance',
    completed: false,
    source: 'drop_image',
    sourceSnippet: 'Electricity Bill screenshot: ₹1,240 due Aug 25',
    peopleMentioned: ['Housing Office'],
    actionRequired: 'Pay online via student bill portal to avoid late fee.',
    notes: 'Reference ID: UTIL-8849-STAN',
    reminders: [{ id: 'r3', type: '1_day', label: '1 day before', enabled: true }],
    createdAt: '2026-08-17T09:15:00Z',
    updatedAt: '2026-08-17T09:15:00Z',
  },
  {
    id: 'task-4',
    userId: 'user-demo-1',
    title: 'Internal Assessment 2: Operating Systems',
    description: 'Midterm exam covering Memory Management, Virtual Memory, and File Systems.',
    deadline: '2026-09-04T09:30:00',
    hasTime: true,
    priority: 'high',
    category: 'Exams',
    completed: false,
    source: 'drop_image',
    sourceSnippet: 'Internal Assessment 2 starts on September 4 in Hall B.',
    peopleMentioned: ['Dr. Davis'],
    actionRequired: 'Bring scientific calculator, student ID card, and review chapters 8-11.',
    notes: 'Room 304 - Engineering Hall.',
    reminders: [{ id: 'r4', type: '1_day', label: '1 day before', enabled: true }],
    createdAt: '2026-08-17T14:20:00Z',
    updatedAt: '2026-08-17T14:20:00Z',
  },
  {
    id: 'task-5',
    userId: 'user-demo-1',
    title: 'Confirm Hackathon Team Registration',
    description: 'Finalize member roster with David and Elena for CalHacks 2026.',
    deadline: '2026-08-20T16:00:00',
    hasTime: true,
    priority: 'medium',
    category: 'Social',
    completed: false,
    source: 'drop_text',
    sourceSnippet: 'WhatsApp group: "David: Hey Alex remember to lock in team roster by Thursday 4pm!"',
    peopleMentioned: ['David Chen', 'Elena Rostova'],
    actionRequired: 'Submit GitHub usernames on Devpost.',
    notes: 'Pitch idea: Real-time student scheduler with multimodal AI.',
    reminders: [{ id: 'r5', type: '1_hour', label: '1 hour before', enabled: true }],
    createdAt: '2026-08-17T16:00:00Z',
    updatedAt: '2026-08-17T16:00:00Z',
  },
  {
    id: 'task-6',
    userId: 'user-demo-1',
    title: 'Renew Library Book: "Designing Data-Intensive Applications"',
    description: 'Overdue renewal for Green Library circulation desk.',
    deadline: '2026-08-17T17:00:00',
    hasTime: true,
    priority: 'low',
    category: 'College',
    completed: false,
    source: 'manual',
    notes: 'Can be renewed online in 1 click.',
    createdAt: '2026-08-10T11:00:00Z',
    updatedAt: '2026-08-18T08:00:00Z',
  },
  {
    id: 'task-7',
    userId: 'user-demo-1',
    title: 'Buy groceries & electrolyte powder',
    description: 'Oat milk, protein bars, fruit, cold brew concentrate.',
    deadline: '2026-08-19T20:00:00',
    hasTime: false,
    priority: 'low',
    category: 'Personal',
    completed: false,
    source: 'drop_voice',
    sourceSnippet: 'Voice note: "Hey remind me tomorrow night to stop by Trader Joes for groceries"',
    createdAt: '2026-08-17T20:30:00Z',
    updatedAt: '2026-08-17T20:30:00Z',
  },
  {
    id: 'task-8',
    userId: 'user-demo-1',
    title: 'Submit Lab Safety Agreement Form',
    description: 'Signed digital waiver for Robotics Lab access.',
    deadline: '2026-08-16T12:00:00',
    hasTime: true,
    priority: 'low',
    category: 'College',
    completed: true,
    completedAt: '2026-08-16T11:40:00Z',
    source: 'drop_pdf',
    createdAt: '2026-08-14T09:00:00Z',
    updatedAt: '2026-08-16T11:40:00Z',
  }
];

export const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'evt-1',
    userId: 'user-demo-1',
    title: 'Senior Capstone Project Sync',
    description: 'Weekly team sprint review and architecture walkthrough with sponsor.',
    startDate: '2026-08-18T16:00:00',
    endDate: '2026-08-18T17:00:00',
    allDay: false,
    location: 'Gates CS Building Room 210 / Zoom',
    category: 'College',
    createdAt: '2026-08-12T10:00:00Z',
  },
  {
    id: 'evt-2',
    userId: 'user-demo-1',
    title: 'AI Lab Office Hours with Prof. Sharma',
    description: 'Discuss question 4 on DBMS query optimizer indexing strategy.',
    startDate: '2026-08-18T14:30:00',
    endDate: '2026-08-18T15:30:00',
    allDay: false,
    location: 'Packard Bldg 302',
    category: 'College',
    createdAt: '2026-08-15T09:00:00Z',
  },
  {
    id: 'evt-3',
    userId: 'user-demo-1',
    title: 'ACM Student Chapter Tech Talk: Scalable ML Systems',
    description: 'Guest lecture by Principal Engineer from Google DeepMind.',
    startDate: '2026-08-20T18:00:00',
    endDate: '2026-08-20T19:30:00',
    allDay: false,
    location: 'Turing Auditorium',
    category: 'Social',
    createdAt: '2026-08-15T14:00:00Z',
  },
  {
    id: 'evt-4',
    userId: 'user-demo-1',
    title: 'Quarter Finals Intramural Volleyball',
    description: 'Match vs Engineering Grad Team.',
    startDate: '2026-08-22T11:00:00',
    endDate: '2026-08-22T12:30:00',
    allDay: false,
    location: 'Arrillaga Center Court 2',
    category: 'Health',
    createdAt: '2026-08-16T15:00:00Z',
  }
];

export const INITIAL_INBOX: InboxItem[] = [
  {
    id: 'inbox-1',
    userId: 'user-demo-1',
    title: 'Physics Lab 4 Quiz Prep',
    rawText: 'WhatsApp class group: "Hey guys don\'t forget the electrodynamics pop quiz this Friday Aug 21 morning at 9am. Read chapter 24!"',
    description: 'Electrodynamics pop quiz covering Chapter 24.',
    suggestedDeadline: '2026-08-21T09:00:00',
    suggestedPriority: 'high',
    suggestedCategory: 'Exams',
    sourceType: 'text',
    peopleMentioned: ['Physics TA'],
    actionRequired: 'Read chapter 24 and review formula cheat-sheet.',
    notes: 'Formula sheet allowed in class.',
    createdAt: '2026-08-18T09:10:00Z',
  },
  {
    id: 'inbox-2',
    userId: 'user-demo-1',
    title: 'Campus Gym Membership Annual Waiver Renewal',
    rawText: 'Email subject: "Stanford Recreation: Your annual waiver expires Aug 28"',
    description: 'Submit online health acknowledgement waiver to keep rec center badge active.',
    suggestedDeadline: '2026-08-28T23:59:00',
    suggestedPriority: 'low',
    suggestedCategory: 'Health',
    sourceType: 'text',
    actionRequired: 'Click link in email to sign electronically (1 minute).',
    createdAt: '2026-08-17T18:00:00Z',
  },
  {
    id: 'inbox-3',
    userId: 'user-demo-1',
    title: 'Tuition Fee 2nd Installment Deadline',
    rawText: 'PDF notice: "Finance Department Circular - Fall Quarter Tuition balance must be settled by September 1, 2026."',
    description: 'Pay remaining Fall term tuition balance to prevent registration hold.',
    suggestedDeadline: '2026-09-01T17:00:00',
    suggestedPriority: 'high',
    suggestedCategory: 'Finance',
    sourceType: 'pdf',
    sourceFileName: 'Tuition_Notice_Fall2026.pdf',
    actionRequired: 'Log into Axess / Student Financial Services portal and verify balance.',
    createdAt: '2026-08-17T11:00:00Z',
  }
];

// Pre-packaged demo drop samples so users can test immediately in 1 click!
export interface DemoDropSample {
  id: string;
  name: string;
  badge: string;
  type: 'text' | 'image' | 'pdf' | 'voice';
  preview: string;
  rawInput: string;
  simulatedImageUri?: string;
  simulatedPdfName?: string;
}

export const DEMO_DROP_SAMPLES: DemoDropSample[] = [
  {
    id: 'sample-1',
    name: 'DBMS Assignment WhatsApp Notice',
    badge: 'WhatsApp Text',
    type: 'text',
    preview: 'DBMS assignment submission is on August 25 at 5 PM...',
    rawInput: `Prof. Sharma (CS301 WhatsApp Group):
"Attention all students: The DBMS assignment 4 submission on B+ Tree Indexing and Transaction Locks is officially scheduled for August 25, 2026 at 5:00 PM sharp. Please ensure your SQL scripts and ER diagrams are bundled into a single ZIP file. Late submissions will face a 10% penalty per hour."`,
  },
  {
    id: 'sample-2',
    name: 'Internal Assessment Exam Schedule',
    badge: 'Exam Notice / Screenshot',
    type: 'image',
    preview: 'Screenshot of Exam Department circular with multiple exam dates...',
    rawInput: `EXAMINATION DEPARTMENT NOTICE - FALL 2026
Internal Assessment 2 Schedule:
1. CS302 Operating Systems - September 4, 2026 (09:30 AM - 11:30 AM) in Hall B
2. CS305 Computer Networks - September 7, 2026 (02:00 PM - 04:00 PM) in Hall A
3. CS309 Database Systems - September 10, 2026 (09:30 AM - 11:30 AM) in Hall B
*Students must bring valid ID cards. Smart watches strictly prohibited.*`,
  },
  {
    id: 'sample-3',
    name: 'College PDF Course Syllabus & Deadlines',
    badge: 'PDF Syllabus',
    type: 'pdf',
    preview: 'CS224N_Natural_Language_Processing_Syllabus.pdf...',
    simulatedPdfName: 'CS224N_Course_Schedule.pdf',
    rawInput: `COURSE SYLLABUS & KEY MILESTONES: CS224N (Fall 2026)
Instructor: Dr. Christopher Manning | TAs: Kevin, Sarah

Critical Deadlines & Deliverables:
- Milestone 1: Literature Review & Problem Statement Proposal due August 29, 2026 at 11:59 PM (Weight: 10%)
- Milestone 2: Baseline Transformer Model Code & Validation Metrics due September 18, 2026 at 5:00 PM (Weight: 20%)
- Final Project Report & Video Presentation due October 12, 2026 at 11:59 PM (Weight: 40%)
Weekly office hours: Tuesdays & Thursdays 3:30 PM - 5:00 PM in Gates 412.`,
  },
  {
    id: 'sample-4',
    name: 'Electricity & Internet Bill Reminder',
    badge: 'Utility Bill',
    type: 'text',
    preview: 'Payment reminder for Campus Housing utilities ₹1,240 / $45 due Aug 25...',
    rawInput: `From: Campus Utility Services <billing@university-housing.edu>
Subject: Invoice #UTL-99201 Due Notice

Dear Student,
Your electricity & high-speed broadband charges for the billing cycle July 15 - August 15 amount to ₹1,240 ($15.50).
Due date for settlement: August 25, 2026 by 6:00 PM.
Please settle via the Student Portal to avoid automated late surcharge of ₹250.`,
  },
  {
    id: 'sample-5',
    name: 'Voice Note: Project Meeting & Coffee with Elena',
    badge: 'Voice Recording',
    type: 'voice',
    preview: '"Hey Alex, let\'s do a quick project sync tomorrow at 3 PM at CoHo cafe..."',
    rawInput: `"Hey Alex! Just leaving class. Let's do a quick 30-minute sync tomorrow Wednesday at 3:00 PM at CoHo cafe to split up the frontend tasks with David. Also don't forget we need to order pizza for the club hackathon before Friday noon!"`,
  }
];
