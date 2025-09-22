import { useState, useMemo } from 'react';

export const useFilters = (grants) => {
  const [filters, setFilters] = useState({
    category: '',
    continent: '',
    status: '',
    search: ''
  });

  const filteredGrants = useMemo(() => {
    return grants.filter(grant => {
      const matchesCategory = !filters.category || grant.category === filters.category;
      const matchesContinent = !filters.continent || grant.continent === filters.continent;
      const matchesStatus = !filters.status || 
        (filters.status === 'new' && grant.is_new) ||
        (filters.status === 'applied' && grant.applied) ||
        (filters.status === 'not-applied' && !grant.applied && !grant.not_applicable) ||
        (filters.status === 'not-applicable' && grant.not_applicable);
      const matchesSearch = !filters.search || 
        grant.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        grant.funder.toLowerCase().includes(filters.search.toLowerCase());

      return matchesCategory && matchesContinent && matchesStatus && matchesSearch;
    }).sort((a, b) => {
      // Sort by new status first, then by deadline
      if (a.is_new && !b.is_new) return -1;
      if (!a.is_new && b.is_new) return 1;
      
      const aDeadline = new Date(a.deadline);
      const bDeadline = new Date(b.deadline);
      if (!isNaN(aDeadline) && !isNaN(bDeadline)) {
        return aDeadline - bDeadline;
      }
      
      return a.title.localeCompare(b.title);
    });
  }, [grants, filters]);

  return {
    filters,
    setFilters,
    filteredGrants
  };
};