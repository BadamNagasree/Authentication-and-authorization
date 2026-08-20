const { supabase, isConfigured } = require('../config/supabase');

// In-memory fallback stores
const mockProjectsStore = [];
const mockProjectMembersStore = [];

class ProjectService {
  /**
   * Create a new project
   */
  async createProject({ name, description, status, createdBy }) {
    const now = new Date().toISOString();

    if (isConfigured) {
      const { data, error } = await supabase
        .from('projects')
        .insert([{ name, description, status: status || 'active', created_by: createdBy }])
        .select('*')
        .single();

      if (error) throw new Error(`Supabase insert error: ${error.message}`);
      return data;
    }

    const project = {
      id: 'proj_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      name,
      description: description || '',
      status: status || 'active',
      created_by: createdBy,
      created_at: now,
      updated_at: now,
    };
    mockProjectsStore.push(project);
    return project;
  }

  /**
   * Get all projects (Admin/Manager see all, Employee sees only assigned)
   */
  async getProjects(userId, role) {
    if (isConfigured) {
      if (role === 'admin' || role === 'manager') {
        const { data, error } = await supabase
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw new Error(`Supabase select error: ${error.message}`);
        return data;
      }

      // Employee: only projects they are a member of
      const { data: memberProjects, error: memberError } = await supabase
        .from('project_members')
        .select('project_id')
        .eq('user_id', userId);

      if (memberError) throw new Error(`Supabase query error: ${memberError.message}`);

      if (memberProjects.length === 0) return [];

      const projectIds = memberProjects.map((m) => m.project_id);
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .in('id', projectIds)
        .order('created_at', { ascending: false });

      if (error) throw new Error(`Supabase select error: ${error.message}`);
      return data;
    }

    // In-memory fallback
    if (role === 'admin' || role === 'manager') {
      return [...mockProjectsStore].reverse();
    }

    const memberProjectIds = mockProjectMembersStore
      .filter((m) => m.user_id === userId)
      .map((m) => m.project_id);
    return mockProjectsStore.filter((p) => memberProjectIds.includes(p.id)).reverse();
  }

  /**
   * Get single project by ID with members
   */
  async getProjectById(projectId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return data;
    }

