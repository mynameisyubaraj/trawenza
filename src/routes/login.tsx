import {createFileRoute} from '@tanstack/react-router';
import {AccountForm} from '@/components/account-form';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/login')({head:()=>pageHead('Sign in','Sign in to Trawenza.'),component:()=> <AccountForm/>});
