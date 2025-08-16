import { Injectable } from '@nestjs/common';
import * as QRCode from 'qrcode';

interface AppointmentQRData {
  appointmentId: string;
  reference: string;
  service: string;
  department: string;
  date: string;
  time: string;
  customerName: string;
  status: string;
}

@Injectable()
export class QRCodeService {
  async generateAppointmentQR(appointmentData: AppointmentQRData): Promise<string> {
    try {
      // Create a structured data object for the QR code
      const qrData = {
        type: 'APPOINTMENT',
        id: appointmentData.appointmentId,
        reference: appointmentData.reference,
        service: appointmentData.service,
        department: appointmentData.department,
        date: appointmentData.date,
        time: appointmentData.time,
        customer: appointmentData.customerName,
        status: appointmentData.status,
        verifyUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/verify/${appointmentData.reference}`,
        timestamp: new Date().toISOString()
      };

      // Convert to JSON string
      const qrContent = JSON.stringify(qrData);

      // Generate QR code as base64 data URL
      const qrCodeDataURL = await QRCode.toDataURL(qrContent, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      });

      return qrCodeDataURL;
    } catch (error) {
      console.error('Error generating QR code:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  async generateSimpleTextQR(text: string): Promise<string> {
    try {
      const qrCodeDataURL = await QRCode.toDataURL(text, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });

      return qrCodeDataURL;
    } catch (error) {
      console.error('Error generating simple QR code:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  parseAppointmentQR(qrContent: string): AppointmentQRData | null {
    try {
      const data = JSON.parse(qrContent);
      if (data.type === 'APPOINTMENT') {
        return {
          appointmentId: data.id,
          reference: data.reference,
          service: data.service,
          department: data.department,
          date: data.date,
          time: data.time,
          customerName: data.customer,
          status: data.status,
        };
      }
      return null;
    } catch (error) {
      console.error('Error parsing QR code:', error);
      return null;
    }
  }
}
