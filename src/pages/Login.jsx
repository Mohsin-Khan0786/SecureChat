import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import useStore from '../store/useStore';
import { MessageSquare } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  
  const navigate = useNavigate();
  const login = useStore(state => state.login);
  const users = useStore(state => state.users);
  const currentUser = useStore(state => state.currentUser);

  useEffect(() => {
    if (currentUser) {
      navigate('/chat');
    }
  }, [currentUser, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { email, password } = formData;

    if (!email || !password) {
      return toast.error('Please fill in all fields');
    }

    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      return toast.error('Invalid email or password');
    }

    login(user);
    toast.success('Logged in successfully!');
    navigate('/chat');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#111b21] p-4 font-sans">
      <div className="w-full max-w-md bg-[#202c33] p-8 rounded-2xl shadow-xl flex flex-col items-center">
        <div className="text-center mb-8 flex flex-col items-center w-full">
          <MessageSquare className="text-[#00a884] mb-4" size={48} />
          <h1 className="text-2xl font-bold text-[#e9edef] mb-1">SecureChat</h1>
          <p className="text-[#8696a0] text-sm">Login to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 w-full">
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
              placeholder="Password"
            />
          </div>

          <button 
            type="submit" 
            className="w-full h-11 bg-[#00a884] hover:bg-[#06cf9c] text-white font-medium rounded-lg transition-colors mt-6"
          >
            Login
          </button>
        </form>

        <p className="text-center text-[#8696a0] mt-6 text-sm">
          Don't have an account? <Link to="/signup" className="text-[#00a884] hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
