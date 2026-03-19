export const processRules = (text: string): string | null => {
  const lower = text.toLowerCase().trim();
  
  if (lower === 'hi' || lower === 'hello') {
    return 'Hello! How can we help you today?';
  }
  if (lower === 'pricing') {
    return 'Our basic plan starts at $10/month.';
  }
  if (lower === 'human') {
    // In a real system, we'd trigger a state change webhook/function
    // e.g. change status to HUMAN_ACTIVE
    return 'Transferring you to a human agent...';
  }

  return null; // Let AI handle it
};
