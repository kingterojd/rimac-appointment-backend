import { SNS, EventBridge } from 'aws-sdk';
import { IMessagePublisher } from '@domain/repositories/IMessagePublisher';
import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';
import { EventBridgeCompletionMessageDto } from '@application/dto/EventBridgeMessageDto';

export class AWSMessagePublisher implements IMessagePublisher {
  private sns: SNS;
  private eventBridge: EventBridge;
  private snsTopicArn: string;
  private eventBusName: string;

  constructor() {
    this.sns = new SNS();
    this.eventBridge = new EventBridge();
    this.snsTopicArn = process.env.SNS_TOPIC_ARN!;
    this.eventBusName = process.env.EVENTBRIDGE_BUS!;
  }

  async publishToSNS(message: SQSAppointmentMessageDto): Promise<void> {
    const params = {
      TopicArn: this.snsTopicArn,
      Message: JSON.stringify(message),
      MessageAttributes: {
        countryISO: {
          DataType: 'String',
          StringValue: message.countryISO
        }
      }
    };

    try {
      await this.sns.publish(params).promise();
      console.log(`Message published to SNS for country: ${message.countryISO}`);
    } catch (error) {
      throw new Error(`Failed to publish message to SNS: ${error}`);
    }
  }

  async publishToEventBridge(message: EventBridgeCompletionMessageDto): Promise<void> {
    const params = {
      Entries: [
        {
          Source: 'appointment.service',
          DetailType: 'Appointment Completed',
          Detail: JSON.stringify(message),
          EventBusName: this.eventBusName
        }
      ]
    };

    try {
      await this.eventBridge.putEvents(params).promise();
      console.log(`Completion event published to EventBridge for appointment: ${message.appointmentId}`);
    } catch (error) {
      throw new Error(`Failed to publish event to EventBridge: ${error}`);
    }
  }
}