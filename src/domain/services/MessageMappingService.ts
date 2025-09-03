import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';
import { EventBridgeCompletionMessageDto } from '@application/dto/EventBridgeMessageDto';
import { Appointment } from '../entities/Appointment';

export class MessageMappingService {
  /**
   * Mapea una cita a mensaje SQS
   */
  public mapAppointmentToSQSMessage(appointment: Appointment): SQSAppointmentMessageDto {
    return {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      scheduleId: appointment.scheduleId,
      countryISO: appointment.countryISO,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Mapea una cita completada a mensaje EventBridge
   */
  public mapAppointmentToEventBridgeMessage(
    appointment: Appointment, 
    processedBy: string
  ): EventBridgeCompletionMessageDto {
    return {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      countryISO: appointment.countryISO,
      status: appointment.isCompleted() ? 'completed' : 'failed',
      timestamp: new Date().toISOString(),
      processedBy: processedBy
    };
  }
}