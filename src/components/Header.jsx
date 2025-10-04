import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogoClick = () => {
    const adminSession = localStorage.getItem('adminSession');
    const userSession = localStorage.getItem('userSession');
    const currentPath = window.location.pathname;
    
    const isAdminPage = currentPath.startsWith('/admin');
    
    if (isAdminPage && adminSession) {
      const { username } = JSON.parse(adminSession);
      navigate(`/admin/dashboard/${username}`);
    } else if (userSession) {
      const { username } = JSON.parse(userSession);
      navigate(`/dashboard/${username}`);
    } else {
      navigate(isAdminPage ? '/admin/login' : '/login');
    }
  };

  return (
    <header className="bg-[#FF4D00] text-white py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
        <img 
          src="/v9I8dFj.png" 
          alt="Logo" 
          className="h-8 cursor-pointer" 
          onClick={handleLogoClick}
        />
      </div>
    </header>
  );
};

export default Header;