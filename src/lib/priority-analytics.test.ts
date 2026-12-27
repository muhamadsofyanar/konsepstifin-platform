import { expect,it,vi,afterEach } from 'vitest';
import { analyticsReady, recordPriority } from './priority-analytics';
const capture=vi.hoisted(()=>vi.fn());
vi.mock('posthog-node',()=>({PostHog:class {captureImmediate=capture}}));
afterEach(()=>vi.unstubAllEnvs());
it('only enables a configured project and limits event volume and data',async()=>{
 vi.stubEnv('POSTHOG_ENABLED','false');
 vi.stubEnv('POSTHOG_PROJECT_TOKEN','phc_fixture');
 vi.stubEnv('POSTHOG_HOST','https://us.i.posthog.com');
 await recordPriority('study_start');expect(capture).not.toHaveBeenCalled();
 vi.stubEnv('POSTHOG_ENABLED','true');
 vi.stubEnv('POSTHOG_HOST','https://example.test');expect(analyticsReady()).toBe(false);
 vi.stubEnv('POSTHOG_HOST','https://us.i.posthog.com');
 for(let i=0;i<202;i++)await recordPriority('study_start');
 expect(capture).toHaveBeenCalledTimes(200);
 expect(capture.mock.calls[0][0]).toEqual({event:'dashboard_priority_clicked',distinctId:expect.any(String),properties:{action:'study_start',$process_person_profile:false}});
 expect(capture.mock.calls[0][0].distinctId).not.toBe(capture.mock.calls[1][0].distinctId);
});
