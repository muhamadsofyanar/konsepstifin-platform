import { it, expect } from "vitest";
import { privateVideoResponse } from "./private-video";
it("supports seeking in private MP4 and rejects invalid ranges", async () => {
  const video = (range: string | null) =>
    privateVideoResponse(new Uint8Array([1, 2, 3, 4]), range);
  expect(video(null).status).toBe(200);
  const partial = video("bytes=1-2");
  expect(partial.status).toBe(206);
  expect(partial.headers.get("Content-Range")).toBe("bytes 1-2/4");
  expect([...new Uint8Array(await partial.arrayBuffer())]).toEqual([2, 3]);
  expect(video("bytes=-2").headers.get("Content-Range")).toBe("bytes 2-3/4");
  for (const range of ["bytes=4-", "bytes=3-1", "bytes=-", "bytes=1-2,3-4"])
    expect(video(range).status).toBe(416);
});
