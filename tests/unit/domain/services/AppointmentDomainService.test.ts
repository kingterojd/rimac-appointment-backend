import { AppointmentDomainService } from '@domain/services/AppointmentDomainService';
import { AppointmentRequest, CountryISO } from '@domain/entities/AppointmentRequest';
import { AppointmentStatus } from '@domain/entities/Appointment';

describe('AppointmentDomainService', () => {
  let service: AppointmentDomainService;

  beforeEach(() => {
    service = new AppointmentDomainService();
  });

  describe('createAppointment', () => {
    it('should create a new appointment with pending status', () => {
      const request = new AppointmentRequest('12345', 100, CountryISO.PERU);
      
      const appointment = service.createAppointment(request);

      expect(appointment.insuredId).toBe('12345');
      expect(appointment.scheduleId).toBe(100);
      expect(appointment.countryISO).toBe(CountryISO.PERU);
      expect(appointment.status).toBe(AppointmentStatus.PENDING);
      expect(appointment.appointmentId).toBeDefined();
      expect(appointment.createdAt).toBeInstanceOf(Date);
    });

    it('should normalize insuredId with leading zeros', () => {
      const request = new AppointmentRequest('123', 100, CountryISO.PERU);
      
      const appointment = service.createAppointment(request);

      expect(appointment.insuredId).toBe('00123');
    });
  });

  describe('validateCountryRules', () => {
    it('should validate Peru rules successfully', () => {
      expect(() => {
        service.validateCountryRules(CountryISO.PERU, 100);
      }).not.toThrow();
    });

    it('should throw error for invalid Peru schedule', () => {
      expect(() => {
        service.validateCountryRules(CountryISO.PERU, 50);
      }).toThrow('Invalid schedule for Peru operations');
    });

    it('should validate Chile rules successfully', () => {
      expect(() => {
        service.validateCountryRules(CountryISO.CHILE, 1000);
      }).not.toThrow();
    });

    it('should throw error for invalid Chile schedule', () => {
      expect(() => {
        service.validateCountryRules(CountryISO.CHILE, 10000);
      }).toThrow('Schedule ID exceeds Chile limits');
    });
  });

  describe('canProcessAppointment', () => {
    it('should return true for pending appointments', () => {
      const request = new AppointmentRequest('12345', 100, CountryISO.PERU);
      const appointment = service.createAppointment(request);

      expect(service.canProcessAppointment(appointment)).toBe(true);
    });

    it('should return false for completed appointments', () => {
      const request = new AppointmentRequest('12345', 100, CountryISO.PERU);
      const appointment = service.createAppointment(request);
      const completedAppointment = appointment.markAsCompleted();

      expect(service.canProcessAppointment(completedAppointment)).toBe(false);
    });
  });
});