import { ICountryAppointmentRepository } from '@domain/repositories/ICountryAppointmentRepository';
import { IMessagePublisher } from '@domain/repositories/IMessagePublisher';
import { MessageMappingService } from '@domain/services/MessageMappingService';
import { SQSAppointmentMessageDto } from '../dto/SQSMessageDto';
import { CountryISO } from '@domain/entities/Appointment';

export class ProcessCountryAppointmentUseCase {
  constructor(
    private countryRepository: ICountryAppointmentRepository,
    private messagePublisher: IMessagePublisher,
    private messageMappingService: MessageMappingService,
    private countryISO: CountryISO
  ) {}

  async execute(appointmentMessage: SQSAppointmentMessageDto): Promise<void> {
    try {
      // 1. Guardar en la base de datos del país correspondiente
      await this.countryRepository.saveAppointmentToCountryDB(appointmentMessage);

      // 2. Crear mensaje de completitud
      const completionMessage = this.messageMappingService.mapAppointmentToEventBridgeMessage(
        {
          appointmentId: appointmentMessage.appointmentId,
          insuredId: appointmentMessage.insuredId,
          countryISO: appointmentMessage.countryISO as CountryISO,
          isCompleted: () => true
        } as any,
        `appointment_${this.countryISO.toLowerCase()}`
      );

      // 3. Publicar evento de completitud
      await this.messagePublisher.publishToEventBridge(completionMessage);

      console.log(`Appointment ${appointmentMessage.appointmentId} processed successfully for ${this.countryISO}`);

    } catch (error) {
      throw new Error(`Failed to process appointment for ${this.countryISO}: ${error}`);
    }
  }
}