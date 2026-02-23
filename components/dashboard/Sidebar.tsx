'use client';

import { useSidebarStore } from '@/store/sidebar.store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, LayoutDashboard, MessageSquare, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { label: 'AI Chat', href: '/dashboard/chat', icon: MessageSquare },
  { label: 'Billing', href: '/dashboard/billing', icon: CreditCard },
];

export function Sidebar() {
  const { isOpen, toggle } = useSidebarStore();
  const pathname = usePathname();

  return (
    <aside className={cn(
      "h-screen bg-card border-r transition-all duration-300 flex flex-col",
      isOpen ? "w-64" : "w-16"
    )}>
      <div className="p-4 flex items-center justify-between">
        {isOpen && <span className="font-bold text-lg">AI SaaS</span>}
        <Button variant="ghost" size="icon" onClick={toggle}>
          {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div className={cn(
                "flex items-center p-2 rounded-md transition-colors",
                isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground",
                !isOpen && "justify-center"
              )}>
                <item.icon className="h-5 w-5" />
                {isOpen && <span className="ml-3 font-medium">{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
