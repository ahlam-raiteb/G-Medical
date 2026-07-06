import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/guards/auth.guard';
import { Roles } from '../auth/decorator/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminService } from './admin.service';
import {
  CreateMedicalEventDto,
  UpdateMedicalEventDto,
} from './dto/calendar.dto';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { CreateShiftDto, UpdateShiftDto } from './dto/shift.dto';
import {
  AddStockDistributionDto,
  CreateMedicationDto,
  CreateStockMovementDto,
  UpdateMedicationDto,
} from './dto/stock.dto';

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stock')
  getStock(@Query('search') search?: string) {
    return this.adminService.getStockDashboard(search);
  }

  @Get('students/badge/:badge')
  lookupStudentByBadge(@Param('badge') badge: string) {
    return this.adminService.lookupStudentByBadge(badge);
  }

  @Post('stock/items')
  createMedication(@Body() dto: CreateMedicationDto) {
    return this.adminService.createMedication(dto);
  }

  @Post('stock/import')
  @UseInterceptors(FileInterceptor('file'))
  importStock(@UploadedFile() file?: Express.Multer.File) {
    return this.adminService.importStockFromExcel(file);
  }

  @Patch('stock/items/:id')
  updateMedication(@Param('id') id: string, @Body() dto: UpdateMedicationDto) {
    return this.adminService.updateMedication(id, dto);
  }

  @Post('stock/items/:id/distributions')
  addStockDistribution(
    @Param('id') id: string,
    @Body() dto: AddStockDistributionDto,
  ) {
    return this.adminService.addStockDistribution(id, dto);
  }

  @Delete('stock/items/:id')
  deleteMedication(@Param('id') id: string) {
    return this.adminService.deleteMedication(id);
  }

  @Post('stock/movements')
  createStockMovement(
    @Body() dto: CreateStockMovementDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.adminService.createStockMovement(dto, request.user.sub);
  }

  @Get('employees')
  listEmployees(@Query('search') search?: string) {
    return this.adminService.listEmployees(search);
  }

  @Post('employees')
  createEmployee(@Body() dto: CreateEmployeeDto) {
    return this.adminService.createEmployee(dto);
  }

  @Patch('employees/:id')
  updateEmployee(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.adminService.updateEmployee(id, dto);
  }

  @Delete('employees/:id')
  deactivateEmployee(@Param('id') id: string) {
    return this.adminService.deactivateEmployee(id);
  }

  @Get('shifts')
  listShifts(@Query('from') from?: string, @Query('to') to?: string) {
    return this.adminService.listShifts(from, to);
  }

  @Post('shifts')
  createShift(@Body() dto: CreateShiftDto) {
    return this.adminService.createShift(dto);
  }

  @Patch('shifts/:id')
  updateShift(@Param('id') id: string, @Body() dto: UpdateShiftDto) {
    return this.adminService.updateShift(id, dto);
  }

  @Delete('shifts/:id')
  deleteShift(@Param('id') id: string) {
    return this.adminService.deleteShift(id);
  }

  @Get('calendar/events')
  listCalendarEvents(@Query('year') year?: string) {
    return this.adminService.listCalendarEvents(year ? Number(year) : undefined);
  }

  @Post('calendar/events')
  createCalendarEvent(@Body() dto: CreateMedicalEventDto) {
    return this.adminService.createCalendarEvent(dto);
  }

  @Patch('calendar/events/:id')
  updateCalendarEvent(
    @Param('id') id: string,
    @Body() dto: UpdateMedicalEventDto,
  ) {
    return this.adminService.updateCalendarEvent(id, dto);
  }

  @Delete('calendar/events/:id')
  deleteCalendarEvent(@Param('id') id: string) {
    return this.adminService.deleteCalendarEvent(id);
  }
}
