import { ChevronDownIcon, HouseIcon, ListIcon, UsersIcon } from 'lucide-react';
import { useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { Badge } from '@/shared/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/shared/ui/sidebar';
import {
  customerPath,
  getCustomerLabel,
  sortByNews,
  summarizeCustomers,
} from '../utils/customers';
import { useCustomers } from '../hooks/useCustomers';
import { useRequests } from '../hooks/useRequests';

const MENU_CUSTOMERS = 5;

export function SideMenu() {
  const customers = sortByNews(
    summarizeCustomers(useCustomers(), useRequests()),
  );
  const { pathname } = useLocation();
  const [customersOpen, setCustomersOpen] = useState(
    pathname.startsWith('/customers'),
  );
  const newVideos = customers.reduce(
    (total, customer) => total + customer.newVideos,
    0,
  );

  return (
    <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            render={<NavLink to="/" end />}
            isActive={pathname === '/'}
          >
            <HouseIcon aria-hidden="true" />
            <span className="flex-1">Home</span>
            {newVideos > 0 && <Badge>{newVideos} new</Badge>}
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            render={<NavLink to="/requests" end />}
            isActive={pathname === '/requests'}
          >
            <ListIcon aria-hidden="true" />
            <span>All requests</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <Collapsible
          open={customersOpen}
          onOpenChange={setCustomersOpen}
          render={<SidebarMenuItem />}
        >
          <SidebarMenuButton
            render={<NavLink to="/customers" end />}
            isActive={pathname === '/customers'}
            onClick={() => setCustomersOpen(true)}
          >
            <UsersIcon aria-hidden="true" />
            <span>Customers</span>
          </SidebarMenuButton>
          {customers.length > 0 && (
            <>
              <CollapsibleTrigger
                render={
                  <SidebarMenuAction className="group/toggle size-9 peer-data-[size=default]/menu-button:top-0 right-0 max-md:size-11" />
                }
                aria-label={customersOpen ? 'Hide customers' : 'Show customers'}
              >
                <ChevronDownIcon
                  className="group-data-panel-open/toggle:rotate-180"
                  aria-hidden="true"
                />
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {customers.slice(0, MENU_CUSTOMERS).map(({ customer, newVideos }) => (
                    <SidebarMenuSubItem key={customer.id}>
                      <SidebarMenuSubButton
                        render={<NavLink to={customerPath(customer)} />}
                        isActive={pathname === customerPath(customer)}
                      >
                        <span className="flex-1 truncate">
                          {getCustomerLabel(customer)}
                        </span>
                        {newVideos > 0 && (
                          <Badge>
                            {newVideos}
                            <span className="sr-only"> new</span>
                          </Badge>
                        )}
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                  <SidebarMenuSubItem>
                    <SidebarMenuSubButton
                      render={<NavLink to="/customers" end />}
                      className="text-muted-foreground"
                    >
                      <span>See all {customers.length}</span>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                </SidebarMenuSub>
              </CollapsibleContent>
            </>
          )}
        </Collapsible>
      </SidebarMenu>
    </SidebarGroup>
  );
}
