export interface AppointmentResponseDto {
  appointmentId: string;
  insuredId: string;
  scheduleId: number;
  countryISO: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
}