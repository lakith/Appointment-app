import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Welcome to Sri Lankan Government Services API - Your gateway to efficient government service appointments';
  }
}
