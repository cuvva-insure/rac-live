import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1A1A1A]">
      <div className="text-center py-8 px-4">
        <div className="flex flex-col md:flex-row justify-center items-center space-y-4 md:space-y-0 md:space-x-6 mb-8">
          <a 
            href="https://www.rac.co.uk/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-white hover:text-gray-300 transition-colors flex items-center"
          >
            <span>Go to www.rac.co.uk</span>
            <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          
          <a 
            href="https://diprodsiteresources.blob.core.windows.net/resources/DocumentStore/Underwriter_Aviva/ProductName_Dayinsure.App.RetailQuote/BrandId_1/DocumentType_4/2024-24-11--00-00-00/Dayinsure TOBA v4.9.3 01102024.pdf" 
            className="text-white hover:text-gray-300 transition-colors"
            download
          >
            Terms of Business
          </a>
          
          <a 
            href="https://diprodsiteresources.blob.core.windows.net/resources/DocumentStore/Underwriter_Aviva/ProductName_Dayinsure.App.RetailQuote/BrandId_3/DocumentType_19/2024-10-24--00-00-00/RAC Privacy Policy v2.1 16.10.2024.pdf" 
            className="text-white hover:text-gray-300 transition-colors"
            download
          >
            Privacy Policy
          </a>
          
          <a 
            href="https://www.dayinsure.com/cookie-policy/" 
            className="text-white hover:text-gray-300 transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            Cookie Policy
          </a>
        </div>
        
        <p className="text-xs text-gray-400 max-w-4xl mx-auto">
          RAC Financial Services Limited act as an introducer to Dayinsure.com Ltd for RAC Day Insurance. RAC Financial Services Limited is registered in England No. 5171817. Registered Office: RAC House, Brockhurst Crescent, Walsall WS5 4AW. RAC Day Car Insurance is arranged and administered by Dayinsure.com Ltd, which is registered in England no. 04996289, registered office: Mara House, Tarporley Business Centre, Nantwich Road, Tarporley, Cheshire CW6 9UY. Both companies are authorised and regulated by the Financial Conduct Authority. RAC Day Insurance is underwritten by Aviva Insurance Limited. Registered in Scotland, No 2116. Registered Office: Pitheavlis, Perth PH2 0NH. Aviva Insurance Limited are authorised by the Prudential Regulation Authority and regulated by the Financial Conduct Authority and the Prudential Regulation Authority.
        </p>
      </div>
    </footer>
  );
};

export default Footer;