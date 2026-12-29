import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { renderGoogleReviews } from './google-reviews.mjs';
import { checkHtml } from './validate.mjs';
const data = { profileUrl:'https://g.page/example', reviewUrl:'https://g.page/example/review', reviews:[{ name:'Sample reviewer', rating:5, text:'Sample review for local testing only.' }] };
test('static review output preserves facts and escapes markup', () => {
  const html = renderGoogleReviews({...data, reviews:[{name:'<Name>',rating:4,text:'<script>alert(1)</script> & text'}]});
  assert.match(html,/4 out of 5/); assert.match(html,/&lt;Name&gt;/);
  assert.match(html,/&lt;script&gt;/); assert.doesNotMatch(html,/<script/);
  assert.match(html,/Leave a review/); assert.match(html,/Read reviews on Google/);
  assert.equal(renderGoogleReviews({...data,profileUrl:'https://google.com.evil.test'}),'');
  assert.equal(renderGoogleReviews({...data,reviews:[]}), '');
  assert.equal(renderGoogleReviews({...data,reviews:[{name:'X',text:'Y',rating:6}]}), '');
});
test('render command integrates with all four templates without changing validation or forms', () => {
  const dir = mkdtempSync(join(tmpdir(),'fss-reviews-'));
  try {
    const file=join(dir,'reviews.json'); writeFileSync(file,JSON.stringify(data));
    const snippet=execFileSync(process.execPath,['agent/render-reviews.mjs',file],{encoding:'utf8'});
    assert.doesNotMatch(snippet,/<script|\b(?:AI|agent|bot|automation)\b/i);
    for (const template of ['trades','local','food','salon']) {
      const before=readFileSync(`templates/${template}/index.html`,'utf8');
      const after=before.replace('</main>',`${snippet}</main>`);
      assert.notEqual(before,after);
      assert.deepEqual(checkHtml(after,{formAction:'{{FORM_ACTION}}'}),checkHtml(before,{formAction:'{{FORM_ACTION}}'}));
      assert.deepEqual(after.match(/<form[^>]+>/g),before.match(/<form[^>]+>/g));
    }
    writeFileSync(file,JSON.stringify({...data,reviewUrl:'javascript:alert(1)'}));
    assert.throws(()=>execFileSync(process.execPath,['agent/render-reviews.mjs',file],{stdio:'pipe'}));
    writeFileSync(file,JSON.stringify({...data,reviews:[{name:'Name',rating:5,text:'An AI review'}]}));
    assert.throws(()=>execFileSync(process.execPath,['agent/render-reviews.mjs',file],{stdio:'pipe'}));
    writeFileSync(file,JSON.stringify({...data,reviews:[{name:'Name',rating:5,text:'x'.repeat(3001)}]}));
    assert.throws(()=>execFileSync(process.execPath,['agent/render-reviews.mjs',file],{stdio:'pipe'}));
  } finally { rmSync(dir,{recursive:true,force:true}); }
});
