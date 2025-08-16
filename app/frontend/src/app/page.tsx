import Link from 'next/link';
import { ArrowRight, Calendar, FileText, Users, Shield } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">
                Government Services Portal
              </h1>
            </div>
            <div className="flex space-x-4">
              <Link
                href="/login"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 sm:text-5xl">
            Book Government Service Appointments
          </h2>
          <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
            Streamline your government service experience. Book appointments online, 
            upload documents in advance, and avoid long waiting times.
          </p>
          <div className="mt-10">
            <Link
              href="/services"
              className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Browse Services
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="text-center">
              <div className="flex justify-center">
                <Calendar className="h-12 w-12 text-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                Easy Appointment Booking
              </h3>
              <p className="mt-2 text-gray-600">
                Book appointments for government services with our interactive calendar interface.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center">
                <FileText className="h-12 w-12 text-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                Document Pre-submission
              </h3>
              <p className="mt-2 text-gray-600">
                Upload required documents beforehand to speed up your in-person visit.
              </p>
            </div>

            <div className="text-center">
              <div className="flex justify-center">
                <Users className="h-12 w-12 text-blue-600" />
              </div>
              <h3 className="mt-4 text-lg font-medium text-gray-900">
                Government Officer Interface
              </h3>
              <p className="mt-2 text-gray-600">
                Officers can manage appointments and review documents efficiently.
              </p>
            </div>
          </div>
        </div>

        {/* Services */}
        <div className="mt-20">
          <h3 className="text-2xl font-bold text-gray-900 text-center mb-10">
            Available Services
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="font-semibold text-gray-900">Department of Motor Traffic</h4>
              <p className="text-sm text-gray-600 mt-2">
                Driving licenses, vehicle registration, and traffic services
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="font-semibold text-gray-900">Immigration & Emigration</h4>
              <p className="text-sm text-gray-600 mt-2">
                Passport services, visa processing, and immigration matters
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="font-semibold text-gray-900">Registrar General</h4>
              <p className="text-sm text-gray-600 mt-2">
                Birth certificates, death certificates, and civil registration
              </p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
              <h4 className="font-semibold text-gray-900">National Registration</h4>
              <p className="text-sm text-gray-600 mt-2">
                National Identity Cards and population registration
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 mt-20">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600">
              © 2025 Government Services Portal. Built for the people of Sri Lanka.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
