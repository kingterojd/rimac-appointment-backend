export enum AppointmentStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

export enum CountryISO {
  PERU = 'PE',
  CHILE = 'CL'
}

export class Appointment {
  constructor(
    public readonly appointmentId: string,
    public readonly insuredId: string,
    public readonly scheduleId: number,
    public readonly countryISO: CountryISO,
    public readonly status: AppointmentStatus,
    public readonly createdAt: Date,
    public readonly updatedAt?: Date,
    public readonly completedAt?: Date
  ) {
    this.validateInsuredId();
    this.validateCountryISO();
  }

  private validateInsuredId(): void {
    if (!this.insuredId || this.insuredId.length !== 5) {
      throw new Error('InsuredId must be exactly 5 characters');
    }

    if (!/^\d{5}$/.test(this.insuredId)) {
      throw new Error('InsuredId must contain only digits');
    }
  }

  private validateCountryISO(): void {
    if (!Object.values(CountryISO).includes(this.countryISO)) {
      throw new Error('CountryISO must be either PE or CL');
    }
  }

  public markAsCompleted(): Appointment {
    return new Appointment(
      this.appointmentId,
      this.insuredId,
      this.scheduleId,
      this.countryISO,
      AppointmentStatus.COMPLETED,
      this.createdAt,
      new Date(),
      new Date()
    );
  }

  public markAsFailed(): Appointment {
    return new Appointment(
      this.appointmentId,
      this.insuredId,
      this.scheduleId,
      this.countryISO,
      AppointmentStatus.FAILED,
      this.createdAt,
      new Date()
    );
  }

  public isPending(): boolean {
    return this.status === AppointmentStatus.PENDING;
  }

  public isCompleted(): boolean {
    return this.status === AppointmentStatus.COMPLETED;
  }
}
