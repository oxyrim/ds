import { Component, inject } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { ThemeService } from '../../services/theme.service';
import { MockDataService, Notification } from '../../services/mock-data.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [NgIf, NgFor, ButtonModule, TooltipModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  protected theme = inject(ThemeService);
  protected mockData = inject(MockDataService);

  protected showNotifications = false;
  protected showProfile = false;

  get unreadCount(): number {
    return this.mockData.getUnreadCount();
  }

  get notifications(): Notification[] {
    return this.mockData.notifications;
  }

  get user() {
    return this.mockData.currentUser;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showProfile = false;
  }

  toggleProfile(): void {
    this.showProfile = !this.showProfile;
    this.showNotifications = false;
  }

  getNotificationIcon(type: string): string {
    const icons: Record<string, string> = {
      success: 'pi pi-check-circle',
      warning: 'pi pi-exclamation-triangle',
      info: 'pi pi-info-circle'
    };
    return icons[type] ?? 'pi pi-bell';
  }

  getNotificationClass(type: string): string {
    const classes: Record<string, string> = {
      success: 'notification--success',
      warning: 'notification--warning',
      info: 'notification--info'
    };
    return classes[type] ?? '';
  }
}
