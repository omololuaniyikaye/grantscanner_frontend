import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export const useGrants = () => {
  const [grants, setGrants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadGrants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getOpportunities();
      setGrants(data || []);
    } catch (err) {
      setError(err.message);
      // Load sample data on error
      setGrants(getSampleData());
    } finally {
      setLoading(false);
    }
  }, []);

  const updateGrantStatus = useCallback(async (grantId, status) => {
    const grant = grants.find(g => g.id === grantId);
    if (!grant) return;

    try {
      await api.updateGrantStatus(grant.unique_id, status);
      setGrants(prev => prev.map(g => 
        g.id === grantId ? { ...g, ...status } : g
      ));
    } catch (err) {
      throw new Error('Failed to update grant status');
    }
  }, [grants]);

  useEffect(() => {
    loadGrants();
  }, [loadGrants]);

  return {
    grants,
    loading,
    error,
    loadGrants,
    updateGrantStatus
  };
};

function getSampleData() {
  return [
    {
      id: 1,
      title: "Global Health Innovation Fund",
      funder: "Bill & Melinda Gates Foundation",
      category: "Health",
      deadline: "2025-09-15",
      amount: "$500,000",
      geography: "Global",
      continent: "Global",
      summary: "Supporting innovative solutions to improve health outcomes in developing countries.",
      link: "https://example.com/grant1",
      is_new: true,
      applied: false,
      not_applicable: false,
      unique_id: "grant_1"
    },
    // Add more sample grants here
  ];
}