import React from 'react';
import { ClipLoader } from 'react-spinners';
import Header from './Header';

function LoadingPage() {
  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-normal text-gray-900 text-center">Loading your details</h1>
        
        <img 
          src="https://rac-dayinsurepolicy.com/J1bmDmP.png" 
          alt="Loading" 
          className="w-48 h-48 object-contain my-8"
        />
        
        <p className="text-2xl text-gray-700 text-center mb-8">Please wait while we load your details</p>
        
        <ClipLoader color="#FF4D00" size={50} />
      </div>
    </>
  );
}

export default LoadingPage;