import * as z from 'zod';
import logger from '../utils/logger.js';
import { createToolResult } from '../utils/error-handler.js';
import { toolError } from '../utils/tool-wrapper.js';
import type { ToolContext } from './types.js';

const modelScopeSchema = z.enum(['chat', 'analyze_image', 'deep_research', 'all']);

export function register(ctx: ToolContext): void {
  ctx.server.registerTool(
    'gemini_select_model',
    {
      title: 'Select Default Gemini Model',
      description:
        'Set the default Gemini model for this MCP server session. ' +
        'Use gemini_list_models first to see available model IDs.',
      inputSchema: {
        model: z.string()
          .min(1)
          .describe('Gemini model ID to use as the default, such as gemini-3.5-flash'),
        scope: modelScopeSchema
          .optional()
          .default('all')
          .describe('Which default to update: chat, analyze_image, deep_research, or all')
      },
      outputSchema: {
        content: z.string(),
        success: z.boolean()
      }
    },
    async ({ model, scope }) => {
      try {
        logger.info('Executing gemini_select_model tool', { model, scope });

        ctx.geminiService.setDefaultModel(model, scope);

        const message =
          `Default Gemini model set to ${model} for ${scope}.\n\n` +
          `Current defaults:\n` +
          `- chat: ${ctx.geminiService.getDefaultModel()}\n` +
          `- analyze_image: ${ctx.geminiService.getImageAnalysisModel()}\n` +
          `- deep_research: ${ctx.geminiService.getDeepResearchModel()}`;

        return {
          content: createToolResult(true, message),
          structuredContent: { content: message, success: true }
        };
      } catch (error) {
        return toolError('gemini_select_model', error);
      }
    }
  );
}
