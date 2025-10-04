import React, { useState } from 'react';
import { format } from 'date-fns';
import { ClipLoader } from 'react-spinners';
import { Trash2, Edit, X, Search, RefreshCw } from 'lucide-react';

function AccountsModal({ accounts, onClose, onEdit, onRenew, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAccounts = accounts.filter(account =>
    account.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-medium text-[#FF4D00]">Created Accounts</h2>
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
            placeholder="Search by username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF4D00] focus:border-[#FF4D00]"
          />
        </div>

        {/* Accounts List */}
        <div className="space-y-4">
          {filteredAccounts.length > 0 ? (
            filteredAccounts.map((account) => (
              <div key={account.id} className="border p-4 rounded-lg bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold text-lg">{account.username}</span>
                  <span className="text-sm text-gray-500">
                    {format(new Date(account.created_at), 'dd-MM-yyyy')}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-4">
                  <p><strong>Password:</strong> {account.password}</p>
                  <p><strong>Expires at:</strong> {account.expires_at ? format(new Date(account.expires_at), 'dd-MM-yyyy') : 'Never'}</p>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => onEdit(account)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md inline-flex items-center space-x-1"
                  >
                    <Edit size={16} />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => onRenew(account)}
                    className="bg-[#FF4D00] hover:bg-[#e64300] text-white px-3 py-1 rounded-md inline-flex items-center space-x-1"
                  >
                    <RefreshCw size={16} />
                    <span>Renew</span>
                  </button>
                  <button
                    onClick={() => onDelete(account, 'account')}
                    className="text-red-500 hover:text-red-700 p-2"
                    aria-label="Delete Account"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">
                {searchTerm ? 'No accounts found matching your search.' : 'No accounts created yet.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AccountsModal;