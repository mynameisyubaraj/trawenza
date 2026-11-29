import {afterEach,describe,expect,it,vi} from 'vitest';
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules();});
describe('external API',()=>{
 it('does not request localhost when no hosted API is configured',async()=>{vi.stubEnv('VITE_API_URL','');const fetch=vi.fn();vi.stubGlobal('fetch',fetch);const {apiRequest}=await import('@/lib/api');await expect(apiRequest('/auth/login')).rejects.toThrow('not connected');expect(fetch).not.toHaveBeenCalled();});
 it('rejects invalid server responses rather than showing success',async()=>{vi.stubEnv('VITE_API_URL','https://api.example.test/api/');vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response('not json',{status:200})));const {apiRequest}=await import('@/lib/api');await expect(apiRequest('/contact')).rejects.toThrow('invalid response');});
 it('keeps server rejection messages',async()=>{vi.stubEnv('VITE_API_URL','https://api.example.test/api');vi.stubGlobal('fetch',vi.fn().mockResolvedValue(new Response(JSON.stringify({message:'Invalid credentials'}),{status:401})));const {apiRequest}=await import('@/lib/api');await expect(apiRequest('/auth/login')).rejects.toThrow('Invalid credentials');});
});