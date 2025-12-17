import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DynamoDBClient, CreateTableCommand, ListTablesCommand } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';

@Injectable()
export class DynamoDBService implements OnModuleInit {
  private client!: DynamoDBDocumentClient;
  private dbClient!: DynamoDBClient;
  private logger = new Logger('DynamoDBService');

  async onModuleInit() {
    this.initializeClient();
    await this.initializeTables();
  }

  private initializeClient() {
    this.dbClient = new DynamoDBClient({
      region: process.env.DYNAMODB_REGION || 'us-east-1',
      endpoint: process.env.DYNAMODB_ENDPOINT,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'test',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'test',
      },
    });

    this.client = DynamoDBDocumentClient.from(this.dbClient, {
      marshallOptions: {
        removeUndefinedValues: true,
      },
    });

    this.logger.log('DynamoDB client initialized');
  }

  private async initializeTables() {
    try {
      const tables = await this.listTables();

      // Create Workflows table if it doesn't exist
      if (!tables.includes('Workflows')) {
        this.logger.log('Creating Workflows table...');
        await this.dbClient.send(new CreateTableCommand({
          TableName: 'Workflows',
          KeySchema: [{ AttributeName: 'workflowId', KeyType: 'HASH' }],
          AttributeDefinitions: [
            { AttributeName: 'workflowId', AttributeType: 'S' },
            { AttributeName: 'organizationId', AttributeType: 'S' },
            { AttributeName: 'createdAt', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
          GlobalSecondaryIndexes: [
            {
              IndexName: 'organizationId-createdAt-index',
              KeySchema: [
                { AttributeName: 'organizationId', KeyType: 'HASH' },
                { AttributeName: 'createdAt', KeyType: 'RANGE' },
              ],
              Projection: { ProjectionType: 'ALL' },
            },
          ],
        }));
        this.logger.log('Workflows table created successfully');
      }

      // Create Users table if it doesn't exist
      if (!tables.includes('Users')) {
        this.logger.log('Creating Users table...');
        await this.dbClient.send(new CreateTableCommand({
          TableName: 'Users',
          KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
          AttributeDefinitions: [
            { AttributeName: 'userId', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
        }));
        this.logger.log('Users table created successfully');
      }

      // Create Organizations table if it doesn't exist
      if (!tables.includes('Organizations')) {
        this.logger.log('Creating Organizations table...');
        await this.dbClient.send(new CreateTableCommand({
          TableName: 'Organizations',
          KeySchema: [{ AttributeName: 'organizationId', KeyType: 'HASH' }],
          AttributeDefinitions: [
            { AttributeName: 'organizationId', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
        }));
        this.logger.log('Organizations table created successfully');
      }

      // Create Executions table if it doesn't exist
      if (!tables.includes('Executions')) {
        this.logger.log('Creating Executions table...');
        await this.dbClient.send(new CreateTableCommand({
          TableName: 'Executions',
          KeySchema: [{ AttributeName: 'executionId', KeyType: 'HASH' }],
          AttributeDefinitions: [
            { AttributeName: 'executionId', AttributeType: 'S' },
            { AttributeName: 'workflowId', AttributeType: 'S' },
          ],
          BillingMode: 'PAY_PER_REQUEST',
          GlobalSecondaryIndexes: [
            {
              IndexName: 'workflowId-index',
              KeySchema: [{ AttributeName: 'workflowId', KeyType: 'HASH' }],
              Projection: { ProjectionType: 'ALL' },
            },
          ],
        }));
        this.logger.log('Executions table created successfully');
      }
    } catch (error) {
      this.logger.error('Error initializing tables:', error);
    }
  }

  private async listTables(): Promise<string[]> {
    const response = await this.dbClient.send(new ListTablesCommand({}));
    return response.TableNames || [];
  }

  async get(tableName: string, key: any) {
    try {
      const command = new GetCommand({
        TableName: tableName,
        Key: key,
      });
      const response = await this.client.send(command);
      return response.Item;
    } catch (error) {
      this.logger.error(`Error getting item from ${tableName}:`, error);
      throw error;
    }
  }

  async put(tableName: string, item: any) {
    try {
      const command = new PutCommand({
        TableName: tableName,
        Item: item,
      });
      await this.client.send(command);
      return item;
    } catch (error) {
      this.logger.error(`Error putting item to ${tableName}:`, error);
      throw error;
    }
  }

  async update(tableName: string, key: any, updateData: any) {
    try {
      const updateExpression = 'SET ' + Object.keys(updateData)
        .map((_k: string, i: number) => `#n${i} = :v${i}`)
        .join(', ');

      const expressionAttributeNames: Record<string, string> = {};
      const expressionAttributeValues: Record<string, any> = {};

      Object.keys(updateData).forEach((k: string, i: number) => {
        expressionAttributeNames[`#n${i}`] = k;
        expressionAttributeValues[`:v${i}`] = updateData[k];
      });

      const command = new UpdateCommand({
        TableName: tableName,
        Key: key,
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
      });

      const response = await this.client.send(command);
      return response.Attributes;
    } catch (error) {
      this.logger.error(`Error updating item in ${tableName}:`, error);
      throw error;
    }
  }

  async delete(tableName: string, key: any) {
    try {
      const command = new DeleteCommand({
        TableName: tableName,
        Key: key,
      });
      await this.client.send(command);
    } catch (error) {
      this.logger.error(`Error deleting item from ${tableName}:`, error);
      throw error;
    }
  }

  async query(tableName: string, keyConditionExpression: string, expressionAttributeValues: any) {
    try {
      const command = new QueryCommand({
        TableName: tableName,
        KeyConditionExpression: keyConditionExpression,
        ExpressionAttributeValues: expressionAttributeValues,
      });
      const response = await this.client.send(command);
      return response.Items || [];
    } catch (error) {
      this.logger.error(`Error querying ${tableName}:`, error);
      throw error;
    }
  }

  async scan(tableName: string, filterExpression?: string, expressionAttributeValues?: any) {
    try {
      const command = new ScanCommand({
        TableName: tableName,
        FilterExpression: filterExpression,
        ExpressionAttributeValues: expressionAttributeValues,
      });
      const response = await this.client.send(command);
      return response.Items || [];
    } catch (error) {
      this.logger.error(`Error scanning ${tableName}:`, error);
      throw error;
    }
  }
}
