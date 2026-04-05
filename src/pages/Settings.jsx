import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { ArrowLeft, User, Shield, Ban, LogOut, Trash2 } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const currentUser = useStore(state => state.currentUser);
  const updateUser = useStore(state => state.updateUser);
  const logout = useStore(state => state.logout);

  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || '',
    bio: currentUser?.bio || '',
    statusMessage: currentUser?.statusMessage || ''
  });

  if (!currentUser) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    updateUser(formData);
    toast.success('Profile updated successfully');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen w-full bg-[#111b21] overflow-hidden text-[#e9edef] font-sans flex-col relative">
      
      {/* Header */}
      <div className="h-[60px] min-h-[60px] bg-[#202c33] flex items-center px-4 gap-4 z-10 sticky top-0 border-b border-[#222d34]">
        <button onClick={() => navigate('/chat')} className="text-[#aebac1] hover:text-white p-2 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-medium">Settings</h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-2xl mx-auto w-full">
        
        {/* Profile Section */}
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative group cursor-pointer mb-4">
            <img src={currentUser.profilePhoto} alt="Profile" className="w-[80px] h-[80px] rounded-full object-cover shadow-lg" />
            <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-xs">CHANGE</span>
            </div>
          </div>
          <h2 className="text-2xl font-normal text-[#e9edef]">{currentUser.fullName}</h2>
          <p className="text-[#8696a0] text-sm mt-1">{currentUser.email}</p>
        </div>

        {/* Edit Profile Form inside a card */}
        <div className="bg-[#202c33] rounded-xl p-4 md:p-6 shadow-md mb-6 space-y-4 border border-[#222d34]">
          <div>
            <label className="block text-[#8696a0] text-xs font-semibold uppercase mb-2 ml-1">Full Name</label>
            <input 
              type="text" 
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full h-[45px] bg-[#2a3942] border-none rounded-lg px-4 text-[#e9edef] focus:ring-1 focus:ring-[#00a884] transition-all outline-none"
            />
          </div>
          <div>
            <label className="block text-[#8696a0] text-xs font-semibold uppercase mb-2 ml-1">Bio</label>
            <input 
              type="text" 
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="w-full h-[45px] bg-[#2a3942] border-none rounded-lg px-4 text-[#e9edef] focus:ring-1 focus:ring-[#00a884] transition-all outline-none"
            />
          </div>
          <div>
            <label className="block text-[#8696a0] text-xs font-semibold uppercase mb-2 ml-1">Status Message</label>
            <select
              name="statusMessage"
              value={formData.statusMessage}
              onChange={handleChange}
              className="w-full h-[45px] bg-[#2a3942] border-none rounded-lg px-4 text-[#e9edef] focus:ring-1 focus:ring-[#00a884] transition-all outline-none cursor-pointer"
            >
              <option value="Available">Available</option>
              <option value="Busy">Busy</option>
              <option value="Away">Away</option>
              <option value="At work">At work</option>
              <option value="Sleeping">Sleeping</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button 
              onClick={handleSave}
              className="bg-[#00a884] hover:bg-[#06cf9c] text-white font-medium px-6 py-2.5 rounded-lg transition-colors"
            >
              Save Profile
            </button>
          </div>
        </div>

        {/* Settings Links */}
        <div className="bg-[#202c33] rounded-xl divide-y divide-[#222d34] border border-[#222d34] overflow-hidden">
          <div className="flex items-center p-4 cursor-pointer hover:bg-[#2a3942] transition-colors">
            <User className="text-[#00a884] mr-4" size={24} />
            <div className="flex-1">
              <p className="text-[#e9edef]">Account Info</p>
            </div>
          </div>
          <div className="flex items-center p-4 cursor-pointer hover:bg-[#2a3942] transition-colors">
            <Shield className="text-[#00a884] mr-4" size={24} />
            <div className="flex-1">
              <p className="text-[#e9edef]">Privacy</p>
            </div>
            {/* Toggle mock */}
            <div className="w-10 h-5 bg-[#00a884] rounded-full relative cursor-pointer">
              <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 right-0.5"></div>
            </div>
          </div>
          <div className="flex items-center p-4 cursor-pointer hover:bg-[#2a3942] transition-colors">
            <Ban className="text-[#00a884] mr-4" size={24} />
            <div className="flex-1">
              <p className="text-[#e9edef]">Blocked Users</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 space-y-4">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center p-3 text-red-500 border border-red-500 hover:bg-red-500/10 rounded-lg transition-colors font-medium"
          >
            <LogOut size={20} className="mr-2" />
            Logout
          </button>
          <button className="w-full flex items-center justify-center p-3 text-[#8696a0] hover:text-red-500 transition-colors text-sm">
            <Trash2 size={16} className="mr-2" />
            Delete my account
          </button>
        </div>

      </div>
    </div>
  );
};

export default Settings;
