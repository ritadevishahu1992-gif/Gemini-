
import { User, SavedSession } from '../types';

const STORAGE_KEY_USERS = 'gemini_suite_users';
const STORAGE_KEY_SESSIONS = 'gemini_suite_sessions';
const STORAGE_KEY_CURRENT_USER = 'gemini_suite_auth';

export class PersistenceService {
  private static instance: PersistenceService;

  static getInstance() {
    if (!PersistenceService.instance) {
      PersistenceService.instance = new PersistenceService();
    }
    return PersistenceService.instance;
  }

  // --- Auth ---
  getUsers(): User[] {
    const data = localStorage.getItem(STORAGE_KEY_USERS);
    return data ? JSON.parse(data) : [];
  }

  register(email: string, password: string): User {
    const users = this.getUsers();
    if (users.find(u => u.email === email)) throw new Error("User already exists");
    const newUser: User = { email, password, id: crypto.randomUUID() };
    users.push(newUser);
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    this.setCurrentUser(newUser);
    return newUser;
  }

  login(email: string, password: string): User {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) throw new Error("Invalid credentials");
    this.setCurrentUser(user);
    return user;
  }

  setCurrentUser(user: User | null) {
    if (user) localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
  }

  getCurrentUser(): User | null {
    const data = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
    return data ? JSON.parse(data) : null;
  }

  logout() {
    this.setCurrentUser(null);
  }

  // --- Sessions ---
  getSessions(userId: string): SavedSession[] {
    const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
    const all: SavedSession[] = data ? JSON.parse(data) : [];
    return all.filter(s => s.userId === userId).sort((a, b) => b.timestamp - a.timestamp);
  }

  saveSession(session: Omit<SavedSession, 'id' | 'timestamp'>): SavedSession {
    const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
    const all: SavedSession[] = data ? JSON.parse(data) : [];
    const newSession: SavedSession = {
      ...session,
      id: crypto.randomUUID(),
      timestamp: Date.now()
    };
    all.push(newSession);
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(all));
    return newSession;
  }

  deleteSession(id: string) {
    const data = localStorage.getItem(STORAGE_KEY_SESSIONS);
    if (!data) return;
    const all: SavedSession[] = JSON.parse(data);
    const filtered = all.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(filtered));
  }
}
