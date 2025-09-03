import { AppointmentValidator } from '@application/validators/AppointmentValidator';
import { CreateAppointmentDto } from '@application/dto/CreateAppointmentDto';

describe('AppointmentValidator', () => {
  describe('validateCreateAppointmentDto', () => {
    it('should return empty errors for valid DTO', () => {
      // Arrange
      const validDto: CreateAppointmentDto = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(validDto);

      // Assert
      expect(errors).toEqual([]);
    });

    it('should accept short insuredId with numeric validation', () => {
      // Arrange
      const validDto: CreateAppointmentDto = {
        insuredId: '123',
        scheduleId: 100,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(validDto);

      // Assert
      expect(errors).toEqual([]);
    });

    it('should return error for missing insuredId', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: '',
        scheduleId: 100,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('InsuredId is required');
    });

    it('should return error for non-numeric insuredId', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: 'ABCDE',
        scheduleId: 100,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('InsuredId must be numeric and up to 5 digits');
    });

    it('should return error for insuredId longer than 5 digits', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: '123456',
        scheduleId: 100,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('InsuredId must be numeric and up to 5 digits');
    });

    it('should return error for missing scheduleId', () => {
      // Arrange
      const invalidDto = {
        insuredId: '12345',
        countryISO: 'PE'
      } as CreateAppointmentDto;

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('ScheduleId is required');
    });

    it('should return error for negative scheduleId', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: '12345',
        scheduleId: -1,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('ScheduleId must be a positive number');
    });

    it('should return error for zero scheduleId', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: '12345',
        scheduleId: 0,
        countryISO: 'PE'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('ScheduleId must be a positive number');
    });

    it('should return error for missing countryISO', () => {
      // Arrange
      const invalidDto = {
        insuredId: '12345',
        scheduleId: 100
      } as CreateAppointmentDto;

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('CountryISO is required');
    });

    it('should return error for invalid countryISO', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'US' // Invalid country
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toContain('CountryISO must be either PE or CL');
    });

    it('should accept Chile countryISO', () => {
      // Arrange
      const validDto: CreateAppointmentDto = {
        insuredId: '12345',
        scheduleId: 100,
        countryISO: 'CL'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(validDto);

      // Assert
      expect(errors).toEqual([]);
    });

    it('should return multiple errors for multiple invalid fields', () => {
      // Arrange
      const invalidDto: CreateAppointmentDto = {
        insuredId: '',
        scheduleId: 0,
        countryISO: 'INVALID'
      };

      // Act
      const errors = AppointmentValidator.validateCreateAppointmentDto(invalidDto);

      // Assert
      expect(errors).toHaveLength(3);
      expect(errors).toContain('InsuredId is required');
      expect(errors).toContain('ScheduleId must be a positive number');
      expect(errors).toContain('CountryISO must be either PE or CL');
    });
  });

  describe('validateInsuredId', () => {
    it('should return empty errors for valid insuredId', () => {
      // Act & Assert
      expect(AppointmentValidator.validateInsuredId('12345')).toEqual([]);
      expect(AppointmentValidator.validateInsuredId('123')).toEqual([]);
      expect(AppointmentValidator.validateInsuredId('1')).toEqual([]);
    });

    it('should return error for empty insuredId', () => {
      // Act
      const errors = AppointmentValidator.validateInsuredId('');

      // Assert
      expect(errors).toContain('InsuredId is required');
    });

    it('should return error for non-numeric insuredId', () => {
      // Act
      const errors = AppointmentValidator.validateInsuredId('ABC12');

      // Assert
      expect(errors).toContain('InsuredId must be numeric and up to 5 digits');
    });

    it('should return error for insuredId longer than 5 digits', () => {
      // Act
      const errors = AppointmentValidator.validateInsuredId('123456');

      // Assert
      expect(errors).toContain('InsuredId must be numeric and up to 5 digits');
    });

    it('should return error for whitespace insuredId', () => {
      // Act
      const errors = AppointmentValidator.validateInsuredId('   ');

      // Assert
      expect(errors).toContain('InsuredId is required');
    });
  });
});