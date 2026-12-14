/* Deliberately limited DOM fixture for exercising authored handlers, not layout. */
class Element{
  constructor(tag,attrs={},owner){this.tagName=tag.toUpperCase();this.ownerDocument=owner;this.attributes={};this.children=[];this.parentElement=null;this._ownText='';this._html='';this.handlers={};this.style={setProperty(){}};this.scrollTop=0;this.scrollLeft=0;this.open=false;this.hidden=false;this.disabled=false;this.checked=false;this.value='';this.dataset={};this._classes=new Set();for(const [key,value] of Object.entries(attrs))this.setAttribute(key,value);this.classList={contains:name=>this._classes.has(name),add:(...names)=>names.forEach(name=>this._classes.add(name)),remove:(...names)=>names.forEach(name=>this._classes.delete(name)),toggle:(name,on)=>{const enabled=on===undefined?!this._classes.has(name):on;if(enabled)this._classes.add(name);else this._classes.delete(name);return enabled;}};}
  setAttribute(name,value=''){this.attributes[name]=String(value);if(name==='id'){this.id=String(value);this.ownerDocument?.ids.set(this.id,this);}if(name==='class')this._classes=new Set(String(value).split(/\s+/).filter(Boolean));if(name.startsWith('data-'))this.dataset[name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=String(value);if(['hidden','disabled','checked','open'].includes(name))this[name]=true;if(name==='value')this.value=String(value);}
  getAttribute(name){if(name==='class')return this.className;if(['open','hidden','disabled','checked'].includes(name))return this[name]?'':null;return Object.hasOwn(this.attributes,name)?this.attributes[name]:null;}hasAttribute(name){return this.getAttribute(name)!==null;}
  set id(value){this._id=String(value);this.ownerDocument?.ids.set(this._id,this);}get id(){return this._id;}
  removeAttribute(name){delete this.attributes[name];if(['hidden','disabled','checked','open'].includes(name))this[name]=false;if(name.startsWith('data-'))delete this.dataset[name.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())];}
  toggleAttribute(name,on){const enabled=on===undefined?!Object.hasOwn(this.attributes,name):on;if(enabled)this.setAttribute(name,'');else this.removeAttribute(name);}
  set className(value){this._classes=new Set(String(value).split(/\s+/).filter(Boolean));}
  get className(){return [...this._classes].join(' ');}
  set textContent(value){this._ownText=String(value);this.children=[];}
  get textContent(){return this._ownText+this.children.map(node=>node.textContent).join('');}
  set innerHTML(html){
    const unindex=node=>{for(const child of node.children)unindex(child);if(node.id&&this.ownerDocument.ids.get(node.id)===node)this.ownerDocument.ids.delete(node.id);};for(const child of this.children)unindex(child);this.children=[];this._ownText='';this._html=String(html);
    const stack=[this],voids=new Set(['AREA','BASE','BR','COL','EMBED','HR','IMG','INPUT','LINK','META','PARAM','SOURCE','TRACK','WBR']);
    for(const token of String(html).matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/g)){
      const text=token[0];if(text.startsWith('<!--')||text.startsWith('<!'))continue;if(/^<\//.test(text)){const tag=text.match(/^<\/([\w-]+)/)[1].toUpperCase();for(let i=stack.length-1;i>0;i--)if(stack[i].tagName===tag){stack.length=i;break;}continue;}
      if(text.startsWith('<')){const tag=text.match(/^<([\w-]+)/)[1],attrs={};const attrText=text.slice(tag.length+1,-1);for(const m of attrText.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))attrs[m[1]]=m[2]??m[3]??m[4]??'';const node=new Element(tag,attrs,this.ownerDocument);stack.at(-1).append(node);if(!voids.has(node.tagName)&&!text.endsWith('/>'))stack.push(node);}
      else stack.at(-1)._ownText+=text.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
    }
  }
  get innerHTML(){return this._html;}
  append(...nodes){for(let node of nodes){if(typeof node==='string'){this._ownText+=node;continue;}if(node.parentElement)node.parentElement.children=node.parentElement.children.filter(child=>child!==node);node.parentElement=this;this.children.push(node);}}
  after(node){if(!this.parentElement)return;node.parentElement=this.parentElement;this.parentElement.children.splice(this.parentElement.children.indexOf(this)+1,0,node);}
  before(node){if(!this.parentElement)return;node.parentElement=this.parentElement;this.parentElement.children.splice(this.parentElement.children.indexOf(this),0,node);}
  get firstChild(){return this.children[0]||{nodeValue:this._ownText};}get firstElementChild(){return this.children[0]||null;}
  matches(selector){
    let text=selector.trim();if(text==='*')return true;
    for(const neg of [...text.matchAll(/:not\(([^)]+)\)/g)]){if(this.matches(neg[1]))return false;text=text.replace(neg[0],'');}
    if(text.includes(':disabled')){if(!this.disabled)return false;text=text.replace(':disabled','');}if(text.includes(':checked')){if(!this.checked)return false;text=text.replace(':checked','');}
    for(const m of text.matchAll(/\[([\w:-]+)(?:=["']?([^\]"']*)["']?)?\]/g)){const actual=m[1].startsWith('data-')?this.dataset[m[1].slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]:this.getAttribute(m[1]);if(actual===null||actual===undefined)return false;if(m[2]!==undefined&&String(actual)!==m[2])return false;}
    text=text.replace(/\[[^\]]+\]/g,'');const id=text.match(/#([\w-]+)/);if(id&&this.id!==id[1])return false;for(const m of text.matchAll(/\.([\w-]+)/g))if(!this._classes.has(m[1]))return false;const tag=text.match(/^[\w-]+/);return !tag||this.tagName===tag[0].toUpperCase();
  }
  querySelectorAll(selector){const groups=selector.split(',').map(x=>x.trim().replace(/\s*>\s*/g,' ')),desc=[];const walk=node=>{for(const child of node.children){desc.push(child);walk(child);}};walk(this);return desc.filter(node=>groups.some(group=>{const parts=group.split(/\s+(?![^\[]*\])/);if(!node.matches(parts.pop()))return false;let parent=node.parentElement;while(parts.length){const expected=parts.pop();while(parent&&!parent.matches(expected))parent=parent.parentElement;if(!parent)return false;parent=parent.parentElement;}return true;}));}
  querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
  closest(selector){for(let node=this;node;node=node.parentElement)if(node.matches(selector))return node;return null;}
  addEventListener(type,handler){(this.handlers[type]||=[]).push(handler);}removeEventListener(){}
  click(){if(this.disabled)return;const event={target:this,currentTarget:this,preventDefault(){},stopPropagation(){}};this.onclick?.(event);for(const handler of this.handlers.click||[])handler(event);for(const handler of this.ownerDocument?.handlers?.click||[])handler(event);}
  showModal(){this.open=true;}close(){this.open=false;for(const handler of this.handlers.close||[])handler({target:this});}
  getBoundingClientRect(){return {left:10,top:10,right:810,bottom:460,x:10,y:10,width:800,height:450};}getClientRects(){for(let node=this;node;node=node.parentElement)if(node.hidden)return [];return [this.getBoundingClientRect()];}
  focus(){}scrollIntoView(){}setPointerCapture(){}releasePointerCapture(){}contains(node){for(let current=node;current;current=current.parentElement)if(current===this)return true;return false;}
}
function makeDOM(html){const document={ids:new Map(),handlers:{},getElementById(id){return this.ids.get(id)||null;},createElement(tag){return new Element(tag,{},this);},querySelectorAll(selector){return this.body.querySelectorAll(selector);},querySelector(selector){return this.body.querySelector(selector);},addEventListener(type,handler){(this.handlers[type]||=[]).push(handler);}};document.body=new Element('body',{},document);document.body.innerHTML=html;return document;}
module.exports={makeDOM,Element};
