import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from 'generate';

@Injectable()
export class PrismaService
  extends PrismaClient 
  implements OnModuleInit, OnModuleDestroy
{
  static student: any;
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
} 