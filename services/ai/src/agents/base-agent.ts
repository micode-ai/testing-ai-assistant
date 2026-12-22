import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';
import { createAdvancedModel, createFastModel } from '../common/chat-model';
import { AgentInput, AgentOutput } from './types';

export abstract class BaseAgent {
  protected model: ChatOpenAI;
  protected fastModel: ChatOpenAI;

  constructor(configService: ConfigService) {
    this.model = createAdvancedModel(configService);
    this.fastModel = createFastModel(configService, 0.1);
  }

  abstract run(input: AgentInput): Promise<AgentOutput>;
}
