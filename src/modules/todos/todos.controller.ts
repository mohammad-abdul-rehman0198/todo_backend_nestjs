import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Delete,
  Put,
  Patch,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

import { AuthGuard } from '@/common/guards/auth.guard';
import { TodosService } from '@/modules/todos/todos.service';
import { CreateTodoDto } from '@/modules/todos/dto/createTodo.dto';
import { UpdateTodoDto } from '@/modules/todos/dto/updateTodo.dto';
@Controller('todos')
@ApiTags('Todos')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard)
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  @ApiOperation({ summary: 'Get all todos' })
  getAllTodos(@Req() req: Request) {
    return this.todosService.getAllTodos(req);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new todo' })
  createTodo(@Body() createTodoDto: CreateTodoDto, @Req() req: Request) {
    return this.todosService.createTodo(createTodoDto, req);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a todo' })
  updateTodo(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
    @Req() req: Request,
  ) {
    return this.todosService.updateTodo(id, updateTodoDto, req);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a todo' })
  deleteTodo(@Param('id') id: string, @Req() req: Request) {
    return this.todosService.deleteTodo(id, req);
  }

  @Patch(':id/toggle-status')
  @ApiOperation({ summary: 'Toggle a todo status' })
  toggleTodoStatus(@Param('id') id: string, @Req() req: Request) {
    return this.todosService.toggleTodoStatus(id, req);
  }
}
