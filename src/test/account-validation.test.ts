import {describe,it,expect} from 'vitest';
import {accountError,accountPayload} from '@/lib/account-validation';
const form={name:'Test Traveller',email:'traveller@example.com',phone:'9000000000',password:'Example123',confirm:'Example123'};
describe('account validation',()=>{
 it('normalizes email for consistent duplicate checking',()=>{expect(accountPayload({...form,email:' TRAVELLER@EXAMPLE.COM '},true).email).toBe('traveller@example.com');});
 it('rejects passwords beyond bcrypt byte limit',()=>{expect(accountError({...form,password:'é'.repeat(37),confirm:'é'.repeat(37)},true)).toBe('Password must be at most 72 bytes.');});
 it('requires matching registration passwords',()=>{expect(accountError({...form,confirm:'Different123'},true)).toBe('Passwords do not match.');});
 it('requires eight characters for registration',()=>{expect(accountError({...form,password:'short',confirm:'short'},true)).toBe('Password must be at least 8 characters.');});
 it('does not reject existing login passwords based on registration length',()=>{expect(accountError({...form,password:'short'},false)).toBeNull();});
 it('requires a valid email',()=>{expect(accountError({...form,email:'invalid'},false)).toBe('Enter a valid email address.');});
 it('requires ten phone digits for registration',()=>{expect(accountError({...form,phone:'123'},true)).toBe('Enter a 10-digit phone number.');});
 it('sends only login credentials',()=>{expect(accountPayload(form,false)).toEqual({email:'traveller@example.com',password:'Example123'});});
 it('trims registration fields without sending confirmation',()=>{expect(accountPayload({...form,name:' Test Traveller ',email:' traveller@example.com ',phone:' 9000000000 '},true)).toEqual({name:'Test Traveller',email:'traveller@example.com',phone:'9000000000',password:'Example123'});});
});