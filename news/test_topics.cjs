'use strict';
const assert=require('node:assert/strict'),T=require('./topics.js');
const sample=[['OpenAI releases a new GPT model','models'],['Codex coding agents support MCP','coding'],['Gemini introduces image and video generation','creative'],['Researchers publish a new benchmark','research'],['NVIDIA expands liquid cooling for AI data centres','hardware'],['Anthropic raises investment funding','industry']];
for(const [title,topic] of sample)assert(T.matches({title,categories:['AI']},'AI',topic),topic);
assert(T.matches({title:'Miscellaneous story',categories:['AI']},'AI','all'));
assert(!T.matches({title:'Football agent signs deal',categories:['Sport']},'AI','coding'));
assert(T.labels({title:'New model for video generation',categories:['AI']},'AI').length>=2);
assert.deepEqual(T.options('World'),[]);assert(!T.validTopic('AI','unknown'));
console.log('News topic filters passed');
