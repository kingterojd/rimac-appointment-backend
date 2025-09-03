import { AppointmentResponseDto } from './AppointmentResponseDto';

export interface AppointmentListResponseDto {
  insuredId: string;
  appointments: AppointmentResponseDto[];
  total: number;
}