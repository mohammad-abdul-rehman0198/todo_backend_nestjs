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
import { SupabaseService } from '@/database/supabase/supabase.service';

@Injectable()
export class TodosService {
  constructor(
    private readonly supabaseService: SupabaseService,
    @Inject('DB')
    private readonly db: PostgresJsDatabase<Record<string, never>>,
  ) {}

  async createTodo(dto: CreateTodoDto) {
    const userId = await this.supabaseService.getUserId();

    if (!userId) throw new UnauthorizedException();

    const [newTodo] = await this.db
      .insert(todos)
      .values({ ...dto, createdAt: new Date(), userId, createdBy: userId })
      .returning();

    return newTodo as Todo;
  }

  async getAllTodos() {
    const userId = await this.supabaseService.getUserId();

    if (!userId) throw new UnauthorizedException();

    const todoList = await this.db
      .select()
      .from(todos)
      .where(and(eq(todos.userId, userId), isNull(todos.deletedAt)));

    return todoList.map((todo) => ({
      ...todo,
      description: todo.description ?? '',
    }));
  }

  async updateTodo(id: string, dto: UpdateTodoDto) {
    const userId = await this.supabaseService.getUserId();
    if (!userId) throw new UnauthorizedException();

    const [existingTodo] = await this.db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId),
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
          eq(todos.userId, userId),
          isNull(todos.deletedAt),
        ),
      )
      .returning();

    return updatedTodo;
  }

  async deleteTodo(id: string) {
    const userId = await this.supabaseService.getUserId();
    if (!userId) throw new UnauthorizedException();

    const [existingTodo] = await this.db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId),
          isNull(todos.deletedAt),
        ),
      );

    if (!existingTodo) throw new NotFoundException('Todo not found');

    await this.db
      .update(todos)
      .set({ deletedBy: userId, deletedAt: new Date() })
      .where(eq(todos.id, id));

    return { message: 'Todo deleted successfully' };
  }

  async toggleTodoStatus(id: string) {
    const userId = await this.supabaseService.getUserId();
    if (!userId) throw new UnauthorizedException();

    const [existingTodo] = await this.db
      .select()
      .from(todos)
      .where(
        and(
          eq(todos.id, id),
          eq(todos.userId, userId),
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
      .where(and(eq(todos.id, id), eq(todos.userId, userId)))
      .returning();

    return updatedTodo;
  }
}
