// Constants for keys
export const KEYS = {
  USERS: 'sc_users',
  CURRENT_USER: 'sc_current_user',
  REQUESTS: 'sc_requests',
  CONNECTIONS: 'sc_connections',
  MESSAGES: 'sc_messages',
  NOTIFICATIONS: 'sc_notifications',
  GROUPS: 'sc_groups',
};

// Generic getters and setters
export const getFromLS = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

export const getObjFromLS = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
};

export const setToLS = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Specific helpers
export const getUsers = () => getFromLS(KEYS.USERS);
export const getCurrentUser = () => getObjFromLS(KEYS.CURRENT_USER);
export const getRequests = () => getFromLS(KEYS.REQUESTS);
export const getConnections = () => getFromLS(KEYS.CONNECTIONS);
export const getMessages = () => getFromLS(KEYS.MESSAGES);
export const getNotifications = () => getFromLS(KEYS.NOTIFICATIONS);
export const getGroups = () => getFromLS(KEYS.GROUPS);
