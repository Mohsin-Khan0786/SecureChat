import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { generateId, getAvatarUrl } from '../utils/helpers';
import { MessageSquare } from 'lucide-react';

const Signup = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const navigate = useNavigate();
  const signup = useStore(state => state.signup);
  const users = useStore(state => state.users);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { fullName, email, password, confirmPassword } = formData;

    if (!fullName || !email || !password || !confirmPassword) {
      return toast.error('Please fill in all fields');
    }
    
    if (password.length < 8) {
      return toast.error('Password must be at least 8 characters');
    }

    if (password !== confirmPassword) {
      return toast.error('Passwords do not match');
    }

    const emailExists = users.some(u => u.email === email);
    if (emailExists) {
      return toast.error('Email already registered');
    }

    const newUser = {
      id: generateId(),
      fullName,
      email,
      password, // In a real app, hash this
      profilePhoto: `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName)}&background=202c33&color=00a884`,
      bio: "Hey there! I am using SecureChat.",
      statusMessage: "Available",
      lastSeen: new Date().toISOString(),
      isOnline: true,
      createdAt: new Date().toISOString()
    };

    signup(newUser);
    toast.success('Account created successfully!');
    navigate('/chat');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#111b21] p-4 font-sans">
      <div className="w-full max-w-md bg-[#202c33] p-8 rounded-2xl shadow-xl flex flex-col items-center">
        <div className="text-center mb-8 flex flex-col items-center w-full">
          <MessageSquare className="text-[#00a884] mb-4" size={48} />
          <h1 className="text-2xl font-bold text-[#e9edef] mb-1">SecureChat</h1>
          <p className="text-[#8696a0] text-sm">Create an account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 w-full">
          <div>
            <input 
              type="text" 
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full h-11 bg-[#2a3942] border-none text-[#e9edef] placeholder-[#8696a0] rounded-lg px-4 focus:ring-1 focus:ring-[#00a884] transition-all outline-none"
              placeholder="Full Name"
            />
          </div>
          <div>
            <input 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full h-11 bg-[#2a3942] border-none text-[#e9edef] placeholder-[#8696a0] rounded-lg px-4 focus:ring-1 focus:ring-[#00a884] transition-all outline-none"
              placeholder="Email address"
            />
          </div>
          <div>
            <input 
              type="password" 
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full h-11 bg-[#2a3942] border-none text-[#e9edef] placeholder-[#8696a0] rounded-lg px-4 focus:ring-1 focus:ring-[#00a884] transition-all outline-none"
              placeholder="Create password (min 8 chars)"
            />
          </div>
          <div>
            <input 
              type="password" 
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full h-11 bg-[#2a3942] border-none text-[#e9edef] placeholder-[#8696a0] rounded-lg px-4 focus:ring-1 focus:ring-[#00a884] transition-all outline-none"
              placeholder="Confirm password"
            />
          </div>

          <button 
            type="submit" 
            className="w-full h-11 bg-[#00a884] hover:bg-[#06cf9c] text-white font-medium rounded-lg transition-colors mt-6"
          >
            Sign Up
          </button>
        </form>

        <p className="text-center text-[#8696a0] mt-6 text-sm">
          Already have an account? <Link to="/login" className="text-[#00a884] hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
