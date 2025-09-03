import { IAppointmentRepository } from '@domain/repositories/IAppointmentRepository';
import { IMessagePublisher } from '@domain/repositories/IMessagePublisher';
import { AppointmentDomainService } from '@domain/services/AppointmentDomainService';
import { MessageMappingService } from '@domain/services/MessageMappingService';
import { AppointmentRequest, CountryISO } from '@domain/entities/AppointmentRequest';
import { CreateAppointmentDto } from '../dto/CreateAppointmentDto';
import { AppointmentResponseDto } from '../dto/AppointmentResponseDto';

export class CreateAppointmentUseCase {
  constructor(
    private appointmentRepository: IAppointmentRepository,
    private messagePublisher: IMessagePublisher,
    private appointmentDomainService: AppointmentDomainService,
    private messageMappingService: MessageMappingService
  ) {}

  async execute(dto: CreateAppointmentDto): Promise<AppointmentResponseDto> {
    try {
      // 1. Validar y crear la solicitud
      const appointmentRequest = new AppointmentRequest(
        dto.insuredId,
        dto.scheduleId,
        dto.countryISO as CountryISO
      );

      // 2. Verificar que el scheduleId no esté ya ocupado
      const existingAppointment = await this.appointmentRepository.findByScheduleId(dto.scheduleId);
      this.appointmentDomainService.validateScheduleAvailability(existingAppointment, dto.scheduleId);

      // 3. Aplicar reglas de negocio del país
      this.appointmentDomainService.validateCountryRules(
        appointmentRequest.countryISO,
        appointmentRequest.scheduleId
      );

      // 4. Crear la cita usando el servicio de dominio
      const appointment = this.appointmentDomainService.createAppointment(appointmentRequest);

      // 5. Guardar en DynamoDB
      await this.appointmentRepository.save(appointment);

      // 6. Publicar mensaje a SNS
      const sqsMessage = this.messageMappingService.mapAppointmentToSQSMessage(appointment);
      await this.messagePublisher.publishToSNS(sqsMessage);

      // 7. Retornar respuesta
      return this.mapAppointmentToResponse(appointment);

    } catch (error) {
      throw new Error(`Failed to create appointment: ${error}`);
    }
  }

  private mapAppointmentToResponse(appointment: any): AppointmentResponseDto {
    return {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      scheduleId: appointment.scheduleId,
      countryISO: appointment.countryISO,
      status: appointment.status,
      createdAt: appointment.createdAt.toISOString(),
      updatedAt: appointment.updatedAt?.toISOString(),
      completedAt: appointment.completedAt?.toISOString()
    };
  }
}