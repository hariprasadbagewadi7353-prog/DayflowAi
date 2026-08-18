import { Task, CalendarEvent, InboxItem, Note, User, UserProfile, UserSettings, AIExtractionResult, AIBriefing, AIDailyPlan } from '../types';

const TOKEN_KEY = 'dayflow_token';

class ApiService {
  getToken(): string {
    return localStorage.getItem(TOKEN_KEY) || 'user-default';
  }

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
  }

  clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
  }

  async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    };

    const res = await fetch(endpoint, {
      ...options,
      headers,
    });

    if (!res.ok) {
      let errorMessage = 'Request failed';
      try {
        const errorData = await res.json();
        errorMessage = errorData.error || errorData.message || `Error ${res.status}`;
      } catch {
        errorMessage = `HTTP error ${res.status}`;
      }
      throw new Error(errorMessage);
    }

    return res.json() as Promise<T>;
  }

  // Auth & Profile
  async getMe(): Promise<{ user: User; settings: UserSettings }> {
    return this.request<{ user: User; settings: UserSettings }>('/api/auth/me');
  }

  // Tasks
  async getTasks(): Promise<{ tasks: Task[] }> {
    return this.request<{ tasks: Task[] }>('/api/tasks');
  }

  async createTask(task: Partial<Task>): Promise<{ task: Task }> {
    return this.request<{ task: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<{ task: Task }> {
    return this.request<{ task: Task }>(`/api/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteTask(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // Notes
  async getNotes(): Promise<{ notes: Note[] }> {
    return this.request<{ notes: Note[] }>('/api/notes');
  }

  async createNote(note: Partial<Note>): Promise<{ note: Note }> {
    return this.request<{ note: Note }>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(note),
    });
  }

  async updateNote(id: string, updates: Partial<Note>): Promise<{ note: Note }> {
    return this.request<{ note: Note }>(`/api/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteNote(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/notes/${id}`, {
      method: 'DELETE',
    });
  }

  // Events
  async getEvents(): Promise<{ events: CalendarEvent[] }> {
    return this.request<{ events: CalendarEvent[] }>('/api/events');
  }

  async createEvent(event: Partial<CalendarEvent>): Promise<{ event: CalendarEvent }> {
    return this.request<{ event: CalendarEvent }>('/api/events', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  }

  async deleteEvent(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/events/${id}`, {
      method: 'DELETE',
    });
  }

  // Inbox
  async getInbox(): Promise<{ inbox: InboxItem[] }> {
    return this.request<{ inbox: InboxItem[] }>('/api/inbox');
  }

  async createInboxItem(item: Partial<InboxItem>): Promise<{ inboxItem: InboxItem }> {
    return this.request<{ inboxItem: InboxItem }>('/api/inbox', {
      method: 'POST',
      body: JSON.stringify(item),
    });
  }

  async deleteInboxItem(id: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/api/inbox/${id}`, {
      method: 'DELETE',
    });
  }

  async convertInboxItem(id: string, taskOverrides?: Partial<Task>): Promise<{ task: Task; removedInboxId: string }> {
    return this.request<{ task: Task; removedInboxId: string }>(`/api/inbox/${id}/convert`, {
      method: 'POST',
      body: JSON.stringify(taskOverrides || {}),
    });
  }

  // AI Extraction (Drop Anything)
  async extractInformation(payload: {
    text?: string;
    imageBase64?: string;
    mimeType?: string;
    pdfBase64?: string;
    audioBase64?: string;
    fileName?: string;
    rawVoiceTranscript?: string;
  }): Promise<{ result: AIExtractionResult }> {
    return this.request<{ result: AIExtractionResult }>('/api/ai/extract', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // Natural Language Smart Parse
  async smartParseTask(input: string): Promise<{ parsed: { title: string; priority: string; category: string; deadline?: string; actionRequired?: string } }> {
    return this.request<{ parsed: { title: string; priority: string; category: string; deadline?: string; actionRequired?: string } }>('/api/ai/smart-parse', {
      method: 'POST',
      body: JSON.stringify({ input }),
    });
  }

  // AI Daily Planner
  async planDay(): Promise<{ plan: AIDailyPlan }> {
    return this.request<{ plan: AIDailyPlan }>('/api/ai/plan-day', {
      method: 'POST',
    });
  }

  // AI Contextual Chat
  async sendChatMessage(message: string): Promise<{ reply: string; suggestions?: Array<{ label: string; actionType: string }> }> {
    return this.request<{ reply: string; suggestions?: Array<{ label: string; actionType: string }> }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  // AI Daily Briefing
  async getBriefing(): Promise<{ briefing: AIBriefing }> {
    return this.request<{ briefing: AIBriefing }>('/api/ai/briefing');
  }

  // User Profile
  async getUserProfile(): Promise<{ profile: UserProfile }> {
    return this.request<{ profile: UserProfile }>('/api/user/profile');
  }

  async updateProfile(profile: Partial<UserProfile>): Promise<{ profile: UserProfile }> {
    return this.request<{ profile: UserProfile }>('/api/user/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    });
  }

  // Settings
  async updateSettings(settings: Partial<UserSettings>, user?: Partial<User>): Promise<{ settings: UserSettings; user: User }> {
    return this.request<{ settings: UserSettings; user: User }>('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({ settings, user }),
    });
  }

  // Reset
  async resetData(withExample = true): Promise<{ success: boolean; tasks: Task[]; events: CalendarEvent[]; inbox: InboxItem[]; notes: Note[] }> {
    return this.request<{ success: boolean; tasks: Task[]; events: CalendarEvent[]; inbox: InboxItem[]; notes: Note[] }>('/api/reset-data', {
      method: 'POST',
      body: JSON.stringify({ withExample }),
    });
  }
}

export const api = new ApiService();
