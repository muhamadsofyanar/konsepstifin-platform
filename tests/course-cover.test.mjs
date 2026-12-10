import test from 'node:test';
import assert from 'node:assert/strict';
import {courseCover} from '../src/lib/course-cover.ts';
test('category covers use stable categories',()=>{for(const [title,theme] of [['Strategi Belajar Anak','parenting'],['Komunikasi Suami Istri','couple'],['Membangun Tim','business'],['Mendapatkan Klien Pertama','partner'],['Mengenal Si','personal']]) assert.equal(courseCover(title,'course').theme,theme);});
test('service cover takes precedence and missing titles are safe',()=>{assert.equal(courseCover('Anak','course',true).theme,'service');assert.equal(courseCover(null,'ebook').label,'EBOOK');});
