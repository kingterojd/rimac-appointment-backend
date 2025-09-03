export class Schedule {
  constructor(
    public readonly scheduleId: number,
    public readonly centerId: number,
    public readonly specialtyId: number,
    public readonly medicId: number,
    public readonly date: Date
  ) {
    this.validateScheduleId();
    this.validateDate();
  }

  private validateScheduleId(): void {
    if (!this.scheduleId || this.scheduleId <= 0) {
      throw new Error('ScheduleId must be a positive number');
    }
  }

  private validateDate(): void {
    if (this.date < new Date()) {
      throw new Error('Schedule date cannot be in the past');
    }
  }
}