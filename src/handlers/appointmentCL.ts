import { SQSEvent, Context } from 'aws-lambda';
import { UseCaseFactory } from '@application/factories/UseCaseFactory';
import { MessageConsumer } from '@infrastructure/messaging/MessageConsumer';
import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';
import { CountryISO } from '@domain/entities/Appointment';

/**
 * Handler para procesar citas de Chile
 */
export const handler = async (event: SQSEvent, context: Context): Promise<void> => {
  console.log('CL Handler - Event received:', JSON.stringify(event, null, 2));

  const messageConsumer = new MessageConsumer();
  const useCase = UseCaseFactory.createProcessCountryAppointmentUseCase(CountryISO.CHILE);

  for (const record of event.Records) {
    try {
      console.log('Processing CL appointment message:', record.body);
      
      // Parsear el mensaje SQS
      const appointmentMessage = messageConsumer.processMessage<SQSAppointmentMessageDto>(record.body);

      // Validar que es para Chile
      if (appointmentMessage.countryISO !== CountryISO.CHILE) {
        console.warn(`Message received for wrong country: ${appointmentMessage.countryISO}. Expected: ${CountryISO.CHILE}`);
        continue;
      }

      // Ejecutar caso de uso específico para Chile
      await useCase.execute(appointmentMessage);

      console.log(`CL appointment processed successfully: ${appointmentMessage.appointmentId}`);

    } catch (error) {
      console.error('Error processing CL appointment:', error);
      // En un ambiente real, enviarías a una DLQ
      throw error; // Para que SQS reintente o envíe a DLQ
    }
  }
};