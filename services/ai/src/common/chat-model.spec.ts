const mockArgs = jest.fn();
jest.mock('@langchain/openai', () => ({
  ChatOpenAI: jest.fn().mockImplementation((args: unknown) => { mockArgs(args); return {}; }),
}));

import { createAdvancedModel, createFastModel } from './chat-model';

const config = (env: Record<string, string>) => ({ get: (k: string) => env[k] }) as never;
const last = () => mockArgs.mock.calls[mockArgs.mock.calls.length - 1][0];

describe('chat models', () => {
  it.each([undefined, 'gpt-4.1-mini', 'gpt-4o', 'gpt-4o-2024-08-06'])('fast: %s becomes gpt-6-luna with reasoning off', (m) => {
    createFastModel(config(m ? { OPENAI_MODEL_FAST: m } : {}), 0.1);
    expect(last()).toMatchObject({ modelName: 'gpt-6-luna', temperature: 0.1, modelKwargs: { reasoning_effort: 'none' } });
  });

  it.each([undefined, 'o3', 'o4-mini'])('advanced: %s becomes gpt-6-sol without temperature', (m) => {
    createAdvancedModel(config(m ? { OPENAI_MODEL_ADVANCED: m } : {}));
    expect(last().modelName).toBe('gpt-6-sol');
    expect(last()).not.toHaveProperty('temperature');
  });

  it('keeps any other configured model', () => {
    createFastModel(config({ OPENAI_MODEL_FAST: 'gpt-6-sol' }), 0.3);
    expect(last().modelName).toBe('gpt-6-sol');
  });
});
