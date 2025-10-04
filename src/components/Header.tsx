import React from 'react';
import RACLogo from '../assets/rac-logo';

const Header: React.FC = () => {
  return (
    <header className="bg-[#FF4D00]">
      <div className="px-6 md:px-0 lg:px-6 mx-auto sm:max-w-tablet-page lg:max-w-desktop-page flex items-center justify-between w-full h-16 lg:h-[4.5rem]">
        <a 
          href="/quote/registration-search/?referrer=RAC"
          className="flex items-center"
        >
          <RACLogo className="h-10 w-auto" />
        </a>

        <button 
          type="button" 
          id="btnCreateNewQuote" 
          className="bg-white text-[#FF4D00] px-4 py-2 rounded font-medium hover:bg-gray-50 transition-colors"
          onClick={() => window.location.href='/quote?referrer=RAC'}
        >
          Get a new quote
        </button>
      </div>
    </header>
  );
};

export default Header;