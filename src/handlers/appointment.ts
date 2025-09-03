import { APIGatewayProxyEvent, APIGatewayProxyResult, SQSEvent, Context } from 'aws-lambda';
import { UseCaseFactory } from '@application/factories/UseCaseFactory';
import { AppointmentValidator } from '@application/validators/AppointmentValidator';
import { CreateAppointmentDto } from '@application/dto/CreateAppointmentDto';
import { ApiResponseDto } from '@application/dto/ApiResponseDto';
import { MessageConsumer } from '@infrastructure/messaging/MessageConsumer';
import { EventBridgeCompletionMessageDto } from '@application/dto/EventBridgeMessageDto';

/**
 * Handler principal para operaciones de citas
 */
export const handler = async (
  event: APIGatewayProxyEvent | SQSEvent,
  context: Context
): Promise<APIGatewayProxyResult | void> => {
  console.log('Event received:', JSON.stringify(event, null, 2));

  try {
    // Determinar el tipo de evento
    if ('Records' in event && event.Records && event.Records[0].eventSource === 'aws:sqs') {
      // Es un evento SQS (completion queue)
      await handleSQSCompletion(event as SQSEvent);
      return;
    }

    // Es un evento HTTP API Gateway
    const apiEvent = event as APIGatewayProxyEvent;
    
    if (apiEvent.httpMethod === 'POST' && apiEvent.path === '/appointments') {
      return await handleCreateAppointment(apiEvent);
    }

    if (apiEvent.httpMethod === 'GET' && apiEvent.path.startsWith('/appointments/')) {
      return await handleGetAppointmentsByInsured(apiEvent);
    }

    return createErrorResponse(404, 'Endpoint not found');

  } catch (error) {
    console.error('Handler error:', error);
    return createErrorResponse(500, 'Internal server error');
  }
};

/**
 * Maneja la creación de citas médicas
 */
async function handleCreateAppointment(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    // Validar que existe el body
    if (!event.body) {
      return createErrorResponse(400, 'Request body is required');
    }

    // Parsear el body
    let createAppointmentDto: CreateAppointmentDto;
    try {
      createAppointmentDto = JSON.parse(event.body) as CreateAppointmentDto;
    } catch (error) {
      return createErrorResponse(400, 'Invalid JSON in request body');
    }

    // Validar el DTO
    const validationErrors = AppointmentValidator.validateCreateAppointmentDto(createAppointmentDto);
    if (validationErrors.length > 0) {
      return createErrorResponse(400, 'Validation failed', validationErrors);
    }

    // Ejecutar caso de uso
    const useCase = UseCaseFactory.createCreateAppointmentUseCase();
    const result = await useCase.execute(createAppointmentDto);

    // Crear respuesta exitosa
    const response: ApiResponseDto = {
      success: true,
      message: 'Appointment scheduled successfully. Processing is in progress.',
      data: result
    };

    return createSuccessResponse(201, response);

  } catch (error) {
    console.error('Error creating appointment:', error);
    return createErrorResponse(500, `Failed to create appointment: ${error}`);
  }
}

/**
 * Maneja la consulta de citas por asegurado
 */
async function handleGetAppointmentsByInsured(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  try {
    // Extraer insuredId del path
    const insuredId = event.pathParameters?.insuredId;
    if (!insuredId) {
      return createErrorResponse(400, 'InsuredId is required in path');
    }

    // Validar insuredId
    const validationErrors = AppointmentValidator.validateInsuredId(insuredId);
    if (validationErrors.length > 0) {
      return createErrorResponse(400, 'Validation failed', validationErrors);
    }

    // Ejecutar caso de uso
    const useCase = UseCaseFactory.createGetAppointmentsByInsuredUseCase();
    const result = await useCase.execute(insuredId);

    // Crear respuesta exitosa
    const response: ApiResponseDto = {
      success: true,
      message: 'Appointments retrieved successfully',
      data: result
    };

    return createSuccessResponse(200, response);

  } catch (error) {
    console.error('Error getting appointments:', error);
    return createErrorResponse(500, `Failed to get appointments: ${error}`);
  }
}

/**
 * Maneja los mensajes SQS de completitud
 */
async function handleSQSCompletion(event: SQSEvent): Promise<void> {
  const messageConsumer = new MessageConsumer();
  const useCase = UseCaseFactory.createCompleteAppointmentUseCase();

  for (const record of event.Records) {
    try {
      console.log('Processing completion message:', record.body);
      
      // Parsear el mensaje de EventBridge
      const eventBridgeWrapper = messageConsumer.processMessage<any>(record.body);
      const completionMessage = messageConsumer.processMessage<EventBridgeCompletionMessageDto>(
        eventBridgeWrapper.detail || eventBridgeWrapper
      );

      // Ejecutar caso de uso de completitud
      await useCase.execute(completionMessage);

      console.log(`Completion processed successfully for appointment: ${completionMessage.appointmentId}`);

    } catch (error) {
      console.error('Error processing completion message:', error);
      // En un ambiente real, aquí podrías enviar a una DLQ o notificar el error
    }
  }
}

/**
 * Crea una respuesta HTTP exitosa
 */
function createSuccessResponse(statusCode: number, data: any): APIGatewayProxyResult {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    },
    body: JSON.stringify(data)
  };
}

/**
 * Crea una respuesta HTTP de error
 */
function createErrorResponse(statusCode: number, message: string, errors?: string[]): APIGatewayProxyResult {
  const response: ApiResponseDto = {
    success: false,
    message,
    error: errors ? errors.join(', ') : undefined
  };

  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    },
    body: JSON.stringify(response)
  };
}