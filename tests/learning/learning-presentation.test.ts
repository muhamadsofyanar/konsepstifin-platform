import { expect, it } from 'vitest';
import { lessonSummary, accessPresentation } from '../../src/lib/learning-presentation';
it('counts only unique valid required lessons',()=>expect(lessonSummary([1,1,2,0,-1,'bad'],[{lesson_id:1},{lesson_id:1},{lesson_id:99}])).toEqual({total:2,done:1,percent:50,finished:false}));
it('does not treat empty curriculum as completed',()=>expect(lessonSummary([],[]).finished).toBe(false));
it('marks all required lessons complete',()=>expect(lessonSummary([1],[{lesson_id:1}]).finished).toBe(true));
it('distinguishes ebook, course and other products',()=>expect(['ebook','course','webinar'].map(k=>accessPresentation(k).action)).toEqual(['Buka ebook','Mulai belajar','Buka webinar']));
