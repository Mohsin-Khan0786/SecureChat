import { useState, useEffect, useRef } from 'react';
import useStore from '../store/useStore';
import { Search, MoreVertical, Paperclip, Smile, Send, Check, CheckCheck, ArrowLeft, Image as ImageIcon, FileText, X } from 'lucide-react';
import { formatTime } from '../utils/helpers';
import { toast } from 'react-hot-toast';

const ChatWindow = ({ chatUser, activeGroup, connectionId, type }) => {
  const currentUser = useStore(state => state.currentUser);
  const messages = useStore(state => state.messages);
  const users = useStore(state => state.users);
  const sendMessage = useStore(state => state.sendMessage);
  const sendGroupMessage = useStore(state => state.sendGroupMessage);
  const markMessagesAsSeen = useStore(state => state.markMessagesAsSeen);
  const setActiveChat = useStore(state => state.setActiveChat);
  
  const [content, setContent] = useState('');
  const [attachment, setAttachment] = useState(null);
  const endRef = useRef(null);
  const fileInputRef = useRef(null);

  const isGroup = type === 'group';

  const chatMessages = isGroup 
    ? messages.filter(m => m.groupId === connectionId)
    : messages.filter(m => m.connectionId === connectionId);

  chatMessages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  useEffect(() => {
    if (!isGroup) {
      markMessagesAsSeen(connectionId);
    }
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, connectionId, markMessagesAsSeen, isGroup]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!content.trim() && !attachment) return;
    
    let msgType = "text";
    let fileData = null;
    let finalContent = content;

    if (attachment) {
      msgType = attachment.type.startsWith('image/') ? 'image' : 'file';
      fileData = {
        url: attachment.data,
        name: attachment.file.name,
        size: attachment.file.size
      };
      if (!finalContent) {
        finalContent = attachment.file.name;
      }
    }

    if (isGroup) {
      sendGroupMessage(connectionId, finalContent, msgType, fileData);
    } else {
      sendMessage(connectionId, chatUser.id, finalContent, msgType, fileData);
    }
    
    setContent('');
    setAttachment(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (1.5MB for localStorage)
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error("File size should not exceed 1.5MB due to local storage limits");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachment({
        file,
        data: event.target.result,
        type: file.type
      });
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // reset input
  };

  const getSender = (senderId) => {
    return users.find(u => u.id === senderId);
  };

  const renderMessageContent = (msg) => {
    if (msg.type === 'image') {
      return (
        <div className="flex flex-col gap-2">
          <img src={msg.fileData.url} alt="attachment" className="rounded-lg max-w-[200px] sm:max-w-[250px] object-cover cursor-pointer hover:opacity-90 transition-opacity" />
          {msg.content !== msg.fileData.name && <p className="text-[14.5px] leading-relaxed break-words">{msg.content}</p>}
        </div>
      );
    }
    
    if (msg.type === 'file') {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
            <div className="p-2 bg-indigo-500/20 rounded text-indigo-400">
              <FileText size={20} />
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-200 truncate">{msg.fileData.name}</p>
              <p className="text-xs text-slate-400">{(msg.fileData.size / 1024).toFixed(1)} KB</p>
            </div>
            <a href={msg.fileData.url} download={msg.fileData.name} className="text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer p-1">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            </a>
          </div>
          {msg.content !== msg.fileData.name && <p className="text-[14.5px] leading-relaxed break-words">{msg.content}</p>}
        </div>
      );
    }

    return <p className="text-[14.5px] leading-relaxed break-words pr-12">{msg.content}</p>;
  };

  return (
    <div className="flex-1 flex flex-col h-full relative bg-slate-900">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
      
      {/* Header */}
      <div className="h-[72px] min-h-[72px] bg-slate-800/80 flex items-center px-4 justify-between z-10 w-full border-b border-slate-700/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <button className="md:hidden text-slate-400 mr-1" onClick={() => setActiveChat(null)}>
            <ArrowLeft size={20} />
          </button>
          <img src={isGroup ? activeGroup.avatar : (chatUser?.profilePhoto || 'https://via.placeholder.com/40')} alt="avatar" className="w-10 h-10 rounded-full cursor-pointer object-cover" />
          <div className="flex flex-col cursor-pointer">
            <span className="text-slate-200 font-medium leading-tight">{isGroup ? activeGroup.name : chatUser?.fullName}</span>
            <span className="text-xs text-slate-400 leading-tight">
              {isGroup ? `${activeGroup.members.length} members` : (chatUser?.isOnline ? 'online' : 'offline')}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-6 text-slate-400">
          <Search size={20} className="cursor-pointer hover:text-white transition-colors" />
          <MoreVertical size={20} className="cursor-pointer hover:text-white transition-colors" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-[10px] md:px-[60px] py-[20px] space-y-[12px] z-10 flex flex-col">
        {/* Date chip (mocked for today) */}
        <div className="flex justify-center mb-4">
          <div className="bg-slate-800 border border-slate-700/50 text-slate-400 text-xs px-3 py-1.5 rounded-full shadow-sm uppercase font-medium">
            Today
          </div>
        </div>

        {chatMessages.map((msg, index) => {
          const isMine = msg.senderId === currentUser.id;
          const sender = isGroup && !isMine ? getSender(msg.senderId) : null;
          
          return (
            <div key={msg.id} className={`flex flex-col max-w-[85%] md:max-w-[70%] ${isMine ? 'self-end items-end' : 'self-start items-start'}`}>
              {sender && (
                <span className="text-xs text-indigo-400 font-medium mb-1 ml-2">{sender.fullName}</span>
              )}
              <div className={`p-2 px-3 shadow-md relative group ${isMine ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm' : 'bg-slate-700 text-slate-200 rounded-2xl rounded-tl-sm'}`}>
                
                {renderMessageContent(msg)}

                <div className={`flex items-center justify-end gap-1 mt-1 ${msg.type !== 'text' ? 'absolute right-2 bottom-1.5 bg-black/30 rounded px-1' : 'absolute right-2 bottom-1.5'}`}>
                  <span className={`text-[10px] ${isMine ? 'text-indigo-200' : 'text-slate-400'} ${msg.type !== 'text' ? 'text-white' : ''}`}>{formatTime(msg.createdAt)}</span>
                  {isMine && !isGroup && (
                    <span className={msg.type !== 'text' ? 'text-white' : 'text-indigo-200'}>
                      {msg.isSeen ? <CheckCheck size={14} className={msg.type !== 'text' ? 'text-white' : 'text-emerald-400'} /> : <Check size={14} />}
                    </span>
                  )}
                  {isMine && isGroup && (
                     <span className={msg.type !== 'text' ? 'text-white' : 'text-indigo-200'}>
                        <Check size={14} />
                     </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      {/* Attachment Preview Overlay */}
      {attachment && (
        <div className="absolute bottom-[72px] left-0 right-0 bg-slate-800 border-t border-slate-700 p-4 z-20 shadow-lg flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            {attachment.type.startsWith('image/') ? (
              <img src={attachment.data} alt="preview" className="w-12 h-12 rounded object-cover border border-slate-600" />
            ) : (
              <div className="w-12 h-12 rounded bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
                <FileText size={24} />
              </div>
            )}
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-slate-200 truncate">{attachment.file.name}</p>
              <p className="text-xs text-slate-400">{(attachment.file.size / 1024).toFixed(1)} KB</p>
            </div>
          </div>
          <button onClick={() => setAttachment(null)} className="p-2 text-slate-400 hover:text-white bg-slate-700 rounded-full transition-colors">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Input */}
      <div className="h-[72px] min-h-[72px] bg-slate-800/80 flex items-center px-4 gap-4 z-10 w-full border-t border-slate-700/50 backdrop-blur-sm relative">
        <div className="flex items-center gap-4 text-slate-400">
          <Smile size={24} className="cursor-pointer hover:text-white transition-colors" />
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
          />
          <button onClick={() => fileInputRef.current?.click()} className="hover:text-white transition-colors">
            <Paperclip size={22} className="cursor-pointer" />
          </button>
        </div>
        <form onSubmit={handleSend} className="flex-1 flex items-center h-[44px]">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-full bg-slate-700 rounded-full px-5 text-[15px] text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all border border-transparent"
            placeholder={attachment ? "Add a caption..." : "Type a message..."}
          />
        </form>
        <button 
          onClick={handleSend} 
          disabled={!content.trim() && !attachment}
          className="text-indigo-500 hover:text-indigo-400 transition-colors p-2 rounded-full hover:bg-slate-700/50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={24} className="fill-current opacity-90" />
        </button>
      </div>
    </div>
  );
};

export default ChatWindow;
