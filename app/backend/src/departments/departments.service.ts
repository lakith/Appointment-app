import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';

@Injectable()
export class DepartmentsService {
  constructor(private prisma: PrismaService) {}

  async create(createDepartmentDto: CreateDepartmentDto) {
    const { name, description, location, address, phone, email } = createDepartmentDto;

    // Check if department with same name already exists
    const existingDepartment = await this.prisma.department.findUnique({
      where: { name },
    });

    if (existingDepartment) {
      throw new ConflictException('Department with this name already exists');
    }

    return this.prisma.department.create({
      data: {
        name,
        description,
        location,
        address,
        phone,
        email,
      },
      include: {
        services: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
          },
        },
        _count: {
          select: {
            appointments: true,
            services: true,
          },
        },
      },
    });
  }

  async findAll(page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;
    
    const [departments, total] = await Promise.all([
      this.prisma.department.findMany({
        skip,
        take: limit,
        include: {
          services: {
            where: { isActive: true },
            select: {
              id: true,
              name: true,
              description: true,
              isActive: true,
            },
          },
          _count: {
            select: {
              appointments: true,
              services: true,
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      }),
      this.prisma.department.count(),
    ]);

    return {
      departments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findById(id: string) {
    const department = await this.prisma.department.findUnique({
      where: { id },
      include: {
        services: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
            estimatedDuration: true,
            requirements: true,
          },
        },
        _count: {
          select: {
            appointments: true,
            services: true,
          },
        },
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    return department;
  }

  async update(id: string, updateDepartmentDto: UpdateDepartmentDto) {
    // Check if department exists
    const existingDepartment = await this.prisma.department.findUnique({
      where: { id },
    });

    if (!existingDepartment) {
      throw new NotFoundException('Department not found');
    }

    // If updating name, check if another department with same name exists
    if (updateDepartmentDto.name && updateDepartmentDto.name !== existingDepartment.name) {
      const duplicateDepartment = await this.prisma.department.findUnique({
        where: { name: updateDepartmentDto.name },
      });

      if (duplicateDepartment) {
        throw new ConflictException('Department with this name already exists');
      }
    }

    return this.prisma.department.update({
      where: { id },
      data: updateDepartmentDto,
      include: {
        services: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
          },
        },
        _count: {
          select: {
            appointments: true,
            services: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    // Check if department exists
    const department = await this.prisma.department.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            appointments: true,
            services: true,
          },
        },
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    // Check if department has active appointments
    if (department._count.appointments > 0) {
      throw new ConflictException('Cannot delete department with existing appointments');
    }

    return this.prisma.department.delete({
      where: { id },
    });
  }

  async findDepartmentServices(departmentId: string) {
    const department = await this.prisma.department.findUnique({
      where: { id: departmentId },
      include: {
        services: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
        },
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    return department.services;
  }
}
