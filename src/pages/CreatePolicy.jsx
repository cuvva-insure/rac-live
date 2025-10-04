import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { ClipLoader } from 'react-spinners';
import Header from '../components/Header';
import { supabase } from '../lib/supabase';
import { Trash2 } from 'lucide-react';

function CreatePolicy() {
  const { username } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dobDay: '',
    dobMonth: '',
    dobYear: '',
    drivingLicense: '',
    occupation: '',
    address_line_1: '',
    address_line_2: '',
    city: '',
    postcode: '',
    mobile: '',
    email: '',
    registration: '',
    make: '',
    model: '',
    yearManufactured: '',
    policyAmount: '',
    insuranceStart: '',
    insuranceStartTime: '',
    insuranceEnd: '',
    insuranceEndTime: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedDetails, setSavedDetails] = useState([]);
  const [selectedSavedDetail, setSelectedSavedDetail] = useState('');
  const [isResend, setIsResend] = useState(false);
  const [oldPolicyId, setOldPolicyId] = useState(null);
  const [useAlternateTemplate, setUseAlternateTemplate] = useState(false);

  const handleDeleteSavedDetail = async (id) => {
    try {
      const { error } = await supabase
        .from('saved_policy_details')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setSavedDetails(prevDetails => prevDetails.filter(detail => detail.id !== id));
      setSuccess('Saved details deleted successfully');
    } catch (err) {
      setError('Failed to delete saved details');
      console.error('Delete saved details error:', err);
    }
  };

  useEffect(() => {
    const fetchSavedDetails = async () => {
      const adminSession = localStorage.getItem('adminSession');
      if (!adminSession) return;

      const { id } = JSON.parse(adminSession);
      const { data, error } = await supabase
        .from('saved_policy_details')
        .select('*')
        .eq('admin_id', id)
        .order('saved_at', { ascending: false });

      if (!error && data) {
        setSavedDetails(data);
      }
    };

    fetchSavedDetails();

    if (location.state?.policyData) {
      const policy = location.state.policyData;
      setIsResend(location.state.isResend || false);
      setOldPolicyId(policy.id);
      
      const [firstName, ...lastNameParts] = policy.driver_name.split(' ');
      const lastName = lastNameParts.join(' ');
      
      const dob = new Date(policy.driver_dob);
      
      setFormData({
        firstName,
        lastName,
        dobDay: dob.getDate().toString().padStart(2, '0'),
        dobMonth: (dob.getMonth() + 1).toString().padStart(2, '0'),
        dobYear: dob.getFullYear().toString(),
        drivingLicense: policy.driver_license,
        occupation: policy.occupation || '',
        address_line_1: policy.address_line_1 || '',
        address_line_2: policy.address_line_2 || '',
        city: policy.city || '',
        postcode: policy.postcode || '',
        mobile: policy.driver_mobile || '',
        email: policy.driver_email || '',
        registration: policy.registration || '',
        make: policy.make || '',
        model: policy.model || '',
        yearManufactured: policy.year_manufactured || '',
        policyAmount: policy.policy_amount || '',
        insuranceStart: '',
        insuranceStartTime: '',
        insuranceEnd: '',
        insuranceEndTime: ''
      });
    }
  }, [location.state]);

  const handleSavedDetailChange = (e) => {
    const selectedDetail = savedDetails.find(detail => detail.id === e.target.value);
    if (selectedDetail) {
      const [year, month, day] = selectedDetail.dateofbirth.split('-');
      setFormData({
        firstName: selectedDetail.firstname,
        lastName: selectedDetail.lastname,
        dobDay: day,
        dobMonth: month,
        dobYear: year,
        drivingLicense: selectedDetail.drivinglicense,
        occupation: selectedDetail.occupation || '',
        address_line_1: selectedDetail.address_line_1,
        address_line_2: selectedDetail.address_line_2 || '',
        city: selectedDetail.city,
        postcode: selectedDetail.postcode,
        mobile: selectedDetail.mobile,
        email: selectedDetail.email,
        registration: selectedDetail.registration,
        make: selectedDetail.make,
        model: selectedDetail.model,
        yearManufactured: selectedDetail.yearmanufactured,
        policyAmount: '',
        insuranceStart: '',
        insuranceStartTime: '',
        insuranceEnd: '',
        insuranceEndTime: ''
      });
      setSelectedSavedDetail(e.target.value);
    }
  };

  const handleSaveDetails = async () => {
    try {
      const requiredFields = [
        'firstName', 'lastName', 'dobDay', 'dobMonth', 'dobYear', 'drivingLicense',
        'occupation',
        'address_line_1', 'city', 'postcode', 'mobile', 'email',
        'registration', 'make', 'model', 'yearManufactured'
      ];

      const missingFields = requiredFields.filter(field => !formData[field]);
      if (missingFields.length > 0) {
        setError('Please fill all required fields');
        return;
      }

      const adminSession = JSON.parse(localStorage.getItem('adminSession'));
      if (!adminSession?.id) throw new Error('Admin session not found');

      const dateOfBirth = `${formData.dobYear}-${formData.dobMonth.padStart(2, '0')}-${formData.dobDay.padStart(2, '0')}`;

      const { error } = await supabase
        .from('saved_policy_details')
        .insert([{
          firstname: formData.firstName,
          lastname: formData.lastName,
          dateofbirth: dateOfBirth,
          drivinglicense: formData.drivingLicense,
          occupation: formData.occupation,
          address_line_1: formData.address_line_1,
          address_line_2: formData.address_line_2,
          city: formData.city,
          postcode: formData.postcode.toUpperCase(),
          mobile: formData.mobile,
          email: formData.email,
          registration: formData.registration.toUpperCase(),
          make: formData.make,
          model: formData.model,
          yearmanufactured: formData.yearManufactured,
          admin_id: adminSession.id
        }]);

      if (error) throw error;
      setSuccess('Details saved successfully');
      
      const { data: newData } = await supabase
        .from('saved_policy_details')
        .select('*')
        .eq('admin_id', adminSession.id)
        .order('saved_at', { ascending: false });
        
      if (newData) {
        setSavedDetails(newData);
      }
    } catch (err) {
      setError('Failed to save details');
      console.error('Save details error:', err);
    }
  };

  const generateUniqueUsername = async (baseUsername) => {
    let counter = 1;
    let username = baseUsername;
    
    while (true) {
      const { data } = await supabase
        .from('user_credentials')
        .select('username')
        .eq('username', username)
        .limit(1);
      
      if (!data || data.length === 0) {
        return username;
      }
      
      username = `${baseUsername}${counter}`;
      counter++;
    }
  };

  const generateCertificateNumber = () => {
    const randomNumbers = Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
    return `1631H0000${randomNumbers}D`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setShowSuccessModal(false);
    setIsLoading(true);

    const startDateTime = new Date(`${formData.insuranceStart}T${formData.insuranceStartTime}`);
    const endDateTime = new Date(`${formData.insuranceEnd}T${formData.insuranceEndTime}`);

    if (endDateTime <= startDateTime) {
      setError('End time must be after start time');
      setIsLoading(false);
      return;
    }

    try {
      const adminSession = JSON.parse(localStorage.getItem('adminSession') || '{}');
      if (!adminSession.id) {
        throw new Error('Admin session not found');
      }

      const dateOfBirth = `${formData.dobYear}-${formData.dobMonth.padStart(2, '0')}-${formData.dobDay.padStart(2, '0')}`;

      // Generate username from last name
      const baseUsername = formData.lastName.toLowerCase().replace(/\s+/g, '');
      const newUsername = await generateUniqueUsername(baseUsername);
      
      // Create password from DOB
      const password = `${formData.dobDay.padStart(2, '0')}${formData.dobMonth.padStart(2, '0')}${formData.dobYear}`;

      // Create user credentials if not resending
      let userId;
      if (!isResend) {
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + 7);
        
        const { data: newUserData, error: userError } = await supabase
          .from('user_credentials')
          .insert([{
            username: newUsername,
            password: password,
            expires_at: expiryDate.toISOString(),
            created_by: adminSession.id
          }])
          .select()
          .single();

        if (userError) throw userError;
        userId = newUserData.id;
      } else {
        userId = location.state.policyData.user_id;
      }

      // If this is a resend, delete the old policy first
      if (isResend && oldPolicyId) {
        await supabase
          .from('policies')
          .delete()
          .eq('id', oldPolicyId);
      }

      const certificateNumber = generateCertificateNumber();

      const { data: policyData, error: policyError } = await supabase
        .from('policies')
        .insert([{
          user_id: userId,
          created_by: adminSession.id,
          registration: formData.registration.toUpperCase(),
          make: formData.make,
          model: formData.model,
          year_manufactured: formData.yearManufactured,
          insurance_start: startDateTime.toISOString(),
          insurance_end: endDateTime.toISOString(),
          policy_amount: formData.policyAmount,
          driver_name: `${formData.firstName} ${formData.lastName}`,
          driver_dob: dateOfBirth,
          driver_license: formData.drivingLicense,
          occupation: formData.occupation,
          address_line_1: formData.address_line_1,
          address_line_2: formData.address_line_2,
          city: formData.city,
          driver_mobile: formData.mobile,
          driver_email: formData.email,
          certificate_number: certificateNumber,
          postcode: formData.postcode.toUpperCase(),
          username: isResend ? location.state.policyData.username : newUsername
        }])
        .select()
        .single();

      if (policyError) throw policyError;

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-policy-email`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          policyData: {
            ...policyData,
            username: isResend ? location.state.policyData.username : newUsername,
            useAlternateTemplate
          }
        })
      });

      if (!response.ok) {
        console.error('Email sending failed:', await response.json());
        setError('Policy created successfully, but there was an issue sending the confirmation email.');
        return;
      }

      setSuccess('Policy creation successful and email sent.');
      setShowSuccessModal(true);
      
      setFormData({
        firstName: '',
        lastName: '',
        dobDay: '',
        dobMonth: '',
        dobYear: '',
        drivingLicense: '',
        occupation: '',
        address_line_1: '',
        address_line_2: '',
        city: '',
        postcode: '',
        mobile: '',
        email: '',
        registration: '',
        make: '',
        model: '',
        yearManufactured: '',
        policyAmount: '',
        insuranceStart: '',
        insuranceStartTime: '',
        insuranceEnd: '',
        insuranceEndTime: ''
      });
    } catch (err) {
      setError(err.message || 'Failed to create policy');
      console.error('Create policy error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white" style={{ fontFamily: 'Segoe UI, system-ui, sans-serif' }}>
      <Header />
      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-normal mb-8 text-center text-[#FF4D00]">
            {isResend ? 'Resend Policy' : 'Create a Policy'}
          </h1>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {success && !showSuccessModal && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {success}
            </div>
          )}

          {showSuccessModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-8 rounded-lg max-w-md w-full mx-4">
                <h2 className="text-2xl font-medium text-[#FF4D00] mb-6">Success!</h2>
                <p className="text-gray-700 mb-8">Policy creation successful and email sent.</p>
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      const { username } = JSON.parse(localStorage.getItem('adminSession'));
                      navigate(`/admin/dashboard/${username}`);
                    }}
                    className="bg-[#FF4D00] text-white px-6 py-2 rounded-lg hover:bg-[#E64500] transition-colors"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!isResend && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <label className="block mb-2 font-medium">Load Saved Details</label>
                <div className="relative">
                  <select
                    value={selectedSavedDetail}
                    onChange={handleSavedDetailChange}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg pr-12"
                  >
                    <option value="">Select saved details</option>
                    {savedDetails.map(detail => (
                      <option key={detail.id} value={detail.id}>
                        {detail.firstname} {detail.lastname} - {detail.registration}
                      </option>
                    ))}
                  </select>
                  {selectedSavedDetail && (
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedDetail(selectedSavedDetail)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 text-red-500 hover:text-red-700 p-2"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg">
              <label className="flex items-center space-x-2 cursor-pointer">
                <div className="relative">
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={useAlternateTemplate}
                    onChange={() => setUseAlternateTemplate(!useAlternateTemplate)}
                  />
                  <div className={`w-10 h-6 rounded-full transition-colors ${useAlternateTemplate ? 'bg-[#FF4D00]' : 'bg-gray-300'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${useAlternateTemplate ? 'translate-x-5' : 'translate-x-1'} mt-1`} />
                  </div>
                </div>
                <span>Use Alternate Email Template</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h2 className="text-xl font-medium text-[#FF4D00]">Personal Information</h2>
                
                <div>
                  <label className="block mb-2 font-medium">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Date Of Birth</label>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="DD"
                      maxLength="2"
                      value={formData.dobDay}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 2);
                        if (value === '' || parseInt(value) <= 31) {
                          setFormData({ ...formData, dobDay: value });
                        }
                      }}
                      onBlur={() => {
                        if (formData.dobDay.length === 1) {
                          setFormData({ ...formData, dobDay: formData.dobDay.padStart(2, '0') });
                        }
                      }}
                      className="w-1/3 p-3 border-t border-b border-l border-[#FF4D00] rounded-l-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                    <input
                      type="text"
                      placeholder="MM"
                      maxLength="2"
                      value={formData.dobMonth}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 2);
                        if (value === '' || parseInt(value) <= 12) {
                          setFormData({ ...formData, dobMonth: value });
                        }
                      }}
                      onBlur={() => {
                        if (formData.dobMonth.length === 1) {
                          setFormData({ ...formData, dobMonth: formData.dobMonth.padStart(2, '0') });
                        }
                      }}
                      className="w-1/3 p-3 border-t border-b border-[#FF4D00] focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                    <input
                      type="text"
                      placeholder="YYYY"
                      maxLength="4"
                      value={formData.dobYear}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setFormData({ ...formData, dobYear: value });
                      }}
                      className="w-1/3 p-3 border-t border-b border-r border-[#FF4D00] rounded-r-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 font-medium">Driving License Number</label>
                  <input
                    type="text"
                    value={formData.drivingLicense}
                    onChange={(e) => setFormData({ ...formData, drivingLicense: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Occupation</label>
                  <input
                    type="text"
                    value={formData.occupation}
                    onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Address Line 1</label>
                  <input
                    type="text"
                    value={formData.address_line_1}
                    onChange={(e) => setFormData({ ...formData, address_line_1: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Address Line 2 (Optional)</label>
                  <input
                    type="text"
                    value={formData.address_line_2}
                    onChange={(e) => setFormData({ ...formData, address_line_2: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Post Code</label>
                  <input
                    type="text"
                    value={formData.postcode}
                    onChange={(e) => setFormData({ ...formData, postcode: e.target.value.toUpperCase() })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Mobile</label>
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-medium text-[#FF4D00]">Vehicle Information</h2>
                
                <div>
                  <label className="block mb-2 font-medium">Vehicle Registration</label>
                  <input
                    type="text"
                    value={formData.registration}
                    onChange={(e) => setFormData({ ...formData, registration: e.target.value.toUpperCase() })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Make</label>
                  <input
                    type="text"
                    value={formData.make}
                    onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Model</label>
                  <input
                    type="text"
                    value={formData.model}
                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Year Manufactured</label>
                  <input
                    type="number"
                    min="1900"
                    max={new Date().getFullYear()}
                    value={formData.yearManufactured}
                    onChange={(e) => setFormData({ ...formData, yearManufactured: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Policy Amount</label>
                  <input
                    type="number"
                    value={formData.policyAmount}
                    onChange={(e) => setFormData({ ...formData, policyAmount: e.target.value })}
                    className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                    required
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">Insurance Start</label>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={formData.insuranceStart}
                      onChange={(e) => setFormData({ ...formData, insuranceStart: e.target.value })}
                      className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                    <input
                      type="time"
                      value={formData.insuranceStartTime}
                      onChange={(e) => setFormData({ ...formData, insuranceStartTime: e.target.value })}
                      className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block mb-2 font-medium">Insurance End</label>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="date"
                      value={formData.insuranceEnd}
                      onChange={(e) => setFormData({ ...formData, insuranceEnd: e.target.value })}
                      className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                    <input
                      type="time"
                      value={formData.insuranceEndTime}
                      onChange={(e) => setFormData({ ...formData, insuranceEndTime: e.target.value })}
                      className="w-full p-3 border border-[#FF4D00] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00]"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            

            <div className="flex justify-between space-x-4 pt-6">
              {!isResend && (
                <button
                  type="button"
                  onClick={handleSaveDetails}
                  className="px-6 py-2 border-2 border-[#FF4D00] text-[#FF4D00] rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Save these details
                </button>
              )}

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => {
                    const { username } = JSON.parse(localStorage.getItem('adminSession'));
                    navigate(`/admin/dashboard/${username}`);
                  }}
                  className="px-6 py-2 border border-[#FF4D00] text-[#FF4D00] rounded-lg hover:bg-gray-50 transition-colors"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#FF4D00] text-white px-6 py-2 rounded-lg hover:bg-[#E64500] transition-colors flex items-center justify-center min-w-[120px]"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ClipLoader color="#ffffff" size={24} />
                  ) : (
                    isResend ? 'Resend Policy' : 'Create Policy'
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default CreatePolicy;