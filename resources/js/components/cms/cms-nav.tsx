import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid } from 'lucide-react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { icon } from '@/lib/cms';
import { dashboard } from '@/routes';

const itemClass =
    'h-10 gap-3 px-3 text-sm data-[active=true]:font-normal data-[active=true]:[&>svg]:text-flame';

export default function CmsNav() {
    const { cms } = usePage().props;
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <>
            <SidebarGroup className="px-2.5 py-0 group-data-[collapsible=icon]:px-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            className={itemClass}
                            isActive={isCurrentUrl(dashboard())}
                            tooltip={{ children: 'Dashboard' }}
                        >
                            <Link href={dashboard()}>
                                <LayoutGrid />
                                <span>Dashboard</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>
            {cms?.menu.map((group) => (
                <SidebarGroup
                    key={group.title}
                    className="px-2.5 py-0 group-data-[collapsible=icon]:px-2"
                >
                    <SidebarGroupLabel className="mt-2 px-3 text-[11px] tracking-wider text-sidebar-foreground/60 uppercase">
                        {group.title}
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {group.items.map((item) => {
                            const Icon = icon(item.icon);

                            return (
                                <SidebarMenuItem key={item.href}>
                                    <SidebarMenuButton
                                        asChild
                                        className={itemClass}
                                        isActive={isCurrentOrParentUrl(
                                            item.href,
                                        )}
                                        tooltip={{ children: item.title }}
                                    >
                                        {/* Tanpa prefetch agar angka dan daftar selalu baru. */}
                                        <Link href={item.href}>
                                            <Icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                    {item.badge > 0 && (
                                        <SidebarMenuBadge className="top-2.5! right-3 rounded-full bg-flame text-[11px] text-white! peer-data-[active=true]/menu-button:text-white">
                                            {item.badge}
                                        </SidebarMenuBadge>
                                    )}
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}
