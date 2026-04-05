import { v4 as uuidv4 } from 'uuid';
import { format, isToday, isYesterday } from 'date-fns';

export const generateId = () => uuidv4();

export const formatTime = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  return format(date, 'HH:mm');
};

export const formatDate = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (isToday(date)) return formatTime(isoString);
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'dd/MM/yyyy');
};

export const getAvatarUrl = (name) => {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff`;
};
