import { IMessageConsumer } from '@domain/repositories/IMessageConsumer';

interface SNSMessage {
  Type: string;
  Message: string;
  TopicArn: string;
  MessageId: string;
  Timestamp: string;
}

export class MessageConsumer implements IMessageConsumer {
  processMessage<T>(messageBody: string): T {
    try {
      const parsedBody = JSON.parse(messageBody);
      
      // Si es un mensaje de SNS, extraer el contenido del campo Message
      if (parsedBody.Type === 'Notification' && parsedBody.Message) {
        const snsMessage = parsedBody as SNSMessage;
        return JSON.parse(snsMessage.Message) as T;
      }
      
      // Si no es SNS, devolver directamente
      return parsedBody as T;
    } catch (error) {
      throw new Error(`Failed to parse message: ${error}`);
    }
  }
}