const axios = require('axios');

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

/**
 * Chat with AI assistant
 * POST /api/chat
 * Body: { message, history (optional) }
 */
const chat = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Validation Error',
        message: 'Message is required',
      });
    }

    if (!GROQ_API_KEY || GROQ_API_KEY === 'your-groq-api-key-here') {
      return res.status(503).json({
        success: false,
        error: 'Service Unavailable',
        message: 'Chatbot API key not configured. Please add GROQ_API_KEY to your server .env file. Get a free key at https://console.groq.com',
      });
    }

    // Build messages array with system prompt and conversation history
    const messages = [
      {
        role: 'system',
        content: `You are TeamFlow AI Assistant, a helpful chatbot embedded in TeamFlow — a project and team management web application.

ABOUT TEAMFLOW:
- TeamFlow is a role-based project management platform with 3 user roles: Employee, Manager, and Admin
- Users can sign up with email/password or continue with Google OAuth

EMPLOYEE FEATURES:
- View assigned projects and tasks on Dashboard
- Update task status (To Do, In Progress, Review, Completed)
- Receive notifications when assigned to projects or tasks
- View task deadlines and priorities
- Update their profile

MANAGER FEATURES:
- Access Team Analytics dashboard (like Power BI)
- View employee productivity with progress bars and completion rates
- See project progress with visual charts
- Assign tasks to employees with deadlines and priorities
- Create and manage projects
- Add/remove team members from projects
- Track overdue tasks and deadlines

ADMIN FEATURES:
- Full system administration access
- Assign managers to projects
- View all projects with team members
- Manage all users (view, change roles, delete)
- Promote users to Manager or Admin roles
- Access all Manager features plus user management

COMMON FEATURES:
- Notification bell icon shows task and project assignments
- Profile page to update name and email
- Dark theme modern UI
- Google OAuth login support

When users ask about TeamFlow features, explain them clearly. You can also answer general questions about coding, productivity, project management, or anything else. Keep responses helpful and concise.`,
      },
    ];

    // Add conversation history (last 10 messages)
    if (history && Array.isArray(history)) {
      const recentHistory = history.slice(-10);
      recentHistory.forEach((msg) => {
        messages.push({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content,
        });
      });
    }

    // Add current message
    messages.push({ role: 'user', content: message });

    const response = await axios.post(
      GROQ_API_URL,
      {
        model: 'openai/gpt-oss-20b',
        messages,
        temperature: 0.7,
        max_tokens: 1024,
        stream: false,
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    const reply = response.data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.';

    return res.status(200).json({
      success: true,
      reply,
      model: response.data.model,
      usage: response.data.usage,
    });
  } catch (error) {
    console.error('Chat API error:', error.response?.data || error.message);

    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        error: 'Rate Limited',
        message: 'Too many requests. Please wait a moment and try again.',
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Server Error',
      message: error.response?.data?.error?.message || error.message || 'Failed to get AI response',
    });
  }
};

module.exports = { chat };
