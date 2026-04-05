import { create } from 'zustand';
import { 
  KEYS, getFromLS, getObjFromLS, setToLS, 
  getUsers, getRequests, getConnections, getMessages, getNotifications, getGroups
} from '../utils/localStorage';
import { generateId } from '../utils/helpers';

const useStore = create((set, get) => ({
  currentUser: getObjFromLS(KEYS.CURRENT_USER),
  users: getUsers(),
  requests: getRequests(),
  connections: getConnections(),
  messages: getMessages(),
  notifications: getNotifications(),
  groups: getGroups(),
  activeChat: null,
  activeChatType: 'user', // 'user' or 'group'

  // Auth Actions
  login: (user) => {
    setToLS(KEYS.CURRENT_USER, user);
    set({ currentUser: user });
  },
  logout: () => {
    localStorage.removeItem(KEYS.CURRENT_USER);
    set({ currentUser: null, activeChat: null });
  },
  signup: (newUser) => {
    const updatedUsers = [...get().users, newUser];
    setToLS(KEYS.USERS, updatedUsers);
    setToLS(KEYS.CURRENT_USER, newUser);
    set({ users: updatedUsers, currentUser: newUser });
  },
  updateUser: (updatedFields) => {
    const user = get().currentUser;
    if (!user) return;
    const updatedUser = { ...user, ...updatedFields };
    
    // Update in current user
    setToLS(KEYS.CURRENT_USER, updatedUser);
    
    // Update in users array
    const updatedUsers = get().users.map(u => u.id === user.id ? updatedUser : u);
    setToLS(KEYS.USERS, updatedUsers);
    
    set({ currentUser: updatedUser, users: updatedUsers });
  },

  // State sync (useful for polling)
  syncData: () => {
    set({
      requests: getRequests(),
      connections: getConnections(),
      messages: getMessages(),
      notifications: getNotifications(),
      users: getUsers(),
      groups: getGroups(),
    });
  },

  // Active Chat
  setActiveChat: (chatId, type = 'user') => {
    set({ activeChat: chatId, activeChatType: type });
  },

  // Actions
  sendRequest: (receiverId) => {
    const sender = get().currentUser;
    if (!sender) return;

    const newReq = {
      id: generateId(),
      senderId: sender.id,
      receiverId: receiverId,
      status: "pending",
      createdAt: new Date().toISOString()
    };
    const newNotif = {
      id: generateId(),
      userId: receiverId,
      type: "request_received",
      message: `${sender.fullName} sent you a chat request.`,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    const updatedReqs = [...get().requests, newReq];
    const updatedNotifs = [...get().notifications, newNotif];

    setToLS(KEYS.REQUESTS, updatedReqs);
    setToLS(KEYS.NOTIFICATIONS, updatedNotifs);

    set({ requests: updatedReqs, notifications: updatedNotifs });
  },

  acceptRequest: (requestId) => {
    const reqs = get().requests;
    const reqIndex = reqs.findIndex(r => r.id === requestId);
    if (reqIndex === -1) return;
    
    const req = reqs[reqIndex];
    const updatedReqs = [...reqs];
    updatedReqs[reqIndex] = { ...req, status: "accepted" };

    const newConnection = {
      id: generateId(),
      user1Id: req.senderId,
      user2Id: req.receiverId,
      createdAt: new Date().toISOString()
    };

    const me = get().currentUser;
    const newNotif = {
      id: generateId(),
      userId: req.senderId,
      type: "request_accepted",
      message: `${me.fullName} accepted your chat request.`,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    const updatedConnections = [...get().connections, newConnection];
    const updatedNotifs = [...get().notifications, newNotif];

    setToLS(KEYS.REQUESTS, updatedReqs);
    setToLS(KEYS.CONNECTIONS, updatedConnections);
    setToLS(KEYS.NOTIFICATIONS, updatedNotifs);

    set({ requests: updatedReqs, connections: updatedConnections, notifications: updatedNotifs });
  },

  declineRequest: (requestId) => {
    const reqs = get().requests;
    const updatedReqs = reqs.map(r => r.id === requestId ? { ...r, status: "declined" } : r);
    setToLS(KEYS.REQUESTS, updatedReqs);
    set({ requests: updatedReqs });
  },

  cancelRequest: (requestId) => {
    const reqs = get().requests;
    const updatedReqs = reqs.filter(r => r.id !== requestId);
    setToLS(KEYS.REQUESTS, updatedReqs);
    set({ requests: updatedReqs });
  },

  sendMessage: (connectionId, receiverId, content, type = "text", fileData = null) => {
    const sender = get().currentUser;
    if (!sender) return;

    const newMessage = {
      id: generateId(),
      connectionId,
      senderId: sender.id,
      receiverId,
      content,
      type, // "text", "image", "file"
      fileData, // { url, name, size }
      isSeen: false,
      seenAt: null,
      isDeleted: false,
      isEdited: false,
      createdAt: new Date().toISOString()
    };

    const updatedMsgs = [...get().messages, newMessage];
    setToLS(KEYS.MESSAGES, updatedMsgs);
    set({ messages: updatedMsgs });
  },

  createGroup: (name, memberIds) => {
    const sender = get().currentUser;
    if (!sender) return;

    const newGroup = {
      id: generateId(),
      name,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=00a884&color=fff`,
      members: [...memberIds, sender.id],
      createdBy: sender.id,
      createdAt: new Date().toISOString()
    };

    const updatedGroups = [...get().groups, newGroup];
    setToLS(KEYS.GROUPS, updatedGroups);
    set({ groups: updatedGroups });
  },

  sendGroupMessage: (groupId, content, type = "text", fileData = null) => {
    const sender = get().currentUser;
    if (!sender) return;

    const newMessage = {
      id: generateId(),
      groupId, // using groupId instead of connectionId
      senderId: sender.id,
      content,
      type,
      fileData,
      isSeen: false, // group seen state is more complex, keeping it simple for now
      seenAt: null,
      isDeleted: false,
      isEdited: false,
      createdAt: new Date().toISOString()
    };

    const updatedMsgs = [...get().messages, newMessage];
    setToLS(KEYS.MESSAGES, updatedMsgs);
    set({ messages: updatedMsgs });
  },

  markMessagesAsSeen: (connectionId) => {
    const user = get().currentUser;
    let changed = false;
    const updatedMsgs = get().messages.map(m => {
      if (m.connectionId === connectionId && m.receiverId === user.id && !m.isSeen) {
        changed = true;
        return { ...m, isSeen: true, seenAt: new Date().toISOString() };
      }
      return m;
    });

    if (changed) {
      setToLS(KEYS.MESSAGES, updatedMsgs);
      set({ messages: updatedMsgs });
    }
  },

  markNotifsAsRead: () => {
    const user = get().currentUser;
    let changed = false;
    const updatedNotifs = get().notifications.map(n => {
      if (n.userId === user.id && !n.isRead) {
        changed = true;
        return { ...n, isRead: true };
      }
      return n;
    });

    if (changed) {
      setToLS(KEYS.NOTIFICATIONS, updatedNotifs);
      set({ notifications: updatedNotifs });
    }
  }

}));

export default useStore;
