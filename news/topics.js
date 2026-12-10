'use strict';
// Shared topic filters for the News Station and Nexus dashboard. Rules are deliberately
// explainable and multi-label; unmatched headlines remain in the parent category.
const NewsTopics=(()=>{
 const definitions={
  AI:[
   ['models','Models & Releases',/\b(?:model(?:s)?|llms?|large language models?|frontier models?|chatgpt|gpt[- ]?\d|claude|gemini|grok|deepseek|qwen|llama|mistral|open weights?|open[- ]source (?:ai|model)|chatbot|reasoning model|model release|benchmark)\b/i],
   ['coding','Coding & Agents',/\b(?:codex|copilot|claude code|coding|programming|developers?|software engineering|agent(?:s|ic)?|mcp|model context protocol|vibe[- ]coding|computer use|tool calling|automation|game development|game creation)\b/i],
   ['creative','Creative AI',/\b(?:image(?:s|ry)?|video|audio|voice|music|speech|text[- ]to[- ](?:image|video|speech)|multimodal|3d (?:assets?|generation|models?)|animation|midjourney|sora|veo|runway|stable diffusion|flux|generative art|creative tools|design tools)\b/i],
   ['research','Research',/\b(?:research(?:ers?)?|study|studies|paper|preprint|arxiv|benchmark(?:s|ing)?|training|fine[- ]tuning|reinforcement learning|alignment|interpretability|evaluation|inference|neural network|reasoning|architecture|machine learning|safety|scientists?|breakthrough)\b/i],
   ['hardware','Hardware',/\b(?:gpu[s]?|tpu[s]?|chips?|semiconductors?|accelerators?|data cent(?:er|re)s?|compute|computing infrastructure|liquid cooling|power demand|ai factory|ai factories|blackwell|rubin|hbm|hardware|servers?|inference infrastructure)\b/i],
   ['industry','Industry',/\b(?:funding|investment|investors?|acqui(?:re|res|red|sition)|merger|partnership|deal|regulat(?:ion|ory|ors?)|lawsuits?|copyright|policy|government|revenue|earnings|valuation|startups?|layoffs?|jobs|competition|antitrust|market|business|enterprise|adoption|licensing|ban|sues|sued)\b/i]
  ]
 };
 function options(category){return (definitions[category]||[]).map(([id,label])=>({id,label}))}
 function matches(article,category,topic='all'){if(!Array.isArray(article?.categories)||!article.categories.includes(category))return false;if(topic==='all')return true;const rule=(definitions[category]||[]).find(([id])=>id===topic);if(!rule)return false;return rule[2].test(String(article.title||''))}
 function labels(article,category){return options(category).filter(x=>matches(article,category,x.id))}
 function validTopic(category,topic){return topic==='all'||options(category).some(x=>x.id===topic)}
 return {options,matches,labels,validTopic};
})();
if(typeof module!=='undefined')module.exports=NewsTopics;
