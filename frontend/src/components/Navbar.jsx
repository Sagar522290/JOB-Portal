import React, { useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { setUser } from '../redux/authSlice'
import { BriefcaseBusiness, LogOut, Menu, UserRound, X } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { USER_API_BASE_URL } from '../utils/constant'
import { persistor } from '../redux/store'

const Navbar = () => {
  const { user } = useSelector(store => store.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const displayName = user?.fullname || user?.name || 'User'
  const isRecruiter = user?.role === 'recruiter'
  const closeMobileMenu = () => setMobileMenuOpen(false)
  const navigation = isRecruiter
    ? [
        { label: 'Companies', path: '/admin/companies' },
        { label: 'Jobs', path: '/admin/jobs' },
      ]
    : [
        { label: 'Home', path: '/' },
        { label: 'Jobs', path: '/jobs' },
        { label: 'Browser', path: '/browser' },
      ]

  useEffect(() => {
    const closeDrawerOnDesktop = () => {
      if (window.innerWidth >= 768) closeMobileMenu()
    }

    window.addEventListener('resize', closeDrawerOnDesktop)
    return () => window.removeEventListener('resize', closeDrawerOnDesktop)
  }, [])

  const handleLogout = async () => {
    try {
      await axios.post(`${USER_API_BASE_URL}/logout`, {}, {
        withCredentials: true,
        timeout: 3000,
      })
      toast.success('Logged out successfully.')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Server logout timed out; local session was cleared.')
    }

    dispatch(setUser(null))
    await persistor.purge()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <div aria-hidden="true" className="h-[65px] md:h-[77px]" />
      <nav className="fixed inset-x-0 top-0 z-40 border-b border-gray-100 bg-white shadow-sm">
      <div className="flex min-w-0 items-center justify-between gap-2 px-3 py-3 sm:px-4 md:px-8 lg:px-10 md:py-4">
        <Link to="/" aria-label="JobPortal home" onClick={closeMobileMenu} className="shrink-0">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Job<span className="text-[#F83002]">Portal</span></h1>
        </Link>
        <div className="flex min-w-0 items-center gap-2 sm:gap-3 lg:gap-5">
          <ul className="hidden md:flex font-medium items-center gap-8">
            {navigation.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `relative inline-block py-1 transition-colors duration-200 hover:text-[#6A38C2] after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:bg-[#6A38C2] after:transition-transform after:duration-200 ${isActive ? 'text-[#6A38C2] after:scale-x-100' : 'after:origin-left after:scale-x-0 hover:after:scale-x-100'}`}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {
            !user ? (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link to="/login" className="rounded-md border px-2 py-2 text-sm hover:bg-gray-100 sm:px-4">Login</Link>
                <Link to="/signup" className="hidden rounded-md bg-[#6A38C2] px-4 py-2 text-sm text-white hover:bg-[#5b30a6] sm:block">Signup</Link>
              </div>
            ) : (
              <Popover>
                <PopoverTrigger asChild>
                  <Avatar className="h-9 w-9 cursor-pointer ring-2 ring-transparent transition-all hover:ring-[#6A38C2]/25 focus:outline-none focus:ring-[#6A38C2]/40 sm:h-10 sm:w-10 md:h-11 md:w-11">
                    <AvatarImage src={user?.profile?.profilePhoto } alt="User Avatar" />
                    <AvatarFallback>{displayName[0]}</AvatarFallback>
                  </Avatar>
                </PopoverTrigger>
                <PopoverContent className="w-[280px] overflow-hidden rounded-xl border-gray-200 p-0 shadow-xl">
                  <div className="flex items-center gap-3 bg-gradient-to-br from-[#6A38C2]/10 to-white px-4 py-4">
                    <Avatar className="h-12 w-12 ring-2 ring-white">
                      <AvatarImage src={user?.profile?.profilePhoto} />
                      <AvatarFallback>{displayName[0]}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <h4 className="truncate font-semibold text-gray-900">{displayName}</h4>
                      <p className="truncate text-sm text-gray-500">
                        {user.description || user.email || (isRecruiter ? 'Recruiter account' : 'Job seeker account')}
                      </p>
                    </div>
                  </div>
                  <div className="m-2 flex flex-col gap-1">
                    {!isRecruiter && (
                      <Link
                        to="/profile"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium text-gray-700 transition-colors hover:bg-[#6A38C2]/10 hover:text-[#6A38C2]"
                      >
                        <UserRound className="h-4 w-4" />
                        View Profile
                      </Link>
                    )}
                    {!isRecruiter && (
                      <Link
                        to="/appliedjobs"
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium text-gray-700 transition-colors hover:bg-[#6A38C2]/10 hover:text-[#6A38C2]"
                      >
                        <BriefcaseBusiness className="h-4 w-4" />
                        Applied Jobs
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
            )
          }
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((current) => !current)}
            className="grid h-10 w-10 place-items-center rounded-md border border-gray-200 text-gray-700 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <div id="mobile-navigation" className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-gray-100 px-3 py-3 sm:px-4 md:hidden">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobileMenu}
              className={({ isActive }) => `block rounded-lg px-3 py-2.5 font-medium ${isActive ? 'bg-[#6A38C2]/10 text-[#6A38C2]' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              {item.label}
            </NavLink>
          ))}
          {!user && (
            <>
              <div className="my-2 border-t border-gray-100" />
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="block rounded-lg px-3 py-2.5 font-medium text-gray-700 hover:bg-gray-100"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={closeMobileMenu}
                className="mt-1 block rounded-lg bg-[#6A38C2] px-3 py-2.5 text-center font-medium text-white hover:bg-[#5b30a6]"
              >
                Signup
              </Link>
            </>
          )}
          {user && (
            <>
              {!isRecruiter && (
                <>
                  <div className="my-2 border-t border-gray-100" />
                  <Link
                    to="/profile"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <UserRound className="h-4 w-4" />
                    View Profile
                  </Link>
                  <Link
                    to="/appliedjobs"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <BriefcaseBusiness className="h-4 w-4" />
                    Applied Jobs
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu()
                  void handleLogout()
                }}
                className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          )}
        </div>
      )}
      </nav>
    </>
  )
}

export default Navbar
