// Mock AWS SDK
jest.mock('aws-sdk', () => ({
  DynamoDB: {
    DocumentClient: jest.fn(() => ({
      put: jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({})
      }),
      query: jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({ Items: [] })
      }),
      get: jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({ Item: null })
      }),
      update: jest.fn().mockReturnValue({
        promise: jest.fn().mockResolvedValue({})
      })
    }))
  },
  SNS: jest.fn(() => ({
    publish: jest.fn().mockReturnValue({
      promise: jest.fn().mockResolvedValue({})
    })
  })),
  EventBridge: jest.fn(() => ({
    putEvents: jest.fn().mockReturnValue({
      promise: jest.fn().mockResolvedValue({})
    })
  }))
}));

// Mock environment variables
process.env.APPOINTMENTS_TABLE = 'test-appointments-table';
process.env.SNS_TOPIC_ARN = 'arn:aws:sns:us-east-1:123456789012:test-topic';
process.env.EVENTBRIDGE_BUS = 'test-eventbridge-bus';