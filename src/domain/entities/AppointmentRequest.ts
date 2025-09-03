import { CountryISO } from './Appointment';

// Re-export CountryISO so it can be imported along with AppointmentRequest
export { CountryISO } from './Appointment';

export class AppointmentRequest {
  constructor(
    public readonly insuredId: string,
    public readonly scheduleId: number,
    public readonly countryISO: CountryISO
  ) {
    this.validateInsuredId();
    this.validateScheduleId();
    this.validateCountryISO();
  }

  private validateInsuredId(): void {
    if (!this.insuredId || this.insuredId.trim().length === 0) {
      throw new Error('InsuredId is required');
    }

    // Pad with zeros if needed and validate length
    const paddedId = this.insuredId.padStart(5, '0');
    if (paddedId.length !== 5 || !/^\d{5}$/.test(paddedId)) {
      throw new Error('InsuredId must be numeric and up to 5 digits');
    }
  }

  private validateScheduleId(): void {
    if (!this.scheduleId || this.scheduleId <= 0) {
      throw new Error('ScheduleId must be a positive number');
    }
  }

  private validateCountryISO(): void {
    if (!Object.values(CountryISO).includes(this.countryISO)) {
      throw new Error('CountryISO must be either PE or CL');
    }
  }

  public getNormalizedInsuredId(): string {
    return this.insuredId.padStart(5, '0');
  }
}