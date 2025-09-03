import { Appointment } from '../entities/Appointment';

export interface IAppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findByInsuredId(insuredId: string): Promise<Appointment[]>;
  findByAppointmentId(appointmentId: string, insuredId: string): Promise<Appointment | null>;
  findByScheduleId(scheduleId: number): Promise<Appointment | null>;
  updateStatus(appointmentId: string, insuredId: string, appointment: Appointment): Promise<void>;
}