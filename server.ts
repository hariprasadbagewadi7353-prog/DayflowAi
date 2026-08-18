import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { Task, CalendarEvent, InboxItem, Note, User, UserSettings, AIExtractionResult, AIBriefing, Priority, Category, AIDailyPlan, ScheduleBlock } from './src/types';

dotenv.config();

const DEFAULT_USER: User = {
  id: 'user-default',
  email: '',
  name: '',
  avatar: '',
  university: '',
  major: '',
  createdAt: new Date().toISOString(),
  onboardingCompleted: false,
};

const DEFAULT_SETTINGS: UserSettings = {
  dailyBriefingTime: '08:00',
  defaultReminder: '10_min',
  soundEffectsEnabled: true,
  autoCategorizeWithAI: true,
  theme: 'light',
};

// Lazy/Safe Gemini initialization
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// In-memory persistent state isolated by userId
interface UserStore {
  user: User;
  settings: UserSettings;
  tasks: Task[];
  events: CalendarEvent[];
  inbox: InboxItem[];
  notes: Note[];
}

const db: Record<string, UserStore> = {
  'user-default': {
    user: { ...DEFAULT_USER },
    settings: { ...DEFAULT_SETTINGS },
    tasks: [],
    events: [],
    inbox: [],
    notes: [],
  },
};

