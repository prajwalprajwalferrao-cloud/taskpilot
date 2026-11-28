// Use explicit environment variable or direct backend URL with fallback
export const API_BASE = import.meta.env.VITE_API_BASE_URL || (
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000/api'
    : '/api'
);

export async function fetchMessages() {
  const res = await fetch(`${API_BASE}/chat/messages`);
  if (!res.ok) throw new Error('Failed to load chat messages');
  return res.json();
}

export async function sendChatMessage(message, taskId = null, attachments = []) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, task_id: taskId, attachments }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to send message to agent');
  }
  return res.json();
}

export async function resolveApproval(approvalId, action, editedDetails = null) {
  const res = await fetch(`${API_BASE}/chat/approvals/${approvalId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, edited_details: editedDetails }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to resolve approval');
  }
  return res.json();
}

export async function fetchTasks() {
  const res = await fetch(`${API_BASE}/tasks`);
  if (!res.ok) throw new Error('Failed to fetch tasks');
  return res.json();
}

export async function fetchTodos() {
  const res = await fetch(`${API_BASE}/tasks/todos/list`);
  if (!res.ok) throw new Error('Failed to fetch todos');
  return res.json();
}

export async function createTodoItem(data) {
  const res = await fetch(`${API_BASE}/tasks/todos/create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create todo');
  return res.json();
}

export async function toggleTodoItem(todoId) {
  const res = await fetch(`${API_BASE}/tasks/todos/${todoId}/toggle`, {
    method: 'PATCH',
  });
  if (!res.ok) throw new Error('Failed to toggle todo');
  return res.json();
}

export async function deleteTodoItem(todoId) {
  const res = await fetch(`${API_BASE}/tasks/todos/${todoId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete todo');
  return res.json();
}

export async function fetchCalendarEvents() {
  const res = await fetch(`${API_BASE}/calendar/events`);
  if (!res.ok) throw new Error('Failed to fetch calendar events');
  return res.json();
}

export async function fetchMorningSummary() {
  const res = await fetch(`${API_BASE}/summary/morning`);
  if (!res.ok) throw new Error('Failed to fetch morning summary');
  return res.json();
}

export async function fetchEmails() {
  const res = await fetch(`${API_BASE}/summary/emails`);
  if (!res.ok) throw new Error('Failed to fetch emails');
  return res.json();
}

export async function fetchAuthStatus() {
  const res = await fetch(`${API_BASE}/auth/status`);
  if (!res.ok) throw new Error('Failed to fetch auth status');
  return res.json();
}

export async function resetDemoState() {
  const res = await fetch(`${API_BASE}/auth/demo/reset`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to reset demo data');
  return res.json();
}

export async function saveGoogleCredentials(clientId, clientSecret) {
  const res = await fetch(`${API_BASE}/auth/google/credentials`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });
  if (!res.ok) throw new Error('Failed to save Google credentials');
  return res.json();
}
