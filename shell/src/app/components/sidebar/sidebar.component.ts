import { Component, input, output, inject, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgFor, NgIf } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { MockDataService, NavSection } from '../../services/mock-data.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgFor, NgIf, TooltipModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  collapsed = input(false);
  toggleCollapse = output<void>();

  protected mockData = inject(MockDataService);
  protected navSections = this.mockData.navSections;

  onToggle(): void {
    this.toggleCollapse.emit();
  }
}
