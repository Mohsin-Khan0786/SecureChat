import { useEffect } from 'react';
import useStore from '../store/useStore';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

const Chat = () => {
  const syncData = useStore(state => state.syncData);
  const activeChat = useStore(state => state.activeChat);
  const activeChatType = useStore(state => state.activeChatType);
  const connections = useStore(state => state.connections);
  const groups = useStore(state => state.groups);
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);

  useEffect(() => {
    // Poll for updates (simulate realtime)
    const interval = setInterval(() => {
      syncData();
    }, 1500);
    return () => clearInterval(interval);
  }, [syncData]);

  let activeChatUser = null;
  let activeGroup = null;

  if (activeChat) {
    if (activeChatType === 'group') {
      activeGroup = groups.find(g => g.id === activeChat);
    } else {
      const conn = connections.find(c => c.id === activeChat);
      if (conn) {
        const otherUserId = conn.user1Id === currentUser.id ? conn.user2Id : conn.user1Id;
        activeChatUser = users.find(u => u.id === otherUserId);
      }
    }
  }

  return (
    <div className="flex h-screen w-full bg-slate-900 overflow-hidden text-slate-200">
      <div className={`w-full md:w-80 md:min-w-[20rem] h-full flex flex-col border-r border-slate-700/50 ${activeChat ? 'hidden md:flex' : 'flex'}`}>
        <Sidebar />
      </div>

      <div className={`flex-1 h-full bg-slate-800/50 flex flex-col relative ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
        {activeChat && (activeChatUser || activeGroup) ? (
          <ChatWindow chatUser={activeChatUser} activeGroup={activeGroup} connectionId={activeChat} type={activeChatType} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 relative bg-slate-900/50">
            <div className="w-32 h-32 bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-lg border border-slate-700/50">
              <svg viewBox="0 0 100 100" className="w-16 h-16 text-indigo-500 opacity-80" fill="currentColor">
                 <path d="M50,10C27.9,10,10,27.9,10,50c0,8.7,2.8,16.8,7.5,23.3L12.9,90l17.2-4.5c6.2,4.2,13.8,6.6,21.9,6.6c22.1,0,40-17.9,40-40 S72.1,10,50,10z M68,64c-0.8,2.3-4.5,4.3-6.5,4.5c-1.9,0.2-4.1,0.6-11.6-2.5c-9-3.7-14.8-12.8-15.3-13.4C34.1,51.9,30,46.4,30,41 c0-5.4,2.8-8,3.8-9.2c1-1.1,2.1-1.4,2.9-1.4c0.8,0,1.5,0,2.1,0.1c0.8,0,1.9-0.3,2.9,2.1c1,2.5,3.5,8.5,3.8,9.2 c0.3,0.6,0.5,1.4,0.1,2.2c-0.4,0.8-0.6,1.4-1.3,2.1c-0.6,0.6-1.3,1.4-1.8,1.8c-0.6,0.6-1.3,1.3-0.5,2.6 C42.2,52,44.7,54.4,47,56.5c3,2.7,5.5,3.6,6.9,4.2c1.4,0.6,2.2,0.5,3.1-0.5c0.8-1,3.5-4.1,4.5-5.5c0.9-1.4,1.8-1.2,3.1-0.7 C65.9,54.5,73,58,73.4,58.8C73.8,59.6,73,61,68,64z"/>
              </svg>
            </div>
            <h2 className="text-3xl font-light text-slate-200 mt-2 tracking-wide">SecureChat</h2>
            <p className="text-slate-400 text-sm mt-3 max-w-xs text-center leading-relaxed">
              Search a user by email to start chatting or create a group. <br/>
              Messages are securely saved locally.
            </p>
            <div className="absolute bottom-10 flex items-center gap-2 text-slate-500 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500/80"></span>
              End-to-end encrypted
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
