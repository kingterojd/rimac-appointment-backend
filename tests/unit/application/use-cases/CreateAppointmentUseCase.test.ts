import { CreateAppointmentUseCase } from '@application/use-cases/CreateAppointmentUseCase';
import { IAppointmentRepository } from '@domain/repositories/IAppointmentRepository';
import { IMessagePublisher } from '@domain/repositories/IMessagePublisher';
import { AppointmentDomainService } from '@domain/services/AppointmentDomainService';
import { MessageMappingService } from '@domain/services/MessageMappingService';
import { CreateAppointmentDto } from '@application/dto/CreateAppointmentDto';
import { CountryISO } from '@domain/entities/Appointment';

describe('CreateAppointmentUseCase', () => {
  let useCase: CreateAppointmentUseCase;
  let mockRepository: jest.Mocked<IAppointmentRepository>;
  let mockMessagePublisher: jest.Mocked<IMessagePublisher>;
  let appointmentDomainService: AppointmentDomainService;
  let messageMappingService: MessageMappingService;

  beforeEach(() => {
    // Create mocks
    mockRepository = {
      save: jest.fn(),
      findByInsuredId: jest.fn(),
      findByAppointmentId: jest.fn(),
      updateStatus: jest.fn()
    };

    mockMessagePublisher = {
      publishToSNS: jest.fn(),
      publishToEventBridge: jest.fn()
    };

    appointmentDomainService = new AppointmentDomainService();
    messageMappingService = new MessageMappingService();

    useCase = new CreateAppointmentUseCase(
      mockRepository,
      mockMessagePublisher,
      appointmentDomainService,
      messageMappingService
    );
  });

  describe('execute', () => {
    const validDto: CreateAppointmentDto = {
      insuredId: '12345',
      scheduleId: 100,
      countryISO: 'PE'
    };

    it('should create appointment successfully', async () => {
      // Arrange
      mockRepository.save.mockResolvedValue();
      mockMessagePublisher.publishToSNS.mockResolvedValue();

      // Act
      const result = await useCase.execute(validDto);

      // Assert
      expect(result.insuredId).toBe('12345');
      expect(result.scheduleId).toBe(100);
      expect(result.countryISO).toBe('PE');
      expect(result.status).toBe('pending');
      expect(result.appointmentId).toBeDefined();
      expect(result.createdAt).toBeDefined();

      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(mockMessagePublisher.publishToSNS).toHaveBeenCalledTimes(1);
    });

    it('should normalize insuredId with leading zeros', async () => {
      // Arrange
      const dtoWithShortId = { ...validDto, insuredId: '123' };
      mockRepository.save.mockResolvedValue();
      mockMessagePublisher.publishToSNS.mockResolvedValue();

      // Act
      const result = await useCase.execute(dtoWithShortId);

      // Assert
      expect(result.insuredId).toBe('00123');
    });

    it('should throw error for invalid country rules', async () => {
      // Arrange
      const invalidDto = { ...validDto, scheduleId: 50 }; // Invalid for Peru

      // Act & Assert
      await expect(useCase.execute(invalidDto)).rejects.toThrow(
        'Invalid schedule for Peru operations'
      );
    });

    it('should throw error when repository save fails', async () => {
      // Arrange
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(validDto)).rejects.toThrow(
        'Failed to create appointment'
      );
    });

    it('should throw error when SNS publish fails', async () => {
      // Arrange
      mockRepository.save.mockResolvedValue();
      mockMessagePublisher.publishToSNS.mockRejectedValue(new Error('SNS error'));

      // Act & Assert
      await expect(useCase.execute(validDto)).rejects.toThrow(
        'Failed to create appointment'
      );
    });

    it('should handle Chile country correctly', async () => {
      // Arrange
      const chileDto = { ...validDto, countryISO: 'CL' };
      mockRepository.save.mockResolvedValue();
      mockMessagePublisher.publishToSNS.mockResolvedValue();

      // Act
      const result = await useCase.execute(chileDto);

      // Assert
      expect(result.countryISO).toBe('CL');
      
      // Verify SNS message contains correct country
      const snsCall = mockMessagePublisher.publishToSNS.mock.calls[0][0];
      expect(snsCall.countryISO).toBe('CL');
    });
  });
});