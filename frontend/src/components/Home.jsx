import React, { useEffect } from 'react'
import Navbar from './Navbar'
import { HeroSection } from './HeroSection'
import CategoriesSection from './CategoriesSection'
import Footer from './Footer'
import LatestJobs from './LatestJobs'
import useGetAllJobs from '../hooks/useGetAllJobs'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'


export const Home = () => {
  useGetAllJobs()
  const user = useSelector((state) => state.auth.user)
  const navigate = useNavigate()
  useEffect(() => {
    if (user?.role === 'recruiter') {
      navigate('/admin/companies', { replace: true })
    }
  }, [navigate, user])

  return (
    <>
    <Navbar/>
    <HeroSection/>
    <CategoriesSection/>
    <LatestJobs/>
    <Footer/>
    </>
  )
}
