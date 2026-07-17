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
    description: '在中文和英文之间进行清晰、自然的文本翻译。',
    tags: ['builtin', 'translation'],
  },
  inputSchema: {
    type: 'object',
    properties: {
      text: { type: 'string', description: '待翻译文本' },
      targetLanguage: { type: 'string', description: '目标语言' },
    },
    required: ['text', 'targetLanguage'],
  },
  outputSchema: {
    type: 'object',
    properties: { translation: { type: 'string', description: '翻译结果' } },
    required: ['translation'],
  },
  instructions: {
    system: 'Translate the user text accurately and naturally into the target language.',
    taskTemplate: 'Translate {{input.text}} into {{input.targetLanguage}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: { providerRef: 'demo', modelRef: 'ui' },
});

export const COURSE_REVIEW_AGENT = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'builtin.course-review',
  version: 1,
  kind: 'task',
  metadata: {
    name: '英文课程评价 · Course Review',
    description: '根据学生的课程表现生成专业的英文课程评价。',
    tags: ['builtin', 'education', 'writing'],
  },
  inputSchema: {
    type: 'object',
    properties: {
      studentName: { type: 'string', description: '学生姓名' },
      courseContent: { type: 'string', description: '课程内容' },
      performance: { type: 'string', description: '课堂表现' },
      strengths: { type: 'string', description: '学生优点' },
      improvements: { type: 'string', description: '需要改进的地方' },
    },
    required: ['studentName', 'courseContent', 'performance', 'strengths', 'improvements'],
  },
  outputSchema: {
    type: 'object',
    properties: { review: { type: 'string', description: '英文课程评价' } },
    required: ['review'],
  },
  instructions: {
    system:
      'Write a professional, encouraging English course review using all provided student details.',
    taskTemplate:
      'Write a course review for {{input.studentName}} based on {{input.courseContent}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: { providerRef: 'demo', modelRef: 'ui' },
});

const SUMMARY_AGENT_TEMPLATE = createAgentDefinition({
  schemaVersion: '1.1',
  id: 'generated.summary',
  version: 1,
  kind: 'task',
  metadata: { name: '文本总结', description: '提取文本中的重点并生成简洁总结。' },
  inputSchema: {
    type: 'object',
    properties: { text: { type: 'string', description: '待总结文本' } },
    required: ['text'],
  },
  outputSchema: {
    type: 'object',
    properties: { summary: { type: 'string', description: '文本总结' } },
    required: ['summary'],
  },
  instructions: {
    system: 'Summarize the source text accurately and concisely.',
    taskTemplate: 'Summarize {{input.text}}.',
  },
  runtime: { workflowTemplateRef: 'workflow.single-model@1', entrypoint: 'main' },
  modelPolicy: { providerRef: 'demo', modelRef: 'ui' },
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
  { keywords: ['课程', '学生', '课堂', 'course', 'student'], definition: COURSE_REVIEW_TEMPLATE },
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
    .join('；');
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
