import { ICountryAppointmentRepository } from '@domain/repositories/ICountryAppointmentRepository';
import { SQSAppointmentMessageDto } from '@application/dto/SQSMessageDto';
import { ConnectionManager } from '@infrastructure/database/ConnectionManager';

// Implementación real de conexión a RDS MySQL
export abstract class BaseCountryAppointmentRepository implements ICountryAppointmentRepository {
  protected country: string;
  protected connectionManager: ConnectionManager;

  constructor(country: string) {
    this.country = country;
    this.connectionManager = ConnectionManager.getInstance();
  }

  async saveAppointmentToCountryDB(appointmentData: SQSAppointmentMessageDto): Promise<void> {
    let connection;
    
    try {
      console.log(`Saving appointment to ${this.country} RDS database:`, appointmentData);
      
      // Obtener conexión real a RDS
      connection = await this.connectionManager.getConnection(this.country);
      
      // Si la conexión es null (localhost), usar simulación
      if (!connection) {
        console.log(`Simulating appointment save for ${this.country}:`, {
          appointmentId: appointmentData.appointmentId,
          insuredId: appointmentData.insuredId,
          scheduleId: appointmentData.scheduleId,
          status: 'CONFIRMED'
        });
        return;
      }
      
      // Insertar en la base de datos MySQL
      const insertSQL = `
        INSERT INTO appointments (
          appointment_id, 
          insured_id, 
          schedule_id, 
          country_iso, 
          status,
          created_at
        ) VALUES (?, ?, ?, ?, 'confirmed', NOW())
        ON DUPLICATE KEY UPDATE
          status = 'confirmed',
          updated_at = NOW()
      `;
      
      const [result] = await connection.execute(insertSQL, [
        appointmentData.appointmentId,
        appointmentData.insuredId,
        appointmentData.scheduleId,
        appointmentData.countryISO
      ]);
      
      console.log(`Appointment ${appointmentData.appointmentId} saved successfully in ${this.country} RDS database. Result:`, result);
      
    } catch (error) {
      console.error(`Failed to save appointment to ${this.country} RDS database:`, error);
      throw new Error(`Failed to save appointment to ${this.country} database: ${error}`);
    }
  }

  async getAppointmentsByInsuredId(insuredId: string): Promise<any[]> {
    let connection;
    
    try {
      connection = await this.connectionManager.getConnection(this.country);
      
      // Si la conexión es null (localhost), usar simulación
      if (!connection) {
        console.log(`Simulating appointment retrieval for ${this.country}, insured: ${insuredId}`);
        return [];
      }
      
      const selectSQL = `
        SELECT 
          appointment_id,
          insured_id,
          schedule_id,
          country_iso,
          status,
          created_at,
          updated_at
        FROM appointments 
        WHERE insured_id = ?
        ORDER BY created_at DESC
      `;
      
      const [rows] = await connection.execute(selectSQL, [insuredId]);
      
      console.log(`Retrieved ${Array.isArray(rows) ? rows.length : 0} appointments for insured ${insuredId} from ${this.country} database`);
      
      return Array.isArray(rows) ? rows : [];
      
    } catch (error) {
      console.error(`Failed to get appointments from ${this.country} database:`, error);
      throw new Error(`Failed to get appointments from ${this.country} database: ${error}`);
    }
  }
}