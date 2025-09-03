import { GetAppointmentsByInsuredUseCase } from '@application/use-cases/GetAppointmentsByInsuredUseCase';
import { IAppointmentRepository } from '@domain/repositories/IAppointmentRepository';
import { Appointment, AppointmentStatus, CountryISO } from '@domain/entities/Appointment';

describe('GetAppointmentsByInsuredUseCase', () => {
  let useCase: GetAppointmentsByInsuredUseCase;
  let mockRepository: jest.Mocked<IAppointmentRepository>;

  beforeEach(() => {
    mockRepository = {
      save: jest.fn(),
      findByInsuredId: jest.fn(),
      findByAppointmentId: jest.fn(),
      updateStatus: jest.fn()
    };

    useCase = new GetAppointmentsByInsuredUseCase(mockRepository);
  });

  describe('execute', () => {
    it('should return appointments for valid insuredId', async () => {
      // Arrange
      const insuredId = '12345';
      const mockAppointments = [
        new Appointment(
          'appointment-1',
          '12345',
          100,
          CountryISO.PERU,
          AppointmentStatus.COMPLETED,
          new Date('2024-03-15T10:30:00.000Z'),
          new Date('2024-03-15T10:35:00.000Z'),
          new Date('2024-03-15T10:35:00.000Z')
        ),
        new Appointment(
          'appointment-2',
          '12345',
          101,
          CountryISO.PERU,
          AppointmentStatus.PENDING,
          new Date('2024-03-16T14:15:00.000Z')
        )
      ];

      mockRepository.findByInsuredId.mockResolvedValue(mockAppointments);

      // Act
      const result = await useCase.execute(insuredId);

      // Assert
      expect(result.insuredId).toBe('12345');
      expect(result.total).toBe(2);
      expect(result.appointments).toHaveLength(2);
      
      expect(result.appointments[0].appointmentId).toBe('appointment-1');
      expect(result.appointments[0].status).toBe('completed');
      expect(result.appointments[0].completedAt).toBeDefined();
      
      expect(result.appointments[1].appointmentId).toBe('appointment-2');
      expect(result.appointments[1].status).toBe('pending');
      expect(result.appointments[1].completedAt).toBeUndefined();

      expect(mockRepository.findByInsuredId).toHaveBeenCalledWith('12345');
    });

    it('should normalize short insuredId with leading zeros', async () => {
      // Arrange
      const shortInsuredId = '123';
      mockRepository.findByInsuredId.mockResolvedValue([]);

      // Act
      const result = await useCase.execute(shortInsuredId);

      // Assert
      expect(result.insuredId).toBe('00123');
      expect(mockRepository.findByInsuredId).toHaveBeenCalledWith('00123');
    });

    it('should return empty list when no appointments found', async () => {
      // Arrange
      const insuredId = '99999';
      mockRepository.findByInsuredId.mockResolvedValue([]);

      // Act
      const result = await useCase.execute(insuredId);

      // Assert
      expect(result.insuredId).toBe('99999');
      expect(result.total).toBe(0);
      expect(result.appointments).toEqual([]);
    });

    it('should throw error when repository fails', async () => {
      // Arrange
      const insuredId = '12345';
      mockRepository.findByInsuredId.mockRejectedValue(new Error('Database error'));

      // Act & Assert
      await expect(useCase.execute(insuredId)).rejects.toThrow(
        'Failed to get appointments for insuredId 12345'
      );
    });
  });
});