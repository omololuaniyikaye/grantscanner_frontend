export const formatCurrency = (amount) => {
  if (typeof amount === 'string') {
    // Extract number from string like "$500,000"
    const num = parseFloat(amount.replace(/[^0-9.-]+/g, ""));
    if (isNaN(num)) return amount;
    amount = num;
  }
  
  if (amount >= 1000000000) {
    return `$${(amount / 1000000000).toFixed(1)}B`;
  } else if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  } else if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(0)}K`;
  } else {
    return `$${Math.round(amount).toLocaleString()}`;
  }
};

export const getDeadlineInfo = (deadline) => {
  if (!deadline) return { daysUntil: null, deadlineClass: '', display: 'Unknown' };
  
  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime())) return { daysUntil: null, deadlineClass: '', display: deadline };
  
  const today = new Date();
  const daysUntil = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
  
  let deadlineClass = 'text-green-600';
  if (daysUntil <= 7) deadlineClass = 'text-red-600';
  else if (daysUntil <= 30) deadlineClass = 'text-yellow-600';
  
  return { daysUntil, deadlineClass, display: deadline };
};