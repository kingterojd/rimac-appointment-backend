import { BaseCountryAppointmentRepository } from './CountryAppointmentRepository';
import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';

export class CLCountryAppointmentRepository extends BaseCountryAppointmentRepository {
  constructor() {
    super('CL');
  }

  async saveAppointmentToCountryDB(appointmentData: SQSAppointmentMessageDto): Promise<void> {
    // Lógica específica para Chile si fuera necesaria
    console.log('Processing appointment for Chile with specific business rules');
    await super.saveAppointmentToCountryDB(appointmentData);
  }
}