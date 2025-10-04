import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import EditAccountModal from '../components/EditAccountModal';
import AccountsModal from '../components/AccountsModal';
import PoliciesModal from '../components/PoliciesModal';
import { supabase } from '../lib/supabase';
import { format } from 'date-fns';
import { ClipLoader } from 'react-spinners';
import { Clock, Users, FileText } from 'lucide-react';

function AdminDashboard() {
  const { username } = useParams();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [createdAccounts, setCreatedAccounts] = useState([]);
  const [createdPolicies, setCreatedPolicies] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
  const [showCreateAccount, setShowCreateAccount] = useState(false);
  const [permissionPassword, setPermissionPassword] = useState('');
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [permissionError, setPermissionError] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [expiryDisplay, setExpiryDisplay] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [accountToEdit, setAccountToEdit] = useState(null);
  const [showAccountsModal, setShowAccountsModal] = useState(false);
  const [showPoliciesModal, setShowPoliciesModal] = useState(false);
  const [newAccount, setNewAccount] = useState({
    username: '',
    password: '',
    expiryDays: '7',
    customDays: '',
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const adminSession = localStorage.getItem('adminSession');
        if (!adminSession) return navigate('/admin/login');
        const sessionData = JSON.parse(adminSession);
        if (
          !sessionData?.id ||
          !sessionData?.username ||
          !sessionData?.session_id ||
          sessionData.username !== username
        ) {
          localStorage.removeItem('adminSession');
          return navigate('/admin/login');
        }

        const { data: userData, error: userError } = await supabase
          .from('user_credentials')
          .select('username, session_id, expires_at')
          .eq('id', sessionData.id)
          .eq('session_id', sessionData.session_id)
          .single();

        if (userError || !userData) {
          localStorage.removeItem('adminSession');
          return navigate('/admin/login');
        }

        if (userData.expires_at) {
          const now = new Date();
          const expiryDate = new Date(userData.expires_at);
          const diff = expiryDate - now;

          if (diff <= 0) {
            setExpiryDisplay('Expired');
          } else {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            setExpiryDisplay(`${days} days ${hours} hours`);
          }
        }

        // Fetch accounts created directly by this admin (not through policy creation)
        const { data: accounts } = await supabase
          .from('user_credentials')
          .select('*')
          .eq('created_by', sessionData.id);

        // Fetch policies created by this admin
        const { data: policies } = await supabase
          .from('policies')
          .select('*')
          .eq('created_by', sessionData.id)
          .order('created_at', { ascending: false });

        // Filter out accounts that were created through policy creation
        const policyUserIds = policies ? policies.map(policy => policy.user_id) : [];
        const directlyCreatedAccounts = accounts ? accounts.filter(account => !policyUserIds.includes(account.id)) : [];

        setCreatedAccounts(directlyCreatedAccounts || []);
        setCreatedPolicies(policies || []);
        setIsLoading(false);
      } catch (err) {
        localStorage.removeItem('adminSession');
        navigate('/admin/login');
      }
    };

    fetchData();
  }, [navigate, username]);

  const fetchAccounts = async () => {
    try {
      const adminSession = localStorage.getItem('adminSession');
      if (!adminSession) return;
      
      const sessionData = JSON.parse(adminSession);
      
      const { data: accounts } = await supabase
        .from('user_credentials')
        .select('*')
        .eq('created_by', sessionData.id);

      const { data: policies } = await supabase
        .from('policies')
        .select('*')
        .eq('created_by', sessionData.id);

      const policyUserIds = policies ? policies.map(policy => policy.user_id) : [];
      const directlyCreatedAccounts = accounts ? accounts.filter(account => !policyUserIds.includes(account.id)) : [];

      setCreatedAccounts(directlyCreatedAccounts || []);
    } catch (err) {
      console.error('Error fetching accounts:', err);
    }
  };

  const handleEdit = (account) => {
    setAccountToEdit(account);
    setShowEditModal(true);
  };

  const handleEditClose = () => {
    setShowEditModal(false);
    setAccountToEdit(null);
  };

  const handleEditUpdate = () => {
    fetchAccounts();
    setSuccess('Account updated successfully');
  };

  const handleDelete = async (item, type) => {
    try {
      if (type === 'savedDetail') {
        const { error } = await supabase
          .from('saved_policy_details')
          .delete()
          .eq('id', item.id);
        
        if (error) throw error;
        setSuccess('Saved details deleted successfully');
        window.location.reload();
        return;
      }

      setItemToDelete(item);
      setDeleteType(type);
      setShowDeleteConfirm(true);
    } catch (err) {
      setError('Failed to delete item');
    }
  };

  const confirmDelete = async () => {
    try {
      if (deleteType === 'account') {
        await supabase.from('user_credentials').delete().eq('id', itemToDelete.id);
        setCreatedAccounts((prev) => prev.filter((a) => a.id !== itemToDelete.id));
      } else if (deleteType === 'policy') {
        await supabase.from('policies').delete().eq('id', itemToDelete.id);
        setCreatedPolicies((prev) => prev.filter((p) => p.id !== itemToDelete.id));
      }
      setSuccess(`${deleteType === 'account' ? 'Account' : 'Policy'} deleted successfully`);
    } catch {
      setError(`Failed to delete ${deleteType}`);
    } finally {
      setShowDeleteConfirm(false);
      setItemToDelete(null);
      setDeleteType(null);
    }
  };

  const handleResendPolicy = (policy) => {
    navigate(`/admin/create-policy/${username}`, { 
      state: { 
        policyData: policy,
        isResend: true 
      }
    });
  };

  const handleCreateAccount = () => setShowPermissionModal(true);

  const handlePermissionSubmit = () => {
    if (permissionPassword === 'gener8') {
      setShowPermissionModal(false);
      setPermissionError('');
      setShowCreateAccount(true);
    } else {
      setPermissionError('Invalid permission password');
    }
  };

  const handleRenewAccount = async (account) => {
    try {
      const currentExpiry = new Date(account.expires_at);
      const originalDuration = currentExpiry - new Date(account.created_at);
      const newExpiry = new Date(currentExpiry.getTime() + originalDuration);
      const { error } = await supabase
        .from('user_credentials')
        .update({ expires_at: newExpiry.toISOString() })
        .eq('id', account.id);
      if (error) throw error;
      setCreatedAccounts((prev) =>
        prev.map((a) => (a.id === account.id ? { ...a, expires_at: newExpiry.toISOString() } : a))
      );
      setSuccess('Account renewed successfully');
    } catch {
      setError('Failed to renew account');
    }
  };

  const handleCreateAccountSubmit = async (e) => {
    e.preventDefault();
    let expiryDaysNum =
      newAccount.expiryDays === 'custom' ? Number(newAccount.customDays) : Number(newAccount.expiryDays);
    if (newAccount.expiryDays === 'custom' && (!expiryDaysNum || expiryDaysNum < 1 || expiryDaysNum > 30)) {
      return setError('Custom expiry days must be between 1 and 30');
    }

    try {
      const adminSession = JSON.parse(localStorage.getItem('adminSession'));
      const now = new Date();
      const expiresAt = new Date(now.getTime() + expiryDaysNum * 86400000);
      const { data, error } = await supabase
        .from('user_credentials')
        .insert([
          {
            username: newAccount.username,
            password: newAccount.password,
            expires_at: expiresAt.toISOString(),
            created_by: adminSession.id,
            created_at: now.toISOString(),
            session_id: null,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      setCreatedAccounts((prev) => [data, ...prev]);
      setSuccess('Account created successfully');
      setShowCreateAccount(false);
      setNewAccount({ username: '', password: '', expiryDays: '7', customDays: '' });
    } catch {
      setError('Failed to create account');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50" style={{ fontFamily: 'Segoe UI, system-ui, sans-serif' }}>
        <ClipLoader color="#FF4D00" size={50} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[rgba(255,255,255,1)]" style={{ fontFamily: 'Segoe UI, system-ui, sans-serif' }}>
      <Header />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>
          )}

          {success && !showSuccessModal && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">{success}</div>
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

          {/* Expiry Timer */}
          {expiryDisplay && (
            <div className="flex items-center justify-center space-x-2 mb-8 font-bold">
              <Clock size={20} />
              <span>Account Expires In: {expiryDisplay}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 mb-8">
            <button
              onClick={handleCreateAccount}
              className="w-full bg-white rounded-lg border-2 border-[#FF4D00] p-8 text-center hover:bg-gray-50 transition-colors"
            >
              <span className="text-xl font-medium text-[#FF4D00]">Create New Account</span>
            </button>

            <button
              onClick={() => navigate(`/admin/create-policy/${username}`)}
              className="w-full bg-white rounded-lg border-2 border-[#FF4D00] p-8 text-center hover:bg-gray-50 transition-colors"
            >
              <span className="text-xl font-medium text-[#FF4D00]">Create New Policy</span>
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <button
              onClick={() => setShowAccountsModal(true)}
              className="bg-white rounded-lg border-2 border-gray-200 p-6 text-left hover:border-[#FF4D00] hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <Users className="text-[#FF4D00]" size={24} />
                    <h3 className="text-lg font-medium text-gray-900">Created Accounts</h3>
                  </div>
                  <p className="text-3xl font-bold text-[#FF4D00]">{createdAccounts.length}</p>
                  <p className="text-sm text-gray-500 mt-1">Click to view all accounts</p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setShowPoliciesModal(true)}
              className="bg-white rounded-lg border-2 border-gray-200 p-6 text-left hover:border-[#FF4D00] hover:shadow-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <FileText className="text-[#FF4D00]" size={24} />
                    <h3 className="text-lg font-medium text-gray-900">Created Policies</h3>
                  </div>
                  <p className="text-3xl font-bold text-[#FF4D00]">{createdPolicies.length}</p>
                  <p className="text-sm text-gray-500 mt-1">Click to view all policies</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </main>

      {/* Edit Account Modal */}
      {showEditModal && accountToEdit && (
        <EditAccountModal
          account={accountToEdit}
          onClose={handleEditClose}
          onUpdate={handleEditUpdate}
        />
      )}

      {/* Accounts Modal */}
      {showAccountsModal && (
        <AccountsModal
          accounts={createdAccounts}
          onClose={() => setShowAccountsModal(false)}
          onEdit={handleEdit}
          onRenew={handleRenewAccount}
          onDelete={handleDelete}
        />
      )}

      {/* Policies Modal */}
      {showPoliciesModal && (
        <PoliciesModal
          policies={createdPolicies}
          onClose={() => setShowPoliciesModal(false)}
          onResend={handleResendPolicy}
          onDelete={handleDelete}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Confirm Deletion</h3>
            <p className="mb-6">
              Are you sure you want to delete this {deleteType === 'account' ? 'account and its policies' : 'policy'}?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded bg-red-500 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permission Modal */}
      {showPermissionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Enter Permission Password</h3>
            {permissionError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                {permissionError}
              </div>
            )}
            <input
              type="password"
              value={permissionPassword}
              onChange={(e) => setPermissionPassword(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 mb-4"
              placeholder="Permission Password"
            />
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowPermissionModal(false)}
                className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={handlePermissionSubmit}
                className="px-4 py-2 rounded bg-[#FF4D00] text-white hover:bg-[#e64300]"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Account Modal */}
      {showCreateAccount && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50 overflow-auto p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Create New Account</h3>
            <form onSubmit={handleCreateAccountSubmit}>
              <div className="mb-4">
                <label className="block mb-1 font-medium" htmlFor="username">
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  value={newAccount.username}
                  onChange={(e) => setNewAccount((prev) => ({ ...prev, username: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium" htmlFor="password">
                  Password
                </label>
                <input
                  type="text"
                  id="password"
                  value={newAccount.password}
                  onChange={(e) => setNewAccount((prev) => ({ ...prev, password: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block mb-1 font-medium" htmlFor="expiryDays">
                  Expiry Days
                </label>
                <select
                  id="expiryDays"
                  value={newAccount.expiryDays}
                  onChange={(e) => setNewAccount((prev) => ({ ...prev, expiryDays: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option value="7">7</option>
                  <option value="14">14</option>
                  <option value="30">30</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              {newAccount.expiryDays === 'custom' && (
                <div className="mb-4">
                  <label className="block mb-1 font-medium" htmlFor="customDays">
                    Custom Days (1-30)
                  </label>
                  <input
                    type="number"
                    id="customDays"
                    value={newAccount.customDays}
                    onChange={(e) => setNewAccount((prev) => ({ ...prev, customDays: e.target.value }))}
                    className="w-full border border-gray-300 rounded px-3 py-2"
                    min="1"
                    max="30"
                    required
                  />
                </div>
              )}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowCreateAccount(false)}
                  className="px-4 py-2 rounded bg-gray-300 hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 rounded bg-[#FF4D00] text-white hover:bg-[#e64300]">
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;