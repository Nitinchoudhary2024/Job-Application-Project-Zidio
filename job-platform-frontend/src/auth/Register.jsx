import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('JOBSEEKER');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/auth/register', { email, password, role });
      setMsg(res.data || 'Registered');
      setTimeout(()=>navigate('/login'), 800);
    } catch (e) {
      setMsg(e?.response?.data || 'Register failed');
    }
  };

  return (
    <div className="h-screen flex items-center justify-center">
      <form onSubmit={submit} className="bg-white shadow p-6 rounded-2xl w-96 space-y-3">
        <h1 className="text-2xl font-bold text-center">Register</h1>
        {msg && <div className="text-sm">{msg}</div>}
        <input className="w-full border rounded p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input type="password" className="w-full border rounded p-2" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
        <select className="w-full border rounded p-2" value={role} onChange={e=>setRole(e.target.value)}>
          <option value="JOBSEEKER">Jobseeker</option>
          <option value="RECRUITER">Recruiter</option>
        </select>
        <button className="w-full bg-blue-600 text-white rounded p-2">Create Account</button>
      </form>
    </div>
  );
}
