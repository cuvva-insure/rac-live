import React, { useState, useEffect } from "react";
import ReactDOM from 'react-dom/client';
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { format } from "date-fns";
import { ClipLoader } from "react-spinners";
import { CreditCard, Download, Calendar, Clock, Mail, User, Key, Home, Phone, Clipboard, FileText, Shield, Award, Briefcase } from "lucide-react";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { CertificatePage1, CertificatePage2, CertificatePage3 } from './CertificatePages';

function Policies() {
  const [policy, setPolicies] = useState(null);
  const [remainingTime, setRemainingTime] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const navigate = useNavigate();
  const { username } = useParams();

  useEffect(() => {
    const fetchPolicies = async () => {
      try {
        // First try to get user ID by username
        const { data: userData, error: userError } = await supabase
          .from('user_credentials')
          .select('id')
          .eq('username', username)
          .single();

        if (userError) {
          console.error('Error fetching user:', userError);
          setError('Failed to fetch user data');
          return;
        }

        const { data, error } = await supabase
          .from('policies')
          .select('*')
          .eq('user_id', userData.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching policies:', error);
          setError('Failed to fetch policy data');
          return;
        }

        if (!data || data.length === 0) {
          setError('No policy information found');
          setPolicies([]);
        } else {
          const processedPolicies = data.map(policy => ({
            ...policy,
            driver_address: [
              policy.address_line_1,
              policy.address_line_2,
              policy.city,
              policy.postcode
            ].filter(Boolean).join(', ')
          }));
          setPolicies(processedPolicies);
        }
      } catch (err) {
        console.error('Error:', err);
        setError('An error occurred while fetching policy data');
      } finally {
        setIsLoading(false);
      }
    };

    if (username) {
      fetchPolicies();
    }
  }, [username]);

  useEffect(() => {
    if (!policy || policy.length === 0) return;

    const updateRemainingTime = () => {
      const now = new Date();
      const startTime = new Date(policy[0].insurance_start);
      const endTime = new Date(policy[0].insurance_end);
      
      // Handle future policies
      if (now < startTime) {
        const days = Math.floor((startTime - now) / (1000 * 60 * 60 * 24));
        const hours = Math.floor((startTime - now) / (1000 * 60 * 60)) % 24;
        const minutes = Math.floor((startTime - now) / (1000 * 60)) % 60;
        setRemainingTime({ days, hours, minutes, future: true });
        return;
      }
      
      // Handle expired policies
      if (now >= endTime) {
        setRemainingTime({ days: 0, hours: 0, minutes: 0, expired: true });
        return;
      }
      
      // Handle active policies
      const days = Math.floor((endTime - now) / (1000 * 60 * 60 * 24));
      const hours = Math.floor((endTime - now) / (1000 * 60 * 60)) % 24;
      const minutes = Math.floor((endTime - now) / (1000 * 60)) % 60;
      setRemainingTime({ days, hours, minutes });
    };

    updateRemainingTime();
    const interval = setInterval(updateRemainingTime, 60000);
    
    return () => clearInterval(interval);
  }, [policy]);

  const calculateProgress = () => {
    if (!policy || policy.length === 0) return 0;
    
    const now = new Date();
    const startTime = new Date(policy[0].insurance_start);
    const endTime = new Date(policy[0].insurance_end);

    // Handle future policies
    if (now < startTime) return 0;
    
    // Handle expired policies
    if (now >= endTime) return 100;

    const totalDuration = endTime.getTime() - startTime.getTime();
    const elapsedDuration = now.getTime() - startTime.getTime();

    const progress = (elapsedDuration / totalDuration) * 100;
    return Math.min(100, Math.max(0, progress));
  };

  const formatRemainingTime = (time) => {
    if (!time) return 'Expired Policy';
    
    if (time.expired) return 'Expired Policy';
    if (time.future) return `Starts in ${time.days}d ${time.hours}h ${time.minutes}m`;
    
    if (time.days > 0) {
      return `${time.days}d ${time.hours}h ${time.minutes}m`;
    } else if (time.hours > 0) {
      return `${time.hours}h ${time.minutes}m`;
    }
    return `${time.minutes}m`;
  };

  const openPdfInNewTab = (pdf, policyData) => {
    if (!policyData) {
      console.error('policyData is undefined in openPdfInNewTab');
      return;
    }

    const blob = pdf.output('blob');
    const url = URL.createObjectURL(blob);

    // Open PDF in the same tab
    window.location.href = url;

    // Revoke URL after delay to avoid premature revoke
    setTimeout(() => URL.revokeObjectURL(url), 60 * 1000);
  };

  const generateCertificate = async (policyData) => {
    try {
      setIsGenerating(true);

      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      document.body.appendChild(container);

      const root = ReactDOM.createRoot(container);
      root.render(
        <>
          <CertificatePage1 policyData={policyData} />
          <CertificatePage2 />
          <CertificatePage3 policyData={policyData} />
        </>
      );

      await new Promise(resolve => setTimeout(resolve, 1000));

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pages = container.children;

      for (let i = 0; i < pages.length; i++) {
        const canvas = await html2canvas(pages[i], {
          scale: 2,
          useCORS: true,
          logging: false,
        });

        const imgData = canvas.toDataURL('image/png');

        if (i > 0) pdf.addPage();

        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
      }

      document.body.removeChild(container);

      openPdfInNewTab(pdf, policyData);

    } catch (error) {
      console.error('Error generating certificate:', error);
      setError('Failed to generate certificate');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[rgba(255,255,255,1)]" style={{ 
      fontFamily: 'Segoe UI, system-ui, sans-serif',
      fontFeatureSettings: '"lnum"',
      fontVariantNumeric: 'lining-nums'
    }}>
      <Header />
      <main className="flex-1 px-4 py-12">
        <div className="max-w-[1000px] mx-auto">
          <h1 className="text-[32px] font-[300] mb-4 text-center text-[rgba(34,34,34,0.95)]">Policy info</h1>

          {policy && policy.length > 0 && (
            <div>
              <div className="bg-[#e8e8e8] p-5 rounded-lg">
                <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)]">Policy</h2>
                <div className="w-full bg-[rgba(34,34,34,0.1)] h-2 rounded-full mb-4">
                  <div 
                    className="h-full bg-[rgba(56,108,135,1)] rounded-full transition-all duration-2000 ease-in-out"
                    style={{ width: `${calculateProgress()}%` }}
                  ></div>
                </div>
                <p className="text-[rgba(34,34,34,0.6)]">
                  {formatRemainingTime(remainingTime)}
                </p>
              </div>

              <div className="bg-[#e8e8e8] p-5 rounded-lg mt-6">
                <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)]">Vehicle</h2>
                <div className="inline-block bg-[#d4d4d4] px-2 py-0.5 rounded text-[13px] mb-2 text-[rgba(34,34,34,0.9)]">
                  {policy[0].registration}
                </div>
                <p className="text-[rgba(34,34,34,0.9)]">{policy[0].make} {policy[0].model}</p>
              </div>

              <div className="flex flex-col md:flex-row gap-6 mt-6">
                <div className="bg-[#e8e8e8] p-5 rounded-lg flex-1">
                  <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)] whitespace-nowrap">Cover start</h2>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Date</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{format(new Date(policy[0].insurance_start), 'dd MMM yyyy')}</p>
                    <div className="flex items-center">
                      <Clock className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Time (local UK time)</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{format(new Date(policy[0].insurance_start), 'HH:mm')}</p>
                  </div>
                </div>

                <div className="bg-[#e8e8e8] p-5 rounded-lg flex-1">
                  <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)] whitespace-nowrap">Cover end</h2>
                  <div className="space-y-4">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Date</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{format(new Date(policy[0].insurance_end), 'dd MMM yyyy')}</p>
                    <div className="flex items-center">
                      <Clock className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Time (local UK time)</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{format(new Date(policy[0].insurance_end), 'HH:mm')}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#e8e8e8] p-5 rounded-lg mt-6">
                <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)]">Driver</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center mb-1">
                      <User className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Name</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{policy[0].driver_name}</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <Calendar className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Date of birth</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{format(new Date(policy[0].driver_dob), 'dd MMM yyyy')}</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <CreditCard className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Licence number</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{policy[0].driver_license}</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <Briefcase className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Occupation</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{policy[0].occupation}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#e8e8e8] p-5 rounded-lg mt-6">
                <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)]">Contact details</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center mb-1">
                      <Mail className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Email address</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{policy[0].driver_email}</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <Phone className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Contact number</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{policy[0].driver_mobile}</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <Home className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Home address</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">{policy[0].driver_address}</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#e8e8e8] p-5 rounded-lg mt-6">
                <h2 className="text-[24px] font-[300] mb-4 text-[rgba(34,34,34,0.95)]">Cover</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center mb-1">
                      <Shield className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Cover type</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">Comprehensive</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <FileText className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Product</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">Short term motor</p>
                  </div>
                  <div>
                    <div className="flex items-center mb-1">
                      <Award className="w-4 h-5 mr-2 text-[rgba(34,34,34,0.6)]" />
                      <span className="text-sm text-[rgba(34,34,34,0.6)]">Insurer</span>
                    </div>
                    <p className="text-[rgba(34,34,34,0.9)]">Aviva</p>
                  </div>
                </div>
              </div>

              <div className="bg-[#e8e8e8] p-5 rounded-lg mt-6">
                <p className="text-[rgba(34,34,34,0.6)] mb-6">
                  Please check where your device downloads files. Documents might not appear automatically when you select one of the following.
                </p>
                <h2 className="text-[24px] font-[300] mb-6 text-[rgba(34,34,34,0.95)]">Short term motor documents</h2>
                <div className="space-y-4">
                  <button 
                    onClick={() => generateCertificate(policy[0])}
                    disabled={isGenerating}
                    className={`flex items-center text-[#FF4D00] hover:underline ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {isGenerating ? (
                      <div className="animate-spin h-5 w-5 mr-2 border-2 border-[#FF4D00] border-t-transparent rounded-full" />
                    ) : (
                      <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    )}
                    <span className="underline">Certificate and Schedule</span>
                  </button>
                  <a href="/pdfs/Acceptance Criteria.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Acceptance Criteria</span>
                  </a>
                  <a href="/pdfs/Motor Policy Wording.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Motor Policy Wording</span>
                  </a>
                  <a href="/pdfs/Insurance Product Information Document.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Insurance Product Information Document</span>
                  </a>
                  <a href="/pdfs/Legal Expenses Policy Wording .pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Legal Expenses Policy Wording</span>
                  </a>
                  <a href="/pdfs/Legal Expenses IPID.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Legal Expenses IPID</span>
                  </a>
                  <a href="/pdfs/Terms of Business.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Terms of Business</span>
                  </a>
                  <a href="/pdfs/Privacy Policy.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center text-[#FF4D00]">
                    <Download className="w-5 h-5 mr-2 text-[#FF4D00]" />
                    <span className="underline">Privacy Policy</span>
                  </a>
                  <button 
                    onClick={() => {}}
                    className="flex items-center text-[rgba(34,34,34,0.95)] text-sm"
                  >
                    <Mail className="w-4 h-4 mr-1 text-[rgba(34,34,34,0.95)]" />
                    <span>Send documents in the post</span>
                  </button>
                </div>
              </div>

              <div className="bg-[#373737] text-white rounded-lg p-4 text-center mt-6">
                <div className="flex items-center justify-center mb-2">
                  <CreditCard className="h-5 w-5 mr-2 text-white opacity-70" />
                  <span className="text-sm text-white opacity-70">Total price</span>
                </div>
                <p
                  className="text-[32px] font-light mb-1"
                  style={{ fontFamily: 'Raleway, system-ui, sans-serif' }}
                >
                  £{Number(policy[0].policy_amount).toFixed(2)}
                </p>
                <p className="text-sm text-white opacity-90">Compulsory excess £500 (including glass)</p>
              </div>

              <div className="bg-[#f5f5f5] rounded-lg p-5 flex items-start space-x-4 mt-6" style={{ fontFamily: 'Raleway, system-ui, sans-serif' }}>
                <p className="text-[rgba(34,34,34,0.6)]">
                  All claims are handled by Aviva. Should you need to make a claim on your policy, please call Aviva on{' '}
                  <a href="tel:08000156166" className="text-[#FF4D00] underline hover:underline font-bold">
                    0800 0156 166
                  </a>
                  .
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Policies;