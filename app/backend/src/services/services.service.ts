import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';

@Injectable()
export class ServicesService {
  constructor(private prisma: PrismaService) {}

  async create(createServiceDto: CreateServiceDto) {
    const { name, description, departmentId, estimatedDuration, requirements, isActive } = createServiceDto;

    // Check if department exists
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    // Check if service with same name already exists in the department
    const existingService = await this.prisma.service.findFirst({
      where: {
        name,
        departmentId,
      },
    });

    if (existingService) {
      throw new ConflictException('Service with this name already exists in this department');
    }

    return this.prisma.service.create({
      data: {
        name,
        description,
        departmentId,
        duration: estimatedDuration || 30, // Use estimatedDuration for duration
        estimatedDuration,
        requirements: requirements ? JSON.stringify(requirements) : null,
        isActive: isActive ?? true,
      },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
        _count: {
          select: {
            appointments: true,
          },
        },
      },
    });
  }

  async findAll(page: number = 1, limit: number = 10, departmentId?: string, isActive?: boolean) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (departmentId) {
      where.departmentId = departmentId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [services, total] = await Promise.all([
      this.prisma.service.findMany({
        where,
        skip,
        take: limit,
        include: {
          department: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
          _count: {
            select: {
              appointments: true,
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      }),
      this.prisma.service.count({ where }),
    ]);

    return {
      services,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: {
        department: {
          select: {
            id: true,
            name: true,
            description: true,
            location: true,
            address: true,
            phone: true,
            email: true,
          },
        },
        _count: {
          select: {
            appointments: true,
          },
        },
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async update(id: string, updateServiceDto: UpdateServiceDto) {
    // Check if service exists
    const existingService = await this.prisma.service.findUnique({
      where: { id },
      include: { department: true },
    });

    if (!existingService) {
      throw new NotFoundException('Service not found');
    }

    // If updating department, check if it exists
    if (updateServiceDto.departmentId && updateServiceDto.departmentId !== existingService.departmentId) {
      const department = await this.prisma.department.findUnique({
        where: { id: updateServiceDto.departmentId },
      });

      if (!department) {
        throw new NotFoundException('Department not found');
      }
    }

    // If updating name, check if another service with same name exists in the same department
    if (updateServiceDto.name && updateServiceDto.name !== existingService.name) {
      const departmentId = updateServiceDto.departmentId || existingService.departmentId;
      const duplicateService = await this.prisma.service.findFirst({
        where: {
          name: updateServiceDto.name,
          departmentId,
          id: { not: id },
        },
      });

      if (duplicateService) {
        throw new ConflictException('Service with this name already exists in this department');
      }
    }

    // Prepare update data
    const { departmentId, requirements, ...restData } = updateServiceDto;
    
    const updateData: any = { ...restData };
    
    // Handle department update separately if needed
    if (departmentId && departmentId !== existingService.departmentId) {
      updateData.departmentId = departmentId;
    }
    
    // Convert requirements array to JSON string if provided
    if (requirements !== undefined) {
      updateData.requirements = requirements ? JSON.stringify(requirements) : null;
    }

    return this.prisma.service.update({
      where: { id },
      data: updateData,
      include: {
        department: {
          select: {
            id: true,
            name: true,
            location: true,
          },
        },
        _count: {
          select: {
            appointments: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    // Check if service exists
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            appointments: true,
          },
        },
      },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    // Check if service has active appointments
    const activeAppointments = await this.prisma.appointment.count({
      where: {
        serviceId: id,
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
      },
    });

    if (activeAppointments > 0) {
      throw new ConflictException('Cannot delete service with active appointments');
    }

    return this.prisma.service.delete({
      where: { id },
    });
  }

  async getServiceStats(serviceId?: string, departmentId?: string) {
    const where: any = {};
    
    if (serviceId) {
      where.serviceId = serviceId;
    }
    
    if (departmentId) {
      where.service = { departmentId };
    }

    const [
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
    ] = await Promise.all([
      this.prisma.appointment.count({ where }),
      this.prisma.appointment.count({ where: { ...where, status: 'PENDING' } }),
      this.prisma.appointment.count({ where: { ...where, status: 'CONFIRMED' } }),
      this.prisma.appointment.count({ where: { ...where, status: 'COMPLETED' } }),
      this.prisma.appointment.count({ where: { ...where, status: 'CANCELLED' } }),
    ]);

    return {
      totalAppointments,
      pendingAppointments,
      confirmedAppointments,
      completedAppointments,
      cancelledAppointments,
    };
  }

  async toggleServiceStatus(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
    });

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return this.prisma.service.update({
      where: { id },
      data: { isActive: !service.isActive },
      include: {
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
}
