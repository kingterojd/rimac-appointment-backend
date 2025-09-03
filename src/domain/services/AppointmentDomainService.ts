import { Appointment, AppointmentStatus, CountryISO } from '../entities/Appointment';
import { AppointmentRequest } from '../entities/AppointmentRequest';
import { v4 as uuidv4 } from 'uuid';

export class AppointmentDomainService {
  /**
   * Crea una nueva cita médica
   */
  public createAppointment(request: AppointmentRequest): Appointment {
    const appointmentId = this.generateAppointmentId();
    const normalizedInsuredId = request.getNormalizedInsuredId();
    
    return new Appointment(
      appointmentId,
      normalizedInsuredId,
      request.scheduleId,
      request.countryISO,
      AppointmentStatus.PENDING,
      new Date()
    );
  }

  /**
   * Valida si una cita puede ser procesada
   */
  public canProcessAppointment(appointment: Appointment): boolean {
    return appointment.isPending();
  }

  /**
   * Genera un ID único para la cita
   */
  private generateAppointmentId(): string {
    return uuidv4();
  }

  /**
   * Valida que no haya conflictos de horario
   */
  public validateScheduleAvailability(existingAppointment: Appointment | null, scheduleId: number): void {
    if (existingAppointment) {
      throw new Error(`Schedule ID ${scheduleId} is already booked. Appointment ID: ${existingAppointment.appointmentId}`);
    }
  }

  /**
   * Valida las reglas de negocio específicas del país
   */
  public validateCountryRules(countryISO: CountryISO, scheduleId: number): void {
    // Reglas específicas por país (ejemplo)
    switch (countryISO) {
      case CountryISO.PERU:
        this.validatePeruRules(scheduleId);
        break;
      case CountryISO.CHILE:
        this.validateChileRules(scheduleId);
        break;
      default:
        throw new Error(`Country ${countryISO} is not supported`);
    }
  }

  private validatePeruRules(scheduleId: number): void {
    // Ejemplo: En Perú, ciertos horarios tienen restricciones
    if (scheduleId < 100) {
      throw new Error('Invalid schedule for Peru operations');
    }
  }

  private validateChileRules(scheduleId: number): void {
    // Ejemplo: En Chile, diferentes validaciones
    if (scheduleId > 9999) {
      throw new Error('Schedule ID exceeds Chile limits');
    }
  }
}