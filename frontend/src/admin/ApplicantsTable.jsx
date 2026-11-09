import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { ArrowLeft, Download, LoaderCircle, Mail, Phone, Users } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { APPLICATION_API_END_POINT } from "../utils/constant";

const statusStyles = {
  pending: "bg-yellow-100 text-yellow-800",
  accepted: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800"
};

const ApplicantsTable = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const fetchApplicants = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${APPLICATION_API_END_POINT}/${id}/applicants`, {
        withCredentials: true
      });
      setJob(response.data.job || null);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load applicants.");
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    queueMicrotask(fetchApplicants);
  }, [fetchApplicants]);

  const updateStatus = async (applicationId, status) => {
    setUpdatingId(applicationId);
    try {
      await axios.post(`${APPLICATION_API_END_POINT}/status/${applicationId}/update`, { status }, {
        withCredentials: true
      });
      setJob((current) => ({
        ...current,
        applications: current.applications.map((application) =>
          application._id === applicationId ? { ...application, status } : application
        )
      }));
      toast.success("Applicant status updated.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update applicant status.");
    } finally {
      setUpdatingId("");
    }
  };

  const applications = Array.isArray(job?.applications)
    ? job.applications.filter((application) => application?.applicant)
    : [];

  return (
    <>
      <Navbar />
      <main className="mx-auto min-h-[calc(100vh-80px)] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/admin/jobs" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#6A38C2]">
          <ArrowLeft className="h-4 w-4" />
          Back to jobs
        </Link>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
          <p className="text-sm font-semibold text-[#6A38C2]">Recruiter dashboard</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">{job?.title || "Job Applicants"}</h1>
          </div>
          {!loading && job && (
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-purple-50 px-4 py-2 text-sm font-semibold text-[#6A38C2]">
              <Users className="h-4 w-4" />
              {applications.length} {applications.length === 1 ? "Applicant" : "Applicants"}
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-8 rounded-xl border border-gray-200 bg-white py-16 text-center text-gray-500">Loading applicants...</div>
        ) : applications.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-gray-400" />
            <h2 className="mt-4 text-lg font-semibold text-gray-900">No applicants yet</h2>
            <p className="mt-1 text-sm text-gray-500">Applications for this job will appear here.</p>
          </div>
        ) : (
          <>
            <div className="mt-8 hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] text-left">
                <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">#</th>
                    <th className="px-5 py-4 font-semibold">Applicant</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Phone</th>
                    <th className="px-5 py-4 font-semibold">Applied</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">Resume</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {applications.map((application, index) => {
                    const applicant = application.applicant || {};
                    return (
                      <tr key={application._id} className="hover:bg-gray-50">
                        <td className="px-5 py-4 text-sm text-gray-500">{index + 1}</td>
                        <td className="px-5 py-4 font-semibold text-gray-900">{applicant.fullname || "Unknown"}</td>
                        <td className="px-5 py-4 text-sm text-gray-600">{applicant.email || "-"}</td>
                        <td className="px-5 py-4 text-sm text-gray-600">{applicant.phoneNumber || "-"}</td>
                        <td className="px-5 py-4 text-sm text-gray-600">
                          {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "-"}
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={application.status || "pending"}
                            disabled={updatingId === application._id}
                            onChange={(event) => updateStatus(application._id, event.target.value)}
                            className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold outline-none disabled:cursor-wait disabled:opacity-60 ${statusStyles[application.status || "pending"]}`}
                          >
                            <option value="pending">Pending</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="px-5 py-4 text-right">
                          {applicant.profile?.resume ? (
                            <a
                              href={applicant.profile.resume}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:border-[#6A38C2] hover:text-[#6A38C2]"
                            >
                              <Download className="h-4 w-4" />
                              Resume
                            </a>
                          ) : (
                            <span className="text-sm text-gray-400">Not uploaded</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                </table>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:hidden">
              {applications.map((application, index) => {
                const applicant = application.applicant || {};
                const status = application.status || "pending";
                return (
                  <article key={application._id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#6A38C2]">Applicant #{index + 1}</p>
                        <h2 className="mt-1 truncate text-lg font-bold text-gray-900">{applicant.fullname || "Unknown applicant"}</h2>
                      </div>
                      {updatingId === application._id && <LoaderCircle className="h-5 w-5 animate-spin text-[#6A38C2]" />}
                    </div>
                    <div className="mt-4 space-y-2 text-sm text-gray-600">
                      <p className="flex items-center gap-2 break-all"><Mail className="h-4 w-4 shrink-0" />{applicant.email || "-"}</p>
                      <p className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" />{applicant.phoneNumber || "-"}</p>
                      <p>Applied: {application.createdAt ? new Date(application.createdAt).toLocaleDateString() : "-"}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <select
                        value={status}
                        disabled={updatingId === application._id}
                        onChange={(event) => updateStatus(application._id, event.target.value)}
                        className={`min-w-28 rounded-full border-0 px-3 py-2 text-sm font-semibold outline-none disabled:cursor-wait disabled:opacity-60 ${statusStyles[status]}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="accepted">Accepted</option>
                        <option value="rejected">Rejected</option>
                      </select>
                      {applicant.profile?.resume ? (
                        <a href={applicant.profile.resume} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700">
                          <Download className="h-4 w-4" />
                          Resume
                        </a>
                      ) : (
                        <span className="text-sm text-gray-400">No resume</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default ApplicantsTable;
