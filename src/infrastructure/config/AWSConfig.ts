export class AWSConfig {
  static getRegion(): string {
    return process.env.AWS_REGION || 'us-east-1';
  }

  static getDynamoDBConfig() {
    return {
      region: this.getRegion(),
      apiVersion: '2012-08-10'
    };
  }

  static getSNSConfig() {
    return {
      region: this.getRegion(),
      apiVersion: '2010-03-31'
    };
  }

  static getEventBridgeConfig() {
    return {
      region: this.getRegion(),
      apiVersion: '2015-10-07'
    };
  }

  static getEnvironmentVariables() {
    return {
      appointmentsTable: process.env.APPOINTMENTS_TABLE!,
      snsTopicArn: process.env.SNS_TOPIC_ARN!,
      eventBridgeBus: process.env.EVENTBRIDGE_BUS!,
      sqsPEUrl: process.env.SQS_PE_URL!,
      sqsCLUrl: process.env.SQS_CL_URL!,
      sqsCompletionUrl: process.env.SQS_COMPLETION_URL!
    };
  }
}