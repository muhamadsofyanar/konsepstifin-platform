// @vitest-environment jsdom
import {act,cleanup,renderHook} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {useReadingOption} from './use-reading-option';

afterEach(()=>{cleanup();vi.restoreAllMocks();localStorage.clear()});

it('keeps text and color preferences independent across visits',()=>{
 const first=renderHook(()=>useReadingOption('night'));
 expect(first.result.current[0]).toBe(false);
 act(()=>first.result.current[1]());
 first.unmount();
 expect(renderHook(()=>useReadingOption('night')).result.current[0]).toBe(true);
 expect(renderHook(()=>useReadingOption('large')).result.current[0]).toBe(false);
});
it('keeps the toggle functional if storage is blocked',()=>{
 const blocked=()=>{throw new Error('Storage blocked')};
 vi.spyOn(Storage.prototype,'getItem').mockImplementation(blocked);
 vi.spyOn(Storage.prototype,'setItem').mockImplementation(blocked);
 const view=renderHook(()=>useReadingOption('large'));
 act(()=>view.result.current[1]());
 expect(view.result.current[0]).toBe(true);
});
