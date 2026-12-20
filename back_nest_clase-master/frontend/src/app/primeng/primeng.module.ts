import { NgModule } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';

@NgModule({
  imports: [
    ButtonModule,
    TableModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    ToolbarModule,
    FileUploadModule,
    ImageModule,
  ],
  exports: [
    ButtonModule,
    TableModule,
    DialogModule,
    InputTextModule,
    PasswordModule,
    SelectModule,
    ToolbarModule,
    FileUploadModule,
    ImageModule,
  ],
})
export class PrimengModule {}
