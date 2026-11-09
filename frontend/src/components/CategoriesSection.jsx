import React from 'react'
import { Carousel } from 'react-responsive-carousel'
import 'react-responsive-carousel/lib/styles/carousel.min.css'
import { useNavigate } from 'react-router-dom'

const CategoriesSection = () => {
    const navigate = useNavigate()
    const categories = [
        "Software Development",
        "Data Science",
        "Graphic Design",
        "Marketing",
        "Frontend Development",
        "Backend Development",
        "Full Stack Development",
    ]


    
    const categorySlides = categories.reduce((slides, category, index) => {
        const slideIndex = Math.floor(index / 3)
        slides[slideIndex] ??= []
        slides[slideIndex].push(category)
        return slides
    }, [])

    return (
        <section className="py-6 sm:py-10" aria-labelledby="job-categories-heading">
            <div className="mx-auto max-w-5xl px-4 text-center">
                <p className="text-sm font-semibold uppercase tracking-widest text-[#6A38C2]">Explore opportunities</p>
                <h2 id="job-categories-heading" className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
                    Browse by category
                </h2>
            </div>
            <Carousel
                className="relative mx-auto mt-8 w-full max-w-5xl px-4"
                showArrows
                showThumbs={false}
                showStatus={false}
                renderArrowPrev={(clickHandler, hasPrev) => (
                    <button
                        type="button"
                        onClick={clickHandler}
                        disabled={!hasPrev}
                        aria-label="Previous category"
                        className="absolute left-2 top-[52px] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#6A38C2] bg-white text-2xl text-[#6A38C2] shadow-md hover:bg-[#6A38C2] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <i className="fa-solid fa-circle-arrow-left" aria-hidden="true"></i>
                    </button>
                )}
                renderArrowNext={(clickHandler, hasNext) => (
                    <button
                        type="button"
                        onClick={clickHandler}
                        disabled={!hasNext}
                        aria-label="Next category"
                        className="absolute right-2 top-[52px] z-20 flex h-10 w-10 items-center justify-center rounded-full border border-[#6A38C2] bg-white text-2xl text-[#6A38C2] shadow-md hover:bg-[#6A38C2] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <i className="fa-solid fa-circle-arrow-right" aria-hidden="true"></i>
                    </button>
                )}
            >
                {categorySlides.map((slide, slideIndex) => (
                    <div key={slideIndex} className="grid grid-cols-1 gap-4 px-12 pb-10 sm:grid-cols-2 lg:grid-cols-3">
                        {slide.map((category) => (
                            <button
                                key={category}
                                type="button"
                                onClick={() => navigate(`/jobs?category=${encodeURIComponent(category)}`)}
                                className="mt-5 rounded-full border border-[#6A38C2] bg-white px-6 py-4 text-sm font-semibold text-[#6A38C2] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#6A38C2] hover:text-white hover:shadow-lg active:scale-95"
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                ))}
            </Carousel>
        </section>
    )
}

export default CategoriesSection