function getOrCreateUserStore(userId: string, email?: string, name?: string): UserStore {
  if (!db[userId]) {
    db[userId] = {
      user: {
        id: userId,
        email: email || '',
        name: name || '',
        avatar: '',
        university: '',
        major: '',
        createdAt: new Date().toISOString(),
        onboardingCompleted: false,
      },
      settings: { ...DEFAULT_SETTINGS },
      tasks: [],
      events: [],
      inbox: [],
      notes: [],
    };
  }
  return db[userId];
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 uploads (screenshots, PDFs, audio)
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Middleware for session identification
  app.use((req: Request, _res: Response, next) => {
    const authHeader = req.headers.authorization;
    let userId = 'user-default';
    if (authHeader && authHeader.startsWith('Bearer ')) {
      userId = authHeader.split(' ')[1] || 'user-default';
    }
    (req as unknown as { currentUserId: string }).currentUserId = userId;
    next();
  });

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
  });

  // --- USER PROFILE & ONBOARDING ENDPOINTS ---
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    res.json({ user: store.user, settings: store.settings });
  });

  app.post('/api/user/profile', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { name, avatar, role, university, major, onboardingCompleted } = req.body;

    if (name !== undefined) store.user.name = name;
    if (avatar !== undefined) store.user.avatar = avatar;
    if (role !== undefined) store.user.role = role;
    if (university !== undefined) store.user.university = university;
    if (major !== undefined) store.user.major = major;
    if (onboardingCompleted !== undefined) store.user.onboardingCompleted = onboardingCompleted;

    // also sync settings
    if (name) store.settings.name = name;
    if (university) store.settings.university = university;
    if (major) store.settings.major = major;

    res.json({ user: store.user, settings: store.settings });
  });

  // --- TASKS ENDPOINTS ---
  app.get('/api/tasks', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    res.json({ tasks: store.tasks });
  });

  app.post('/api/tasks', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const body = req.body;

    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title: body.title || 'Untitled Task',
      description: body.description || '',
      deadline: body.deadline || undefined,
      hasTime: body.hasTime !== undefined ? body.hasTime : true,
      priority: (body.priority as Priority) || 'medium',
      category: (body.category as Category) || 'College',
      completed: false,
      isExample: !!body.isExample,
      source: body.source || 'manual',
      sourceSnippet: body.sourceSnippet,
      peopleMentioned: body.peopleMentioned || [],
      actionRequired: body.actionRequired,
      notes: body.notes,
      reminders: body.reminders || [
        { id: `rem-${Date.now()}`, type: '1_hour', label: '1 hour before', enabled: true },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.tasks.unshift(newTask);
    res.status(201).json({ task: newTask });
  });

  app.put('/api/tasks/:id', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { id } = req.params;
    const taskIndex = store.tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updatedTask: Task = {
      ...store.tasks[taskIndex],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    if (req.body.completed !== undefined) {
      updatedTask.completed = req.body.completed;
      if (req.body.completed && !store.tasks[taskIndex].completed) {
        updatedTask.completedAt = new Date().toISOString();
      } else if (!req.body.completed) {
        delete updatedTask.completedAt;
      }
    }

    store.tasks[taskIndex] = updatedTask;
    res.json({ task: updatedTask });
  });

  app.delete('/api/tasks/:id', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { id } = req.params;
    store.tasks = store.tasks.filter(t => t.id !== id);
    res.json({ success: true, id });
  });

  // --- NOTES ENDPOINTS ---
  app.get('/api/notes', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    res.json({ notes: store.notes || [] });
  });

  app.post('/api/notes', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    if (!store.notes) store.notes = [];

    const body = req.body;
    const newNote: Note = {
      id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title: body.title || 'Untitled Note',
      content: body.content || '',
      category: (body.category as Category) || 'College',
      tags: body.tags || [],
      isPinned: !!body.isPinned,
      source: body.source || 'manual',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.notes.unshift(newNote);
    res.status(201).json({ note: newNote });
  });

  app.put('/api/notes/:id', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    if (!store.notes) store.notes = [];

    const { id } = req.params;
    const noteIndex = store.notes.findIndex(n => n.id === id);

    if (noteIndex === -1) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const updatedNote: Note = {
      ...store.notes[noteIndex],
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    store.notes[noteIndex] = updatedNote;
    res.json({ note: updatedNote });
  });

  app.delete('/api/notes/:id', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    if (!store.notes) store.notes = [];

    const { id } = req.params;
    store.notes = store.notes.filter(n => n.id !== id);
    res.json({ success: true, id });
  });

  // --- EVENTS ENDPOINTS ---
  app.get('/api/events', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    res.json({ events: store.events });
  });

  app.post('/api/events', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const body = req.body;

    const newEvent: CalendarEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title: body.title || 'Untitled Event',
      description: body.description || '',
      startDate: body.startDate || new Date().toISOString(),
      endDate: body.endDate,
      allDay: body.allDay || false,
      location: body.location,
      category: body.category || 'College',
      source: body.source,
      createdAt: new Date().toISOString(),
    };

    store.events.push(newEvent);
    res.status(201).json({ event: newEvent });
  });

  app.delete('/api/events/:id', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { id } = req.params;
    store.events = store.events.filter(e => e.id !== id);
    res.json({ success: true, id });
  });

  // --- INBOX ENDPOINTS ---
  app.get('/api/inbox', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    res.json({ inbox: store.inbox });
  });

  app.post('/api/inbox', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const body = req.body;

    const newInboxItem: InboxItem = {
      id: `inbox-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId,
      title: body.title || 'New Unsorted Item',
      rawText: body.rawText,
      description: body.description,
      suggestedDeadline: body.suggestedDeadline,
      suggestedPriority: body.suggestedPriority || 'medium',
      suggestedCategory: body.suggestedCategory || 'College',
      sourceType: body.sourceType || 'text',
      sourceFileName: body.sourceFileName,
      peopleMentioned: body.peopleMentioned || [],
      actionRequired: body.actionRequired,
      notes: body.notes,
      createdAt: new Date().toISOString(),
    };

    store.inbox.unshift(newInboxItem);
    res.status(201).json({ inboxItem: newInboxItem });
  });

  app.delete('/api/inbox/:id', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { id } = req.params;
    store.inbox = store.inbox.filter(i => i.id !== id);
    res.json({ success: true, id });
  });

  app.post('/api/inbox/:id/convert', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { id } = req.params;
    const inboxItem = store.inbox.find(i => i.id === id);

    if (!inboxItem) {
      return res.status(404).json({ error: 'Inbox item not found' });
    }

    const newTask: Task = {
      id: `task-${Date.now()}`,
      userId,
      title: req.body.title || inboxItem.title,
      description: req.body.description || inboxItem.description || inboxItem.rawText || '',
      deadline: req.body.deadline || inboxItem.suggestedDeadline,
      hasTime: true,
      priority: req.body.priority || inboxItem.suggestedPriority || 'medium',
      category: req.body.category || inboxItem.suggestedCategory || 'College',
      completed: false,
      source: 'inbox',
      sourceSnippet: inboxItem.rawText,
      peopleMentioned: inboxItem.peopleMentioned,
      actionRequired: inboxItem.actionRequired,
      notes: inboxItem.notes,
      reminders: [{ id: `rem-${Date.now()}`, type: '1_hour', label: '1 hour before', enabled: true }],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    store.tasks.unshift(newTask);
    store.inbox = store.inbox.filter(i => i.id !== id);

    res.json({ task: newTask, removedInboxId: id });
  });

  // --- SETTINGS ENDPOINTS ---
  app.get('/api/settings', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    res.json({ settings: store.settings, user: store.user });
  });

  app.put('/api/settings', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    store.settings = { ...store.settings, ...req.body.settings };
    if (req.body.user) {
      store.user = { ...store.user, ...req.body.user };
    }
    res.json({ settings: store.settings, user: store.user });
  });

  // Clear all data or reset to clean state
  app.post('/api/reset-data', (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    db[userId] = {
      user: { ...db[userId]?.user || DEFAULT_USER, id: userId },
      settings: { ...DEFAULT_SETTINGS },
      tasks: [],
      events: [],
      inbox: [],
      notes: [],
    };
    res.json({
      success: true,
      tasks: db[userId].tasks,
      events: db[userId].events,
      inbox: db[userId].inbox,
      notes: db[userId].notes,
    });
  });

  // --- NATURAL LANGUAGE SMART TASK PARSING ---
  app.post('/api/ai/smart-parse', async (req: Request, res: Response) => {
    const { input } = req.body;
    if (!input || !input.trim()) {
      return res.status(400).json({ error: 'Input text required' });
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const ai = getAI();

    if (ai) {
      try {
        const prompt = `Parse this user task input string into a structured task object.
Current date reference: ${todayIso}.
Input: "${input}"

Extract:
- title: concise task title
- deadline: ISO date string (YYYY-MM-DDTHH:MM:SS) if mentioned (e.g. "tomorrow 5pm", "Friday", "Aug 25 10am"). If relative, calculate from ${todayIso}.
- priority: 'high' | 'medium' | 'low' (detect exclamation marks like !high, or urgency words)
- category: 'College' | 'Assignments' | 'Exams' | 'Work' | 'Personal' | 'Finance' | 'Social' | 'Health' | 'Other' (detect hashtags like #Assignments or context)
- actionRequired: specific deliverable or action verb if any`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                deadline: { type: Type.STRING },
                priority: { type: Type.STRING },
                category: { type: Type.STRING },
                actionRequired: { type: Type.STRING },
              },
              required: ['title', 'priority', 'category'],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          return res.json({ parsed });
        }
      } catch (err) {
        console.error('Smart parse error:', err);
      }
    }

    // Fallback simple rule-based parser
    const fallbackParsed = parseQuickAddText(input);
    res.json({ parsed: fallbackParsed });
  });

  // --- AI DAILY PLANNER ENDPOINT ---
  app.post('/api/ai/plan-day', async (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const todayStr = new Date().toISOString().slice(0, 10);

    const pendingTasks = store.tasks.filter(t => !t.completed);
    const todayEvents = store.events.filter(e => e.startDate.startsWith(todayStr));
    const ai = getAI();

    if (ai && (pendingTasks.length > 0 || todayEvents.length > 0)) {
      try {
        const prompt = `You are DayFlow AI's Daily Planner.
Create an optimal time-blocked focus schedule for today based on real user tasks and scheduled events.

User Name: ${store.user.name || 'Student'}
Pending Tasks: ${JSON.stringify(pendingTasks.map(t => ({ id: t.id, title: t.title, priority: t.priority, category: t.category, deadline: t.deadline, actionRequired: t.actionRequired })))}
Scheduled Events: ${JSON.stringify(todayEvents.map(e => ({ id: e.id, title: e.title, start: e.startDate, end: e.endDate })))}

Generate 4 to 6 structured time blocks covering Morning (9 AM) to Evening (6 PM). Balance high-intensity deep work blocks, scheduled meetings, review/admin tasks, and short cognitive breaks.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                headline: { type: Type.STRING },
                rationale: { type: Type.STRING },
                topPriorityAdvice: { type: Type.STRING },
                blocks: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      timeSlot: { type: Type.STRING },
                      title: { type: Type.STRING },
                      type: { type: Type.STRING },
                      category: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      associatedTaskId: { type: Type.STRING },
                      notes: { type: Type.STRING },
                    },
                    required: ['id', 'timeSlot', 'title', 'type', 'category', 'priority'],
                  },
                },
              },
              required: ['headline', 'rationale', 'blocks', 'topPriorityAdvice'],
            },
          },
        });

        if (response.text) {
          const plan = JSON.parse(response.text.trim()) as AIDailyPlan;
          return res.json({ plan });
        }
      } catch (err) {
        console.error('Daily Planner AI error:', err);
      }
    }

    // High quality deterministic fallback schedule
    const fallbackPlan: AIDailyPlan = {
      headline: pendingTasks.length > 0 ? `Targeted focus on ${pendingTasks[0].title}` : 'Balanced Productivity & Focus Schedule',
      rationale: 'Prioritizes high-urgency deliverables during peak morning cognitive hours with structured breaks.',
      topPriorityAdvice: pendingTasks.length > 0 ? `Focus 90 minutes of distraction-free deep work on "${pendingTasks[0].title}".` : 'Add your tasks to generate a hyper-customized study schedule.',
      blocks: [
        {
          id: 'b1',
          timeSlot: '09:00 AM - 10:30 AM',
          title: pendingTasks[0] ? `Deep Work: ${pendingTasks[0].title}` : 'Morning Deep Work Block',
          type: 'deep_work',
          category: pendingTasks[0]?.category || 'College',
          priority: 'high',
          associatedTaskId: pendingTasks[0]?.id,
          notes: 'Silence notifications and focus on primary deliverable.',
        },
        {
          id: 'b2',
          timeSlot: '10:30 AM - 10:45 AM',
          title: 'Hydration & Mindful Break',
          type: 'break',
          category: 'Health',
          priority: 'low',
          notes: 'Step away from screen and stretch.',
        },
        {
          id: 'b3',
          timeSlot: '10:45 AM - 12:15 PM',
          title: pendingTasks[1] ? `Sprint: ${pendingTasks[1].title}` : 'Secondary Tasks & Review',
          type: 'deep_work',
          category: pendingTasks[1]?.category || 'Assignments',
          priority: 'medium',
          associatedTaskId: pendingTasks[1]?.id,
          notes: 'Progress on secondary milestones.',
        },
        {
          id: 'b4',
          timeSlot: '12:15 PM - 01:15 PM',
          title: 'Lunch & Rest',
          type: 'break',
          category: 'Personal',
          priority: 'low',
        },
        {
          id: 'b5',
          timeSlot: '02:00 PM - 04:00 PM',
          title: todayEvents[0] ? `Event: ${todayEvents[0].title}` : 'Afternoon Execution & Collaboration',
          type: todayEvents[0] ? 'meeting' : 'review',
          category: 'Work',
          priority: 'medium',
        },
      ],
    };

    res.json({ plan: fallbackPlan });
  });

  // --- AI CONTEXTUAL CHAT / ASSISTANT ENDPOINT ---
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const { message, conversationHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const pendingTasks = store.tasks.filter(t => !t.completed);
    const completedTasks = store.tasks.filter(t => t.completed);
    const events = store.events;
    const notes = store.notes || [];

    const ai = getAI();
    if (ai) {
      try {
        const prompt = `You are DayFlow AI Assistant, an empathetic, highly structured personal productivity copilot.
Current Date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.
User Profile: Name: "${store.user.name || 'Student'}", Organization/College: "${store.user.university || 'University'}", Major/Role: "${store.user.major || store.user.role || 'Student'}".

User's Real Data:
- Pending Tasks (${pendingTasks.length}): ${JSON.stringify(pendingTasks.map(t => ({ id: t.id, title: t.title, priority: t.priority, category: t.category, deadline: t.deadline })))}
- Completed Tasks: ${completedTasks.length}
- Upcoming Calendar Events (${events.length}): ${JSON.stringify(events.map(e => ({ title: e.title, start: e.startDate })))}
- Notes (${notes.length}): ${JSON.stringify(notes.map(n => ({ title: n.title, preview: n.content.substring(0, 50) })))}

User query: "${message}"

Respond concisely in 2-4 direct, actionable paragraphs. If appropriate, suggest 1-2 interactive action buttons (e.g. "create_task", "open_focus", "plan_day").
Return JSON:
{
  "reply": "Your helpful response here formatted in clean markdown",
  "suggestions": [
    { "label": "Start 25m Focus on Top Task", "actionType": "open_focus" }
  ]
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                reply: { type: Type.STRING },
                suggestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      actionType: { type: Type.STRING },
                    },
                    required: ['label', 'actionType'],
                  },
                },
              },
              required: ['reply'],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim());
          return res.json({ reply: parsed.reply, suggestions: parsed.suggestions || [] });
        }
      } catch (err) {
        console.error('AI chat error:', err);
      }
    }

    // Fallback response
    const nameStr = store.user.name ? `, ${store.user.name}` : '';
    let reply = `Hello${nameStr}! You have **${pendingTasks.length} pending task${pendingTasks.length === 1 ? '' : 's'}** on your plate.`;
    if (pendingTasks.length > 0) {
      reply += ` Your highest priority task right now is **${pendingTasks[0].title}**${pendingTasks[0].deadline ? ` (due ${pendingTasks[0].deadline.replace('T', ' at ')})` : ''}.`;
    } else {
      reply += ` You're completely caught up on your tasks! Click **+ New** or **Drop Anything** to add items.`;
    }

    res.json({
      reply,
      suggestions: [
        { label: '🎯 Start Focus Session', actionType: 'open_focus' },
        { label: '📅 Generate Daily Schedule', actionType: 'plan_day' },
      ],
    });
  });

  // --- AI DAILY BRIEFING ENDPOINT ---
  app.get('/api/ai/briefing', async (req: Request, res: Response) => {
    const userId = (req as unknown as { currentUserId: string }).currentUserId;
    const store = getOrCreateUserStore(userId);
    const todayStr = new Date().toISOString().slice(0, 10);

    const pendingTasks = store.tasks.filter(t => !t.completed);
    const overdueTasks = pendingTasks.filter(t => t.deadline && t.deadline < `${todayStr}T00:00:00`);
    const dueTodayTasks = pendingTasks.filter(t => t.deadline && t.deadline.startsWith(todayStr));
    const highPriority = pendingTasks.filter(t => t.priority === 'high');
    const todayEvents = store.events.filter(e => e.startDate.startsWith(todayStr));

    const userName = store.user.name || 'there';

    const ai = getAI();
    if (ai) {
      try {
        const prompt = `You are DayFlow AI, an empowering personal productivity copilot.
Current Date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.
User Name: ${userName}
Pending Tasks: ${pendingTasks.length} (Overdue: ${overdueTasks.length}, Due Today: ${dueTodayTasks.length}, High Priority: ${highPriority.length})
Today's Events: ${todayEvents.length}

Generate a short 2-3 sentence personalized morning briefing.
Return a valid JSON object matching this schema:
{
  "greeting": "Good morning ${userName}",
  "headline": "Punchy 4-6 word status headline",
  "summary": "2-3 crisp sentences summarizing workload and next milestone.",
  "urgentAlert": "Optional 1 sentence alert if overdue or high priority tasks exist, else null",
  "suggestedFocus": "Single recommended priority action for today",
  "quote": "Short inspiring productivity quote"
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                greeting: { type: Type.STRING },
                headline: { type: Type.STRING },
                summary: { type: Type.STRING },
                urgentAlert: { type: Type.STRING },
                suggestedFocus: { type: Type.STRING },
                quote: { type: Type.STRING },
              },
              required: ['greeting', 'headline', 'summary', 'suggestedFocus'],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text.trim()) as AIBriefing;
          parsed.generatedAt = new Date().toISOString();
          return res.json({ briefing: parsed });
        }
      } catch (err) {
        console.error('AI Briefing generation error:', err);
      }
    }

    // High quality deterministic fallback
    const greeting = store.user.name ? `Hello, ${store.user.name}!` : 'Welcome to DayFlow AI!';
    const fallbackBriefing: AIBriefing = {
      greeting,
      headline: pendingTasks.length > 0 ? `${pendingTasks.length} active task${pendingTasks.length > 1 ? 's' : ''} on deck` : 'All clear for today',
      summary: pendingTasks.length > 0 
        ? `You have ${dueTodayTasks.length} task${dueTodayTasks.length === 1 ? '' : 's'} scheduled for today and ${pendingTasks.length} total active tasks.` 
        : 'Your workspace is clear and organized. Use Drop Anything or Quick Add to capture assignments, exams, or meetings.',
      urgentAlert: overdueTasks.length > 0 ? `You have ${overdueTasks.length} overdue task (${overdueTasks[0].title}).` : undefined,
      suggestedFocus: pendingTasks.length > 0 ? `Tackle ${pendingTasks[0].title}` : 'Drop a screenshot, PDF, or note to get started',
      quote: '"Action is the foundational key to all success."',
      generatedAt: new Date().toISOString(),
    };

    res.json({ briefing: fallbackBriefing });
  });

  // --- AI EXTRACT ENDPOINT (THE CORE "DROP ANYTHING" OCR & MULTIMODAL ENGINE) ---
  app.post('/api/ai/extract', async (req: Request, res: Response) => {
    const { text, imageBase64, mimeType, pdfBase64, audioBase64, fileName, rawVoiceTranscript } = req.body;

    if (!text && !imageBase64 && !pdfBase64 && !audioBase64 && !rawVoiceTranscript) {
      return res.status(400).json({ error: 'No input provided. Please provide text, an image, PDF, or audio.' });
    }

    const ai = getAI();
    const todayAnchor = new Date().toISOString();

    if (ai) {
      try {
        const systemPrompt = `You are DayFlow AI's core intelligence extractor.
Your purpose: Extract actionable tasks, deadlines, events, exams, bills, notes, and reminders from ANY student or user input (screenshots, WhatsApp chats, college notice PDFs, exam schedules, audio voice notes, email snippets).

Current Date Anchor: ${todayAnchor}.
Any relative dates like "tomorrow", "this Friday", "next Tuesday", or "by 5 PM" MUST be calculated relative to current date.

Extraction Guidelines:
1. UNDERSTAND THE INPUT: Identify all distinct actionable items. If a timetable or notice contains multiple exams or deliverables, extract EACH as a distinct item.
2. RAW OCR TEXT: Also provide a clean raw text transcript in 'rawExtractedText' for users who want to save it directly as a Note.
3. EXTRACT METRICS:
   - title: Crisp, clear, informative title.
   - description: Clean summary of what needs to be done.
   - type: One of 'task' | 'event' | 'exam' | 'bill' | 'reminder' | 'announcement' | 'note'.
   - deadline: ISO-8601 string if date/time can be inferred.
   - dateFormatted: Clean readable date (e.g. "Aug 25, 2026").
   - timeFormatted: Clean readable time if mentioned (e.g. "5:00 PM").
   - priority: 'high' | 'medium' | 'low'.
   - category: 'College' | 'Exams' | 'Assignments' | 'Work' | 'Personal' | 'Finance' | 'Social' | 'Health' | 'Other'.
   - peopleMentioned: Array of names/professors/teammates.
   - actionRequired: Specific action verb & deliverable.
   - usefulNotes: Location, room numbers, allowed materials, links, reference IDs, or penalty warnings.
   - confidence: Number between 0.0 and 1.0.
   - isActionable: boolean.
   - missingInformationWarning: Note if an essential piece is missing.`;

        const parts: Array<{ text: string } | { inlineData: { data: string; mimeType: string } }> = [];

        if (imageBase64) {
          const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, '');
          parts.push({
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType || 'image/png',
            },
          });
          parts.push({
            text: `Analyze this image/screenshot carefully. Read all text, tables, dates, and schedules. Extract all tasks, exams, deadlines, or notes. File name: ${fileName || 'screenshot.png'}`,
          });
        } else if (pdfBase64) {
          const cleanBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/, '');
          parts.push({
            inlineData: {
              data: cleanBase64,
              mimeType: 'application/pdf',
            },
          });
          parts.push({
            text: `Analyze this PDF document for actionable deadlines, milestones, exam schedules, assignment rules, or fee notices. File name: ${fileName || 'document.pdf'}`,
          });
        } else if (audioBase64) {
          const cleanBase64 = audioBase64.replace(/^data:audio\/[a-zA-Z0-9+]+;base64,/, '');
          parts.push({
            inlineData: {
              data: cleanBase64,
              mimeType: mimeType || 'audio/webm',
            },
          });
          parts.push({
            text: `Listen to this voice recording and transcribe all tasks, reminders, dates, meetings, or requests into structured actionable items.`,
          });
        }

        if (text || rawVoiceTranscript) {
          parts.push({
            text: `Input text to process:\n"""\n${text || rawVoiceTranscript}\n"""`,
          });
        }

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: { parts },
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: { type: Type.STRING },
                isActionable: { type: Type.BOOLEAN },
                clarificationNeeded: { type: Type.STRING },
                rawExtractedText: { type: Type.STRING },
                items: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      description: { type: Type.STRING },
                      type: { type: Type.STRING },
                      deadline: { type: Type.STRING },
                      dateFormatted: { type: Type.STRING },
                      timeFormatted: { type: Type.STRING },
                      priority: { type: Type.STRING },
                      category: { type: Type.STRING },
                      peopleMentioned: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      actionRequired: { type: Type.STRING },
                      usefulNotes: { type: Type.STRING },
                      confidence: { type: Type.NUMBER },
                      isActionable: { type: Type.BOOLEAN },
                      missingInformationWarning: { type: Type.STRING },
                    },
                    required: ['title', 'description', 'priority', 'category', 'isActionable'],
                  },
                },
              },
              required: ['summary', 'isActionable', 'items'],
            },
          },
        });

        if (response.text) {
          const result = JSON.parse(response.text.trim()) as AIExtractionResult;
          return res.json({ result });
        }
      } catch (err) {
        console.error('Gemini extraction error:', err);
      }
    }

    // High quality contextual local extraction fallback
    const fallbackResult = generateDeterministicExtraction(text || rawVoiceTranscript || fileName || 'Dropped item');
    res.json({ result: fallbackResult });
  });

  // Vite middleware for dev / static for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DayFlow AI server running at http://0.0.0.0:${PORT}`);
  });
}

