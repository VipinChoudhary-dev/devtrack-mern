import axios from 'axios';

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 12000 });
export const errorMessage = error => error.response?.data?.error || 'Unable to reach DevTrack. Check the API connection and try again.';
export const statuses = ['Open', 'In Progress', 'In Review', 'Resolved'];
export const priorities = ['Low', 'Medium', 'High', 'Critical'];
export const types = ['Bug', 'Feature', 'Task'];
export const colors = ['violet', 'blue', 'orange', 'teal'];
export const issueKey = issue => (issue.project?.key || 'DT') + '-' + issue.number;
export function relativeDate(value) {
  const days = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 86400000));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return days + ' days ago';
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
