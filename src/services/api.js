export const API_BASE = process.env.REACT_APP_API_BASE_URL; // || 'http://localhost:5000/api';

export const api = {
  async getOpportunities() {
    const response = await fetch(`${API_BASE}/opportunities`);
    return response.json();
  },

  async updateGrantStatus(uniqueId, status) {
    const response = await fetch(`${API_BASE}/opportunities/${uniqueId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(status)
    });
    return response.json();
  },

  async refreshData() {
    const response = await fetch(`${API_BASE}/refresh`, { method: 'POST' });
    return response.json();
  },

  async sendEmailAlert() {
    const response = await fetch(`${API_BASE}/send-alert-email`, { method: 'POST' });
    return response.json();
  },

  async getScanStatus() {
    const response = await fetch(`${API_BASE}/scan-status`);
    return response.json();
  },

  async getQuertetrlyReport() {
    const response = await fetch(`${API_BASE}/reports/quarterly`);
    return response.json()
  },

  async updateOpportunityStatus(opportunity_id) {
    const response = await fetch(`${API_BASE}/opportunities/${opportunity_id}/status`, {method: 'PATCH'});
    return response.json()
  }
};