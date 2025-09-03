import { handler } from '@handlers/appointment';
import { APIGatewayProxyEvent, Context } from 'aws-lambda';

describe('Appointment Handler Integration', () => {
  const mockContext: Context = {
    callbackWaitsForEmptyEventLoop: false,
    functionName: 'test-function',
    functionVersion: '1',
    invokedFunctionArn: 'arn:aws:lambda:us-east-1:123456789012:function:test',
    memoryLimitInMB: '128',
    awsRequestId: 'test-request-id',
    logGroupName: '/aws/lambda/test',
    logStreamName: 'test-stream',
    getRemainingTimeInMillis: () => 30000,
    done: jest.fn(),
    fail: jest.fn(),
    succeed: jest.fn()
  };

  describe('POST /appointments', () => {
    it('should create appointment successfully', async () => {
      // Arrange
      const event: APIGatewayProxyEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        body: JSON.stringify({
          insuredId: '12345',
          scheduleId: 100,
          countryISO: 'PE'
        }),
        headers: { 'Content-Type': 'application/json' },
        pathParameters: null,
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        multiValueHeaders: {},
        isBase64Encoded: false
      };

      // Act
      const result = await handler(event, mockContext) as any;

      // Assert
      expect(result.statusCode).toBe(201);
      
      const responseBody = JSON.parse(result.body);
      expect(responseBody.success).toBe(true);
      expect(responseBody.message).toBe('Appointment scheduled successfully. Processing is in progress.');
      expect(responseBody.data.appointmentId).toBeDefined();
      expect(responseBody.data.insuredId).toBe('12345');
      expect(responseBody.data.status).toBe('pending');
    });

    it('should return 400 for invalid request', async () => {
      // Arrange
      const event: APIGatewayProxyEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        body: JSON.stringify({
          insuredId: 'INVALID',
          scheduleId: 0,
          countryISO: 'INVALID'
        }),
        headers: { 'Content-Type': 'application/json' },
        pathParameters: null,
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        multiValueHeaders: {},
        isBase64Encoded: false
      };

      // Act
      const result = await handler(event, mockContext) as any;

      // Assert
      expect(result.statusCode).toBe(400);
      
      const responseBody = JSON.parse(result.body);
      expect(responseBody.success).toBe(false);
      expect(responseBody.message).toBe('Validation failed');
    });
  });

  describe('GET /appointments/{insuredId}', () => {
    it('should get appointments successfully', async () => {
      // Arrange
      const event: APIGatewayProxyEvent = {
        httpMethod: 'GET',
        path: '/appointments/12345',
        body: null,
        headers: {},
        pathParameters: { insuredId: '12345' },
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        multiValueHeaders: {},
        isBase64Encoded: false
      };

      // Act
      const result = await handler(event, mockContext) as any;

      // Assert
      expect(result.statusCode).toBe(200);
      
      const responseBody = JSON.parse(result.body);
      expect(responseBody.success).toBe(true);
      expect(responseBody.data.insuredId).toBe('12345');
      expect(responseBody.data.appointments).toBeDefined();
    });
  });
});