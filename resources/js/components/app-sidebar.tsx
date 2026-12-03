import { Link, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import CmsNav from '@/components/cms/cms-nav';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { UserMenuContent } from '@/components/user-menu-content';
import { useInitials } from '@/hooks/use-initials';
import { dashboard } from '@/routes';

export function AppSidebar() {
    const { auth, cms } = usePage().props;
    const initials = useInitials();

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="gap-0 p-0">
                <Link
                    href={dashboard()}
                    className="flex h-[72px] items-center border-b border-sidebar-border px-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
                >
                    <img
                        src="/assets/images/jalancagak-logo-compact-white.svg"
                        alt="jalancagak.com"
                        className="h-9 w-auto group-data-[collapsible=icon]:hidden"
                    />
                    <img
                        src="/assets/images/favicon.svg"
                        alt="jalancagak.com"
                        className="hidden size-8 group-data-[collapsible=icon]:block"
                    />
                </Link>
                <SidebarMenu className="border-b border-sidebar-border px-2.5 py-3 group-data-[collapsible=icon]:px-2">
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="px-2 group-data-[collapsible=icon]:p-0!"
                                    data-test="sidebar-menu-button"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-flame text-[13px] font-medium text-white group-data-[collapsible=icon]:size-8">
                                        {cms?.initials ??
                                            initials(auth.user.name)}
                                    </span>
                                    <span className="grid flex-1 text-left leading-tight">
                                        <span className="truncate text-[13px] font-medium text-white">
                                            {auth.user.name}
                                        </span>
                                        <span className="truncate text-xs text-sidebar-foreground/70">
                                            {cms?.roleLabel ?? 'Tanpa akses'}
                                        </span>
                                    </span>
                                    <ChevronDown className="ml-auto" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-56">
                                <UserMenuContent user={auth.user} />
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-1 py-2">
                <CmsNav />
            </SidebarContent>
        </Sidebar>
    );
}
