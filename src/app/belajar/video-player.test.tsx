// @vitest-environment jsdom
import {cleanup,fireEvent,render,screen} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import VideoPlayer from './video-player';

afterEach(()=>{cleanup();vi.restoreAllMocks();localStorage.clear()});
const key='ks:video:21:7';
function openVideo(bookmark=key){
  const view=render(<VideoPlayer url="https://example.org/file.mp4" title="Materi" bookmark={bookmark}/>);
  const el=view.container.querySelector('video')!;
  Object.defineProperty(el,'duration',{value:120});
  fireEvent.loadedMetadata(el);
  return {el,...view};
}
it('saves on pause, restores only for the same grant and clears on finish',()=>{
  const first=openVideo();
  first.el.currentTime=65.5;
  fireEvent.pause(first.el);
  first.unmount();
  const other=openVideo('ks:video:22:7');
  expect(screen.queryByText(/Lanjut dari/)).toBeNull();
  other.unmount();
  const {el}=openVideo();
  fireEvent.click(screen.getByText('Lanjut dari 1:05'));
  expect(el.currentTime).toBe(65);
  el.currentTime=120;
  fireEvent.ended(el);
  expect(localStorage.getItem(key)).toBeNull();
});
it('allows starting again',()=>{
  localStorage.setItem(key,'32');
  openVideo();
  fireEvent.click(screen.getByText('Dari awal'));
  expect(localStorage.getItem(key)).toBeNull();
});
it.each(['NaN','-1','119','300'])('ignores invalid or finished position %s',value=>{
  localStorage.setItem(key,value);
  openVideo();
  expect(screen.queryByText(/Lanjut dari/)).toBeNull();
});
it('keeps native controls when storage is blocked',()=>{
  vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw Error()});
  vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error()});
  const {el}=openVideo();
  el.currentTime=20;
  fireEvent.timeUpdate(el);
  expect(el.controls).toBe(true);
});
it('leaves embedded playback to the provider',()=>{
  localStorage.setItem(key,'32');
  const {container}=render(<VideoPlayer url="https://youtu.be/12345678901" title="Video" bookmark={key}/>);
  expect(container.querySelector('iframe')).toBeTruthy();
  expect(screen.queryByText(/Lanjut dari/)).toBeNull();
});
it('uses the protected player and only signals completion on ended',()=>{
 const done=vi.fn();
 const view=render(<VideoPlayer url="/api/learning/files/7?view=inline" title="Materi" onFinish={done}/>);
 const el=view.container.querySelector('video')!;
 fireEvent.pause(el);
 expect(done).not.toHaveBeenCalled();
 fireEvent.ended(el);
 expect(done).toHaveBeenCalledTimes(1);
});
it('retains an untouched bookmark and flushes the final seconds on navigation',()=>{
  localStorage.setItem(key,'35');
  openVideo().unmount();
  expect(localStorage.getItem(key)).toBe('35');
  const view=openVideo();
  fireEvent.click(screen.getByText('Lanjut dari 0:35'));
  fireEvent.click(screen.getByText('← 10 detik'));
  expect(view.el.currentTime).toBe(25);
  fireEvent.click(screen.getByText('10 detik →'));
  view.el.currentTime=37;
  fireEvent(window,new Event('pagehide'));
  expect(localStorage.getItem(key)).toBe('37');
  view.el.currentTime=39;
  view.unmount();
  expect(localStorage.getItem(key)).toBe('39');
});
