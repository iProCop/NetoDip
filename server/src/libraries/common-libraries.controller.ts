import { Controller, Get } from '@nestjs/common';
import { LibrariesService } from './libraries.service';

@Controller('api/common/libraries')
export class CommonLibrariesController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Get()
  findAll() {
    return this.librariesService.findAllLibraries();
  }
}
