import {createFileRoute,Outlet,redirect} from '@tanstack/react-router';
import {getAdminAccess} from '@/lib/admin.functions';
export const Route=createFileRoute('/_authenticated/_admin')({
 beforeLoad:async()=>{const access=await getAdminAccess();if(!access.isAdmin)throw redirect({to:'/unauthorized'});},
 component:Outlet,
});
