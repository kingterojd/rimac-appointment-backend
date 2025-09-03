// Importación condicional de mysql para evitar errores en Lambda sin RDS
let mysql: any = null;

try {
  // Intentar primero mysql2/promise
  mysql = require('mysql2/promise');
  console.log('MySQL2/promise loaded successfully');
} catch (error) {
  console.warn('MySQL2/promise not available, trying mysql2:', (error as Error).message);
  try {
    // Intentar mysql2 básico y crear promesas manualmente
    const mysql2 = require('mysql2');
    mysql = mysql2.promise;
    console.log('MySQL2 basic loaded successfully');
  } catch (error2) {
    console.warn('MySQL2 not available at all, using simulation mode:', (error2 as Error).message);
  }
}

/**
 * Connection Manager para RDS MySQL
 * Maneja conexiones a bases de datos por país
 */
export class ConnectionManager {
  private static instance: ConnectionManager;
  private connections: Map<string, any> = new Map();

  private constructor() {}

  public static getInstance(): ConnectionManager {
    if (!ConnectionManager.instance) {
      ConnectionManager.instance = new ConnectionManager();
    }
    return ConnectionManager.instance;
  }

  public async getConnection(country: string): Promise<any | null> {
    const host = process.env[`DB_${country}_HOST`];
    
    // Si el host es localhost o mysql no está disponible, retornamos null para usar simulación
    if (host === 'localhost' || !mysql) {
      console.log(`Using simulation for ${country} database (host: ${host || 'undefined'}, mysql available: ${!!mysql})`);
      return null;
    }
    if (!this.connections.has(country)) {
      const connectionConfig = {
        host: process.env[`DB_${country}_HOST`],
        port: parseInt(process.env[`DB_${country}_PORT`] || '3306'),
        user: process.env[`DB_${country}_USER`],
        password: process.env[`DB_${country}_PASSWORD`],
        database: process.env[`DB_${country}_NAME`],
        connectTimeout: 30000, // Increased for VPC Lambda
        // acquireTimeout and timeout are not valid mysql2 connection options
        // These are connection pool options, not single connection options
      };
      
      console.log(`Connecting to ${country} database at ${connectionConfig.host}:${connectionConfig.port}`);
      
      const connection = await mysql.createConnection(connectionConfig);
      
      console.log(`Connected to ${country} database`);
      
      // Crear tabla si no existe
      await this.createAppointmentsTable(connection, country);
      
      this.connections.set(country, connection);
    }
    
    return this.connections.get(country)!;
  }

  private async createAppointmentsTable(connection: any, country: string): Promise<void> {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS appointments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        appointment_id VARCHAR(36) NOT NULL UNIQUE,
        insured_id VARCHAR(5) NOT NULL,
        schedule_id INT NOT NULL,
        country_iso CHAR(2) NOT NULL,
        status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_insured_id (insured_id),
        INDEX idx_appointment_id (appointment_id),
        INDEX idx_status (status)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `;

    try {
      await connection.execute(createTableSQL);
      console.log(`Appointments table created/verified for ${country}`);
    } catch (error) {
      console.error(`Error creating table for ${country}:`, error);
      throw error;
    }
  }

  public async closeAll(): Promise<void> {
    for (const [country, connection] of this.connections.entries()) {
      await connection.end();
      console.log(`Connection to ${country} closed`);
    }
    this.connections.clear();
  }
}