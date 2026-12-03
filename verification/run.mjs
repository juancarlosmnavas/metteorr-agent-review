import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
let calls=0;
const server=createServer(async(req,res)=>{
 try{
  assert.equal(req.url,'/api/v1/scans/auto');assert.equal(req.headers.authorization,'Bearer synthetic-ci-only');
  let input='';for await(const chunk of req)input+=chunk;
  const body=JSON.parse(input);assert.equal(body.store,false);
  assert(body.prescan.codeAnalysis.entries.some(entry=>(entry.capabilities??[]).some(capability=>capability.permission==='refunds')),'HTTP refunds capability must be detected');
  assert(!input.includes('https://api.stripe.com'),'Source URLs stay on the runner');calls++;
  res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({agents:[{key:'synthetic',name:'Synthetic refund agent',risk:{overall:57},profile:{permissions:['refunds'],controls:[]},traits:{triggers:['api']},evidence:[]}],report:{content:'# Synthetic report',htmlContent:'<h1>Synthetic report</h1>'}}));
 }catch(error){console.error(error.message);res.writeHead(500);res.end(error.message);}
});
server.listen(0,'127.0.0.1');await once(server,'listening');
try{
 const child=spawn(process.execPath,['index.mjs'],{env:{...process.env,GITHUB_EVENT_NAME:'workflow_dispatch',INPUT_API_KEY:'synthetic-ci-only',INPUT_API_URL:`http://127.0.0.1:${server.address().port}`,INPUT_PATH:'verification/project',INPUT_PROJECT:'metteorr-release-check',INPUT_ANALYZER:'static',INPUT_STORE:'false',INPUT_JOBS:'false',INPUT_COMMENT:'false',INPUT_GITHUB_TOKEN:''},stdio:['ignore','pipe','pipe']});
 let output='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>output+=b);const [code]=await once(child,'close');assert.equal(code,0,output);assert.equal(calls,1);assert(output.includes('Metteorr: 1 configurations.'));console.log('Metteorr Action passed on the runner. Local mock API only. No credentials or production writes.');
}finally{server.close();}
