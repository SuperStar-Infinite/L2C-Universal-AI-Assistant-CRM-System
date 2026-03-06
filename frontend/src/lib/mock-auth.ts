// Mock authentication service for frontend-only development
// This simulates auth without needing a backend

export interface MockUser {
  id: number;
  username: string;
  email: string;
}

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Store mock users in localStorage (for demo purposes)
const getMockUsers = (): MockUser[] => {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('mock_users');
  return stored ? JSON.parse(stored) : [];
};

const saveMockUsers = (users: MockUser[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mock_users', JSON.stringify(users));
};

export const mockAuth = {
  async register(username: string, email: string, password: string): Promise<{ access_token: string; token_type: string }> {
    await delay(500); // Simulate network delay
    
    // Check if user already exists
    const users = getMockUsers();
    if (users.some(u => u.email === email || u.username === username)) {
      throw new Error('User already exists');
    }
    
    // Create new user
    const newUser: MockUser = {
      id: Date.now(),
      username,
      email,
    };
    
    users.push(newUser);
    saveMockUsers(users);
    
    // Generate a mock token
    const token = `mock_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('token', token);
    localStorage.setItem('mock_user', JSON.stringify(newUser));
    
    return {
      access_token: token,
      token_type: 'bearer',
    };
  },

  async login(username: string, password: string): Promise<{ access_token: string; token_type: string }> {
    await delay(500); // Simulate network delay
    
    const users = getMockUsers();
    const user = users.find(u => u.username === username || u.email === username);
    
    if (!user) {
      throw new Error('Invalid username or password');
    }
    
    // Generate a mock token
    const token = `mock_token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('token', token);
    localStorage.setItem('mock_user', JSON.stringify(user));
    
    return {
      access_token: token,
      token_type: 'bearer',
    };
  },

  getCurrentUser(): MockUser | null {
    if (typeof window === 'undefined') return null;
    const stored = localStorage.getItem('mock_user');
    return stored ? JSON.parse(stored) : null;
  },

  logout(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('token');
    localStorage.removeItem('mock_user');
  },

  isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false;
    return !!localStorage.getItem('token');
  },
};

