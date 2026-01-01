import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Delete,
  Put,
  Patch,
} from '@nestjs/common';

import { TodosService } from '@/modules/todos/todos.service';
import { CreateTodoDto } from '@/modules/todos/dto/createTodo.dto';
import { UpdateTodoDto } from '@/modules/todos/dto/updateTodo.dto';

@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  getAllTodos() {
    return this.todosService.getAllTodos();
  }

  @Post()
  createTodo(@Body() createTodoDto: CreateTodoDto) {
    return this.todosService.createTodo(createTodoDto);
  }

  @Put(':id')
  updateTodo(@Param('id') id: string, @Body() updateTodoDto: UpdateTodoDto) {
    return this.todosService.updateTodo(id, updateTodoDto);
  }

  @Delete(':id')
  deleteTodo(@Param('id') id: string) {
    return this.todosService.deleteTodo(id);
  }

  @Patch(':id/status')
  toggleTodoStatus(@Param('id') id: string) {
    return this.todosService.toggleTodoStatus(id);
  }
}
