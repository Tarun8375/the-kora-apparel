import {requireAdmin} from "@/server/auth/guards";import{InventoryDashboard}from "./inventory-dashboard";export default async function Page(){await requireAdmin();return <InventoryDashboard/>}
