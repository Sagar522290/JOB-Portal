import React, { useCallback, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Navbar from '../components/Navbar'
import axios from 'axios'
import toast from 'react-hot-toast'
import { COMPANY_API_END_POINT } from '../utils/constant'
import { Building2, Plus, Search } from 'lucide-react'
import CompaniesTable from './CompaniesTable'
import { setCompanies } from '../redux/companySlice'

const Companies = () => {
  const dispatch = useDispatch()
  const { companies } = useSelector((state) => state.company)
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredCompanies = companies.filter((company) => {
    if (!normalizedQuery) return true

    return [company.name, company.location, company.description]
      .some((value) => String(value || '').toLowerCase().includes(normalizedQuery))
  })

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
    } finally {
      setLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    fetchCompanies()
  }, [fetchCompanies])

  const registerCompany = async (event) => {
    event.preventDefault()
    const name = companyName.trim()
    if (!name) {
      toast.error('Company name is required.')
      return
    }

    setCreating(true)
    try {
      await axios.post(`${COMPANY_API_END_POINT}/register`, { companyName: name }, {
        withCredentials: true
      })
      toast.success('Company created successfully.')
      setCompanyName('')
      setShowForm(false)
      await fetchCompanies()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to create company.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[calc(100vh-80px)] max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#6A38C2]">Recruiter dashboard</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">Companies</h1>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((current) => !current)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6A38C2] px-5 py-3 text-sm font-semibold text-white hover:bg-[#572da4]"
          >
            <Plus className="h-4 w-4" />
            New Company
          </button>
        </div>

        {showForm && (
          <form onSubmit={registerCompany} className="mt-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <label htmlFor="companyName" className="block text-sm font-semibold text-gray-800">Company name</label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="companyName"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                placeholder="Enter company name"
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-[#6A38C2] focus:ring-2 focus:ring-[#6A38C2]/20"
              />
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-[#6A38C2] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? 'Creating...' : 'Create Company'}
              </button>
            </div>
          </form>
        )}

        {!loading && companies.length > 0 && (
          <div className="relative mt-8">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search companies by name or location"
              aria-label="Search companies"
              className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 outline-none transition focus:border-[#6A38C2] focus:ring-2 focus:ring-[#6A38C2]/20"
            />
          </div>
        )}

        {loading ? (
          <div className="mt-8 rounded-xl border border-gray-200 bg-white py-16 text-center text-gray-500">Loading companies...</div>
        ) : companies.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Building2 className="mx-auto h-10 w-10 text-gray-400" />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">No companies yet</h2>
            <p className="mt-1 text-sm text-gray-500">Create your first company to start posting jobs.</p>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Search className="mx-auto h-10 w-10 text-gray-400" />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">No matching companies</h2>
            <p className="mt-1 text-sm text-gray-500">Try a different company name or location.</p>
          </div>
        ) : (
          <CompaniesTable companies={filteredCompanies} onUpdated={fetchCompanies} />
        )}
      </main>
    </>
  )
}

export default Companies