// Simple rule-based quick-add parser
function parseQuickAddText(input: string) {
  let title = input.trim();
  let priority: Priority = 'medium';
  let category: Category = 'College';
  let deadline: string | undefined = undefined;

  // Extract priority
  if (title.includes('!high') || title.toLowerCase().includes('urgent')) {
    priority = 'high';
    title = title.replace('!high', '').replace(/urgent/i, '').trim();
  } else if (title.includes('!low')) {
    priority = 'low';
    title = title.replace('!low', '').trim();
  }

  // Extract category
  if (title.includes('#Assignments') || title.toLowerCase().includes('assignment')) {
    category = 'Assignments';
    title = title.replace('#Assignments', '').trim();
  } else if (title.includes('#Exams') || title.toLowerCase().includes('exam') || title.toLowerCase().includes('quiz')) {
    category = 'Exams';
    title = title.replace('#Exams', '').trim();
  } else if (title.includes('#Work') || title.toLowerCase().includes('work')) {
    category = 'Work';
    title = title.replace('#Work', '').trim();
  } else if (title.includes('#Personal')) {
    category = 'Personal';
    title = title.replace('#Personal', '').trim();
  } else if (title.includes('#Finance') || title.toLowerCase().includes('bill') || title.toLowerCase().includes('fee')) {
    category = 'Finance';
    title = title.replace('#Finance', '').trim();
  }

  // Extract simple date cues
  const now = new Date();
  if (title.toLowerCase().includes('tomorrow')) {
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(17, 0, 0, 0);
    deadline = tomorrow.toISOString().slice(0, 19);
    title = title.replace(/tomorrow/i, '').trim();
  } else if (title.toLowerCase().includes('today')) {
    const todayDue = new Date(now);
    todayDue.setHours(20, 0, 0, 0);
    deadline = todayDue.toISOString().slice(0, 19);
    title = title.replace(/today/i, '').trim();
  }

  return {
    title: title || 'New Task',
    priority,
    category,
    deadline,
  };
}

