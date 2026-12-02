import {createFileRoute} from '@tanstack/react-router';
import {AccountForm} from '@/components/account-form';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/login')({validateSearch:(search:Record<string,unknown>):{redirect?:string}=>typeof search['redirect']==='string'&&/^\/(?!\/)/.test(search['redirect'])&&!search['redirect'].includes('\\')?{redirect:search['redirect']}:{ },head:()=>pageHead('Sign in','Sign in to Trawenza.'),component:()=> <AccountForm/>});
