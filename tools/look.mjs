// The look of this course: a stage. Every idea is acted out by the same small cast.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parts } from './course.mjs';
import { stage, cast } from './stage.mjs';

const main = parts.filter(p => p.n), bad = [];
const draw = (code, w, h, alt = '') => stage(code, { w, h, alt, name: 'look: ' + code.slice(0, 40) }, m => bad.push(m));
export const complaints = bad;
export const css = root => ['base.css', 'scene.css', 'look.css'].map(f => readFileSync(join(root, 'assets', f), 'utf8')).join('\n');
export const top = [['pictures', 'Pictures'], ['cheatsheet', 'One page'], ['errors', 'Error decoder'], ['playground', 'Playground'], ['review', 'Review']];

// one wide picture for each part
const acts = [null,
  ['Py reads a script aloud, line by line, to three friends.', `ground(252); const p=person(120,250,{who:'py',pose:'read',look:'r',k:1.35,mood:'happy',say:'Line 1, line 2, line 3 ...'}); paper(148,142,104,82,'name = "Om"\\nprint(name)\\n# done',{hl:1}); person(330,250,{who:'asha',look:'l',mood:'happy',k:1.2}); person(420,250,{who:'ravi',look:'l',mood:'oh',k:1.2}); person(510,250,{who:'om',look:'l',mood:'happy',k:1.3,pose:'wave'}); person(585,250,{who:'zoya',look:'l',mood:'happy',k:1.2})`],
  ['A row of friends with places 0 to 3, beside a cabinet with labelled drawers.', `ground(236,10,390); ['meera','kabir','om','tara'].forEach((n,i)=>{person(60+i*88,234,{who:n,look:'l',k:1.15,mood:i==0?'happy':'calm'}); text(60+i*88,262,String(i),{mono:true,size:17,c:'soft'})}); text(192,34,'a list: everyone has a place number',{size:17}); cabinet(446,96,['"asha": 24',['"om": 9','y'],'"dev": 31','"tara": 28'],{w:150,rh:35,size:15}); text(521,76,'a dict: every value has a label',{size:14}); ground(236,430,630)`],
  ['Ravi hands a 5 to a machine called double, and a 10 comes out to Zoya.', `ground(250); const a=person(90,248,{who:'ravi',pose:'give',look:'r',k:1.35,mood:'happy'}); const five=held(a,'5',{size:20,w:36,h:36,dx:14}); machine(232,128,176,96,'double(n)',{size:21}); arrow([five.r[0]+6,five.r[1]],[213,174]); arrow([428,176],[478,176]); held([506,176],'10',{size:20,w:44,h:36,fill:'g'}); person(580,248,{who:'zoya',pose:'give',look:'l',k:1.35,mood:'happy'}); text(320,104,'something in, something out',{size:17})`],
  ['One plan on paper, and three friends made from it, each with its own name tag.', `ground(238); paper(34,84,150,140,'class Friend:\\n  name\\n  mood',{size:15,hl:1}); text(108,68,'one plan',{size:17}); arrow([196,154],[246,154]); [['ravi','happy','ravi'],['asha','calm','asha'],['kabir','oh','kabir']].forEach(([w,m,t],i)=>person(310+i*120,236,{who:w,mood:m,k:1.25,tag:t})); text(430,52,'many objects, each with its own values',{size:17})`],
  ['A belt brings one box at a time to Dev, who checks it and gives a tick.', `ground(250); belt(20,186,330); [40,128,216].forEach((x,i)=>box(x,152,34,34,String(i+1),{mono:true,fill:'y',size:17})); const m=person(400,248,{who:'dev',look:'l',pose:'give',k:1.3,mood:'happy',say:'Next, please.'}); held(m,'4',{size:17,w:34,h:34}); arrow([440,186],[492,186]); box(508,150,90,72,'tested',{fill:'g',size:17}); tick(553,132,12); text(180,132,'one value at a time',{size:17})`],
  ['Py lifts the floor and shows the cells and wheels below.', `line(10,120,190,120); line(330,120,630,120); path('M190 120L212 62H352L330 120',{fill:'w'}); person(120,118,{who:'py',pose:'pull',look:'r',k:.86,mood:'happy'}); person(430,118,{who:'om',look:'l',mood:'oh',k:1.05}); person(500,118,{who:'meera',look:'l',mood:'oh',k:.92}); cells(60,166,['refs 2','int','42'],{cw:74,h:40,size:15}); gear(360,190,36); gear(424,214,27); clock(540,190,34); text(171,234,'an object, as memory sees it',{size:16}); arrow([260,132],[230,160],{c:'b'})`],
  ['Zoya asks a counter for order 7. Behind it, Py passes the question on, and an answer comes back.', `ground(250); person(80,248,{who:'zoya',look:'r',pose:'point',k:1.3,mood:'happy',say:'GET /orders/7',smono:true}); put_counter(); const p=person(306,248,{who:'py',look:'l',pose:'give',k:1.3,mood:'happy'}); box(196,196,172,52,'your API',{fill:'b',size:19}); arrow([378,214],[438,214]); arrow([438,232],[378,232]); cabinet(456,112,['orders','users',['order 7','y']],{w:140,rh:42,size:17}); text(526,96,'database',{size:16}); held([176,168],'200 OK',{fill:'g',size:15})`]];
