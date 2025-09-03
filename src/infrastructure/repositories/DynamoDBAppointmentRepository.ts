import { DynamoDB } from 'aws-sdk';
import { IAppointmentRepository } from '@domain/repositories/IAppointmentRepository';
import { Appointment, AppointmentStatus, CountryISO } from '@domain/entities/Appointment';

export class DynamoDBAppointmentRepository implements IAppointmentRepository {
  private dynamodb: DynamoDB.DocumentClient;
  private tableName: string;

  constructor() {
    this.dynamodb = new DynamoDB.DocumentClient();
    this.tableName = process.env.APPOINTMENTS_TABLE!;
  }

  async save(appointment: Appointment): Promise<void> {
    const item = this.mapAppointmentToItem(appointment);
    
    const params = {
      TableName: this.tableName,
      Item: item,
      ConditionExpression: 'attribute_not_exists(appointmentId)'
    };

    try {
      await this.dynamodb.put(params).promise();
    } catch (error) {
      throw new Error(`Failed to save appointment: ${error}`);
    }
  }

  async findByInsuredId(insuredId: string): Promise<Appointment[]> {
    const params = {
      TableName: this.tableName,
      KeyConditionExpression: 'insuredId = :insuredId',
      ExpressionAttributeValues: {
        ':insuredId': insuredId
      }
    };

    try {
      const result = await this.dynamodb.query(params).promise();
      return result.Items?.map(item => this.mapItemToAppointment(item)) || [];
    } catch (error) {
      throw new Error(`Failed to find appointments for insuredId ${insuredId}: ${error}`);
    }
  }

  async findByAppointmentId(appointmentId: string, insuredId: string): Promise<Appointment | null> {
    const params = {
      TableName: this.tableName,
      Key: {
        insuredId: insuredId,
        appointmentId: appointmentId
      }
    };

    try {
      const result = await this.dynamodb.get(params).promise();
      return result.Item ? this.mapItemToAppointment(result.Item) : null;
    } catch (error) {
      throw new Error(`Failed to find appointment ${appointmentId}: ${error}`);
    }
  }

  async findByScheduleId(scheduleId: number): Promise<Appointment | null> {
    const params = {
      TableName: this.tableName,
      FilterExpression: 'scheduleId = :scheduleId',
      ExpressionAttributeValues: {
        ':scheduleId': scheduleId
      }
    };

    try {
      const result = await this.dynamodb.scan(params).promise();
      return result.Items && result.Items.length > 0 
        ? this.mapItemToAppointment(result.Items[0]) 
        : null;
    } catch (error) {
      throw new Error(`Failed to find appointment by scheduleId ${scheduleId}: ${error}`);
    }
  }

  async updateStatus(appointmentId: string, insuredId: string, appointment: Appointment): Promise<void> {
    const params = {
      TableName: this.tableName,
      Key: {
        insuredId: insuredId,
        appointmentId: appointmentId
      },
      UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt, completedAt = :completedAt',
      ExpressionAttributeNames: {
        '#status': 'status'
      },
      ExpressionAttributeValues: {
        ':status': appointment.status,
        ':updatedAt': appointment.updatedAt?.toISOString(),
        ':completedAt': appointment.completedAt?.toISOString()
      }
    };

    try {
      await this.dynamodb.update(params).promise();
    } catch (error) {
      throw new Error(`Failed to update appointment status: ${error}`);
    }
  }

  private mapAppointmentToItem(appointment: Appointment): any {
    return {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      scheduleId: appointment.scheduleId,
      countryISO: appointment.countryISO,
      status: appointment.status,
      createdAt: appointment.createdAt.toISOString(),
      updatedAt: appointment.updatedAt?.toISOString(),
      completedAt: appointment.completedAt?.toISOString()
    };
  }

  private mapItemToAppointment(item: any): Appointment {
    return new Appointment(
      item.appointmentId,
      item.insuredId,
      item.scheduleId,
      item.countryISO as CountryISO,
      item.status as AppointmentStatus,
      new Date(item.createdAt),
      item.updatedAt ? new Date(item.updatedAt) : undefined,
      item.completedAt ? new Date(item.completedAt) : undefined
    );
  }
}