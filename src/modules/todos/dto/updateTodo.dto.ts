import { PartialType } from '@nestjs/mapped-types';
import { CreateTodoDto } from '@/modules/todos/dto/createTodo.dto';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {}
