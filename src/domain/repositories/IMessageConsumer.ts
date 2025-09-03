export interface IMessageConsumer {
  processMessage<T>(messageBody: string): T;
}