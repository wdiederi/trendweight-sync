import { Stack, StackProps } from 'aws-cdk-lib/core';
import { Construct } from 'constructs';
import { DataSync } from './data-sync/data-sync';

export class TrendweightSyncStack extends Stack {
  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    new DataSync(this, 'DataSync', {
      region: props?.env?.region!,
      account: props?.env?.account!,
    });
  }
}
