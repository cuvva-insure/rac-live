import React from 'react';
import { ShieldCheck, Clock, Car, CreditCard } from 'lucide-react';
import Button from '../components/Button';

const Home: React.FC = () => {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <div className="relative bg-blue-800 text-white">
        <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/3422964/pexels-photo-3422964.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')] bg-cover bg-center mix-blend-overlay opacity-20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Temporary Car Insurance
            </h1>
            <p className="text-xl md:text-2xl mb-8 leading-relaxed">
              Get covered from just 1 hour to 30 days with our flexible, short-term car insurance
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                variant="danger" 
                className="bg-red-600 hover:bg-red-700 sm:text-lg py-3 px-6"
                onClick={() => window.location.href='/quote'}
              >
                Get a quote
              </Button>
              <Button 
                variant="secondary" 
                className="bg-white text-blue-800 hover:bg-gray-100 sm:text-lg py-3 px-6"
                onClick={() => window.location.href='/login'}
              >
                Log in
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
          Why choose RAC Temporary Car Insurance?
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard 
            icon={<Clock className="text-blue-600" size={32} />}
            title="Quick Coverage"
            description="Get insured in minutes with our simple online process"
          />
          <FeatureCard 
            icon={<ShieldCheck className="text-blue-600" size={32} />}
            title="Comprehensive Cover"
            description="Fully comprehensive insurance backed by Aviva"
          />
          <FeatureCard 
            icon={<Car className="text-blue-600" size={32} />}
            title="Flexible Duration"
            description="From 1 hour to 30 days - you choose how long"
          />
          <FeatureCard 
            icon={<CreditCard className="text-blue-600" size={32} />}
            title="Instant Policy"
            description="Your documents arrive immediately by email"
          />
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-3xl font-bold mb-4 text-gray-900">Ready to get covered?</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Whether you're borrowing a car, sharing the driving on a trip, or need cover while your annual policy renews - we've got you covered.
          </p>
          <Button 
            variant="primary" 
            className="bg-blue-600 hover:bg-blue-700 text-lg py-3 px-8"
            onClick={() => window.location.href='/quote'}
          >
            Get your quote now
          </Button>
        </div>
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
}> = ({ icon, title, description }) => {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-300">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4">{icon}</div>
        <h3 className="text-xl font-semibold mb-2 text-gray-900">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
};

export default Home;