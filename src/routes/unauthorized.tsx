import {createFileRoute,Link} from '@tanstack/react-router';
import {ShieldAlert} from 'lucide-react';
import {TravelShell} from '@/components/travel-shell';
import {Button} from '@/components/ui/button';
import {pageHead} from '@/lib/metadata';
export const Route=createFileRoute('/unauthorized')({head:()=>pageHead('Administrator access required','This Trawenza page is restricted to authorised administrators.'),component:()=> <TravelShell><section className="page-width py-20 text-center"><ShieldAlert className="size-12 mx-auto text-warm mb-5"/><h1 className="text-3xl font-bold mb-4">Administrator access required</h1><p className="text-muted-foreground mb-6">This account does not have administrator permissions.</p><Button asChild><Link to="/dashboard/$section" params={{section:'overview'}}>My account</Link></Button></section></TravelShell>});