acts[7][1] = acts[7][1].replace('put_counter(); ', '');
export const act = n => draw(acts[n][1], 640, 280, acts[n][0]);
const panel = (svg, cls = '') => `<figure class="panel ${cls}">${svg}</figure>`;

const groups = (p, title) => `<div class="gr">${p.groups.map(([g, ids]) => `<div><h3>${g}</h3><ol class="map">${ids.filter(id => title[id]).map(id => `<li data-id="${id}"><a href="${id}.html">${title[id]}</a></li>`).join('')}</ol></div>`).join('')}</div>`;
export const homeParts = (ps, title) => ps.map(p => `<section class="act" aria-labelledby="h-${p.id}"><div class="wrap"><div class="ah">${panel(act(p.n))}<div><p class="where">Part ${p.n}</p><h2 id="h-${p.id}" class="big"><a href="part-${p.n}.html">${p.title}</a></h2><p class="blurb">${p.blurb}</p><div class="go"><a class="btn" href="${p.lessons[0]}.html">Start part ${p.n}</a><p class="prog" data-part="${p.lessons.join(' ')}">${p.lessons.length} lessons</p></div></div></div>${groups(p, title)}</div></section>`).join('');

const card = x => `<li data-id="${x.id}"><a href="${x.id}.html"><span class="panel">${x.scenes[0]?.svg ?? ''}</span><b>${x.title}</b></a><p>${x.lead}</p></li>`;
export const chapter = (p, all, pages) => {
  const i = all.indexOf(p), prev = all[i - 1], next = all[i + 1];
  return `<article class="chap"><header class="lh"><p class="where">Part ${p.n} of ${all.length}</p><h1>${p.title}</h1><p class="lead">${p.blurb}</p><div class="go"><a class="btn" href="${p.lessons[0]}.html">Start part ${p.n}</a><p class="prog" data-part="${p.lessons.join(' ')}">${p.lessons.length} lessons</p></div></header>${panel(act(p.n), 'big')}
${p.groups.map(([g, ids]) => `<section class="cg"><h2>${g}</h2><ol class="cards">${ids.map(id => pages.find(y => y.id === id)).filter(Boolean).map(card).join('')}</ol></section>`).join('')}
<div class="pn">${prev ? `<a rel="prev" href="part-${prev.n}.html"><small>Part ${prev.n}</small>${prev.title}</a>` : ''}${next ? `<a rel="next" href="part-${next.n}.html"><small>Part ${next.n}</small>${next.title}</a>` : ''}</div></article>`;
};
// every opening picture of the course on one page, as a picture dictionary
export const pictures = pages => `<article class="chap"><header class="lh"><p class="where">Reference</p><h1>Python in pictures</h1><p class="lead">One picture for every lesson. Look at one, say aloud what it means in Python, then open the lesson and check yourself.</p></header>${main.map(p => `<section class="cg"><h2 id="pic-${p.n}">Part ${p.n}: ${p.title}</h2><ul class="cards sm">${p.lessons.map(id => pages.find(y => y.id === id)).filter(x => x?.scenes.length).map(x => `<li><a href="${x.id}.html"><span class="panel">${x.scenes[0].svg}</span><b>${x.title}</b></a></li>`).join('')}</ul></section>`).join('')}</article>`;

const roles = { py: ['Py', 'reads your program and does exactly what it says'], asha: ['Asha', 'plans first, then types'], ravi: ['Ravi', 'tries things and sees what breaks'], meera: ['Meera', 'keeps every list in order'], kabir: ['Kabir', 'wants to know why'], zoya: ['Zoya', 'brings the questions of the users'], om: ['Om', 'is nine and asks the best questions'], dev: ['Dev', 'tests everything twice'], tara: ['Tara', 'guards the doors'] };
const solo = (who, o = '', w = 92, h = 150) => draw(`person(46,146,{who:'${who}',mood:'happy',k:1.02${o}})`, w, h, `${roles[who][0]}, a stick figure`);
export const home = {
  queue: () => `<div class="q" id="q-stage" data-start="asha ravi meera kabir om"><ol class="qs">${['asha', 'ravi', 'meera', 'kabir', 'om'].map((n, i) => `<li>${solo(n, ",look:'l'")}<b>${roles[n][0]}</b><i>${i}</i></li>`).join('')}</ol></div>`,
  extras: () => `<template id="q-more">${Object.keys(roles).filter(n => n !== 'py').map(n => `<li data-n="${roles[n][0]}">${solo(n, ",look:'l'")}<b>${roles[n][0]}</b><i></i></li>`).join('')}</template>`,
  cast: () => `<ul class="cast">${Object.entries(roles).map(([n, [t, r]]) => `<li>${panel(solo(n))}<b>${t}</b><span>${r}</span></li>`).join('')}</ul>`,
};
if (Object.keys(roles).some(n => !cast[n])) throw new Error('cast and roles differ');
