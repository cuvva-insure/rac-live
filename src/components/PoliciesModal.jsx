import React, { useState } from 'react';
import { format } from 'date-fns';
import { ClipLoader } from 'react-spinners';
import { Trash2, RefreshCw, X, Search } from 'lucide-react';

function PoliciesModal({ policies, onClose, onResend, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPolicies = policies.filter(policy =>
    policy.driver_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    policy.registration.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-medium text-[#FF4D00]">Created Policies</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-1"
          >
            <X size={24} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by driver name or registration..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00] focus:border-[#FF4D00]"
          />
        </div>

        {/* Policies List */}
        <div className="space-y-4">
          {filteredPolicies.length > 0 ? (
            filteredPolicies.map((policy) => (
              <div key={policy.id} className="border p-4 rounded-lg bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-lg">{policy.driver_name}</span>
                  <span className="text-sm text-gray-500">
                    {format(new Date(policy.created_at), 'dd-MM-yyyy')}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                  <div>
                    <p><strong>Registration:</strong> {policy.registration}</p>
                    <p><strong>Make:</strong> {policy.make}</p>
                    <p><strong>Model:</strong> {policy.model}</p>
                  </div>
                  <div>
                    <p><strong>Insurance Start:</strong> {format(new Date(policy.insurance_start), 'dd-MM-yyyy HH:mm')}</p>
                    <p><strong>Insurance End:</strong> {format(new Date(policy.insurance_end), 'dd-MM-yyyy HH:mm')}</p>
                    <p><strong>Amount:</strong> £{Number(policy.policy_amount).toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => onResend(policy)}
                    className="text-[#FF4D00] hover:text-[#E64500] px-3 py-1 inline-flex items-center space-x-1 border border-[#FF4D00] rounded-md hover:bg-[#FF4D00] hover:text-white transition-colors"
                  >
                    <RefreshCw size={16} />
                    <span>Resend Policy</span>
                  </button>
                  <button
                    onClick={() => onDelete(policy, 'policy')}
                    className="text-red-500 hover:text-red-700 p-2"
                    aria-label="Delete Policy"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {searchTerm ? 'No policies found matching your search.' : 'No policies created yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PoliciesModal;