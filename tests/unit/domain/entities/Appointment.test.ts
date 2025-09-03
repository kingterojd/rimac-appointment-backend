import { Appointment, AppointmentStatus, CountryISO } from '@domain/entities/Appointment';

describe('Appointment Entity', () => {
  const validAppointmentData = {
    appointmentId: 'test-id',
    insuredId: '12345',
    scheduleId: 100,
    countryISO: CountryISO.PERU,
    status: AppointmentStatus.PENDING,
    createdAt: new Date('2024-03-15T10:30:00.000Z')
  };

  describe('Constructor', () => {
    it('should create a valid appointment', () => {
      const appointment = new Appointment(
        validAppointmentData.appointmentId,
        validAppointmentData.insuredId,
        validAppointmentData.scheduleId,
        validAppointmentData.countryISO,
        validAppointmentData.status,
        validAppointmentData.createdAt
      );

      expect(appointment.appointmentId).toBe(validAppointmentData.appointmentId);
      expect(appointment.insuredId).toBe(validAppointmentData.insuredId);
      expect(appointment.scheduleId).toBe(validAppointmentData.scheduleId);
      expect(appointment.countryISO).toBe(validAppointmentData.countryISO);
      expect(appointment.status).toBe(validAppointmentData.status);
      expect(appointment.createdAt).toBe(validAppointmentData.createdAt);
    });

    it('should throw error for invalid insuredId length', () => {
      expect(() => {
        new Appointment(
          'test-id',
          '123', // Invalid: menos de 5 dígitos
          100,
          CountryISO.PERU,
          AppointmentStatus.PENDING,
          new Date()
        );
      }).toThrow('InsuredId must be exactly 5 characters');
    });

    it('should throw error for non-numeric insuredId', () => {
      expect(() => {
        new Appointment(
          'test-id',
          'ABCDE', // Invalid: no es numérico
          100,
          CountryISO.PERU,
          AppointmentStatus.PENDING,
          new Date()
        );
      }).toThrow('InsuredId must contain only digits');
    });

    it('should throw error for invalid countryISO', () => {
      expect(() => {
        new Appointment(
          'test-id',
          '12345',
          100,
          'INVALID' as CountryISO, // Invalid country
          AppointmentStatus.PENDING,
          new Date()
        );
      }).toThrow('CountryISO must be either PE or CL');
    });
  });

  describe('Methods', () => {
    let appointment: Appointment;

    beforeEach(() => {
      appointment = new Appointment(
        validAppointmentData.appointmentId,
        validAppointmentData.insuredId,
        validAppointmentData.scheduleId,
        validAppointmentData.countryISO,
        validAppointmentData.status,
        validAppointmentData.createdAt
      );
    });

    it('should mark appointment as completed', () => {
      const completedAppointment = appointment.markAsCompleted();

      expect(completedAppointment.status).toBe(AppointmentStatus.COMPLETED);
      expect(completedAppointment.updatedAt).toBeInstanceOf(Date);
      expect(completedAppointment.completedAt).toBeInstanceOf(Date);
    });

    it('should mark appointment as failed', () => {
      const failedAppointment = appointment.markAsFailed();

      expect(failedAppointment.status).toBe(AppointmentStatus.FAILED);
      expect(failedAppointment.updatedAt).toBeInstanceOf(Date);
      expect(failedAppointment.completedAt).toBeUndefined();
    });

    it('should check if appointment is pending', () => {
      expect(appointment.isPending()).toBe(true);
      expect(appointment.isCompleted()).toBe(false);
    });

    it('should check if appointment is completed', () => {
      const completedAppointment = appointment.markAsCompleted();
      
      expect(completedAppointment.isPending()).toBe(false);
      expect(completedAppointment.isCompleted()).toBe(true);
    });
  });
});