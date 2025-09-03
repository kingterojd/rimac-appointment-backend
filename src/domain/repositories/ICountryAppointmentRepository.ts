import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';

export interface ICountryAppointmentRepository {
  saveAppointmentToCountryDB(appointmentData: SQSAppointmentMessageDto): Promise<void>;
}