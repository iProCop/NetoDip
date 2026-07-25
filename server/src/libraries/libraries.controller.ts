import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { LibrariesService } from './libraries.service';

@Controller('api/common/books')
export class CommonBooksController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Get()
  findAll(
    @Query('library') library?: string,
    @Query('author') author?: string,
    @Query('title') title?: string,
    @Query('availableOnly') availableOnly?: string,
    @Query('yearFrom') yearFrom?: string,
    @Query('yearTo') yearTo?: string,
  ) {
    return this.librariesService.findBooks({
      library: library ? Number(library) : undefined,
      author,
      title,
      availableOnly: availableOnly === 'true',
      yearFrom: yearFrom ? Number(yearFrom) : undefined,
      yearTo: yearTo ? Number(yearTo) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.librariesService.findBookById(Number(id));
  }
}

@Controller('api/admin/libraries')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('admin')
export class AdminLibrariesController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Post()
  create(@Body() body: { name: string; address: string; description?: string }) {
    return this.librariesService.createLibrary(body);
  }

  @Get()
  findAll(@Query('search') search = '') {
    return this.librariesService.findAllLibraries(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.librariesService.findLibraryById(Number(id));
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { name?: string; address?: string; description?: string },
  ) {
    return this.librariesService.updateLibrary(Number(id), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.librariesService.deleteLibrary(Number(id));
  }
}

@Controller('api/admin/books')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('admin')
export class AdminBooksController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Get()
  findByLibrary(@Query('libraryId') libraryId: string) {
    return this.librariesService.findBooks({
      library: Number(libraryId),
    });
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('coverImage', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}${extname(file.originalname)}`;
          cb(null, unique);
        },
      }),
    }),
  )
  async create(
    @Body()
    body: {
      title: string;
      author: string;
      year?: string;
      description?: string;
      libraryId: string;
      totalCopies?: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const book = await this.librariesService.createBook({
      title: body.title,
      author: body.author,
      year: body.year ? Number(body.year) : undefined,
      description: body.description,
      libraryId: Number(body.libraryId),
      totalCopies: body.totalCopies ? Number(body.totalCopies) : 1,
      coverImage: file ? `/uploads/${file.filename}` : undefined,
    });

    return {
      id: String(book.id),
      title: book.title,
      author: book.author,
    };
  }

  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('coverImage', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}${extname(file.originalname)}`;
          cb(null, unique);
        },
      }),
    }),
  )
  async update(
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      author?: string;
      year?: string;
      description?: string;
      totalCopies?: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const book = await this.librariesService.updateBook(Number(id), {
      title: body.title,
      author: body.author,
      year: body.year ? Number(body.year) : undefined,
      description: body.description,
      totalCopies: body.totalCopies ? Number(body.totalCopies) : undefined,
      coverImage: file ? `/uploads/${file.filename}` : undefined,
    });

    return {
      id: String(book.id),
      title: book.title,
      author: book.author,
    };
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.librariesService.deleteBook(Number(id));
  }
}

@Controller('api/manager/libraries')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('manager')
export class ManagerLibrariesController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Get()
  findAll(@Query('search') search = '') {
    return this.librariesService.findAllLibraries(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.librariesService.findLibraryById(Number(id));
  }
}

@Controller('api/manager/books')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('manager')
export class ManagerBooksController {
  constructor(private readonly librariesService: LibrariesService) {}

  @Get()
  findByLibrary(@Query('libraryId') libraryId: string) {
    return this.librariesService.findBooks({
      library: Number(libraryId),
    });
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('coverImage', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}${extname(file.originalname)}`;
          cb(null, unique);
        },
      }),
    }),
  )
  async create(
    @Body()
    body: {
      title: string;
      author: string;
      year?: string;
      description?: string;
      libraryId: string;
      totalCopies?: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const book = await this.librariesService.createBook({
      title: body.title,
      author: body.author,
      year: body.year ? Number(body.year) : undefined,
      description: body.description,
      libraryId: Number(body.libraryId),
      totalCopies: body.totalCopies ? Number(body.totalCopies) : 1,
      coverImage: file ? `/uploads/${file.filename}` : undefined,
    });

    return {
      id: String(book.id),
      title: book.title,
      author: book.author,
    };
  }

  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('coverImage', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}${extname(file.originalname)}`;
          cb(null, unique);
        },
      }),
    }),
  )
  async update(
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      author?: string;
      year?: string;
      description?: string;
      totalCopies?: string;
    },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const book = await this.librariesService.updateBook(Number(id), {
      title: body.title,
      author: body.author,
      year: body.year ? Number(body.year) : undefined,
      description: body.description,
      totalCopies: body.totalCopies ? Number(body.totalCopies) : undefined,
      coverImage: file ? `/uploads/${file.filename}` : undefined,
    });

    return {
      id: String(book.id),
      title: book.title,
      author: book.author,
    };
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.librariesService.deleteBook(Number(id));
  }
}
