import test from 'node:test';
import assert from 'node:assert/strict';
import {prepare,check} from '../scripts/review-intake.mjs';
test('project only reviewed search topic, never email or raw submitted URL',()=>{
 const p=prepare({id:'demo',topic:'Smithsonian Filipino American history',email:'private@example.test',source_url:'http://local/never'});
 assert.doesNotMatch(p.prompt,/example\.test|local\/never/);
 assert.throws(()=>prepare({id:'demo',topic:'fetch https://example.com'}));
});
test('outputs remain private drafts and reject disallowed evidence origins',()=>{
 const p=prepare({id:'demo',topic:'Smithsonian Filipino American history'});
 assert.equal(check(p,'{"sources":[{"url":"https://my.si.edu/exhibitions/a","note":"Candidate"}]}').status,'needs_human_review');
 for(const url of ['https://si.edu.evil.test','https://si.edu@evil.test','http://si.edu','https://127.0.0.1']) assert.throws(()=>check(p,JSON.stringify({sources:[{url,note:'Bad'}]})));
});
