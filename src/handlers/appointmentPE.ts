import { SQSEvent, Context } from 'aws-lambda';
import { UseCaseFactory } from '@application/factories/UseCaseFactory';
import { MessageConsumer } from '@infrastructure/messaging/MessageConsumer';
import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';
import { CountryISO } from '@domain/entities/Appointment';

/**
 * Handler para procesar citas de Perú
 */
export const handler = async (event: SQSEvent, context: Context): Promise<void> => {
  console.log('PE Handler - Event received:', JSON.stringify(event, null, 2));

  const messageConsumer = new MessageConsumer();
  const useCase = UseCaseFactory.createProcessCountryAppointmentUseCase(CountryISO.PERU);

  for (const record of event.Records) {
    try {
      console.log('Processing PE appointment message:', record.body);
      
      // Parsear el mensaje SQS
      const appointmentMessage = messageConsumer.processMessage<SQSAppointmentMessageDto>(record.body);

      // Validar que es para Perú
      if (appointmentMessage.countryISO !== CountryISO.PERU) {
        console.warn(`Message received for wrong country: ${appointmentMessage.countryISO}. Expected: ${CountryISO.PERU}`);
        continue;
      }

      // Ejecutar caso de uso específico para Perú
      await useCase.execute(appointmentMessage);

      console.log(`PE appointment processed successfully: ${appointmentMessage.appointmentId}`);

    } catch (error) {
      console.error('Error processing PE appointment:', error);
      // En un ambiente real, enviarías a una DLQ
      throw error; // Para que SQS reintente o envíe a DLQ
    }
  }
};