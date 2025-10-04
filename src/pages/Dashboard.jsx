import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

function Dashboard() {
  const navigate = useNavigate();
  const { username } = useParams();
  const [showManageAccount, setShowManageAccount] = useState(false);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      const userSession = localStorage.getItem('userSession');
      if (!userSession) {
        navigate('/login');
        return;
      }
      
      const parsedUser = JSON.parse(userSession);
      if (parsedUser.username !== username) {
        navigate('/login');
        return;
      }
      
      if (!parsedUser.account_creation_date) {
        const startDate = new Date(2025, 0, 1);
        const endDate = new Date(2025, 3, 30);
        const randomTimestamp = startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime());
        const randomDate = new Date(randomTimestamp);
        
        parsedUser.account_creation_date = randomDate.toISOString();
        
        localStorage.setItem('userSession', JSON.stringify(parsedUser));
      }
      
      if (!parsedUser.email || !parsedUser.mobile) {
        try {
          const { data: policyData, error } = await supabase
            .from('policies')
            .select('driver_email, driver_mobile')
            .eq('user_id', parsedUser.id)
            .single();
            
          if (!error && policyData) {
            parsedUser.email = policyData.driver_email || parsedUser.email;
            parsedUser.mobile = policyData.driver_mobile || parsedUser.mobile;
            
            localStorage.setItem('userSession', JSON.stringify(parsedUser));
          }
        } catch (error) {
          console.error("Error fetching policy data:", error);
        }
      }
      
      setUserData(parsedUser);
    };
    
    fetchUserData();
  }, [navigate, username]);

  const handleManageAccount = () => {
    setShowManageAccount(true);
  };

  const handleGetQuote = () => {
    window.location.href = "https://retail.dayinsure.com/quote/registration-search?referrer=rac";
  };

  const formatCreationDate = (dateString) => {
    if (!dateString) return "NOT AVAILABLE";
    
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).toUpperCase();
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-normal text-center mb-12">Hi. How can we help you today?</h1>

          {showManageAccount ? (
            <div className="bg-white rounded-lg shadow-md p-8 max-w-2xl mx-auto">
              <h2 className="text-2xl font-normal mb-6 text-center">Your Account Details</h2>
              
              {userData && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Name</h3>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="font-medium">{userData.username?.toUpperCase()}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Email Address</h3>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="font-medium">{userData.email?.toUpperCase() || "NOT PROVIDED"}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Mobile Number</h3>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="font-medium">{userData.mobile?.toUpperCase() || "NOT PROVIDED"}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Account Type</h3>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="font-medium">{userData.account_type?.toUpperCase() || "CLIENT"}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Account Created</h3>
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="font-medium">
                        {formatCreationDate(userData.account_creation_date)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-8 flex justify-center">
                <button
                  onClick={() => setShowManageAccount(false)}
                  className="bg-[#FF4D00] text-white px-6 py-2 rounded hover:bg-[#E64500] transition-colors"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                <QuickActionCard
                  title="Get a new quote"
                  image="/WUN6BCH.png"
                  onClick={handleGetQuote}
                  imageSize="w-32 h-32"
                />
                <QuickActionCard
                  title="Manage policies"
                  image="/Qs2iy3d.png"
                  onClick={() => navigate(`/policies/${username}`)}
                  imageSize="w-32 h-32"
                />
                <QuickActionCard
                  title="Get help"
                  image="/mODdds3.png"
                  onClick={() => window.location.href = "https://www.rac.co.uk/help"}
                  imageSize="w-32 h-32"
                />
                <QuickActionCard
                  title="Manage account"
                  image="/J1bmDmP.png"
                  onClick={handleManageAccount}
                  imageSize="w-32 h-32"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <InfoSection title="Last quote" message="No previous quotes." />
                
                <div>
                  <h2 className="text-2xl font-normal mb-4">Active Policy</h2>
                  <div className="bg-white rounded-lg p-6 shadow-sm">
                    <button
                      onClick={() => navigate(`/policies/${username}`)}
                      className="w-full bg-[#FF4D00] text-white py-2 rounded hover:bg-[#E64500] transition-colors"
                    >
                      Go to Policies
                    </button>
                  </div>
                </div>
                
                <InfoSection title="Vehicles" message="No vehicle information." />
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

function QuickActionCard({ title, image, onClick, imageSize }) {
  return (
    <button onClick={onClick} className="block w-full bg-white rounded-lg p-6 hover:bg-gray-100 transition-colors shadow-sm">
      <div className="flex flex-col items-center">
        <img src={image} alt={title} className={`${imageSize} object-contain mb-4`} />
        <div className="flex items-center">
          <span className="text-lg font-medium">{title}</span>
          <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </button>
  );
}

function InfoSection({ title, message }) {
  return (
    <div>
      <h2 className="text-2xl font-normal mb-4">{title}</h2>
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );
}

export default Dashboard;