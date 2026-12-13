import {queryOptions} from '@tanstack/react-query';
import {listTourPackages} from './tour-packages.functions';
export const tourPackagesQuery=()=>queryOptions({queryKey:['tour-packages'],queryFn:()=>listTourPackages(),staleTime:30000});