    return mockProjectsStore.find((p) => p.id === projectId) || null;
  }

  /**
   * Update a project
   */
  async updateProject(projectId, updates) {
    const cleanUpdates = {
      ...(updates.name && { name: updates.name }),
      ...(updates.description !== undefined && { description: updates.description }),
      ...(updates.status && { status: updates.status }),
      updated_at: new Date().toISOString(),
    };

    if (isConfigured) {
      const { data, error } = await supabase
        .from('projects')
        .update(cleanUpdates)
        .eq('id', projectId)
        .select('*')
        .single();

      if (error) throw new Error(`Supabase update error: ${error.message}`);
      return data;
    }

    const index = mockProjectsStore.findIndex((p) => p.id === projectId);
    if (index === -1) throw new Error('Project not found');
    mockProjectsStore[index] = { ...mockProjectsStore[index], ...cleanUpdates };
    return mockProjectsStore[index];
  }

  /**
   * Delete a project
   */
  async deleteProject(projectId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId)
        .select('id, name')
        .single();

      if (error) throw new Error(`Supabase delete error: ${error.message}`);
      return data;
    }

    const index = mockProjectsStore.findIndex((p) => p.id === projectId);
    if (index === -1) throw new Error('Project not found');
    const deleted = mockProjectsStore.splice(index, 1)[0];
    // Also remove members
    mockProjectMembersStore.splice(
      0,
      mockProjectMembersStore.length,
      ...mockProjectMembersStore.filter((m) => m.project_id !== projectId)
    );
    return { id: deleted.id, name: deleted.name };
  }

  /**
   * Add member to project
   */
  async addProjectMember(projectId, userId, assignedBy) {
    const now = new Date().toISOString();

    if (isConfigured) {
      const { data, error } = await supabase
        .from('project_members')
        .insert([{ project_id: projectId, user_id: userId, assigned_by: assignedBy }])
        .select('*')
        .single();

      if (error) {
        if (error.code === '23505') throw new Error('User is already a member of this project');
        throw new Error(`Supabase insert error: ${error.message}`);
      }
      return data;
    }

    const existing = mockProjectMembersStore.find(
      (m) => m.project_id === projectId && m.user_id === userId
    );
    if (existing) throw new Error('User is already a member of this project');

    const member = {
      id: 'pm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      project_id: projectId,
      user_id: userId,
      assigned_by: assignedBy,
      created_at: now,
    };
    mockProjectMembersStore.push(member);
    return member;
  }

  /**
   * Remove member from project
   */
  async removeProjectMember(projectId, userId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('project_members')
        .delete()
        .eq('project_id', projectId)
        .eq('user_id', userId)
        .select('*')
        .single();

      if (error) throw new Error(`Supabase delete error: ${error.message}`);
      if (!data) throw new Error('Member not found in project');
      return data;
    }

    const index = mockProjectMembersStore.findIndex(
      (m) => m.project_id === projectId && m.user_id === userId
    );
    if (index === -1) throw new Error('Member not found in project');
    return mockProjectMembersStore.splice(index, 1)[0];
  }

  /**
   * Get project members with user details
   */
  async getProjectMembers(projectId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('project_members')
        .select('*, users:user_id(id, name, email, role)')
        .eq('project_id', projectId);

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return data;
    }

    // In-memory: simple join
    const members = mockProjectMembersStore.filter((m) => m.project_id === projectId);
    return members.map((m) => ({
      ...m,
      users: (() => {
        // Import mockUsersStore from auth.service dynamically to avoid circular dep
        // For in-memory, just return what we have
        return { id: m.user_id, name: 'User ' + m.user_id.slice(-4), email: '', role: 'user' };
      })(),
    }));
  }

  /**
   * Get all projects with their members (Admin overview)
   */
  async getProjectsWithMembers() {
    if (isConfigured) {
      const { data: projects, error: projError } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (projError) throw new Error(`Supabase select error: ${projError.message}`);

      // Fetch members for each project with user details
      const projectsWithMembers = await Promise.all(
        projects.map(async (project) => {
          const { data: members, error: memError } = await supabase
            .from('project_members')
            .select('*, users:user_id(id, name, email, role)')
            .eq('project_id', project.id);

          if (memError) return { ...project, members: [] };

          // Get creator info
          let creator = null;
          if (project.created_by) {
            const { data: creatorData } = await supabase
              .from('users')
              .select('id, name, email, role')
              .eq('id', project.created_by)
              .maybeSingle();
            creator = creatorData;
          }

          return { ...project, members: members || [], creator };
        })
      );

      return projectsWithMembers;
    }

    // In-memory fallback
    return mockProjectsStore.map((project) => {
      const members = mockProjectMembersStore
        .filter((m) => m.project_id === project.id)
        .map((m) => ({ ...m, users: { id: m.user_id, name: 'User', email: '', role: 'user' } }));
      return { ...project, members, creator: null };
    });
  }

  /**
   * Assign a manager to a project (set as created_by / project lead)
   */
  async assignManagerToProject(projectId, managerId) {
    if (isConfigured) {
      // Update project's created_by to the manager
      const { data, error } = await supabase
        .from('projects')
        .update({ created_by: managerId, updated_at: new Date().toISOString() })
        .eq('id', projectId)
        .select('*')
        .single();

      if (error) throw new Error(`Supabase update error: ${error.message}`);

      // Also ensure the manager is a member of the project
      const { error: memError } = await supabase
        .from('project_members')
        .upsert([{ project_id: projectId, user_id: managerId, assigned_by: managerId }], { onConflict: 'project_id,user_id' });

      // Ignore conflict errors
      return data;
    }

    const index = mockProjectsStore.findIndex((p) => p.id === projectId);
    if (index === -1) throw new Error('Project not found');
    mockProjectsStore[index].created_by = managerId;
    mockProjectsStore[index].updated_at = new Date().toISOString();
    return mockProjectsStore[index];
  }

  /**
   * Check if user is member of project
   */
  async isProjectMember(projectId, userId) {
    if (isConfigured) {
      const { data, error } = await supabase
        .from('project_members')
        .select('id')
        .eq('project_id', projectId)
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw new Error(`Supabase query error: ${error.message}`);
      return !!data;
    }

    return mockProjectMembersStore.some(
      (m) => m.project_id === projectId && m.user_id === userId
    );
  }
}

module.exports = new ProjectService();
