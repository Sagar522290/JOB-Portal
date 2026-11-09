import Navbar from './Navbar'
import Footer from './Footer'

const LegalPage = ({ title }) => (
  <>
    <Navbar />
    <main className="mx-auto min-h-[50vh] w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      <p className="mt-4 text-gray-600">
        This page is a placeholder. The official {title.toLowerCase()} will be published here.
      </p>
    </main>
    <Footer />
  </>
)

export default LegalPage
