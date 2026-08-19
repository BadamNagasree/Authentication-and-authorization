const { supabase, isConfigured } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('crypto');

// Initial seed users for local fallback when Supabase is not connected
const mockUsersStore = [
  {
    id: 'usr_admin_001',
    name: 'Admin User',
    email: 'admin@demo.com',
    password_hash: bcrypt.hashSync('password123', 10),
    role: 'admin',
    google_id: null,
    auth_provider: 'local',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'usr_manager_002',
    name: 'Manager User',
    email: 'manager@demo.com',
    password_hash: bcrypt.hashSync('password123', 10),
    role: 'manager',
    google_id: null,
    auth_provider: 'local',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'usr_standard_003',
    name: 'Standard User',
    email: 'user@demo.com',
    password_hash: bcrypt.hashSync('password123', 10),
    role: 'user',
    google_id: null,
    auth_provider: 'local',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

class UserService {
  /**
   * Find user by email
   */
  async findUserByEmail(email) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase())
        .maybeSingle();

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return data;
    }

    // Fallback store
    return mockUsersStore.find((u) => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  /**
   * Find user by ID
   */
  async findUserById(id) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, google_id, auth_provider, created_at, updated_at')
        .eq('id', id)
        .maybeSingle();

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return data;
    }

    const user = mockUsersStore.find((u) => u.id === id);
    if (!user) return null;
    const { password_hash, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Find user by Google ID
   */
  async findUserByGoogleId(googleId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('google_id', googleId)
        .maybeSingle();

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return data;
    }

    return mockUsersStore.find((u) => u.google_id === googleId) || null;
  }

  /**
   * Create a new user
   */
  async createUser({ name, email, passwordHash = null, role = 'user', googleId = null, authProvider = 'local' }) {
    const newUser = {
      name,
      email: email.toLowerCase(),
      password_hash: passwordHash,
      role,
      google_id: googleId,
      auth_provider: authProvider,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .insert([newUser])
        .select('id, name, email, role, google_id, auth_provider, created_at, updated_at')
        .single();

      if (error) throw new Error(`Supabase insert error: ${error.message}`);
      return data;
    }

    const id = 'usr_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const createdUser = { id, ...newUser };
    mockUsersStore.push(createdUser);

    const { password_hash, ...userWithoutPassword } = createdUser;
    return userWithoutPassword;
  }

  /**
   * Update user profile (name, email)
   */
  async updateUserProfile(id, { name, email }) {
    const updates = {
      ...(name && { name }),
      ...(email && { email: email.toLowerCase() }),
      updated_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select('id, name, email, role, google_id, auth_provider, created_at, updated_at')
        .single();

      if (error) throw new Error(`Supabase update error: ${error.message}`);
      return data;
    }

    const index = mockUsersStore.findIndex((u) => u.id === id);
    if (index === -1) throw new Error('User not found');

    mockUsersStore[index] = { ...mockUsersStore[index], ...updates };
    const { password_hash, ...userWithoutPassword } = mockUsersStore[index];
    return userWithoutPassword;
  }

  /**
   * Fetch all users (excluding password hashes)
   */
  async getAllUsers() {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('id, name, email, role, google_id, auth_provider, created_at, updated_at')
        .order('created_at', { ascending: false });

      if (error) throw new Error(`Supabase select error: ${error.message}`);
      return data;
    }

    return mockUsersStore.map(({ password_hash, ...u }) => u);
  }

  /**
   * Update user role (Admin only action)
   */
  async updateUserRole(id, role) {
    const validRoles = ['user', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role '${role}'. Must be one of: ${validRoles.join(', ')}`);
    }

    const updates = { role, updated_at: new Date().toISOString() };

    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select('id, name, email, role, google_id, auth_provider, created_at, updated_at')
        .single();

      if (error) throw new Error(`Supabase role update error: ${error.message}`);
      return data;
    }

    const index = mockUsersStore.findIndex((u) => u.id === id);
    if (index === -1) throw new Error('User not found');

    mockUsersStore[index] = { ...mockUsersStore[index], ...updates };
    const { password_hash, ...userWithoutPassword } = mockUsersStore[index];
    return userWithoutPassword;
  }

  /**
   * Delete user by ID (Admin only action)
   */
  async deleteUser(id) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('users')
        .delete()
        .eq('id', id)
        .select('id, name, email')
        .single();

      if (error) throw new Error(`Supabase delete error: ${error.message}`);
      return data;
    }

    const index = mockUsersStore.findIndex((u) => u.id === id);
    if (index === -1) throw new Error('User not found');

    const deleted = mockUsersStore.splice(index, 1)[0];
    const { password_hash, ...deletedWithoutPassword } = deleted;
    return deletedWithoutPassword;
  }
}

module.exports = new UserService();