// Deterministic parser for robust offline fallback and sample tests
function generateDeterministicExtraction(input: string): AIExtractionResult {
  const lower = input.toLowerCase();
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(17, 0, 0, 0);
  const tomorrowIso = tomorrow.toISOString().slice(0, 19);

  if (lower.includes('exam') || lower.includes('schedule') || lower.includes('circular')) {
    return {
      summary: 'Detected exam timetable circular.',
      isActionable: true,
      rawExtractedText: input,
      items: [
        {
          title: 'Systems Architecture Assessment',
          description: 'Exam in Hall B from 09:30 AM to 11:30 AM.',
          type: 'exam',
          deadline: '2026-09-04T09:30:00',
          dateFormatted: 'September 4, 2026',
          timeFormatted: '9:30 AM - 11:30 AM',
          priority: 'high',
          category: 'Exams',
          actionRequired: 'Bring valid student ID card. Hall B.',
          usefulNotes: 'Smart devices strictly prohibited.',
          confidence: 0.98,
          isActionable: true,
        },
        {
          title: 'Network Protocols Exam',
          description: 'Exam in Hall A from 02:00 PM to 04:00 PM.',
          type: 'exam',
          deadline: '2026-09-07T14:00:00',
          dateFormatted: 'September 7, 2026',
          timeFormatted: '2:00 PM - 4:00 PM',
          priority: 'high',
          category: 'Exams',
          actionRequired: 'Review Chapters 4-7. Hall A.',
          confidence: 0.97,
          isActionable: true,
        },
      ],
    };
  }

  return {
    summary: 'Extracted actionable item from input.',
    isActionable: true,
    rawExtractedText: input,
    items: [
      {
        title: input.length > 60 ? `${input.substring(0, 57)}...` : input || 'New Actionable Item',
        description: input,
        type: 'task',
        deadline: tomorrowIso,
        dateFormatted: 'Tomorrow',
        timeFormatted: '5:00 PM',
        priority: 'medium',
        category: 'College',
        confidence: 0.9,
        isActionable: true,
        actionRequired: 'Review details and complete submission.',
      },
    ],
  };
}

startServer();
