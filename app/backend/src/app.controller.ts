import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  getHealth() {
    return {
      status: 'OK',
      timestamp: new Date().toISOString(),
      service: 'Sri Lankan Government Services API',
      version: '1.0.0',
    };
  }

  @Get('api/info')
  getApiInfo() {
    return {
      name: 'Sri Lankan Government Services API',
      version: '1.0.0',
      description: 'API for booking appointments with government services',
      endpoints: {
        auth: '/auth (register, login, profile)',
        users: '/users (profile management)',
        departments: '/departments (government departments)',
        services: '/services (government services)',
        appointments: '/appointments (appointment booking)',
      },
      documentation: '/api/docs',
    };
  }
}
