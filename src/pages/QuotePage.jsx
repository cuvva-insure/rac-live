import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';

function QuotePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    registration: '',
    make: '',
    model: '',
    engineCapacity: '',
    yearManufactured: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    address: '',
    mobileNumber: '',
    email: '',
    insuranceDuration: ''
  });

  const engineCapacities = [
    "0.9L", "1.0L", "1.2L", "1.4L", "1.6L", "1.8L", "2.0L", "2.2L", "2.4L", "2.5L", "3.0L"
  ];

  const durations = [
    { value: "1", label: "1 hour" },
    { value: "2", label: "2 hours" },
    { value: "3", label: "3 hours" },
    { value: "4", label: "4 hours" },
    { value: "5", label: "5 hours" },
    { value: "6", label: "6 hours" },
    { value: "12", label: "12 hours" },
    { value: "24", label: "1 day" },
    { value: "48", label: "2 days" },
    { value: "72", label: "3 days" },
    { value: "168", label: "1 week" },
    { value: "336", label: "2 weeks" },
    { value: "720", label: "30 days" }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (step < 4) {
      setStep(step + 1);
    } else {
      // Just redirect to login page instead of creating a policy
      navigate('/login');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Progress Bar */}
      <div className="bg-gray-100 border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="relative pt-2">
            <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-gray-200">
              <div 
                className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-[#FF4D00] transition-all duration-500"
                style={{ width: `${step * 25}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-sm">
              <span className={step >= 1 ? 'text-[#FF4D00] font-medium' : ''}>Vehicle</span>
              <span className={step >= 2 ? 'text-[#FF4D00] font-medium' : ''}>You</span>
              <span className={step >= 3 ? 'text-[#FF4D00] font-medium' : ''}>Cover</span>
              <span className={step >= 4 ? 'text-[#FF4D00] font-medium' : ''}>Summary</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-normal mb-8 text-center">
          {step === 1 && "Let's get a new quote for your vehicle"}
          {step === 2 && "Tell us about yourself"}
          {step === 3 && "Choose your cover duration"}
          {step === 4 && "Quote Summary"}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {step === 1 && (
            <div className="bg-gray-50 p-8 rounded-lg">
              <div className="flex mb-6">
                <div className="w-16 bg-[#FF4D00] text-white flex items-center justify-center rounded-l-lg">
                  <span>GB</span>
                </div>
                <input
                  type="text"
                  name="registration"
                  placeholder="Enter vehicle reg"
                  className="flex-1 p-4 border rounded-r-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                  value={formData.registration.toUpperCase()}
                  onChange={handleChange}
                  required
                />
              </div>
              {formData.registration && (
                <div className="space-y-4">
                  <input
                    type="text"
                    name="make"
                    placeholder="Make"
                    className="w-full p-4 border rounded-lg"
                    value={formData.make}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="text"
                    name="model"
                    placeholder="Model"
                    className="w-full p-4 border rounded-lg"
                    value={formData.model}
                    onChange={handleChange}
                    required
                  />
                  <select
                    name="engineCapacity"
                    className="w-full p-4 border rounded-lg"
                    value={formData.engineCapacity}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Engine Capacity</option>
                    {engineCapacities.map(capacity => (
                      <option key={capacity} value={capacity}>{capacity}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    name="yearManufactured"
                    placeholder="Year Manufactured"
                    className="w-full p-4 border rounded-lg"
                    value={formData.yearManufactured}
                    onChange={handleChange}
                    min="1900"
                    max={new Date().getFullYear()}
                    required
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                className="w-full p-4 border rounded-lg"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                className="w-full p-4 border rounded-lg"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
              <input
                type="date"
                name="dateOfBirth"
                className="w-full p-4 border rounded-lg"
                value={formData.dateOfBirth}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="address"
                placeholder="Residential Address"
                className="w-full p-4 border rounded-lg"
                value={formData.address}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="mobileNumber"
                placeholder="Mobile Number"
                className="w-full p-4 border rounded-lg"
                value={formData.mobileNumber}
                onChange={handleChange}
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email Address"
                className="w-full p-4 border rounded-lg"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <select
                name="insuranceDuration"
                className="w-full p-4 border rounded-lg"
                value={formData.insuranceDuration}
                onChange={handleChange}
                required
              >
                <option value="">Select Duration</option>
                {durations.map(duration => (
                  <option key={duration.value} value={duration.value}>
                    {duration.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {step === 4 && (
            <div className="bg-gray-50 p-8 rounded-lg space-y-4">
              <h2 className="text-xl font-medium mb-4">Quote Summary</h2>
              <div className="space-y-2">
                <p><strong>Vehicle:</strong> {formData.make} {formData.model}</p>
                <p><strong>Registration:</strong> {formData.registration}</p>
                <p><strong>Duration:</strong> {durations.find(d => d.value === formData.insuranceDuration)?.label}</p>
                <p className="text-sm text-gray-600 mt-4">
                  To proceed with this quote, please contact our customer service or visit one of our branches.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-[#FF4D00] text-white py-4 px-6 rounded-lg hover:bg-[#E64500] transition-colors"
          >
            {step === 4 ? 'Finish' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default QuotePage;