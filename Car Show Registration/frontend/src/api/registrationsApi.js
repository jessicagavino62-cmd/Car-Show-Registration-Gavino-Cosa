const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5205').replace(/\/$/, '');

async function readJson(response) {
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    let message = body;
    try {
      const problem = JSON.parse(body);
      message = problem.detail || problem.title || body;
    } catch {
      // Keep the plain response body when the server didn't return JSON.
    }
    throw new Error(message || `Registration API returned ${response.status}`);
  }
  return response.json();
}

export async function getRegistrations({ participantName = '', type = '', status = '', page = 1, pageSize = 10, signal } = {}) {
  const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (participantName.trim()) query.set('participantName', participantName.trim());
  if (type && type !== 'All') query.set('type', type);
  if (status && status !== 'All') query.set('status', status);

  const response = await fetch(`${API_BASE_URL}/api/registrations?${query}`, { signal });
  return readJson(response);
}

export async function getSummary({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/registrations/summary`, { signal });
  return readJson(response);
}

export async function createRegistration(details) {
  const response = await fetch(`${API_BASE_URL}/api/registrations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      participantName: details.participantName.trim(),
      contactNumber: details.contactNumber.trim(),
      email: details.email.trim(),
      address: details.address.trim(),
      carMakeModel: details.carMakeModel.trim(),
      plateNumber: details.plateNumber.trim(),
      registrationType: details.registrationType,
      amountPaid: 0,
    }),
  });

  return { ...(await readJson(response)), paymentMethod: details.paymentMethod };
}
