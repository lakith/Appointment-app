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
import { DepartmentsService } from './departments.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('departments')
export class DepartmentsController {
  constructor(private departmentsService: DepartmentsService) {}

  @Get()
  async findAll(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
  ) {
    return this.departmentsService.findAll(parseInt(page), parseInt(limit));
  }

  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.departmentsService.findById(id);
  }

  @Get(':id/services')
  async findDepartmentServices(@Param('id') id: string) {
    return this.departmentsService.findDepartmentServices(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createDepartmentDto: CreateDepartmentDto, @Request() req) {
    // Only admin and officers can create departments
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OFFICER') {
      throw new Error('Insufficient permissions');
    }
    return this.departmentsService.create(createDepartmentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() updateDepartmentDto: UpdateDepartmentDto,
    @Request() req
  ) {
    // Only admin and officers can update departments
    if (req.user.role !== 'ADMIN' && req.user.role !== 'OFFICER') {
      throw new Error('Insufficient permissions');
    }
    return this.departmentsService.update(id, updateDepartmentDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id') id: string, @Request() req) {
    // Only admin can delete departments
    if (req.user.role !== 'ADMIN') {
      throw new Error('Insufficient permissions');
    }
    return this.departmentsService.remove(id);
  }
}
