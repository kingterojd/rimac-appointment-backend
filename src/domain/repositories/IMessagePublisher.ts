import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';
import { EventBridgeCompletionMessageDto } from '@application/dto/EventBridgeMessageDto';

export interface IMessagePublisher {
  publishToSNS(message: SQSAppointmentMessageDto): Promise<void>;
  publishToEventBridge(message: EventBridgeCompletionMessageDto): Promise<void>;
}