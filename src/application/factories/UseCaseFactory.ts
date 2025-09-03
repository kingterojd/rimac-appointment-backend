import { CreateAppointmentUseCase } from '../use-cases/CreateAppointmentUseCase';
import { GetAppointmentsByInsuredUseCase } from '../use-cases/GetAppointmentsByInsuredUseCase';
import { ProcessCountryAppointmentUseCase } from '../use-cases/ProcessCountryAppointmentUseCase';
import { CompleteAppointmentUseCase } from '../use-cases/CompleteAppointmentUseCase';
import { DynamoDBAppointmentRepository } from '@infrastructure/repositories/DynamoDBAppointmentRepository';
import { AWSMessagePublisher } from '@infrastructure/messaging/AWSMessagePublisher';
import { CountryRepositoryFactory } from '@infrastructure/repositories/CountryRepositoryFactory';
import { AppointmentDomainService } from '@domain/services/AppointmentDomainService';
import { MessageMappingService } from '@domain/services/MessageMappingService';
import { CountryISO } from '@domain/entities/Appointment';

export class UseCaseFactory {
  private static appointmentRepository = new DynamoDBAppointmentRepository();
  private static messagePublisher = new AWSMessagePublisher();
  private static appointmentDomainService = new AppointmentDomainService();
  private static messageMappingService = new MessageMappingService();

  static createCreateAppointmentUseCase(): CreateAppointmentUseCase {
    return new CreateAppointmentUseCase(
      this.appointmentRepository,
      this.messagePublisher,
      this.appointmentDomainService,
      this.messageMappingService
    );
  }

  static createGetAppointmentsByInsuredUseCase(): GetAppointmentsByInsuredUseCase {
    return new GetAppointmentsByInsuredUseCase(this.appointmentRepository);
  }

  static createProcessCountryAppointmentUseCase(countryISO: CountryISO): ProcessCountryAppointmentUseCase {
    const countryRepository = CountryRepositoryFactory.create(countryISO);
    
    return new ProcessCountryAppointmentUseCase(
      countryRepository,
      this.messagePublisher,
      this.messageMappingService,
      countryISO
    );
  }

  static createCompleteAppointmentUseCase(): CompleteAppointmentUseCase {
    return new CompleteAppointmentUseCase(this.appointmentRepository);
  }
}