import { CountryISO } from '@domain/entities/Appointment';
import { ICountryAppointmentRepository } from '@domain/repositories/ICountryAppointmentRepository';
import { PECountryAppointmentRepository } from './PECountryAppointmentRepository';
import { CLCountryAppointmentRepository } from './CLCountryAppointmentRepository';

export class CountryRepositoryFactory {
  static create(countryISO: CountryISO): ICountryAppointmentRepository {
    switch (countryISO) {
      case CountryISO.PERU:
        return new PECountryAppointmentRepository();
      case CountryISO.CHILE:
        return new CLCountryAppointmentRepository();
      default:
        throw new Error(`Unsupported country: ${countryISO}`);
    }
  }
}