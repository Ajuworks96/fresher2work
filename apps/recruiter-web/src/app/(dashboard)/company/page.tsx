'use client';

import { useState, useEffect } from 'react';
import { CompanyProfile, RecruiterProfile, CompanyVerificationStatus } from '@fresher2work/types';
import { recruiterApi } from '@/lib/api';
import { CheckCircle2, Download, ShieldCheck, Trash2 } from 'lucide-react';

export default function CompanyProfilePage() {
  const [company, setCompany] = useState<CompanyProfile | null>(null);
  const [recruiter, setRecruiter] = useState<RecruiterProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deletingAcc, setDeletingAcc] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [location, setLocation] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [designation, setDesignation] = useState('');

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const [compRes, recRes] = await Promise.all([
        recruiterApi.getCompany().catch(() => ({ company: null })),
        recruiterApi.getRecruiterProfile().catch(() => ({ recruiter: null })),
      ]);

      if (compRes.company) {
        setCompany(compRes.company);
        setName(compRes.company.name);
        setWebsite(compRes.company.website || '');
        setIndustry(compRes.company.industry || '');
        setLocation(compRes.company.location || '');
      }

      if (recRes.recruiter) {
        setRecruiter(recRes.recruiter);
        setRecruiterName(recRes.recruiter.fullName);
        setDesignation(recRes.recruiter.designation);
      }
    } catch (err) {
      console.warn('Failed to load company profile', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updatedComp = await recruiterApi.updateCompany({
        name,
        website,
        industry,
        location,
      });

      if (recruiter) {
        await recruiterApi.updateRecruiterProfile({
          fullName: recruiterName,
          designation,
        });
      }

      setCompany(updatedComp.company);
      setEditing(false);
      setSuccessMsg('Employer profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to update company profile');
    } finally {
      setSaving(false);
    }
  };

  const handleExportRecruiterData = async () => {
    setExporting(true);
    try {
      const token = localStorage.getItem('ftw_recruiter_token');
      const res = await fetch('/api/v1/recruiters/me/export-data', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Export failed');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `fresher2work_recruiter_dpdp_export_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setSuccessMsg('Personal & hiring organization data exported (DPDP Act 2023).');
      setTimeout(() => setSuccessMsg(''), 3500);
    } catch (err: any) {
      alert(err.message || 'Could not export data');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteRecruiterAccount = async () => {
    if (
      !confirm(
        'Permanently delete your recruiter account, posted jobs, and saved shortlists under the India DPDP Act 2023? This action cannot be undone.'
      )
    ) {
      return;
    }
    setDeletingAcc(true);
    try {
      const token = localStorage.getItem('ftw_recruiter_token');
      const res = await fetch('/api/v1/recruiters/me', {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Deletion failed');
      localStorage.removeItem('ftw_recruiter_token');
      localStorage.removeItem('ftw_recruiter_user');
      window.location.href = '/recruiter';
    } catch (err: any) {
      alert(err.message || 'Failed to delete recruiter account');
      setDeletingAcc(false);
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-400">Loading company profile...</div>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">Company & Recruiter Profile</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Your verified employer identity visible to freshers when reaching out.
          </p>
        </div>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            className="rounded-xl bg-gradient-to-r from-[#1f357c] to-[#3e7aa7] px-4 py-2 text-xs font-bold text-white hover:opacity-95 transition-all cursor-pointer shadow-xs"
          >
            ✏️ Edit Profile
          </button>
        )}
      </div>

      {successMsg && (
        <div className="bg-[#1f357c]/10 text-[#1f357c] p-3.5 rounded-xl border border-[#3e7aa7]/30 text-xs font-bold">
          {successMsg}
        </div>
      )}

      {editing ? (
        <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">
            Edit Employer Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Company Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Website
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://company.com"
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="FinTech / SaaS"
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Headquarters
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bengaluru, Karnataka"
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
              />
            </div>
          </div>

          <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2 pt-2">
            Recruiter Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Your Full Name
              </label>
              <input
                type="text"
                required
                value={recruiterName}
                onChange={(e) => setRecruiterName(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Designation
              </label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-gradient-to-r from-[#1f357c] via-[#243e8f] to-[#3e7aa7] px-5 py-2 text-xs font-bold text-white hover:opacity-95 transition-all cursor-pointer shadow-xs"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          {/* Company Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-[#1f357c]/10 flex items-center justify-center font-black text-[#1f357c] text-xl border border-[#3e7aa7]/30">
                {company?.name.substring(0, 2).toUpperCase() || 'CO'}
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">{company?.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#1f357c]/10 px-2.5 py-0.5 text-xs font-bold text-[#1f357c] border border-[#3e7aa7]/30">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4ad1c7]" /> Verified Employer
                  </span>
                  <span className="text-xs text-slate-400">• Active Discovery Partner</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Website</p>
                <p className="text-slate-900 font-semibold mt-0.5">
                  {company?.website ? (
                    <a href={company.website} target="_blank" rel="noreferrer" className="text-[#3e7aa7] hover:text-[#1f357c] hover:underline">
                      {company.website} ↗
                    </a>
                  ) : (
                    'Not specified'
                  )}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Industry Sector</p>
                <p className="text-slate-900 font-semibold mt-0.5">{company?.industry || 'Technology'}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Headquarters</p>
                <p className="text-slate-900 font-semibold mt-0.5">{company?.location || 'India'}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Verification Status</p>
                <p className="text-[#1f357c] font-bold mt-0.5">
                  {company?.verificationStatus || 'VERIFIED'}
                </p>
              </div>
            </div>
          </div>

          {/* Recruiter Representative Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h4 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              Assigned Talent Partner
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Representative Name</p>
                <p className="text-slate-900 font-semibold mt-0.5">{recruiter?.fullName || 'Recruiter'}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Designation</p>
                <p className="text-slate-900 font-semibold mt-0.5">{recruiter?.designation || 'Hiring Lead'}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Work Email</p>
                <p className="text-slate-900 font-semibold mt-0.5">{recruiter?.businessEmail}</p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Account Role</p>
                <p className="text-[#1f357c] font-bold mt-0.5">Verified Recruiter</p>
              </div>
            </div>
          </div>

          {/* DPDP Act Data Ownership Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#1f357c]" />
                <h4 className="text-sm font-extrabold text-slate-900">
                  Data Privacy &amp; Compliance (India DPDP Act 2023)
                </h4>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Self-Service Rights Active
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Export your complete recruiter profile, posted challenges, and shortlist records in JSON format, or permanently erase your account anytime.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleExportRecruiterData}
                disabled={exporting}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-2 text-xs font-bold text-slate-800 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-[#1f357c]" />
                {exporting ? 'Exporting...' : 'Download Recruiter Data (JSON)'}
              </button>
              <button
                type="button"
                onClick={handleDeleteRecruiterAccount}
                disabled={deletingAcc}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-4 py-2 text-xs font-bold text-rose-700 cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deletingAcc ? 'Deleting Account...' : 'Delete Recruiter Account Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
