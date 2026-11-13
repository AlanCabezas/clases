import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import { AuthService } from '../../auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly sidebarVisible = signal(true);

  toggleSidebar() {
    this.sidebarVisible.update((visible) => !visible);
  }

  logout() {
    this.auth.logout();
    void this.router.navigateByUrl('/auth/login');
  }
}
