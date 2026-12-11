import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { Duration, TimeZone } from 'aws-cdk-lib/core';
import { Schedule, ScheduleExpression } from 'aws-cdk-lib/aws-scheduler'
import { LambdaInvoke } from 'aws-cdk-lib/aws-scheduler-targets';
import { Construct } from 'constructs';
import path from 'path';
import { NodejsFunction, OutputFormat } from 'aws-cdk-lib/aws-lambda-nodejs';

interface DataSyncProps {
  readonly region: string;
  readonly account: string;
}

export class DataSync extends Construct {
  constructor(scope: Construct, id: string, props: DataSyncProps) {
    super(scope, id);
    const syncFunction = new NodejsFunction(this, "Function", {
      runtime: Runtime.NODEJS_24_X, 
      entry: path.join(__dirname, 'lambda-handler/index.mts'),
      handler: 'handler',
      bundling: {
        format: OutputFormat.CJS, 
      },      
      timeout: Duration.seconds(30),
      memorySize: 512,
      deadLetterQueue: new Queue(this, "FunctionDLQ"),
    });
  
  syncFunction.addToRolePolicy(
  new PolicyStatement({
    effect: Effect.ALLOW,
    actions: [
      'ssm:GetParameter',
      'ssm:GetParameters',
      'ssm:GetParametersByPath',
    ],
    // Grants read access to all parameters in the current account/region.
    resources: [
      `arn:aws:ssm:${props.region}:${props.account}:parameter/*`,
    ],
  })
);

    new Schedule(this, 'Schedule', {
      schedule: ScheduleExpression.cron({
        minute: '0',
        hour: '10',
        timeZone: TimeZone.AMERICA_NEW_YORK,
      }),
      target: new LambdaInvoke(syncFunction, {
        deadLetterQueue: new Queue(this, 'ScheduleLambdaInvokeDLQ'),
        retryAttempts: 3,
      }),
      description: 'Invokes once per day to update with newest weight reading, if available.'
    });
  }
}