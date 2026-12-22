import { ConfigService } from '@nestjs/config';
import { ChatOpenAI } from '@langchain/openai';

export const FAST_MODEL = 'gpt-6-luna';
export const ADVANCED_MODEL = 'gpt-6-sol';

/** Switched off by OpenAI by 2027-01-14 (o3 already on 2026-12-11); an .env written earlier may still name one. */
const RETIRED_MODELS = /^(gpt-(4o|4o-mini|4\.1|4\.1-mini)|o3|o3-mini|o4-mini)(-\d{4}-\d{2}-\d{2})?$/;

function resolveModel(configured: string | undefined, fallback: string): string {
  return !configured || RETIRED_MODELS.test(configured) ? fallback : configured;
}

/** Chat, coverage and flakiness: low latency. GPT-6 accepts `temperature` only with reasoning off. */
export function createFastModel(config: ConfigService, temperature: number): ChatOpenAI {
  const modelName = resolveModel(config.get<string>('OPENAI_MODEL_FAST'), FAST_MODEL);
  return new ChatOpenAI({
    modelName,
    openAIApiKey: config.get('OPENAI_API_KEY'),
    temperature,
    ...(modelName.startsWith('gpt-6') ? { modelKwargs: { reasoning_effort: 'none' } } : {}),
  });
}

/** Test generation and bug detection: a reasoning model, which rejects `temperature`. */
export function createAdvancedModel(config: ConfigService): ChatOpenAI {
  const modelName = resolveModel(config.get<string>('OPENAI_MODEL_ADVANCED'), ADVANCED_MODEL);
  const reasoning = /^(o\d|gpt-[5-9])/.test(modelName);
  return new ChatOpenAI({
    modelName,
    openAIApiKey: config.get('OPENAI_API_KEY'),
    ...(reasoning ? {} : { temperature: 0.2 }),
  });
}
