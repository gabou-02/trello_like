import Image from "next/image";
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarFooter, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { Home as HomeIcon, Users as UsersIcon, FileText as FileTextIcon, Settings as SettingsIcon } from "lucide-react";
import { Corps } from "@/components/ui/corps";
import Inbox from "@/components/ui/inbox";
import Board from "@/components/ui/board";

export default function Home() {
  return (
    <Corps>
      <Inbox />
      <Board />
    </Corps>
  );
}
