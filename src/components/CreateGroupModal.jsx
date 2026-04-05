import { useState } from 'react';
import useStore from '../store/useStore';
import { X, Search } from 'lucide-react';
import { toast } from 'react-hot-toast';

const CreateGroupModal = ({ onClose }) => {
  const [groupName, setGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);

  const currentUser = useStore(state => state.currentUser);
  const users = useStore(state => state.users);
  const connections = useStore(state => state.connections);
  const createGroup = useStore(state => state.createGroup);

  const myConnections = connections.filter(c => c.user1Id === currentUser.id || c.user2Id === currentUser.id);
  const myContacts = myConnections.map(c => {
    const otherUserId = c.user1Id === currentUser.id ? c.user2Id : c.user1Id;
    return users.find(u => u.id === otherUserId);
  }).filter(Boolean);

  const filteredContacts = myContacts.filter(contact => 
    contact.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    contact.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleUserSelection = (userId) => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter(id => id !== userId));
    } else {
      setSelectedUsers([...selectedUsers, userId]);
    }
  };

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      toast.error("Group name is required");
      return;
    }
    if (selectedUsers.length === 0) {
      toast.error("Select at least one contact to add to the group");
      return;
    }

    createGroup(groupName.trim(), selectedUsers);
    toast.success("Group created successfully!");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-slate-800 rounded-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[80vh]">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-200">Create New Group</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-4 flex flex-col gap-4">
          <div>
            <input 
              type="text" 
              placeholder="Group Name" 
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
            />
          </div>

          <div className="relative">
            <div className="absolute left-3 top-3 text-slate-500">
              <Search size={20} />
            </div>
            <input 
              type="text" 
              placeholder="Search contacts..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {filteredContacts.length === 0 ? (
            <p className="text-center text-slate-500 text-sm py-8">No contacts found</p>
          ) : (
            filteredContacts.map(contact => (
              <div 
                key={contact.id} 
                onClick={() => toggleUserSelection(contact.id)}
                className="flex items-center justify-between p-3 hover:bg-slate-700/50 rounded-xl cursor-pointer transition-colors mb-1"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <img src={contact.profilePhoto} alt={contact.fullName} className="w-10 h-10 rounded-full object-cover shrink-0" />
                  <div className="truncate">
                    <p className="text-slate-200 text-sm font-medium truncate">{contact.fullName}</p>
                    <p className="text-slate-500 text-xs truncate">{contact.email}</p>
                  </div>
                </div>
                <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${selectedUsers.includes(contact.id) ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600'}`}>
                  {selectedUsers.includes(contact.id) && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-4 border-t border-slate-700 bg-slate-800/80 mt-auto">
          <button 
            onClick={handleCreateGroup}
            disabled={selectedUsers.length === 0 || !groupName.trim()}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            Create Group {selectedUsers.length > 0 && `(${selectedUsers.length})`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;