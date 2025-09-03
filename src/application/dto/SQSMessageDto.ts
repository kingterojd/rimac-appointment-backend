export interface SQSAppointmentMessageDto {
  appointmentId: string;
  insuredId: string;
  scheduleId: number;
  countryISO: string;
  timestamp: string;
}