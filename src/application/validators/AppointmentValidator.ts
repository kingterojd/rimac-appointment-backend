import { CreateAppointmentDto } from '../dto/CreateAppointmentDto';
import { CountryISO } from '@domain/entities/Appointment';

export class AppointmentValidator {
  static validateCreateAppointmentDto(dto: CreateAppointmentDto): string[] {
    const errors: string[] = [];

    if (!dto.insuredId || dto.insuredId.trim().length === 0) {
      errors.push('InsuredId is required');
    } else if (!/^\d{1,5}$/.test(dto.insuredId)) {
      errors.push('InsuredId must be numeric and up to 5 digits');
    }

    if (dto.scheduleId === undefined || dto.scheduleId === null) {
      errors.push('ScheduleId is required');
    } else if (dto.scheduleId <= 0) {
      errors.push('ScheduleId must be a positive number');
    }

    if (!dto.countryISO) {
      errors.push('CountryISO is required');
    } else if (!Object.values(CountryISO).includes(dto.countryISO as CountryISO)) {
      errors.push('CountryISO must be either PE or CL');
    }

    return errors;
  }

  static validateInsuredId(insuredId: string): string[] {
    const errors: string[] = [];

    if (!insuredId || insuredId.trim().length === 0) {
      errors.push('InsuredId is required');
    } else if (!/^\d{1,5}$/.test(insuredId)) {
      errors.push('InsuredId must be numeric and up to 5 digits');
    }

    return errors;
  }
}