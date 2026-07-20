import {
  createAgentDefinition,
  type AgentDefinition,
  type JsonValue,
} from '../../../../packages/domain/src';
import type {
  LlmGenerationResult,
  LlmProvider,
  LlmRequest,
} from '../../../../packages/providers/src';

export const TRANSLATION_AGENT = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'builtin.translation',
  version: 1,
  kind: 'task',
  metadata: {
    name: '中英互译',
    description: 'Translate text between Chinese and English.',
    tags: ['builtin', 'translation'],
  },
  inputSchema: {
    type: 'object',
    properties: {
      text: { type: 'string', description: 'Text to translate' },
      targetLanguage: { type: 'string', description: 'Target language' },
    },
    required: ['text', 'targetLanguage'],
  },
  outputSchema: {
    type: 'object',
    properties: { translation: { type: 'string', description: 'Translation result' } },
    required: ['translation'],
  },
  instructions: {
    system:
      'Translate the user text accurately and naturally into the target language. Return only a JSON object with a string field named translation.',
    taskTemplate: 'Translate {{input.text}} into {{input.targetLanguage}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: {},
});
export const COURSE_REVIEW_AGENT = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'builtin.course-review',
  version: 1,
  kind: 'task',
  metadata: {
    name: '英文课程评价 - Course Review',
    description: 'Generate a professional English course review.',
    tags: ['builtin', 'education', 'writing'],
  },
  inputSchema: {
    type: 'object',
    properties: {
      studentName: { type: 'string' },
      courseContent: { type: 'string' },
      performance: { type: 'string' },
      strengths: { type: 'string' },
      improvements: { type: 'string' },
    },
    required: ['studentName', 'courseContent', 'performance', 'strengths', 'improvements'],
  },
  outputSchema: {
    type: 'object',
    properties: { review: { type: 'string', description: 'English course review' } },
    required: ['review'],
  },
  instructions: {
    system:
      'Write a professional, encouraging English course review using all provided student details. Return only a JSON object with a string field named review.',
    taskTemplate:
      'Write a course review for {{input.studentName}} based on {{input.courseContent}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: {},
});
const SUMMARY_AGENT_TEMPLATE = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'generated.summary',
  version: 1,
  kind: 'task',
  metadata: { name: '文本总结', description: 'Summarize the key points of text.' },
  inputSchema: {
    type: 'object',
    properties: { text: { type: 'string', description: 'Text to summarize' } },
    required: ['text'],
  },
  outputSchema: {
    type: 'object',
    properties: { summary: { type: 'string', description: 'Summary' } },
    required: ['summary'],
  },
  instructions: {
    system:
      'Summarize the source text accurately and concisely. Return only a JSON object with a string field named summary.',
    taskTemplate: 'Summarize {{input.text}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: {},
});
const COURSE_REVIEW_TEMPLATE = createAgentDefinition({
  ...COURSE_REVIEW_AGENT,
  id: 'generated.course-review',
});
const TRANSLATION_TEMPLATE = createAgentDefinition({
  ...TRANSLATION_AGENT,
  id: 'generated.translation',
});
const BUILDER_TEMPLATES: readonly {
  readonly keywords: readonly string[];
  readonly definition: AgentDefinition;
}[] = [
  {
    keywords: ['课程', '学生', '课堂', '璇剧', '瀛︾敓', 'course', 'student'],
    definition: COURSE_REVIEW_TEMPLATE,
  },
  { keywords: ['翻译', 'translate', 'translation'], definition: TRANSLATION_TEMPLATE },
  { keywords: ['总结', '摘要', 'summary', 'summarize'], definition: SUMMARY_AGENT_TEMPLATE },
];
export function getBuiltInAgents(): readonly AgentDefinition[] {
  return [TRANSLATION_AGENT, COURSE_REVIEW_AGENT];
}
function isRecord(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function selectBuilderTemplate(description: string): AgentDefinition {
  const normalized = description.toLocaleLowerCase();
  return (
    BUILDER_TEMPLATES.find(({ keywords }) =>
      keywords.some((keyword) => normalized.includes(keyword.toLocaleLowerCase())),
    )?.definition ?? SUMMARY_AGENT_TEMPLATE
  );
}
function demoOutput(request: LlmRequest): JsonValue {
  const input = isRecord(request.input) ? request.input : {};
  const inputText = Object.values(input)
    .filter((value): value is string => typeof value === 'string')
    .join('; ');
  const output: Record<string, JsonValue> = {};
  for (const [name, schema] of Object.entries(request.outputSchema.properties ?? {})) {
    if (schema.type === 'number') output[name] = 5;
    else if (schema.type === 'boolean') output[name] = true;
    else if (schema.type === 'array') output[name] = [];
    else output[name] = `Demo result for ${name}: ${inputText}`;
  }
  return output;
}
export class DemoLlmProvider implements LlmProvider {
  async generate(request: LlmRequest): Promise<LlmGenerationResult> {
    if (request.agentId === 'agent-builder') {
      const input = isRecord(request.input) ? request.input : {};
      const description = typeof input.description === 'string' ? input.description : '';
      return { output: selectBuilderTemplate(description) as unknown as JsonValue };
    }
    return { output: demoOutput(request) };
  }
}
