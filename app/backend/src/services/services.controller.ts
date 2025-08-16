import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  Request
} from '@nestjs/common';
import { ServicesService } from './services.service';
import { CreateServiceDto, UpdateServiceDto } from './dto/service.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('services')
export class ServicesController {
  constructor(private servicesService: ServicesService) {}

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('departmentId') departmentId?: string,
    @Query('isActive') isActive?: string,
  ) {
    const activeFilter = isActive !== undefined ? isActive === 'true' : undefined;
    return this.servicesService.findAll(parseInt(page), parseInt(limit), departmentId, activeFilter);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  async getStats(
    @Query('serviceId') serviceId?: string,
    @Query('departmentId') departmentId?: string,
    @Request() req?,
  ) {
    // Only officers and admins can view stats
    if (req.user.role === 'CITIZEN') {
      throw new Error('Insufficient permissions');
    }
    
    return this.servicesService.getServiceStats(serviceId, departmentId);
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.servicesService.findById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createServiceDto: CreateServiceDto, @Request() req) {
    // Only admin and officers can create services
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OFFICER') {
      throw new Error('Insufficient permissions');
    }
    return this.servicesService.create(createServiceDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateServiceDto: UpdateServiceDto,
    @Request() req
  ) {
    // Only admin and officers can update services
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OFFICER') {
      throw new Error('Insufficient permissions');
    }
    return this.servicesService.update(id, updateServiceDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/toggle-status')
  async toggleStatus(@Param('id') id: string, @Request() req) {
    // Only admin and officers can toggle service status
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OFFICER') {
      throw new Error('Insufficient permissions');
    }
    return this.servicesService.toggleServiceStatus(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    // Only admin can delete services
    if (req.user.role !== 'ADMIN') {
      throw new Error('Insufficient permissions');
    }
    return this.servicesService.remove(id);
  }
}
