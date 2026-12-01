import {createFileRoute} from '@tanstack/react-router';
import {AccountForm} from '@/components/account-form';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/register')({head:()=>pageHead('Create account','Create your Trawenza account.'),component:()=> <AccountForm register/>});
