import {queryOptions} from '@tanstack/react-query';
import {listTourSettings} from './tour-settings.functions';
export const tourSettingsQuery=()=>queryOptions({queryKey:['tour-settings'],queryFn:()=>listTourSettings(),staleTime:30000});
