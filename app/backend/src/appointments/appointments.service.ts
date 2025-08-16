import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { QRCodeService } from '../common/qr-code.service';
import { CreateAppointmentDto, UpdateAppointmentDto, AppointmentQueryDto } from './dto/appointment.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private prisma: PrismaService,
    private qrCodeService: QRCodeService
  ) {}

  private async generateQRCodeForAppointment(appointment: any): Promise<string> {
    try {
      const customerName = appointment.user 
        ? `${appointment.user.firstName} ${appointment.user.lastName}`
        : appointment.customerName || 'Guest';

      const appointmentDate = new Date(appointment.appointmentDate);
      const qrData = {
        appointmentId: appointment.id,
        reference: appointment.reference,
        service: appointment.service.name,
        department: appointment.department.name,
        date: appointmentDate.toDateString(),
        time: appointmentDate.toTimeString().slice(0, 8),
        customerName,
        status: appointment.status,
      };

      return await this.qrCodeService.generateAppointmentQR(qrData);
    } catch (error) {
      console.error('Error generating QR code for appointment:', error);
      return '';
    }
  }

  async create(userId: string, createAppointmentDto: CreateAppointmentDto) {
    const { serviceId, appointmentDate, notes } = createAppointmentDto;

    // Check if service exists
    const service = await this.prisma.service.findUnique({
      where: { id: serviceId },
      include: { department: true },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    if (!service.isActive) {
      throw new BadRequestException('Service is not currently available');
    }

    // Check if appointment date is in the future
    const appointmentDateTime = new Date(appointmentDate);
    if (appointmentDateTime <= new Date()) {
      throw new BadRequestException('Appointment date must be in the future');
    }

    // Check if user already has an appointment for the same service on the same day
    const startOfDay = new Date(appointmentDateTime);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDateTime);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAppointment = await this.prisma.appointment.findFirst({
      where: {
        userId,
        serviceId,
        appointmentDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          not: 'CANCELLED',
        },
      },
    });

    if (existingAppointment) {
      throw new ConflictException('You already have an appointment for this service on this date');
    }

    // Create appointment
    const appointment = await this.prisma.appointment.create({
      data: {
        userId,
        serviceId,
        departmentId: service.departmentId,
        appointmentDate: appointmentDateTime,
        notes,
        status: 'PENDING',
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            description: true,
            estimatedDuration: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    // Generate QR code for the appointment
    const qrCode = await this.generateQRCodeForAppointment(appointment);
    
    // Update appointment with QR code
    const updatedAppointment = await this.prisma.appointment.update({
      where: { id: appointment.id },
      data: { qrCode },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            description: true,
            estimatedDuration: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });

    return updatedAppointment;
  }

  async createPublic(createAppointmentDto: CreateAppointmentDto) {
    const { serviceId, appointmentDate, notes, customerName, customerEmail, customerPhone, customerNIC } = createAppointmentDto;

    // Check if service exists
    const service = await this.prisma.service.findUnique({
      where: { id: serviceId },
      include: { department: true },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    if (!service.isActive) {
      throw new BadRequestException('Service is not currently available');
    }

    // Check if appointment date is in the future
    const appointmentDateTime = new Date(appointmentDate);
    if (appointmentDateTime <= new Date()) {
      throw new BadRequestException('Appointment date must be in the future');
    }

    // For public bookings, check if there's already an appointment with the same email/phone for the same service on the same day
    const startOfDay = new Date(appointmentDateTime);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(appointmentDateTime);
    endOfDay.setHours(23, 59, 59, 999);

    const existingAppointment = await this.prisma.appointment.findFirst({
      where: {
        serviceId,
        appointmentDate: {
          gte: startOfDay,
          lte: endOfDay,
        },
        status: {
          not: 'CANCELLED',
        },
        OR: [
          { customerEmail },
          { customerPhone }
        ],
      },
    });

    if (existingAppointment) {
      throw new ConflictException('An appointment with this email or phone number already exists for this service on this date');
    }

    // Create public appointment (without userId)
    const appointment = await this.prisma.appointment.create({
      data: {
        serviceId,
        departmentId: service.departmentId,
        appointmentDate: appointmentDateTime,
        notes,
        status: 'PENDING',
        customerName,
        customerEmail,
        customerPhone,
        customerNIC,
      },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            description: true,
            estimatedDuration: true,
            fee: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
            address: true,
            phone: true,
          },
        },
      },
    });

    // Generate QR code for the appointment
    const qrCode = await this.generateQRCodeForAppointment(appointment);
    
    // Update appointment with QR code
    const updatedAppointment = await this.prisma.appointment.update({
      where: { id: appointment.id },
      data: { qrCode },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            description: true,
            estimatedDuration: true,
            fee: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
            address: true,
            phone: true,
          },
        },
      },
    });

    return {
      appointment: updatedAppointment,
      message: 'Appointment booked successfully! You will receive a confirmation email shortly.',
    };
  }

  async findAll(query: AppointmentQueryDto, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (query.status) {
      where.status = query.status;
    }

    if (query.departmentId) {
      where.departmentId = query.departmentId;
    }

    if (query.serviceId) {
      where.serviceId = query.serviceId;
    }

    if (query.userId) {
      where.userId = query.userId;
    }

    if (query.fromDate || query.toDate) {
      where.appointmentDate = {};
      if (query.fromDate) {
        where.appointmentDate.gte = new Date(query.fromDate);
      }
      if (query.toDate) {
        where.appointmentDate.lte = new Date(query.toDate);
      }
    }

    const [appointments, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
          service: {
            select: {
              id: true,
              name: true,
              description: true,
              estimatedDuration: true,
            },
          },
          department: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
        },
        orderBy: {
          appointmentDate: 'asc',
        },
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      appointments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            nicNumber: true,
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            description: true,
            estimatedDuration: true,
            requirements: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
            address: true,
            phone: true,
            email: true,
          },
        },
        documents: {
          select: {
            id: true,
            fileName: true,
            fileSize: true,
            mimeType: true,
            uploadedAt: true,
          },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return appointment;
  }

  async findUserAppointments(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [appointments, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where: { userId },
        skip,
        take: limit,
        include: {
          service: {
            select: {
              id: true,
              name: true,
              description: true,
              estimatedDuration: true,
            },
          },
          department: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
        },
        orderBy: {
          appointmentDate: 'desc',
        },
      }),
      this.prisma.appointment.count({ where: { userId } }),
    ]);

    return {
      appointments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(id: string, updateAppointmentDto: UpdateAppointmentDto, userRole?: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // Only allow status updates by officers and admins
    if (updateAppointmentDto.status && userRole !== 'OFFICER' && userRole !== 'ADMIN') {
      throw new BadRequestException('Only officers and admins can update appointment status');
    }

    // Validate appointment date if being updated
    if (updateAppointmentDto.appointmentDate) {
      const appointmentDateTime = new Date(updateAppointmentDto.appointmentDate);
      if (appointmentDateTime <= new Date()) {
        throw new BadRequestException('Appointment date must be in the future');
      }
    }

    return this.prisma.appointment.update({
      where: { id },
      data: updateAppointmentDto,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            description: true,
            estimatedDuration: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });
  }

  async cancel(id: string, userId: string, userRole?: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    // Only allow user to cancel their own appointment, or officers/admins to cancel any
    if (appointment.userId !== userId && userRole !== 'OFFICER' && userRole !== 'ADMIN') {
      throw new BadRequestException('You can only cancel your own appointments');
    }

    if (appointment.status === 'CANCELLED') {
      throw new BadRequestException('Appointment is already cancelled');
    }

    if (appointment.status === 'COMPLETED') {
      throw new BadRequestException('Cannot cancel completed appointment');
    }

    return this.prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
          },
        },
        service: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
        department: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
      },
    });
  }

  async getAppointmentStats(departmentId?: string) {
    const where = departmentId ? { departmentId } : {};

    const [
      total,
      pending,
      confirmed,
      completed,
      cancelled,
    ] = await Promise.all([
      this.prisma.appointment.count({ where }),
      this.prisma.appointment.count({ where: { ...where, status: 'PENDING' } }),
      this.prisma.appointment.count({ where: { ...where, status: 'CONFIRMED' } }),
      this.prisma.appointment.count({ where: { ...where, status: 'COMPLETED' } }),
      this.prisma.appointment.count({ where: { ...where, status: 'CANCELLED' } }),
    ]);

    return {
      total,
      pending,
      confirmed,
      completed,
      cancelled,
    };
  }
}
