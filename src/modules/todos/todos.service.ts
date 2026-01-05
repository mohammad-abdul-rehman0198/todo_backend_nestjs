import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';

import { todos } from '@/database/schema/todos';
import { Todo } from '@/common/interfaces/todo.interface';
import { CreateTodoDto } from '@/modules/todos/dto/createTodo.dto';
import { UpdateTodoDto } from '@/modules/todos/dto/updateTodo.dto';
import { NOTIFY_MESSAGES } from '@/common/constants/notifyMessages';
import { SupabaseService } from '@/database/supabase/supabase.service';

@Injectable()
export class TodosService {
  constructor(
    private readonly supabaseService: SupabaseService,
    @Inject('DB')
    private readonly db: PostgresJsDatabase<Record<string, never>>,
  ) {}

  async createTodo(dto: CreateTodoDto, req: Request) {
    const userId = (req as any)?.user?.id;

    if (!userId) throw new UnauthorizedException();

    const [newTodo] = await this.db
      .insert(todos)
      .values({ ...dto, createdAt: new Date(), userId, createdBy: userId })
      .returning();

    return {
      success: true,
      todo: newTodo as Todo,
      message: NOTIFY_MESSAGES.TODO_CREATED,
    };
  }

  async getAllTodos(req: Request) {
    const userId = (req as any)?.user?.id;

    if (!userId) throw new UnauthorizedException();

    const todoList = await this.db
      .select()
      .from(todos)
      .where(and(eq(todos.userId, userId as string), isNull(todos.deletedAt)));

    return {
      success: true,
      todos: todoList.map((todo) => ({
        ...todo,
        description: todo.description ?? '',
      })),
    };
  }

  async updateTodo(id: string, dto: UpdateTodoDto, req: Request) {
    const userId = (req as any)?.user?.id;
    if (!userId) throw new UnauthorizedException();

    const [existingTodo] = await this.db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId as string),
          isNull(todos.deletedAt),
        ),
      );

    if (!existingTodo) throw new NotFoundException('Todo not found');

    const [updatedTodo] = await this.db
      .update(todos)
      .set({ ...dto, updatedAt: new Date(), updatedBy: userId })
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId as string),
          isNull(todos.deletedAt),
        ),
      )
      .returning();

    return {
      success: true,
      updatedTodo: updatedTodo as Todo,
      message: NOTIFY_MESSAGES.TODO_UPDATED,
    };
  }

  async deleteTodo(id: string, req: Request) {
    const userId = (req as any)?.user?.id;
    if (!userId) throw new UnauthorizedException();

    const [existingTodo] = await this.db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId as string),
          isNull(todos.deletedAt),
        ),
      );

    if (!existingTodo) throw new NotFoundException('Todo not found');

    await this.db
      .update(todos)
      .set({ deletedBy: userId, deletedAt: new Date() })
      .where(eq(todos.id, id));

    return {
      success: true,
      message: NOTIFY_MESSAGES.TODO_DELETED,
    };
  }

  async toggleTodoStatus(id: string, req: Request) {
    const userId = (req as any)?.user?.id;
    if (!userId) throw new UnauthorizedException();

    const [existingTodo] = await this.db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId as string),
          isNull(todos.deletedAt),
        ),
      );

    if (!existingTodo) throw new NotFoundException('Todo not found');

    const [updatedTodo] = await this.db
      .update(todos)
      .set({
        status: !existingTodo.status,
        updatedAt: new Date(),
        updatedBy: userId,
      })
      .where(and(eq(todos.id, id), eq(todos.userId, userId as string)))
      .returning();

    return {
      success: true,
      updatedTodo: updatedTodo as Todo,
      message: NOTIFY_MESSAGES.TODO_STATUS_TOGGLED,
    };
  }
}
