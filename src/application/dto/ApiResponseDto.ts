export interface ApiResponseDto<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}