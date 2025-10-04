import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

function LoginPage() {
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const { data, error } = await supabase
        .from('user_credentials')
        .select()
        .eq('username', credentials.username.toLowerCase())
        .eq('password', credentials.password)
        .single();

      if (error || !data) {
        setError('Invalid credentials');
        return;
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setError('Your account has expired');
        return;
      }

      // Generate session ID
      const sessionId = crypto.randomUUID();

      // Update last login and session
      const { error: updateError } = await supabase
        .from('user_credentials')
        .update({ 
          last_login: new Date().toISOString(),
          session_id: sessionId
        })
        .eq('id', data.id);

      if (updateError) {
        console.error('Failed to update session:', updateError);
        setError('Failed to create session');
        return;
      }

      localStorage.setItem('userSession', JSON.stringify({
        id: data.id,
        username: data.username,
        session_id: sessionId
      }));

      navigate(`/dashboard/${data.username}`);
    } catch (err) {
      console.error('Login error:', err);
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
      <img src="/Q3m6Npk.png" alt="Logo" className="mb-8 w-32" />
      
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
        
        <div>
          <input
            type="text"
            placeholder="Username"
            className="w-full px-4 py-3 rounded-lg border border-[#FF4D00] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FF4D00] focus:ring-1 focus:ring-[#FF4D00] transition-colors"
            value={credentials.username}
            onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
          />
        </div>
        
        <div>
          <input
            type="password"
            placeholder="Password"
            className="w-full px-4 py-3 rounded-lg border border-[#FF4D00] text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#FF4D00] focus:ring-1 focus:ring-[#FF4D00] transition-colors"
            value={credentials.password}
            onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
          />
        </div>

        <button
          type="submit"
          className="w-full py-3 px-4 bg-[#FF4D00] text-white rounded-lg font-medium hover:bg-[#E64500] transition-colors"
        >
          Sign in
        </button>
      </form>
    </div>
  );
}

export default LoginPage;