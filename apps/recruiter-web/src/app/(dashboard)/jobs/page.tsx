'use client';

import { useState, useEffect } from 'react';
import { recruiterApi } from '@/lib/api';
import { Briefcase, Plus, Trash2, MapPin, ShieldCheck, Users, Sparkles } from 'lucide-react';

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [roleTitle, setRoleTitle] = useState('');
  const [domainId, setDomainId] = useState('digital_marketing');
  const [location, setLocation] = useState('Kochi / Hybrid');
  const [workMode, setWorkMode] = useState('Hybrid');
  const [salaryRange, setSalaryRange] = useState('₹4 - ₹7 LPA');
  const [proofRequirement, setProofRequirement] = useState('Live Meta Ads / GA4 / SEO Audit Proof');
  const [challengePrompt, setChallengePrompt] = useState('');
  const [tagsInput, setTagsInput] = useState('Meta Ads, GA4, SEO');

  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await recruiterApi.getRecruiterJobs();
      setJobs(res.jobs || []);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleTitle.trim()) return;
    setCreating(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await recruiterApi.createRecruiterJob({
        roleTitle: roleTitle.trim(),
        domainId,
        location: location.trim(),
        workMode,
        salaryRange: salaryRange.trim(),
        proofRequirement: proofRequirement.trim(),
        challengePrompt: challengePrompt.trim(),
        tags,
      });
      setRoleTitle('');
      setChallengePrompt('');
      await loadJobs();
    } catch (err: any) {
      alert(err.message || 'Failed to publish opening');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Remove this hiring opening?')) return;
    try {
      await recruiterApi.deleteRecruiterJob(jobId);
      setJobs((prev) => prev.filter((j) => j.id !== jobId));
    } catch (_) {}
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-900">Hiring Openings & Practical Proof Challenges</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Jobs and practical tasks posted here appear immediately inside the Fresher2Work Candidate Mobile App.
          </p>
        </div>
      </div>

      {/* Create Opening Form */}
      <form onSubmit={handleCreateJob} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[#1f357c]">
          <Plus className="w-4 h-4 text-[#4ad1c7]" />
          Post New Fresher Role or Skill Challenge
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Role / Opening Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Junior Performance Marketer"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Primary Domain</label>
            <select
              value={domainId}
              onChange={(e) => setDomainId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#3e7aa7] focus:outline-none"
            >
              <option value="digital_marketing">Digital Marketing</option>
              <option value="software_dev">Software Development</option>
              <option value="ui_ux_design">UI/UX Design</option>
              <option value="graphic_design">Graphic Design</option>
              <option value="video_editing">Video Editing</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Compensation / Package</label>
            <input
              type="text"
              placeholder="e.g. ₹4.5 - ₹6.5 LPA"
              value={salaryRange}
              onChange={(e) => setSalaryRange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Required Proof Type</label>
            <input
              type="text"
              value={proofRequirement}
              onChange={(e) => setProofRequirement(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Skill Tags (comma separated)</label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Practical Hiring Challenge Prompt (Optional — makes screening 5x faster)
          </label>
          <textarea
            rows={2}
            placeholder="e.g. Audit our website SEO & propose 3 Meta Ad campaign hooks with target audience breakdown."
            value={challengePrompt}
            onChange={(e) => setChallengePrompt(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#3e7aa7] focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#1f357c] to-[#3e7aa7] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#4ad1c7]" />
            {creating ? 'Publishing...' : 'Publish Live Opening'}
          </button>
        </div>
      </form>

      {/* Active Openings List */}
      <div className="space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800">Active Openings ({jobs.length})</h3>
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">Loading active jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <Briefcase className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-800">No active job openings published yet</p>
            <p className="text-xs text-slate-500">
              Publish an opening or practical task above so verified candidates can pitch their proofs directly.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-[#1f357c]/10 text-[#1f357c] px-2 py-0.5 rounded">
                      {job.domainId?.replace('_', ' ')}
                    </span>
                    <h4 className="text-base font-extrabold text-slate-900 mt-1">{job.roleTitle}</h4>
                    <p className="text-xs text-slate-500 font-medium">
                      {job.companyName} • <MapPin className="inline w-3 h-3" /> {job.location}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#1f357c] bg-slate-100 px-2.5 py-1 rounded-lg">
                      {job.salaryRange}
                    </span>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 cursor-pointer"
                      title="Delete Opening"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70 text-xs text-emerald-900 font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Proof Required: {job.proofRequirement}</span>
                </div>

                {job.challengePrompt && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <strong>Task:</strong> {job.challengePrompt}
                  </p>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="font-bold text-slate-700 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#3e7aa7]" />
                    {job.applicantsCount || 0} Candidate Pitches
                  </span>
                  {job.applicants?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {job.applicants.slice(0, 3).map((app: any, i: number) => (
                        <a
                          key={i}
                          href={`/u/${app.username || app.studentId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-bold text-[#1f357c] bg-blue-50 px-2 py-0.5 rounded hover:underline"
                        >
                          {app.fullName} {app.hasApiVerifiedProof ? '✓API' : ''} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
