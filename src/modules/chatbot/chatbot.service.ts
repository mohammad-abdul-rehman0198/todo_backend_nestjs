import OpenAI from 'openai';
import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';

import { ChatbotDto } from '@/modules/chatbot/dto/chatbot.dto';
import { SupabaseService } from '@/database/supabase/supabase.service';

interface Todo {
  id: string;
  task_name: string;
  description: string;
  status: boolean;
  created_by: string;
  created_at: string;
  updated_by: string;
  updated_at: string;
  deleted_at: string | null;
  deleted_by: string | null;
  similarity: number;
}

@Injectable()
export class ChatbotService {
  private openai: OpenAI;

  constructor(private readonly supabaseService: SupabaseService) {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async ask(dto: ChatbotDto) {
    const userId = await this.supabaseService.getUserId();
    if (!userId) throw new UnauthorizedException();

    const embeddingResponse = await this.openai.embeddings.create({
      model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
      input: dto.message,
    });

    const embedding = embeddingResponse.data[0]?.embedding;

    if (!embedding || embedding.length === 0) {
      throw new BadRequestException('Failed to generate embedding.');
    }

    const supabase = this.supabaseService.supabase;
    const { data: todos, error } = await supabase.rpc('get_similar_todos', {
      user_id_param: userId,
      query_embedding: embedding,
      match_count: 1000,
    });

    if (error) {
      throw new BadRequestException(error.message);
    }

    const context =
      todos?.length > 0
        ? todos
            .map((t: Todo) =>
              `
              Todo Information:
              - ID: ${t.id}
              - Title: ${t.task_name}
              - Description: ${t.description || 'N/A'}
              - Status: ${t.status ? 'Completed' : 'Pending'}
              - Created By: ${t.created_by}
              - Created At: ${t.created_at}
              - Updated By: ${t.updated_by}
              - Updated At: ${t.updated_at}
              - Deleted At: ${t.deleted_at ?? 'N/A'}
              - Deleted By: ${t.deleted_by ?? 'N/A'}
              - Similarity Score: ${t.similarity}
            `.trim(),
            )
            .join('\n\n')
        : 'No relevant todos found.';

    const chatResponse = await this.openai.chat.completions.create({
      model: process.env.OPENAI_CHAT_MODEL || 'gpt-4',
      messages: [
        {
          role: 'user',
          content: `
            You are a helpful todo assistant.
            User Question: ${dto.message}
            Relevant Todos: ${context}
            Instructions:
              - Make sure to respond in the same language as the user's question.
              - If in relevant todos apear irrelevant todos according to user's question appear than ignore them.
              - If the user's question is not related to todos, respond with "I'm sorry, I can only help with Todo Application."
              - If the user's question is not clear, respond with "I'm sorry, I didn't understand your question. Please try again."
              - In response, provide the title, description, status, created at.
              - If user ask question about related delete todo than add in response delete at.
          `,
        },
      ],
    });

    const answer =
      chatResponse.choices?.[0]?.message?.content || 'No answer generated.';

    return answer;
  }
}
