import { IAppointmentRepository } from '@domain/repositories/IAppointmentRepository';
import { EventBridgeCompletionMessageDto } from '../dto/EventBridgeMessageDto';

export class CompleteAppointmentUseCase {
  constructor(private appointmentRepository: IAppointmentRepository) {}

  async execute(completionMessage: EventBridgeCompletionMessageDto): Promise<void> {
    try {
      // 1. Buscar la cita
      const appointment = await this.appointmentRepository.findByAppointmentId(
        completionMessage.appointmentId,
        completionMessage.insuredId
      );

      if (!appointment) {
        throw new Error(`Appointment ${completionMessage.appointmentId} not found`);
      }

      // 2. Marcar como completada
      const completedAppointment = appointment.markAsCompleted();

      // 3. Actualizar en DynamoDB
      await this.appointmentRepository.updateStatus(
        completionMessage.appointmentId,
        completionMessage.insuredId,
        completedAppointment
      );

      console.log(`Appointment ${completionMessage.appointmentId} marked as completed`);

    } catch (error) {
      throw new Error(`Failed to complete appointment: ${error}`);
    }
  }
}