import React, { useState } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { Building2, MoreVertical, Pencil, Trash2, X } from 'lucide-react'
import { COMPANY_API_END_POINT } from '../utils/constant'
import { Popover, PopoverContent, PopoverTrigger } from '../components/ui/popover'

const CompaniesTable = ({ companies, onUpdated }) => {
  const [editingCompany, setEditingCompany] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState('')

  const updateCompany = async (event) => {
    event.preventDefault()
    if (!editingCompany.name?.trim()) {
      toast.error('Company name is required.')
      return
    }

    setSaving(true)
    try {
      await axios.put(`${COMPANY_API_END_POINT}/update/${editingCompany._id}`, {
        name: editingCompany.name.trim(),
        description: editingCompany.description?.trim() || '',
        location: editingCompany.location?.trim() || '',
        website: editingCompany.website?.trim() || '',
      }, {
        withCredentials: true
      })
      toast.success('Company updated successfully.')
      setEditingCompany(null)
      await onUpdated()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update company.')
    } finally {
      setSaving(false)
    }
  }

  const updateField = (event) => {
    const { name, value } = event.target
    setEditingCompany((current) => ({ ...current, [name]: value }))
  }

  const deleteCompany = async (company) => {
    if (!window.confirm(`Delete ${company.name}? Its jobs and applications will also be deleted.`)) return

    setDeletingId(company._id)
    try {
      await axios.delete(`${COMPANY_API_END_POINT}/delete/${company._id}`, {
        withCredentials: true
      })
      toast.success('Company deleted successfully.')
      await onUpdated()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete company.')
    } finally {
      setDeletingId('')
    }
  }

  return (
    <>
      <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Company</th>
                <th className="px-5 py-4 font-semibold">Location</th>
                <th className="px-5 py-4 font-semibold">Website</th>
                <th className="px-5 py-4 font-semibold">Created</th>
                <th className="px-5 py-4 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {companies.map((company) => (
                <tr key={company._id} className="transition hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#6A38C2]/10 text-[#6A38C2]">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{company.name}</p>
                        {company.description && (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-gray-500">{company.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">{company.location || 'Not added'}</td>
                  <td className="px-5 py-4 text-sm">
                    {company.website ? (
                      <a
                        href={company.website}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#6A38C2] hover:underline"
                      >
                        Visit website
                      </a>
                    ) : (
                      <span className="text-gray-400">Not added</span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {company.createdAt ? new Date(company.createdAt).toLocaleDateString() : 'Unknown'}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end">
                      <Popover>
                        <PopoverTrigger>
                          <button
                            type="button"
                            aria-label={`Actions for ${company.name}`}
                            className="grid h-9 w-9 place-items-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-[#6A38C2]"
                          >
                            <MoreVertical className="h-5 w-5" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent placement="top" className="w-44">
                          <button
                            type="button"
                            onClick={() => setEditingCompany({ ...company })}
                            aria-label={`Edit ${company.name}`}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-[#6A38C2]/10 hover:text-[#6A38C2]"
                          >
                            <Pencil className="h-4 w-4" />
                            Edit company
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCompany(company)}
                            disabled={deletingId === company._id}
                            aria-label={`Delete ${company.name}`}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <Trash2 className="h-4 w-4" />
                            {deletingId === company._id ? 'Deleting...' : 'Delete company'}
                          </button>
                        </PopoverContent>
                      </Popover>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editingCompany && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/40 px-3 py-4 sm:px-4 sm:py-8">
          <form onSubmit={updateCompany} className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl sm:max-h-[calc(100vh-4rem)] sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit company</h2>
              <button type="button" aria-label="Close edit form" onClick={() => setEditingCompany(null)} className="rounded-md p-2 text-gray-500 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6 space-y-4">
              <label className="block text-sm font-semibold text-gray-800">
                Company name
                <input name="name" value={editingCompany.name || ''} onChange={updateField} required className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
              </label>
              <label className="block text-sm font-semibold text-gray-800">
                Description
                <textarea name="description" value={editingCompany.description || ''} onChange={updateField} rows="3" className="mt-2 w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
              </label>
              <label className="block text-sm font-semibold text-gray-800">
                Location
                <input name="location" value={editingCompany.location || ''} onChange={updateField} className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
              </label>
              <label className="block text-sm font-semibold text-gray-800">
                Website
                <input name="website" value={editingCompany.website || ''} onChange={updateField} type="url" placeholder="https://example.com" className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2.5 font-normal outline-none focus:border-[#6A38C2]" />
              </label>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditingCompany(null)} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving} className="rounded-lg bg-[#6A38C2] px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export default CompaniesTable