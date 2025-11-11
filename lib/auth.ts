import { readFileSync, writeFileSync, existsSync } from 'fs';
import path from 'path';

export interface User {
  id: string;
  email: string;
  name: string;
  role: "admin" | "manager" | "cashier";
  createdAt: Date;
}

export interface AuthSession {
  user: User;
  token: string;
  expiresAt: Date;
}

const SESSIONS_FILE = path.resolve(process.cwd(), '.qodo/sessions.json');

// Mock user database - in production, this would be a real database
const users: User[] = [
  {
    id: "1",
    email: "admin@pos.com",
    name: "Admin User",
    role: "admin",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    email: "manager@pos.com",
    name: "Store Manager",
    role: "manager",
    createdAt: new Date("2024-01-01"),
  },
  {
    id: "3",
    email: "cashier@pos.com",
    name: "Cashier User",
    role: "cashier",
    createdAt: new Date("2024-01-01"),
  },
];

let sessions = new Map<string, AuthSession>();

function loadSessions() {
  console.log('Attempting to load sessions...');
  if (existsSync(SESSIONS_FILE)) {
    try {
      const data = readFileSync(SESSIONS_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      sessions = new Map(parsed.map((s: any) => [s.token, { ...s, expiresAt: new Date(s.expiresAt) }]));
      console.log(`Loaded ${sessions.size} sessions from ${SESSIONS_FILE}`);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    }
  } else {
    console.log('Sessions file not found, starting with empty sessions.');
  }
}

function saveSessions() {
  try {
    writeFileSync(SESSIONS_FILE, JSON.stringify(Array.from(sessions.entries()).map(([token, session]) => ({ ...session, token }))), 'utf-8');
    console.log(`Saved ${sessions.size} sessions to ${SESSIONS_FILE}`);
  } catch (error) {
    console.error('Failed to save sessions:', error);
  }
}

// Load sessions once on module initialization
loadSessions();

export async function hashPassword(password: string): Promise<string> {
  // In production, use bcrypt or similar
  return btoa(password)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // In production, use bcrypt.compare
  return btoa(password) === hash
}

export function generateToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

export async function authenticate(email: string, password: string): Promise<AuthSession | null> {
  const user = users.find((u) => u.email === email)
  if (!user) return null

  // Mock password verification - in production, verify against hashed password
  const validPasswords: Record<string, string> = {
    "admin@pos.com": "admin123",
    "manager@pos.com": "manager123",
    "cashier@pos.com": "cashier123",
  }

  if (validPasswords[email] !== password) return null

  const token = generateToken()
  const session: AuthSession = {
    user,
    token,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  }

  sessions.set(token, session);
  saveSessions(); // Persist sessions after adding
  console.log(`Session created for user ${session.user.email}, token: ${token}`);
  return session;
}

export function getSession(token: string): AuthSession | null {
  console.log(`Attempting to get session for token: ${token}`);
  const session = sessions.get(token);
  if (!session) {
    console.log(`Session not found for token: ${token}`);
    return null;
  }
  if (session.expiresAt < new Date()) {
    console.log(`Session expired for token: ${token}`);
    sessions.delete(token);
    saveSessions(); // Persist sessions after deleting
    return null;
  }
  console.log(`Session found and valid for user ${session.user.email}, expires at: ${session.expiresAt.toISOString()}`);
  return session;
}

export function deleteSession(token: string): void {
  console.log(`Deleting session for token: ${token}`);
  sessions.delete(token);
  saveSessions(); // Persist sessions after deleting
}

export function hasPermission(userRole: User["role"], requiredRole: User["role"]): boolean {
  const roleHierarchy = { admin: 3, manager: 2, cashier: 1 }
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole]
}

export function getAllUsers(): User[] {
  return users
}

export function getUserById(id: string): User | null {
  return users.find((u) => u.id === id) || null
}

export function addUser(userData: Omit<User, "id" | "createdAt">): User {
  const newUser: User = {
    ...userData,
    id: (users.length + 1).toString(),
    createdAt: new Date(),
  }
  users.push(newUser)
  return newUser
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const index = users.findIndex((u) => u.id === id)
  if (index === -1) return null

  users[index] = { ...users[index], ...updates }
  return users[index]
}

export function deleteUser(id: string): boolean {
  const index = users.findIndex((u) => u.id === id)
  if (index === -1) return false

  users.splice(index, 1)
  return true
}

// Server-side function to get current user from request headers
export function getCurrentUser(request: Request): User | null {
  try {
    const authHeader = request.headers.get("authorization")
    console.log("getCurrentUser: Auth header:", authHeader ? "Present" : "Not Present");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("getCurrentUser: No valid Authorization header");
      return null
    }

    const token = authHeader.replace("Bearer ", "")
    console.log("getCurrentUser: Extracted token:", token ? "Present" : "Not Present");

    const session = getSession(token)
    console.log("getCurrentUser: Session from token:", session ? "Found" : "Not Found");

    return session?.user || null
  } catch (error) {
    console.error("Error getting current user:", error)
    return null
  }
}
