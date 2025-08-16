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
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentDto, AppointmentQueryDto } from './dto/appointment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('appointments')
export class AppointmentsController {
  constructor(private appointmentsService: AppointmentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() createAppointmentDto: CreateAppointmentDto, @Request() req) {
    // Authenticated user - create appointment with user ID
    return this.appointmentsService.create(req.user.id, createAppointmentDto);
  }

  @Post('public')
  async createPublic(@Body() createAppointmentDto: CreateAppointmentDto) {
    // Public appointment creation (no authentication required)
    return this.appointmentsService.createPublic(createAppointmentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(
    @Query() query: AppointmentQueryDto,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Request() req
  ) {
    // Citizens can only see their own appointments
    if (req.user.role === 'CITIZEN') {
      query.userId = req.user.id;
    }
    
    return this.appointmentsService.findAll(query, parseInt(page), parseInt(limit));
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-appointments')
  async getMyAppointments(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Request() req
  ) {
    return this.appointmentsService.findUserAppointments(req.user.id, parseInt(page), parseInt(limit));
  }

  @Get('stats')
  async getStats(@Query('departmentId') departmentId?: string, @Request() req?) {
    // Only officers and admins can view stats
    if (req.user.role === 'CITIZEN') {
      throw new Error('Insufficient permissions');
    }
    
    return this.appointmentsService.getAppointmentStats(departmentId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findById(@Param('id') id: string, @Request() req) {
    const appointment = await this.appointmentsService.findById(id);
    
    // Citizens can only view their own appointments
    if (req.user.role === 'CITIZEN' && appointment.user && appointment.user.id !== req.user.id) {
      throw new Error('Insufficient permissions');
    }
    
    return appointment;
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateAppointmentDto: UpdateAppointmentDto,
    @Request() req
  ) {
    const appointment = await this.appointmentsService.findById(id);
    
    // Citizens can only update their own appointments and cannot change status
    if (req.user.role === 'CITIZEN') {
      if (appointment.user && appointment.user.id !== req.user.id) {
        throw new Error('You can only update your own appointments');
      }
      // Remove status from update data for citizens
      delete updateAppointmentDto.status;
    }
    
    return this.appointmentsService.update(id, updateAppointmentDto, req.user.role);
  }

  @Put(':id/cancel')
  async cancel(@Param('id') id: string, @Request() req) {
    return this.appointmentsService.cancel(id, req.user.id, req.user.role);
  }
}
