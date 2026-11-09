import React from 'react'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Home } from './components/Home'
import { Login } from './components/auth/login'
import Signup from './components/auth/Signup'
import Jobs from './components/Jobs'
import Browser from './components/Browser'
import Profile from './components/Profile'
import AppliedJobTable from './components/AppliedJobTable'
import JobDescription from './components/JobDescription'
import Companies from './admin/Companies'
import AdminJobs from './admin/AdminJobs'
import ApplicantsTable from './admin/ApplicantsTable'
import ProtectedRoute from './admin/ProtectedRoute'
import LegalPage from './components/LegalPage'

const App = () => {

  const appRouter = createBrowserRouter([
    {
      path: '/', element: <Home />
    },
    {
      path: '/login', element: <Login />
    },
    {
      path: '/signup', element: <Signup />
    },
    {
      path: '/jobs', element: <Jobs />
    },
    {
      path: '/description/:id', element: <JobDescription />
    },
    {
      path: '/browser', element: <Browser />
    },
    {
      path: '/profile', element: <Profile />
    },
    {
      path: '/appliedjobs', element: <AppliedJobTable />
    },
    {
      path: '/privacy', element: <LegalPage title="Privacy Policy" />
    },
    {
      path: '/terms', element: <LegalPage title="Terms of Service" />
    },

    // Admin panel
    {
      element: <ProtectedRoute />,
      children: [
        { path: "/admin/companies", element: <Companies /> },
        { path: "/admin/jobs", element: <AdminJobs /> },
        { path: "/admin/jobs/:id/applicants", element: <ApplicantsTable /> }
      ]
    },
  ])

  return (
    <>
      <RouterProvider router={appRouter}>
      </RouterProvider>
    </>
  )
}

export default App