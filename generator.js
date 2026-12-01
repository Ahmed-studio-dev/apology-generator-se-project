'use strict';
const VALID_LANGUAGES = ['en','ur','rur'];
const VALID_LENGTHS = ['short','medium','detailed'];
const VALID_TONES = ['sincere','warm','formal','calm'];
const VALID_FORMATS = ['text','email','letter','spoken'];
const VALID_RELATIONSHIPS = ['friend','family','teacher','colleague','customer','other'];

const SPEC = {
  en: {
    greet: {friend:'Hey',family:'Hi',teacher:'Dear Teacher',colleague:'Hello',customer:'Dear Customer',other:'Hello'},
    start: ['I am sorry about','I want to sincerely apologize for','Please accept my apology for'],
    impact: ['I understand that this affected you:','I realize the impact on you was:','I know this caused you difficulty:'],
    own: ['I take responsibility for my actions.', 'I should have handled this differently, and I take full responsibility.', 'This was my mistake, and I own it.'],
    reflect: ['I regret causing this hurt.', 'I have thought about how my actions affected you.', 'I understand why you may be disappointed.'],
    prevent: ['I will take care not to repeat this.', 'I will change how I handle situations like this.', 'I am committed to doing better next time.'],
    repair: ['I want to make it right where I can.', 'Please let me know a practical way I can make amends.', 'I would like to help repair the harm I caused.'],
    forgive: ['If you are ready, I hope you can forgive me.', 'I understand if you need time, and I hope you can forgive me.', 'I hope you will consider forgiving me when you feel ready.'],
    extra: ['I understand that trust takes time to rebuild.', 'Your feelings matter, and I will respect the space you need.', 'I do not expect one message to make everything okay.'],
    subject:'Subject: An Apology', dear:'Dear', sign:'Sincerely', spoken:'Could we talk for a moment?',
  },
  rur: {
    greet: {friend:'Suno',family:'Assalam-o-Alaikum',teacher:'Respected Teacher',colleague:'Assalam-o-Alaikum',customer:'Respected Customer',other:'Assalam-o-Alaikum'},
    start: ['Mujhe is baat par dil se maafi chahiye:','Main sachay dil se maafi mangna chahta/chahti hoon is baat par:','Please meri maafi qabool karein is baat ke liye:'],
    impact: ['Main samajhta/samajhti hoon ke is ka aap par yeh asar hua:','Mujhe ehsaas hai ke aap ko is se takleef hui:','Mujhe pata hai is se aap ko mushkil hui:'],
    own: ['Yeh meri ghalti thi aur main zimmedari leta/leti hoon.', 'Mujhe isay behtar handle karna chahiye tha. Zimmedari meri hai.', 'Main apni ghalti tasleem karta/karti hoon.'],
    reflect: ['Mujhe is par sach mein afsos hai.', 'Maine socha hai ke meri wajah se aap ko kaisa laga hoga.', 'Main samajh sakta/sakti hoon ke aap naraz kyun hain.'],
    prevent: ['Main koshish karunga/karungi ke aisa dobara na ho.', 'Agli dafa main apne rawaiye mein behtari launga/laungi.', 'Main wada karta/karti hoon ke aisa dobara nahi karunga/karungi.'],
    repair: ['Main is baat ki talafi karna chahta/chahti hoon.', 'Batayein main cheezon ko behtar kaise kar sakta/sakti hoon.', 'Main apni taraf se nuksan ki talafi ki koshish karunga/karungi.'],
    forgive: ['Umeed hai jab aap tayyar hon to mujhe maaf kar dein.', 'Agar aap ko waqt chahiye to main samajhta/samajhti hoon. Umeed hai aap maaf kar dein.', 'Umeed hai aap meri maafi par ghour karenge.'],
    extra: ['Bharosa dobara banne mein waqt lagta hai, aur main yeh samajhta/samajhti hoon.', 'Aap ke jazbaat mere liye aham hain.', 'Sirf maafi keh dene se sab theek nahi hota; main amal bhi karunga/karungi.'],
    subject:'Subject: Maafi', dear:'Mohtaram', sign:'Shukriya', spoken:'Kya hum ek minute baat kar sakte hain?',
  },
  ur: {
    greet: {friend:'سلام',family:'السلام علیکم',teacher:'محترم استاد',colleague:'السلام علیکم',customer:'محترم صارف',other:'السلام علیکم'},
    start: ['مجھے اس بات پر دلی معذرت ہے:', 'میں اس بات پر خلوص دل سے معافی مانگتا/مانگتی ہوں:', 'براہ کرم اس بات پر میری معذرت قبول کریں:'],
    impact: ['میں سمجھتا/سمجھتی ہوں کہ اس کا آپ پر یہ اثر ہوا:', 'مجھے احساس ہے کہ آپ کو اس سے تکلیف ہوئی:', 'میں جانتا/جانتی ہوں کہ اس سے آپ کو مشکل پیش آئی:'],
    own: ['یہ میری غلطی تھی اور میں اس کی ذمہ داری لیتا/لیتی ہوں۔', 'مجھے یہ معاملہ بہتر طریقے سے سنبھالنا چاہیے تھا۔ ذمہ داری میری ہے۔', 'میں اپنی غلطی تسلیم کرتا/کرتی ہوں۔'],
    reflect: ['مجھے واقعی اس پر افسوس ہے۔', 'میں نے سوچا ہے کہ میری وجہ سے آپ کو کیسا محسوس ہوا ہوگا۔', 'میں سمجھ سکتا/سکتی ہوں کہ آپ کیوں ناراض ہیں۔'],
    prevent: ['میں کوشش کروں گا/گی کہ آئندہ ایسا دوبارہ نہ ہو۔', 'اگلی بار میں اپنے رویے میں بہتری لاؤں گا/گی۔', 'میں وعدہ کرتا/کرتی ہوں کہ ایسی غلطی نہیں دہراؤں گا/گی۔'],
    repair: ['میں اس کی تلافی کرنا چاہتا/چاہتی ہوں۔', 'براہ کرم بتائیں کہ میں اس غلطی کا ازالہ کیسے کر سکتا/سکتی ہوں۔', 'میں اپنی طرف سے نقصان کی تلافی کی کوشش کروں گا/گی۔'],
    forgive: ['امید ہے جب آپ تیار ہوں تو مجھے معاف کر دیں گے۔', 'اگر آپ کو وقت چاہیے تو میں سمجھتا/سمجھتی ہوں۔ امید ہے آپ معاف کر دیں گے۔', 'امید ہے آپ میری معذرت پر غور کریں گے۔'],
    extra: ['اعتماد دوبارہ قائم ہونے میں وقت لگتا ہے، یہ میں سمجھتا/سمجھتی ہوں۔', 'آپ کے جذبات میرے لیے اہم ہیں۔', 'صرف معافی کافی نہیں، میں اپنے عمل سے بھی بہتری دکھاؤں گا/گی۔'],
    subject:'موضوع: معذرت', dear:'محترم', sign:'خیر اندیش', spoken:'کیا ہم ایک منٹ بات کر سکتے ہیں؟',
  },
};
function normalize(b={}) {
  const val = (x, array, fallback) => array.includes(x) ? x : fallback;
  return {
    incident:String(b.incident||'').trim(), impact:String(b.impact||'').trim(), recipientName:String(b.recipientName||'').trim(),
    relationship:val(b.relationship,VALID_RELATIONSHIPS,'other'),
    tone:val(b.tone,VALID_TONES,'sincere'),
    length:val(b.length,VALID_LENGTHS,'medium'),
    format:val(b.format,VALID_FORMATS,'text'),
    language:val(b.language,VALID_LANGUAGES,'en'),
  };
}
function validateRequest(b) {
  if (b.incident.length < 5) return 'Please describe what happened in at least 5 characters.';
  if (b.incident.length > 4000) return 'Keep the situation under 4000 characters.';
  if (b.impact.length > 1500) return 'Keep the impact under 1500 characters.';
  if (b.recipientName.length > 80) return 'Keep the affected person field under 80 characters.';
  return null;
}
const TONE = {
  en:{sincere:'I mean this apology sincerely.',warm:'I care about our relationship and your feelings.',formal:'I value your time and trust, and I apologize respectfully.',calm:'I want to address this clearly and respectfully.'},
  rur:{sincere:'Main sachay dil se yeh maafi maang raha/rahi hoon.',warm:'Aap ke jazbaat aur hamara rishta mere liye bohat aham hain.',formal:'Main aap ke waqt aur bharosay ki qadar karta/karti hoon.',calm:'Main yeh baat pur-sukoon aur izzat se kehna chahta/chahti hoon.'},
  ur:{sincere:'میں یہ معذرت خلوص دل سے کر رہا/رہی ہوں۔',warm:'آپ کے جذبات اور ہمارا رشتہ میرے لیے بہت اہم ہیں۔',formal:'میں آپ کے وقت اور اعتماد کی قدر کرتا/کرتی ہوں۔',calm:'میں یہ بات سکون اور احترام سے کہنا چاہتا/چاہتی ہوں۔'}
};
function draft(bRaw, index=0) {
  const b=normalize(bRaw), s=SPEC[b.language], i=index % 3;
  const start=`${s.start[i]} ${b.incident}`;
  const recipient = b.recipientName ? b.recipientName : s.greet[b.relationship];
  const extraImpact = b.impact ? `${s.impact[i]} ${b.impact}` : '';
  const segments=[start+'.', extraImpact, s.own[i], TONE[b.language][b.tone]];
  if (b.length!=='short') segments.push(s.reflect[i]);
  segments.push(s.prevent[i],s.repair[i]);
  if(b.length==='detailed') segments.push(s.extra[i]);
  segments.push(s.forgive[i]);
  let text = segments.filter(Boolean).join(b.format==='text'?' ':'\n\n');
  if(b.format==='email') text=`${s.subject}\n\n${recipient},\n\n${text}\n\n${s.sign}`;
  if(b.format==='letter') text=`${s.dear} ${recipient},\n\n${text}\n\n${s.sign}`;
  if(b.format==='spoken') text=`${s.spoken}\n\n${text}`;
  if(b.format==='text') text=`${recipient}, ${text}`;
  return text;
}
const RULES = {
  regret: /sorry|apolog|regret|maafi|maaf|afsos|معذرت|معافی|افسوس|معاف/i,
  explanation: /because|happened|impact|affected|due to|kyun|baat|asar|wajah|کیونکہ|بات|اثر|وجہ|تکلیف/i,
  responsibility: /responsib|my (fault|mistake)|i (was wrong|should have)|meri ghalti|zimmedari|غلطی|ذمہ داری/i,
  repentance: /won't|will not|never again|next time|dobara|wada|آئندہ|آئندہ|دوبارہ|وعدہ|نہیں دہراؤں/i,
  repair: /make it right|amends|make up|repair|talafi|behtar|تلافی|ازالہ|بہتری/i,
  forgiveness: /forgive|forgiveness|maaf|معاف|معافی/i,
};
const TIPS = {
  regret:'Clearly express regret or say sorry.',
  explanation:'Explain what happened without making excuses.',
  responsibility:'Take ownership of the mistake.',
  repentance:'Describe what you will do differently.',
  repair:'Offer a realistic step to make amends.',
  forgiveness:'Ask gently for forgiveness without pressure.',
};
function checklist(text='') {
  const items=Object.keys(RULES).map(key=>({key,present:RULES[key].test(text),tip:TIPS[key]}));
  return {items,score:items.filter(x=>x.present).length,total:6,notice:'A writing checklist, not a measure of genuine feelings.'};
}
function improve(text, language='en') {
  const s=SPEC[VALID_LANGUAGES.includes(language)?language:'en'];
  const original=text.trim();
  const check=checklist(original);
  const additions={regret:s.start[0]+' ...',explanation:s.reflect[0],responsibility:s.own[0],repentance:s.prevent[0],repair:s.repair[0],forgiveness:s.forgive[0]};
  // For a user-provided draft, never insert a fake incident; use a complete regret sentence instead.
  additions.regret = {en:'I am truly sorry.',rur:'Mujhe dil se maafi chahiye.',ur:'مجھے دلی معذرت ہے۔'}[language] || 'I am truly sorry.';
  const added=check.items.filter(x=>!x.present).map(x=>x.key);
  return {text: original + (added.length?'\n\n'+added.map(k=>additions[k]).join(' '):''), added, source:'offline-rule-based'};
}
module.exports={normalize,validateRequest,draft,checklist,improve,VALID_LANGUAGES,VALID_LENGTHS,VALID_TONES,VALID_FORMATS,VALID_RELATIONSHIPS};
