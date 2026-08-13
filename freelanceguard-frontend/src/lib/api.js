// src/lib/api.js
const API_BASE = 'http://localhost:5000/api';

export const api = {
  // Create contract and generate contract text
  async generateContract(payload) {
    try {
      const response = await fetch(`${API_BASE}/contracts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Failed to create contract');
      }

      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // List all contracts
  async listContracts() {
    try {
      const response = await fetch(`${API_BASE}/contracts`);
      if (!response.ok) throw new Error('Failed to fetch contracts');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Get single contract
  async getContract(id) {
    try {
      const response = await fetch(`${API_BASE}/contracts/${id}`);
      if (!response.ok) return null;
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      return null;
    }
  },

  // Update contract
  async updateContract(id, data) {
    try {
      const response = await fetch(`${API_BASE}/contracts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to update contract');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Sign contract
  async signContract(id, role) {
    try {
      const response = await fetch(`${API_BASE}/contracts/${id}/sign`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      if (!response.ok) throw new Error('Failed to sign contract');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Lock payment (escrow)
  async createPayment({ contractId, amount }) {
    try {
      const response = await fetch(`${API_BASE}/contracts/${contractId}/lock-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount })
      });
      if (!response.ok) throw new Error('Failed to lock payment');
      const data = await response.json();
      return {
        paymentRef: data.paymentRef,
        status: 'LOCKED'
      };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Release payment
  async releasePayment(contractId) {
    try {
      const response = await fetch(`${API_BASE}/contracts/${contractId}/release-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to release payment');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Submit milestone work
  async submitMilestone(milestoneId, data) {
    try {
      const response = await fetch(`${API_BASE}/milestones/${milestoneId}/submit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to submit milestone');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Approve milestone
  async approveMilestone(milestoneId, feedback) {
    try {
      const response = await fetch(`${API_BASE}/milestones/${milestoneId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback })
      });
      if (!response.ok) throw new Error('Failed to approve milestone');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Request changes on milestone
  async requestChanges(milestoneId, feedback) {
    try {
      const response = await fetch(`${API_BASE}/milestones/${milestoneId}/request-changes`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback })
      });
      if (!response.ok) throw new Error('Failed to request changes');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Send OTP
  async sendOtp(data) {
    try {
      const response = await fetch(`${API_BASE}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to send OTP');
      return response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  },

  // Verify OTP
  async verifyOtp({ otp, email, phone }) {
    try {
      const response = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp, email, phone })
      });
      if (!response.ok) return false;
      const data = await response.json();
      return data.verified;
    } catch (error) {
      console.error('API Error:', error);
      return false;
    }
  }
};
