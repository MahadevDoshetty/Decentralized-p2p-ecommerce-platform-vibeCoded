import { createContext, useCallback, useContext, useEffect, useState } from "react";

const USERS_KEY = "p2p_users";
const SESSION_KEY = "p2p_session";

const AuthContext = createContext(null);

function loadUsers() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loadSession() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function saveSession(session) {
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(loadSession());
    setReady(true);
  }, []);

  const signup = useCallback(({ name, email, password }) => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password) {
      return { ok: false, error: "All fields are required." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters." };
    }

    const users = loadUsers();
    if (users.some((u) => u.email === trimmedEmail)) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const newUser = {
      id: Date.now().toString(),
      name: trimmedName,
      email: trimmedEmail,
      password,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    const session = { id: newUser.id, name: newUser.name, email: newUser.email };
    saveSession(session);
    setUser(session);

    return { ok: true };
  }, []);

  const login = useCallback(({ email, password }) => {
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      return { ok: false, error: "Email and password are required." };
    }

    const users = loadUsers();
    const match = users.find((u) => u.email === trimmedEmail);

    if (!match || match.password !== password) {
      return { ok: false, error: "Invalid email or password." };
    }

    const session = { id: match.id, name: match.name, email: match.email };
    saveSession(session);
    setUser(session);

    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    saveSession(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
