import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Calendar, Clock, User, MapPin } from 'lucide-react';
import LoadingPage from '../components/LoadingPage';
import { ClipLoader } from 'react-spinners';

function LoginPolicies() {
  const navigate = useNavigate();
  const { username } = useParams();
  const [formData, setFormData] = useState({
    surname: '',
    day: '',
    month: '',
    year: '',
    postcode: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [userData, setUserData] = useState(null);
  const [targetPolicy, setTargetPolicy] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  useEffect(() => {
    if (username) {
      const fetchPolicyDetails = async () => {
        try {
          const { data: policy, error: policyError } = await supabase
            .from('policies')
            .select('*')
            .eq('username', username)
            .single();

          if (policyError) throw policyError;
          
          if (policy) {
            setTargetPolicy(policy);
          }
        } catch (err) {
          console.error('Error fetching policy:', err);
          setError('Policy not found');
        }
      };

      fetchPolicyDetails();
    }
  }, [username]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setShowSuccessModal(false);
    setIsLoading(true);

    try {
      // If we have a target policy from the URL, validate against that
      if (targetPolicy) {
        if (formData.postcode.toUpperCase() === targetPolicy.postcode.toUpperCase()) {
          // Create session for the user
          const sessionId = crypto.randomUUID();
          
          const { error: updateError } = await supabase
            .from('user_credentials')
            .update({ 
              last_login: new Date().toISOString(),
              session_id: sessionId
            })
            .eq('id', targetPolicy.user_id);

          if (updateError) throw updateError;

          localStorage.setItem('userSession', JSON.stringify({
            id: targetPolicy.user_id,
            username: targetPolicy.username,
            session_id: sessionId
          }));

          setIsDataLoaded(true);
          setTimeout(() => {
            setIsTransitioning(true);
            setTimeout(() => {
              navigate(`/policies/${targetPolicy.username}`);
            }, 700);
          }, 500);
          return;
        }
        
        setError('Invalid postcode. Please check your details.');
        setIsLoading(false);
        return;
      }

      // If no target policy, search by postcode only
      const { data: policies, error: policyError } = await supabase
        .from('policies')
        .select('*')
        .eq('postcode', formData.postcode.toUpperCase());

      if (policyError) {
        console.error('Policy lookup error:', policyError);
        setError('An error occurred while looking up your policy');
        setIsLoading(false);
        return;
      }

      if (!policies || policies.length === 0) {
        setError('No matching policy found. Please check your details.');
        setIsLoading(false);
        return;
      }

      const { data: userData, error: userError } = await supabase
        .from('user_credentials')
        .select('*')
        .eq('id', policies[0].user_id)
        .single();

      if (userError || !userData) {
        console.error('User lookup error:', userError);
        setError('Failed to retrieve user details');
        setIsLoading(false);
        return;
      }

      const sessionId = crypto.randomUUID();

      const { error: updateError } = await supabase
        .from('user_credentials')
        .update({ 
          last_login: new Date().toISOString(),
          session_id: sessionId
        })
        .eq('id', userData.id);

      if (updateError) {
        console.error('Failed to update session:', updateError);
        setError('Failed to create session');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('userSession', JSON.stringify({
        id: userData.id,
        username: userData.username,
        session_id: sessionId
      }));

      setUserData(userData);
      setIsDataLoaded(true);

      setTimeout(() => {
        setIsTransitioning(true);
        setTimeout(() => {
          navigate(`/policies/${userData.username}`);
        }, 700);
      }, 500);

    } catch (err) {
      console.error('Login error:', err);
      setError('An error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen flex flex-col ${isTransitioning ? 'opacity-0' : 'opacity-100'} transition-opacity duration-700`}>
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <h1 className="text-4xl font-normal text-gray-900 text-center">Loading your details</h1>
          
          <img 
            src="/J1bmDmP.png" 
            alt="Loading" 
            className="w-48 h-48 object-contain my-8"
          />
          
          <p className="text-2xl text-gray-700 text-center mb-8">Please wait while we load your details</p>
          
          <ClipLoader color="#FF4D00" size={50} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ fontFamily: 'Segoe UI, system-ui, sans-serif' }}>
      <Header />
      
      <main className="flex-1 flex items-center justify-center p-4 bg-white mt-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-light mb-6 text-center">Retrieve your information</h1>
          
          <div className="bg-[#e8e8e8] rounded-lg p-8">
            <p className="text-gray-600 mb-8">
              To protect your personal data, we need to verify information about you, the driver. Please enter your details below.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                  {success}
                </div>
              )}

              <div>
                <label className="flex items-center text-gray-700 mb-2">
                  <User className="mr-2" size={20} />
                  <span>Surname</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Smith"
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00] bg-white"
                  value={formData.surname}
                  onChange={(e) => setFormData({ ...formData, surname: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="flex items-center text-gray-700 mb-2">
                  <Calendar className="mr-2" size={20} />
                  <span>Date of birth</span>
                </label>
                <div className="flex bg-white rounded-lg border border-[#E2E8F0] overflow-hidden">
                  <input
                    type="text"
                    placeholder="DD"
                    maxLength="2"
                    className="w-1/3 p-3 text-center focus:outline-none focus:ring-0 border-r border-[#E2E8F0]"
                    style={{ borderRightWidth: '2px', height: '48px' }}
                    value={formData.day}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 2);
                      if (value === '' || parseInt(value) <= 31) {
                        setFormData({ ...formData, day: value });
                      }
                    }}
                    onBlur={() => {
                      if (formData.day.length === 1) {
                        setFormData({ ...formData, day: formData.day.padStart(2, '0') });
                      }
                    }}
                    required
                  />
                  <input
                    type="text"
                    placeholder="MM"
                    maxLength="2"
                    className="w-1/3 p-3 text-center focus:outline-none focus:ring-0 border-r border-[#E2E8F0]"
                    style={{ borderRightWidth: '2px', height: '48px' }}
                    value={formData.month}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 2);
                      if (value === '' || parseInt(value) <= 12) {
                        setFormData({ ...formData, month: value });
                      }
                    }}
                    onBlur={() => {
                      if (formData.month.length === 1) {
                        setFormData({ ...formData, month: formData.month.padStart(2, '0') });
                      }
                    }}
                    required
                  />
                  <input
                    type="text"
                    placeholder="YYYY"
                    maxLength="4"
                    className="w-1/3 p-3 text-center focus:outline-none focus:ring-0"
                    style={{ height: '48px' }}
                    value={formData.year}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setFormData({ ...formData, year: value });
                    }}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center text-gray-700 mb-2">
                  <MapPin className="mr-2" size={20} />
                  <span>Home postcode</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. AB1 2CD"
                  className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00] bg-white"
                  value={formData.postcode}
                  onChange={(e) => setFormData({ ...formData, postcode: e.target.value.toUpperCase() })}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#FF4D00] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#E64500] transition-colors"
                disabled={isLoading}
              >
                {isLoading ? 'Retrieving information...' : 'Retrieve information'}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPolicies;