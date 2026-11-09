import React from 'react'
import Navbar from './Navbar'
import Job from './Job'
import { useSelector } from 'react-redux'
import useGetAllJobs from '../hooks/useGetAllJobs'

const Browser = () => {
  useGetAllJobs()
  const jobs = useSelector((store) => store.job.allJobs)

  return (
    <>
    <Navbar/>
    <div className='mx-auto my-6 max-w-7xl px-4 sm:my-10 sm:px-6 lg:px-8'>
      <h1 className='my-6 text-xl font-bold sm:my-10'>Search Result ({jobs.length})</h1>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
      {
        jobs.filter(Boolean).map((job)=>{
          return(
             <Job key={job._id} job={job}/>
          )
        })
      }
      </div>
    </div>
    </>
  )
}

export default Browser