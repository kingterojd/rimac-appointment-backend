import { IAppointmentRepository } from '@domain/repositories/IAppointmentRepository';
import { AppointmentListResponseDto } from '../dto/AppointmentListResponseDto';
import { AppointmentResponseDto } from '../dto/AppointmentResponseDto';

export class GetAppointmentsByInsuredUseCase {
  constructor(private appointmentRepository: IAppointmentRepository) {}

  async execute(insuredId: string): Promise<AppointmentListResponseDto> {
    try {
      // Normalizar el insuredId (agregar ceros si es necesario)
      const normalizedInsuredId = insuredId.padStart(5, '0');

      // Buscar las citas
      const appointments = await this.appointmentRepository.findByInsuredId(normalizedInsuredId);

      // Mapear a DTOs de respuesta
      const appointmentDtos = appointments.map(appointment => this.mapAppointmentToResponse(appointment));

      return {
        insuredId: normalizedInsuredId,
        appointments: appointmentDtos,
        total: appointmentDtos.length
      };

    } catch (error) {
      throw new Error(`Failed to get appointments for insuredId ${insuredId}: ${error}`);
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