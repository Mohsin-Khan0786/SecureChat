import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useStore from '../store/useStore';
import { Settings, Bell, Search, MessageSquare, Check, X, Users, Plus } from 'lucide-react';
import { formatDate } from '../utils/helpers';
import { toast } from 'react-hot-toast';
import CreateGroupModal from './CreateGroupModal';

const Sidebar = () => {
  const navigate = useNavigate();
  const currentUser = useStore(state => state.currentUser);
  const users = useStore(state => state.users);
  const connections = useStore(state => state.connections);
  const requests = useStore(state => state.requests);
  const messages = useStore(state => state.messages);
  const groups = useStore(state => state.groups);
  const activeChat = useStore(state => state.activeChat);
  const setActiveChat = useStore(state => state.setActiveChat);
  
  const sendRequest = useStore(state => state.sendRequest);
  const acceptRequest = useStore(state => state.acceptRequest);
  const declineRequest = useStore(state => state.declineRequest);
  const cancelRequest = useStore(state => state.cancelRequest);
  
  const [tab, setTab] = useState('chats'); 
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  const myConnections = connections.filter(c => c.user1Id === currentUser.id || c.user2Id === currentUser.id);
  const myGroups = groups.filter(g => g.members.includes(currentUser.id));
  
  const myChats = myConnections.map(c => {
    const otherUserId = c.user1Id === currentUser.id ? c.user2Id : c.user1Id;
    const otherUser = users.find(u => u.id === otherUserId);
    const chatMsgs = messages.filter(m => m.connectionId === c.id);
    const lastMsg = chatMsgs.length > 0 ? chatMsgs[chatMsgs.length - 1] : null;
    const unreadCount = chatMsgs.filter(m => m.receiverId === currentUser.id && !m.isSeen).length;
    return { id: c.id, type: 'user', otherUser, lastMsg, unreadCount };
  });

  const groupChats = myGroups.map(g => {
    const chatMsgs = messages.filter(m => m.groupId === g.id);
    const lastMsg = chatMsgs.length > 0 ? chatMsgs[chatMsgs.length - 1] : null;
    return { id: g.id, type: 'group', group: g, lastMsg, unreadCount: 0 };
  });

  const allChats = [...myChats, ...groupChats].sort((a, b) => {
    if (!a.lastMsg) return 1;
    if (!b.lastMsg) return -1;
    return new Date(b.lastMsg.createdAt) - new Date(a.lastMsg.createdAt);
  });

  const incomingRequests = requests.filter(r => r.receiverId === currentUser.id && r.status === 'pending');
  const outgoingRequests = requests.filter(r => r.senderId === currentUser.id && r.status === 'pending');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    if (searchQuery === currentUser.email) {
      toast.error("You cannot search for yourself");
      return;
    }

    const foundUser = users.find(u => u.email === searchQuery);
    if (!foundUser) {
      toast.error("No user found with this email");
      return;
    }

    const isConnected = connections.some(c => 
      (c.user1Id === currentUser.id && c.user2Id === foundUser.id) ||
      (c.user1Id === foundUser.id && c.user2Id === currentUser.id)
    );

    if (isConnected) {
      toast.success("User is already in your contacts");
      return;
    }

    const reqSent = requests.some(r => r.senderId === currentUser.id && r.receiverId === foundUser.id && r.status === 'pending');
    if (reqSent) {
      toast.success("Request already sent to this user");
      return;
    }

    sendRequest(foundUser.id);
    toast.success("Chat request sent!");
    setSearchQuery('');
  };

  return (
    <div className="w-full h-full bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="h-[72px] min-h-[72px] bg-slate-800/80 flex items-center px-4 justify-between border-b border-slate-700/50">
        <div className="flex items-start h-full pt-4">
          {currentUser.profilePhoto ? (
            <img 
              src={currentUser.profilePhoto} 
              alt="Profile" 
              className={`w-10 h-10 rounded-full cursor-pointer transition-colors object-cover ${currentUser.isOnline ? 'ring-2 ring-emerald-500' : ''}`}
              onClick={() => navigate('/settings')}
            />
          ) : (
            <div 
              onClick={() => navigate('/settings')}
              className={`w-10 h-10 rounded-full cursor-pointer flex items-center justify-center bg-indigo-600 text-white font-semibold ${currentUser.isOnline ? 'ring-2 ring-emerald-500' : ''}`}
            >
              RM
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 text-slate-400 h-full pt-4">
          <button className="hover:text-white transition-colors" onClick={() => setShowCreateGroup(true)}>
            <Users size={20} />
          </button>
          <div className="relative cursor-pointer hover:text-white transition-colors" onClick={() => navigate('/settings')}>
            <Bell size={20} />
            {incomingRequests.length > 0 && (
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-slate-800"></div>
            )}
          </div>
          <button className="hover:text-white transition-colors" onClick={() => navigate('/settings')}>
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-3 bg-slate-900 border-b border-slate-800/50">
        <form onSubmit={handleSearch} className="relative flex items-center">
          <div className="absolute left-3 text-slate-500 flex items-center justify-center h-full">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 text-sm text-slate-200 placeholder-slate-500 pl-9 pr-4 py-2.5 rounded-full border border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
          />
        </form>
      </div>

      {/* Tabs */}
      <div className="px-3 py-2 bg-slate-900 flex gap-2">
        <button 
          onClick={() => setTab('chats')}
          className={`flex-1 py-2 px-4 rounded-full text-sm font-medium transition-all duration-200 ${tab === 'chats' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}
        >
          Chats
        </button>
        <button 
          onClick={() => setTab('requests')}
          className={`flex-1 py-2 px-4 rounded-full text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 ${tab === 'requests' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'}`}
        >
          Requests
          {incomingRequests.length > 0 && (
            <span className={`flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full ${tab === 'requests' ? 'bg-white text-indigo-600' : 'bg-rose-500 text-white'}`}>
              {incomingRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* Lists */}
      <div className="flex-1 overflow-y-auto bg-slate-900 z-10 relative">
        {tab === 'chats' && (
          <div>
            {allChats.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-[#8696a0]">
                <MessageSquare size={48} className="mb-4 opacity-50" />
                <p className="text-sm">No chats yet</p>
              </div>
            ) : (
              allChats.map(chat => (
                <div 
                  key={chat.id}
                  onClick={() => setActiveChat(chat.id, chat.type)}
                  className={`h-[72px] flex items-center px-3 cursor-pointer transition-colors ${activeChat === chat.id ? 'bg-slate-800' : 'hover:bg-slate-800/50'}`}
                >
                  <img src={chat.type === 'group' ? chat.group.avatar : chat.otherUser.profilePhoto} alt="User" className="w-[49px] h-[49px] rounded-full mr-3 object-cover" />
                  <div className="flex-1 h-full flex flex-col justify-center border-b border-slate-800 pr-1">
                    <div className="flex justify-between items-center mb-0.5">
                      <span className="text-slate-200 font-medium truncate">{chat.type === 'group' ? chat.group.name : chat.otherUser.fullName}</span>
                      {chat.lastMsg && (
                        <span className={`text-xs ${chat.unreadCount > 0 ? 'text-indigo-400 font-medium' : 'text-slate-500'}`}>
                          {formatDate(chat.lastMsg.createdAt)}
                        </span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <p className={`text-sm truncate pr-2 ${chat.unreadCount > 0 ? 'text-slate-200 font-medium' : 'text-slate-500'}`}>
                        {chat.lastMsg ? (chat.lastMsg.senderId === currentUser.id ? `You: ${chat.lastMsg.content}` : chat.lastMsg.content) : 'Say hello...'}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="bg-indigo-600 text-white text-[10px] min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center font-bold">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'requests' && (
          <div className="p-2 space-y-4">
            {/* Incoming */}
            <div>
              <h4 className="text-xs font-semibold text-indigo-400 uppercase mb-2 px-2">Incoming Requests</h4>
              {incomingRequests.length === 0 && <p className="text-sm text-slate-500 px-2">No incoming requests</p>}
              {incomingRequests.map(req => {
                const sender = users.find(u => u.id === req.senderId);
                return (
                  <div key={req.id} className="bg-slate-800 rounded-xl p-3 mx-1 my-2 flex items-center justify-between border border-slate-700/50">
                    <div className="flex items-center overflow-hidden mr-2">
                      <img src={sender?.profilePhoto} className="w-10 h-10 rounded-full mr-3 shrink-0 object-cover" />
                      <div className="truncate">
                        <p className="text-sm text-slate-200 truncate font-medium">{sender?.fullName}</p>
                        <p className="text-xs text-slate-400 truncate">{sender?.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => acceptRequest(req.id)} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-3 py-1.5 text-sm transition-colors font-medium shadow-sm">Accept</button>
                      <button onClick={() => declineRequest(req.id)} className="border border-rose-500/50 text-rose-500 hover:bg-rose-500/10 rounded-lg px-3 py-1.5 text-sm transition-colors font-medium">Decline</button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Outgoing */}
            <div className="border-t border-slate-800 pt-4 mt-4">
              <h4 className="text-xs font-semibold text-slate-500 uppercase mb-2 px-2">Outgoing Requests</h4>
              {outgoingRequests.length === 0 && <p className="text-sm text-slate-500 px-2">No pending outgoing requests</p>}
              {outgoingRequests.map(req => {
                const receiver = users.find(u => u.id === req.receiverId);
                return (
                  <div key={req.id} className="bg-slate-800/50 rounded-xl p-3 mx-1 my-2 flex items-center justify-between border border-slate-700/30 opacity-80">
                    <div className="flex items-center overflow-hidden mr-2">
                      <img src={receiver?.profilePhoto} className="w-10 h-10 rounded-full mr-3 shrink-0 object-cover" />
                      <div className="truncate">
                        <p className="text-sm text-slate-300 truncate">{receiver?.fullName}</p>
                        <p className="text-[10px] bg-slate-700 text-slate-400 px-2 py-0.5 rounded inline-block mt-0.5">Pending...</p>
                      </div>
                    </div>
                    <button onClick={() => cancelRequest(req.id)} className="text-slate-500 hover:text-rose-400 text-sm px-2 font-medium transition-colors">Cancel</button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showCreateGroup && <CreateGroupModal onClose={() => setShowCreateGroup(false)} />}
    </div>
  );
};

export default Sidebar;
