export interface EventBridgeCompletionMessageDto {
  appointmentId: string;
  insuredId: string;
  countryISO: string;
  status: 'completed' | 'failed';
  timestamp: string;
  processedBy: string;
}