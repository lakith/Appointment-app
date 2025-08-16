'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Shield, Search, MapPin, Clock, FileText, X, Calendar } from 'lucide-react';

interface Department {
  id: string;
  name: string;
  description: string;
  location: string;
}

interface Service {
  id: string;
  name: string;
  description: string;
  estimatedDuration: number;
  fee: number;
  department: Department;
  requirements: string;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    phone: '',
    nic: '',
    date: '',
    time: '',
    notes: ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingMessage, setBookingMessage] = useState('');
  const [createdAppointment, setCreatedAppointment] = useState<any>(null);
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    // Check authentication status
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        setIsAuthenticated(true);
        setCurrentUser(user);
        // Pre-fill form with user data
        setBookingForm(prev => ({
          ...prev,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          phone: user.phone || '',
          nic: user.nicNumber || ''
        }));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    
    fetchServices();
    fetchDepartments();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/services`);
      if (response.ok) {
        const data = await response.json();
        // The API returns { services: [...] }, so we need to extract the services array
        setServices(Array.isArray(data) ? data : data.services || []);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
      setServices([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/departments`);
      if (response.ok) {
        const data = await response.json();
        // Handle both array and object with departments property
        setDepartments(Array.isArray(data) ? data : data.departments || []);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
      setDepartments([]); // Set empty array on error
    }
  };

  const filteredServices = (services || []).filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === '' || service.department.id === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  const parseRequirements = (requirements: string | null) => {
    if (!requirements) return [];
    try {
      return JSON.parse(requirements);
    } catch {
      return requirements.split(',').map(req => req.trim());
    }
  };

  const handleBookingClick = (service: Service) => {
    setSelectedService(service);
    setShowBookingModal(true);
    setBookingMessage('');
    setBookingError('');
    setCreatedAppointment(null);
  };

  const handleBookingFormChange = (field: string, value: string) => {
    setBookingForm(prev => ({ ...prev, [field]: value }));
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService) return;

    setBookingLoading(true);
    setBookingError('');
    setBookingMessage('');

    try {
      // Check if user is logged in
      const token = localStorage.getItem('token');
      const isAuthenticated = !!token;
      
      // Choose endpoint based on authentication status
      const endpoint = isAuthenticated 
        ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/appointments`
        : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/appointments/public`;
      
      // Prepare headers
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      // Add authorization header if authenticated
      if (isAuthenticated) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // Prepare request body based on authentication status
      const requestBody = isAuthenticated ? {
        // Authenticated user - use simplified payload
        serviceId: selectedService.id,
        appointmentDate: new Date(`${bookingForm.date}T${bookingForm.time}`).toISOString(),
        notes: bookingForm.notes || undefined
      } : {
        // Public booking - include all customer details
        serviceId: selectedService.id,
        customerName: bookingForm.name,
        customerEmail: bookingForm.email,
        customerPhone: bookingForm.phone,
        customerNIC: bookingForm.nic,
        appointmentDate: new Date(`${bookingForm.date}T${bookingForm.time}`).toISOString(),
        notes: bookingForm.notes || undefined
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
      });

      if (response.ok) {
        const result = await response.json();
        const appointment = result.appointment || result;
        
        setCreatedAppointment(appointment);
        setBookingMessage('Appointment booked successfully! You will receive a confirmation email shortly.');
        
        setBookingForm({
          name: '',
          email: '',
          phone: '',
          nic: '',
          date: '',
          time: '',
          notes: ''
        });
        setTimeout(() => {
          setShowBookingModal(false);
          setBookingMessage('');
          setCreatedAppointment(null);
        }, 5000); // Extended time to view QR code
      } else {
        const errorData = await response.json();
        setBookingError(errorData.message || 'Failed to book appointment. Please try again.');
      }
    } catch {
      setBookingError('Network error. Please check your connection and try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">
                Government Services
              </h1>
            </div>
            <div className="flex space-x-4">
              <Link
                href="/"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                Home
              </Link>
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filter Section */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder="Search services..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredServices.map((service) => (
            <div key={service.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                  <span className="text-sm font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded">
                    LKR {service.fee}
                  </span>
                </div>
                
                <p className="text-gray-600 mb-4">{service.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 mr-2" />
                    {service.department.name}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Clock className="h-4 w-4 mr-2" />
                    {service.estimatedDuration} minutes
                  </div>
                </div>

                {service.requirements && (
                  <div className="mb-4">
                    <div className="flex items-center text-sm text-gray-700 mb-2">
                      <FileText className="h-4 w-4 mr-2" />
                      Required Documents:
                    </div>
                    <ul className="text-xs text-gray-600 list-disc list-inside">
                      {parseRequirements(service.requirements).map((req: string, index: number) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <button 
                  onClick={() => handleBookingClick(service)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No services found matching your criteria.</p>
          </div>
        )}
      </main>

      {/* Booking Modal */}
      {showBookingModal && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Book Appointment</h3>
                  <p className="text-sm text-gray-600">{selectedService.name}</p>
                  <p className="text-sm text-blue-600">Fee: LKR {selectedService.fee}</p>
                </div>
                <button
                  onClick={() => {
                    setShowBookingModal(false);
                    setCreatedAppointment(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              {bookingMessage && (
                <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
                  <p className="font-medium">{bookingMessage}</p>
                  {createdAppointment && createdAppointment.qrCode && (
                    <div className="mt-3 space-y-2 text-center">
                      <p className="text-sm font-medium">Reference: {createdAppointment.reference}</p>
                      <div className="flex justify-center">
                        <img 
                          src={createdAppointment.qrCode} 
                          alt="Appointment QR Code" 
                          className="w-32 h-32 border border-gray-200 rounded"
                        />
                      </div>
                      <p className="text-xs text-green-600">Save this QR code for your appointment</p>
                    </div>
                  )}
                </div>
              )}

              {bookingError && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                  {bookingError}
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="space-y-4">
                {!isAuthenticated && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={bookingForm.name}
                        onChange={(e) => handleBookingFormChange('name', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={bookingForm.email}
                        onChange={(e) => handleBookingFormChange('email', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={bookingForm.phone}
                        onChange={(e) => handleBookingFormChange('phone', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        NIC Number *
                      </label>
                      <input
                        type="text"
                        required
                        value={bookingForm.nic}
                        onChange={(e) => handleBookingFormChange('nic', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                      />
                    </div>
                  </>
                )}

                {isAuthenticated && (
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                    <p className="text-sm text-blue-800">
                      <strong>Booking as:</strong> {currentUser?.firstName} {currentUser?.lastName} ({currentUser?.email})
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Calendar className="h-4 w-4 inline mr-1" />
                      Date *
                    </label>
                    <input
                      type="date"
                      required
                      min={getTomorrowDate()}
                      value={bookingForm.date}
                      onChange={(e) => handleBookingFormChange('date', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      <Clock className="h-4 w-4 inline mr-1" />
                      Time *
                    </label>
                    <select
                      required
                      value={bookingForm.time}
                      onChange={(e) => handleBookingFormChange('time', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    >
                      <option value="">Select time</option>
                      <option value="09:00">9:00 AM</option>
                      <option value="10:00">10:00 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="12:00">12:00 PM</option>
                      <option value="14:00">2:00 PM</option>
                      <option value="15:00">3:00 PM</option>
                      <option value="16:00">4:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Additional Notes
                  </label>
                  <textarea
                    rows={3}
                    value={bookingForm.notes}
                    onChange={(e) => handleBookingFormChange('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                    placeholder="Any additional information or special requirements..."
                  />
                </div>

                {selectedService.requirements && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                    <h4 className="text-sm font-medium text-yellow-800 mb-2">Required Documents:</h4>
                    <ul className="text-xs text-yellow-700 list-disc list-inside space-y-1">
                      {parseRequirements(selectedService.requirements).map((req: string, index: number) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBookingModal(false);
                      setCreatedAppointment(null);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={bookingLoading}
                    className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {bookingLoading ? 'Booking...' : 'Book Appointment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
