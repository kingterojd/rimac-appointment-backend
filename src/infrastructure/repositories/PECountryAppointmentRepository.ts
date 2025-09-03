import { BaseCountryAppointmentRepository } from './CountryAppointmentRepository';
import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';

export class PECountryAppointmentRepository extends BaseCountryAppointmentRepository {
  constructor() {
    super('PE');
  }

  async saveAppointmentToCountryDB(appointmentData: SQSAppointmentMessageDto): Promise<void> {
    // Lógica específica para Perú si fuera necesaria
    console.log('Processing appointment for Peru with specific business rules');
    await super.saveAppointmentToCountryDB(appointmentData);
  }
}