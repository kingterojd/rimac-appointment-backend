// Main entry point for the Rimac Appointment Backend
export default class App {
  public static main(): void {
    console.log('Rimac Appointment Backend starting...');
  }
}

// Export types that will be used across the application
export type AppConfig = {
  port: number;
  environment: string;
};