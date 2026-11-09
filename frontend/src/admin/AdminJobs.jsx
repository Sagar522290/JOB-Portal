import React, { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import toast from 'react-hot-toast'
import { BriefcaseBusiness, MoreVertical, Plus, Search, Users, X } from 'lucide-react'
import Navbar from '../components/Navbar'
import { COMPANY_API_END_POINT, JOB_API_END_POINT } from '../utils/constant'
import { setCompanies } from '../redux/companySlice'
import { useNavigate } from 'react-router-dom'
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover'

const emptyForm = {
  title: '',
  description: '',
  requirements: '',
  location: '',
  salary: '',
  jobType: 'Full Time',
  experience: '',
  position: '',
  companyId: ''
}

const AdminJobs = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { companies } = useSelector((state) => state.company)
  const [jobs, setJobs] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredJobs = jobs.filter((job) => {
    if (!normalizedQuery) return true

    return [job.title, job.company?.name, job.location, job.jobType]
      .some((value) => String(value || '').toLowerCase().includes(normalizedQuery))
  })

  const fetchJobs = useCallback(async () => {
    try {
      const response = await axios.get(`${JOB_API_END_POINT}/getadminjobs`, {
        withCredentials: true
      })
      setJobs(response.data.jobs || [])
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error(error.response?.data?.message || 'Unable to load jobs.')
      }
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchCompanies = useCallback(async () => {
    try {
      const response = await axios.get(`${COMPANY_API_END_POINT}/get`, {
        withCredentials: true
      })
      dispatch(setCompanies(response.data.companies || []))
    } catch (error) {
      if (error.response?.status !== 404) {
        toast.error(error.response?.data?.message || 'Unable to load companies.')
      }
      dispatch(setCompanies([]))
    }
  }, [dispatch])

  useEffect(() => {
    queueMicrotask(() => {
      fetchJobs()
      fetchCompanies()
    })
  }, [fetchCompanies, fetchJobs])

  const updateForm = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const postJob = async (event) => {
    event.preventDefault()
    setPosting(true)
    try {
      await axios.post(`${JOB_API_END_POINT}/post`, form, {
        withCredentials: true
      })
      toast.success('Job posted successfully.')
      setForm(emptyForm)
      setShowForm(false)
      await fetchJobs()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to post job.')
    } finally {
      setPosting(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[calc(100vh-80px)] max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#6A38C2]">Recruiter dashboard</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">Jobs</h1>
          </div>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            disabled={companies.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6A38C2] px-5 py-3 text-sm font-semibold text-white hover:bg-[#572da4] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            Post New Job
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-gray-900/40 px-4 py-6 sm:py-10">
            <form onSubmit={postJob} className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">Post a new job</h2>
                <button type="button" aria-label="Close job form" onClick={() => setShowForm(false)} className="rounded-md p-2 text-gray-500 hover:bg-gray-100">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold text-gray-800 sm:col-span-2">
                  Company
                  <select name="companyId" value={form.companyId} onChange={updateForm} required className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]">
                    <option value="">Select a company</option>
                    {companies.map((company) => <option key={company._id} value={company._id}>{company.name}</option>)}
                  </select>
                </label>
                <label className="text-sm font-semibold text-gray-800 sm:col-span-2">
                  Job title
                  <input name="title" value={form.title} onChange={updateForm} required placeholder="e.g. Frontend Developer" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
                <label className="text-sm font-semibold text-gray-800 sm:col-span-2">
                  Description
                  <textarea name="description" value={form.description} onChange={updateForm} required rows="3" placeholder="Describe the role and responsibilities" className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
                <label className="text-sm font-semibold text-gray-800 sm:col-span-2">
                  Requirements
                  <input name="requirements" value={form.requirements} onChange={updateForm} required placeholder="React, JavaScript, Git (comma separated)" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
                <label className="text-sm font-semibold text-gray-800">
                  Location
                  <input name="location" value={form.location} onChange={updateForm} required placeholder="Remote" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
                <label className="text-sm font-semibold text-gray-800">
                  Salary (per year)
                  <input name="salary" value={form.salary} onChange={updateForm} required min="0" type="number" placeholder="600000" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
                <label className="text-sm font-semibold text-gray-800">
                  Job type
                  <select name="jobType" value={form.jobType} onChange={updateForm} required className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]">
                    <option>Full Time</option>
                    <option>Part Time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                    <option>Remote</option>
                  </select>
                </label>
                <label className="text-sm font-semibold text-gray-800">
                  Experience
                  <input name="experience" value={form.experience} onChange={updateForm} required placeholder="e.g. 2 years" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
                <label className="text-sm font-semibold text-gray-800 sm:col-span-2">
                  Open positions
                  <input name="position" value={form.position} onChange={updateForm} required min="1" type="number" placeholder="1" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={posting} className="rounded-lg bg-[#6A38C2] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
                  {posting ? 'Posting...' : 'Post Job'}
                </button>
              </div>
            </form>
          </div>
        )}

        {!loading && jobs.length > 0 && (
          <div className="relative mt-8">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search jobs by title, company, location, or type"
              aria-label="Search jobs"
              className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 outline-none transition focus:border-[#6A38C2] focus:ring-2 focus:ring-[#6A38C2]/20"
            />
          </div>
        )}

        {loading ? (
          <div className="mt-8 rounded-xl border border-gray-200 bg-white py-16 text-center text-gray-500">Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <BriefcaseBusiness className="mx-auto h-10 w-10 text-gray-400" />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">No jobs posted yet</h2>
            <p className="mt-1 text-sm text-gray-500">{companies.length === 0 ? 'Create a company before posting your first job.' : 'Post your first job to start receiving applications.'}</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Search className="mx-auto h-10 w-10 text-gray-400" />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">No matching jobs</h2>
            <p className="mt-1 text-sm text-gray-500">Try a different job title, company, location, or type.</p>
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Job</th>
                    <th className="px-5 py-4 font-semibold">Company</th>
                    <th className="px-5 py-4 font-semibold">Location</th>
                    <th className="px-5 py-4 font-semibold">Type</th>
                    <th className="px-5 py-4 font-semibold">Applicants</th>
                    <th className="px-5 py-4 font-semibold">Posted</th>
                    <th className="px-5 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredJobs.map((job) => (
                    <tr key={job._id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">{job.title}</p>
                        <p className="mt-1 text-xs text-gray-500">{job.position} open position{Number(job.position) === 1 ? '' : 's'}</p>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{job.company?.name || 'Unknown'}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{job.location}</td>
                      <td className="px-5 py-4 text-sm text-gray-600">{job.jobType}</td>
                      <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/jobs/${job._id}/applicants`)}
                          aria-label={`View ${job.applicantCount ?? job.applications?.length ?? 0} applicants for ${job.title}`}
                          title={`View applicants for ${job.title}`}
                          className="rounded-full bg-[#6A38C2]/10 px-3 py-1.5 text-[#6A38C2] hover:bg-[#6A38C2]/20"
                        >
                        {Number.isFinite(job.applicantCount)
                          ? job.applicantCount
                          : Array.isArray(job.applications)
                            ? job.applications.length
                            : 0}
                        </button>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Unknown'}</td>
                      <td className="px-5 py-4 text-right">
                        <Popover>
                          <PopoverTrigger>
                            <button
                              type="button"
                              aria-label={`Actions for ${job.title}`}
                              className="grid h-9 w-9 place-items-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-[#6A38C2]"
                            >
                              <MoreVertical className="h-5 w-5" />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent placement="top" className="w-52">
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/jobs/${job._id}/applicants`)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-[#6A38C2]/10 hover:text-[#6A38C2]"
                            >
                              <Users className="h-4 w-4" />
                              View applicants
                            </button>
                          </PopoverContent>
                        </Popover>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  )
}

export default AdminJobs
