import { Code, Function, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Queue } from 'aws-cdk-lib/aws-sqs';
import { TimeZone } from 'aws-cdk-lib/core';
import { Schedule, ScheduleExpression } from 'aws-cdk-lib/aws-scheduler'
import { LambdaInvoke } from 'aws-cdk-lib/aws-scheduler-targets';
import { Construct } from 'constructs';
import path from 'path';


export class DataSync extends Construct {
  constructor(scope: Construct, id: string) {
    super(scope, id);
    const syncFunction = new Function(this, "Function", {
      runtime: Runtime.NODEJS_24_X, 
      handler: "index.handler",
      code: Code.fromAsset(path.join(__dirname, 'lambda-handler')),
      deadLetterQueue: new Queue(this, "FunctionDLQ")
    });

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