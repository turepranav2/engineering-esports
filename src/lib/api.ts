// Small API helper to centralize backend base URL
const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000') as string;

async function fetchJSON(input: RequestInfo, init?: RequestInit) {
  // Get auth token from localStorage if available
  const token = localStorage.getItem('adminToken');
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init && init.headers ? (init.headers as Record<string,string>) : {}),
  };

  // Add authorization header if token exists
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(input, {
    ...init,
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    const text = await res.text();
    let body: any = text;
    try { body = JSON.parse(text); } catch {}
    const err: any = new Error(body?.error || body?.message || `Request failed: ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.body = body;
    err.details = body?.details;
    throw err;
  }
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  return res.text();
}

export { API_BASE, fetchJSON };
