(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))i(o);new MutationObserver(o=>{for(const r of o)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&i(s)}).observe(document,{childList:!0,subtree:!0});function e(o){const r={};return o.integrity&&(r.integrity=o.integrity),o.referrerPolicy&&(r.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?r.credentials="include":o.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(o){if(o.ep)return;o.ep=!0;const r=e(o);fetch(o.href,r)}})();var ca,ge,Td,vi,Su,Cd,Rd,wa,Ds,yr,Pd,wc,yl,bl,js={},qs=[],Kp=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,ua=Array.isArray;function Kn(n,t){for(var e in t)n[e]=t[e];return n}function Ec(n){n&&n.parentNode&&n.parentNode.removeChild(n)}function Zp(n,t,e){var i,o,r,s={};for(r in t)r=="key"?i=t[r]:r=="ref"?o=t[r]:s[r]=t[r];if(arguments.length>2&&(s.children=arguments.length>3?ca.call(arguments,2):e),typeof n=="function"&&n.defaultProps!=null)for(r in n.defaultProps)s[r]===void 0&&(s[r]=n.defaultProps[r]);return Ls(n,s,i,o,null)}function Ls(n,t,e,i,o){var r={type:n,props:t,key:e,ref:i,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:o??++Td,__i:-1,__u:0};return o==null&&ge.vnode!=null&&ge.vnode(r),r}function to(n){return n.children}function Is(n,t){this.props=n,this.context=t}function eo(n,t){if(t==null)return n.__?eo(n.__,n.__i+1):null;for(var e;t<n.__k.length;t++)if((e=n.__k[t])!=null&&e.__e!=null)return e.__e;return typeof n.type=="function"?eo(n):null}function Jp(n){if(n.__P&&n.__d){var t=n.__v,e=t.__e,i=[],o=[],r=Kn({},t);r.__v=t.__v+1,ge.vnode&&ge.vnode(r),Ac(n.__P,r,t,n.__n,n.__P.namespaceURI,32&t.__u?[e]:null,i,e??eo(t),!!(32&t.__u),o),r.__v=t.__v,r.__.__k[r.__i]=r,Ud(i,r,o),t.__e=t.__=null,r.__e!=e&&Dd(r)}}function Dd(n){if((n=n.__)!=null&&n.__c!=null)return n.__e=n.__c.base=null,n.__k.some(function(t){if(t!=null&&t.__e!=null)return n.__e=n.__c.base=t.__e}),Dd(n)}function wu(n){(!n.__d&&(n.__d=!0)&&vi.push(n)&&!$s.__r++||Su!=ge.debounceRendering)&&((Su=ge.debounceRendering)||Cd)($s)}function $s(){try{for(var n,t=1;vi.length;)vi.length>t&&vi.sort(Rd),n=vi.shift(),t=vi.length,Jp(n)}finally{vi.length=$s.__r=0}}function Ld(n,t,e,i,o,r,s,a,c,l,f){var h,u,p,d,_,g,m=i&&i.__k||qs,x=t.length;for(c=Qp(e,t,m,c,x),h=0;h<x;h++)(p=e.__k[h])!=null&&(u=p.__i!=-1&&m[p.__i]||js,p.__i=h,g=Ac(n,p,u,o,r,s,a,c,l,f),d=p.__e,p.ref&&u.ref!=p.ref&&(u.ref&&Tc(u.ref,null,p),f.push(p.ref,p.__c||d,p)),_==null&&d!=null&&(_=d),4&p.__u?(c=Id(p,c,n),u.__e&&(u.__e=null)):typeof p.type=="function"&&g!==void 0?c=g:d&&(c=d.nextSibling),p.__u&=-7);return e.__e=_,c}function Qp(n,t,e,i,o){var r,s,a,c,l,f=e.length,h=f,u=0;for(n.__k=new Array(o),r=0;r<o;r++)(s=t[r])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s=="string"||typeof s=="number"||typeof s=="bigint"||s.constructor==String?s=n.__k[r]=Ls(null,s,null,null,null):ua(s)?s=n.__k[r]=Ls(to,{children:s},null,null,null):s.constructor===void 0&&s.__b>0?s=n.__k[r]=Ls(s.type,s.props,s.key,s.ref?s.ref:null,s.__v):n.__k[r]=s,c=r+u,s.__=n,s.__b=n.__b+1,a=null,(l=s.__i=tm(s,e,c,h))!=-1&&(h--,(a=e[l])&&(a.__u|=2)),a==null||a.__v==null?(l==-1&&(o>f?u--:o<f&&u++),typeof s.type!="function"&&(s.__u|=4)):l!=c&&(l==c-1?u--:l==c+1?u++:(l>c?u--:u++,s.__u|=4))):n.__k[r]=null;if(h)for(r=0;r<f;r++)(a=e[r])!=null&&(2&a.__u)==0&&(a.__e==i&&(i=eo(a)),Od(a,a));return i}function Id(n,t,e){var i,o;if(typeof n.type=="function"){for(i=n.__k,o=0;i&&o<i.length;o++)i[o]&&(i[o].__=n,t=Id(i[o],t,e));return t}n.__e!=t&&(t&&n.type&&!t.parentNode&&(t=eo(n)),t=e.insertBefore(n.__e,t||null));do t=t&&t.nextSibling;while(t!=null&&t.nodeType==8);return t}function tm(n,t,e,i){var o,r,s,a=n.key,c=n.type,l=t[e],f=l!=null&&(2&l.__u)==0;if(l===null&&a==null||f&&a==l.key&&c==l.type)return e;if(i>(f?1:0)){for(o=e-1,r=e+1;o>=0||r<t.length;)if((l=t[s=o>=0?o--:r++])!=null&&(2&l.__u)==0&&a==l.key&&c==l.type)return s}return-1}function Eu(n,t,e){t[0]=="-"?n.setProperty(t,e??""):n[t]=e==null?"":typeof e!="number"||Kp.test(t)?e:e+"px"}function Gr(n,t,e,i,o){var r,s;t:if(t=="style")if(typeof e=="string")n.style.cssText=e;else{if(typeof i=="string"&&(n.style.cssText=i=""),i)for(t in i)e&&t in e||Eu(n.style,t,"");if(e)for(t in e)i&&e[t]==i[t]||Eu(n.style,t,e[t])}else if(t[0]=="o"&&t[1]=="n")r=t!=(t=t.replace(Pd,"$1")),s=t.toLowerCase(),t=s in n||t=="onFocusOut"||t=="onFocusIn"?s.slice(2):t.slice(2),n.l||(n.l={}),n.l[t+r]=e,e?i?e[yr]=i[yr]:(e[yr]=wc,n.addEventListener(t,r?bl:yl,r)):n.removeEventListener(t,r?bl:yl,r);else{if(o=="http://www.w3.org/2000/svg")t=t.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(t!="width"&&t!="height"&&t!="href"&&t!="list"&&t!="form"&&t!="tabIndex"&&t!="download"&&t!="rowSpan"&&t!="colSpan"&&t!="role"&&t!="popover"&&t in n)try{n[t]=e??"";break t}catch{}typeof e=="function"||(e==null||e===!1&&t[4]!="-"?n.removeAttribute(t):n.setAttribute(t,t=="popover"&&e==1?"":e))}}function Au(n){return function(t){if(this.l){var e=this.l[t.type+n];if(t[Ds]==null)t[Ds]=wc++;else if(t[Ds]<e[yr])return;return e(ge.event?ge.event(t):t)}}}function Ac(n,t,e,i,o,r,s,a,c,l){var f,h,u,p,d,_,g,m,x,b,v,w,T,A,E,y,M=t.type;if(t.constructor!==void 0)return null;128&e.__u&&(c=!!(32&e.__u),r=[a=t.__e=e.__e]),(f=ge.__b)&&f(t);t:if(typeof M=="function"){h=s.length;try{if(x=t.props,b=M.prototype&&M.prototype.render,v=(f=M.contextType)&&i[f.__c],w=f?v?v.props.value:f.__:i,e.__c?m=(u=t.__c=e.__c).__=u.__E:(b?t.__c=u=new M(x,w):(t.__c=u=new Is(x,w),u.constructor=M,u.render=nm),v&&v.sub(u),u.state||(u.state={}),u.__n=i,p=u.__d=!0,u.__h=[],u._sb=[]),b&&u.__s==null&&(u.__s=u.state),b&&M.getDerivedStateFromProps!=null&&(u.__s==u.state&&(u.__s=Kn({},u.__s)),Kn(u.__s,M.getDerivedStateFromProps(x,u.__s))),d=u.props,_=u.state,u.__v=t,p)b&&M.getDerivedStateFromProps==null&&u.componentWillMount!=null&&u.componentWillMount(),b&&u.componentDidMount!=null&&u.__h.push(u.componentDidMount);else{if(b&&M.getDerivedStateFromProps==null&&x!==d&&u.componentWillReceiveProps!=null&&u.componentWillReceiveProps(x,w),t.__v==e.__v||!u.__e&&u.shouldComponentUpdate!=null&&u.shouldComponentUpdate(x,u.__s,w)===!1){t.__v!=e.__v&&(u.props=x,u.state=u.__s,u.__d=!1),t.__e=e.__e,t.__k=e.__k,t.__k.some(function(S){S&&(S.__=t)}),qs.push.apply(u.__h,u._sb),u._sb=[],u.__h.length&&s.push(u),a=eo(e);break t}u.componentWillUpdate!=null&&u.componentWillUpdate(x,u.__s,w),b&&u.componentDidUpdate!=null&&u.__h.push(function(){u.componentDidUpdate(d,_,g)})}if(u.context=w,u.props=x,u.__P=n,u.__e=!1,T=ge.__r,A=0,b)u.state=u.__s,u.__d=!1,T&&T(t),f=u.render(u.props,u.state,u.context),qs.push.apply(u.__h,u._sb),u._sb=[];else do u.__d=!1,T&&T(t),f=u.render(u.props,u.state,u.context),u.state=u.__s;while(u.__d&&++A<25);u.state=u.__s,u.getChildContext!=null&&(i=Kn(Kn({},i),u.getChildContext())),b&&!p&&u.getSnapshotBeforeUpdate!=null&&(g=u.getSnapshotBeforeUpdate(d,_)),E=f!=null&&f.type===to&&f.key==null?Fd(f.props.children):f,a=Ld(n,ua(E)?E:[E],t,e,i,o,r,s,a,c,l),u.base=t.__e,t.__u&=-161,u.__h.length&&s.push(u),m&&(u.__E=u.__=null)}catch(S){if(s.length=h,t.__v=null,c||r!=null){if(S.then){for(t.__u|=c?160:128;a&&a.nodeType==8&&a.nextSibling;)a=a.nextSibling;r!=null&&(r[r.indexOf(a)]=null),t.__e=a}else if(r!=null)for(y=r.length;y--;)Ec(r[y])}else t.__e=e.__e;t.__k==null&&(t.__k=e.__k||[]),S.then||Nd(t),ge.__e(S,t,e)}}else r==null&&t.__v==e.__v?(t.__k=e.__k,t.__e=e.__e):a=t.__e=em(e.__e,t,e,i,o,r,s,c,l);return(f=ge.diffed)&&f(t),128&t.__u?void 0:a}function Nd(n){n&&(n.__c&&(n.__c.__e=!0),n.__k&&n.__k.some(Nd))}function Ud(n,t,e){for(var i=0;i<e.length;i++)Tc(e[i],e[++i],e[++i]);ge.__c&&ge.__c(t,n),n.some(function(o){try{n=o.__h,o.__h=[],n.some(function(r){r.call(o)})}catch(r){ge.__e(r,o.__v)}})}function Fd(n){return typeof n!="object"||n==null||n.__b>0?n:ua(n)?n.map(Fd):n.constructor!==void 0?null:Kn({},n)}function em(n,t,e,i,o,r,s,a,c){var l,f,h,u,p,d,_,g=e.props||js,m=t.props,x=t.type;if(x=="svg"?o="http://www.w3.org/2000/svg":x=="math"?o="http://www.w3.org/1998/Math/MathML":o||(o="http://www.w3.org/1999/xhtml"),r!=null){for(l=0;l<r.length;l++)if((p=r[l])&&"setAttribute"in p==!!x&&(x?p.localName==x:p.nodeType==3)){n=p,r[l]=null;break}}if(n==null){if(x==null)return document.createTextNode(m);n=document.createElementNS(o,x,m.is&&m),a&&(ge.__m&&ge.__m(t,r),a=!1),r=null}if(x==null)g===m||a&&n.data==m||(n.data=m);else{if(r=x=="textarea"&&m.defaultValue!=null?null:r&&ca.call(n.childNodes),!a&&r!=null)for(g={},l=0;l<n.attributes.length;l++)g[(p=n.attributes[l]).name]=p.value;for(l in g)p=g[l],l=="dangerouslySetInnerHTML"?h=p:l=="children"||l in m||l=="value"&&"defaultValue"in m||l=="checked"&&"defaultChecked"in m||Gr(n,l,null,p,o);for(l in m)p=m[l],l=="children"?u=p:l=="dangerouslySetInnerHTML"?f=p:l=="value"?d=p:l=="checked"?_=p:a&&typeof p!="function"||g[l]===p||Gr(n,l,p,g[l],o);if(f)a||h&&(f.__html==h.__html||f.__html==n.innerHTML)||(n.innerHTML=f.__html),t.__k=[];else if(h&&(n.innerHTML=""),Ld(t.type=="template"?n.content:n,ua(u)?u:[u],t,e,i,x=="foreignObject"?"http://www.w3.org/1999/xhtml":o,r,s,r?r[0]:e.__k&&eo(e,0),a,c),r!=null)for(l=r.length;l--;)Ec(r[l]);a&&x!="textarea"||(l="value",x=="progress"&&d==null?n.removeAttribute("value"):d!=null&&(d!==n[l]||x=="progress"&&!d||x=="option"&&d!=g[l])&&Gr(n,l,d,g[l],o),l="checked",_!=null&&_!=n[l]&&Gr(n,l,_,g[l],o))}return n}function Tc(n,t,e){try{if(typeof n=="function"){var i=typeof n.__u=="function";i&&n.__u(),i&&t==null||(n.__u=n(t))}else n.current=t}catch(o){ge.__e(o,e)}}function Od(n,t,e){var i,o;if(ge.unmount&&ge.unmount(n),(i=n.ref)&&(i.current&&i.current!=n.__e||Tc(i,null,t)),(i=n.__c)!=null){if(i.componentWillUnmount)try{i.componentWillUnmount()}catch(r){ge.__e(r,t)}i.base=i.__P=i.__n=null}if(i=n.__k)for(o=0;o<i.length;o++)i[o]&&Od(i[o],t,e||typeof n.type!="function");e||Ec(n.__e),n.__c=n.__=n.__e=void 0}function nm(n,t,e){return this.constructor(n,e)}function im(n,t,e){var i,o,r,s;t==document&&(t=document.documentElement),ge.__&&ge.__(n,t),o=(i=!1)?null:t.__k,r=[],s=[],Ac(t,n=t.__k=Zp(to,null,[n]),o||js,js,t.namespaceURI,o?null:t.firstChild?ca.call(t.childNodes):null,r,o?o.__e:t.firstChild,i,s),Ud(r,n,s),n.props.children=null}ca=qs.slice,ge={__e:function(n,t,e,i){for(var o,r,s;t=t.__;)if((o=t.__c)&&!o.__)try{if((r=o.constructor)&&r.getDerivedStateFromError!=null&&(o.setState(r.getDerivedStateFromError(n)),s=o.__d),o.componentDidCatch!=null&&(o.componentDidCatch(n,i||{}),s=o.__d),s)return o.__E=o}catch(a){n=a}throw n}},Td=0,Is.prototype.setState=function(n,t){var e;e=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Kn({},this.state),typeof n=="function"&&(n=n(Kn({},e),this.props)),n&&Kn(e,n),n!=null&&this.__v&&(t&&this._sb.push(t),wu(this))},Is.prototype.forceUpdate=function(n){this.__v&&(this.__e=!0,n&&this.__h.push(n),wu(this))},Is.prototype.render=to,vi=[],Cd=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,Rd=function(n,t){return n.__v.__b-t.__v.__b},$s.__r=0,wa=Math.random().toString(8),Ds="__d"+wa,yr="__a"+wa,Pd=/(PointerCapture)$|Capture$/i,wc=0,yl=Au(!1),bl=Au(!0);var om=0;function P(n,t,e,i,o,r){t||(t={});var s,a,c=t;if("ref"in c)for(a in c={},t)a=="ref"?s=t[a]:c[a]=t[a];var l={type:n,props:c,key:e,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:--om,__i:-1,__u:0,__source:o,__self:r};if(typeof n=="function"&&(s=n.defaultProps))for(a in s)c[a]===void 0&&(c[a]=s[a]);return ge.vnode&&ge.vnode(l),l}var Ar,Pe,Ea,Tu,Ys=0,kd=[],Ie=ge,Cu=Ie.__b,Ru=Ie.__r,Pu=Ie.diffed,Du=Ie.__c,Lu=Ie.unmount,Iu=Ie.__;function Cc(n,t){Ie.__h&&Ie.__h(Pe,n,Ys||t),Ys=0;var e=Pe.__H||(Pe.__H={__:[],__h:[]});return n>=e.__.length&&e.__.push({}),e.__[n]}function Ir(n){return Ys=1,rm(zd,n)}function rm(n,t,e){var i=Cc(Ar++,2);if(i.t=n,!i.__c&&(i.__=[zd(void 0,t),function(a){var c=i.__N?i.__N[0]:i.__[0],l=i.t(c,a);c!==l&&(i.__N=[l,i.__[1]],i.__c.setState({}))}],i.__c=Pe,!Pe.__f)){var o=function(a,c,l){if(!i.__c.__H)return!0;var f=!1,h=i.__c.props!==a;if(i.__c.__H.__.some(function(p){if(p.__N){f=!0;var d=p.__[0];p.__=p.__N,p.__N=void 0,d!==p.__[0]&&(h=!0)}}),r){var u=r.call(this,a,c,l);return f?u||h:u}return!f||h};Pe.__f=!0;var r=Pe.shouldComponentUpdate,s=Pe.componentWillUpdate;Pe.componentWillUpdate=function(a,c,l){if(this.__e){var f=r;r=void 0,o(a,c,l),r=f}s&&s.call(this,a,c,l)},Pe.shouldComponentUpdate=o}return i.__N||i.__}function On(n,t){var e=Cc(Ar++,3);!Ie.__s&&Bd(e.__H,t)&&(e.__=n,e.u=t,Pe.__H.__h.push(e))}function Qn(n){return Ys=5,sm(function(){return{current:n}},[])}function sm(n,t){var e=Cc(Ar++,7);return Bd(e.__H,t)&&(e.__=n(),e.__H=t,e.__h=n),e.__}function am(){for(var n;n=kd.shift();){var t=n.__H;if(n.__P&&t)try{t.__h.some(Ns),t.__h.some(Sl),t.__h=[]}catch(e){t.__h=[],Ie.__e(e,n.__v)}}}Ie.__b=function(n){Pe=null,Cu&&Cu(n)},Ie.__=function(n,t){n&&t.__k&&t.__k.__m&&(n.__m=t.__k.__m),Iu&&Iu(n,t)},Ie.__r=function(n){Ru&&Ru(n),Ar=0;var t=(Pe=n.__c).__H;t&&(Ea===Pe?(t.__h=[],Pe.__h=[],t.__.some(function(e){e.__N&&(e.__=e.__N),e.u=e.__N=void 0})):(t.__h.some(Ns),t.__h.some(Sl),t.__h=[],Ar=0)),Ea=Pe},Ie.diffed=function(n){Pu&&Pu(n);var t=n.__c;t&&t.__H&&(t.__H.__h.length&&(kd.push(t)!==1&&Tu===Ie.requestAnimationFrame||((Tu=Ie.requestAnimationFrame)||lm)(am)),t.__H.__.some(function(e){e.u&&(e.__H=e.u,e.u=void 0)})),Ea=Pe=null},Ie.__c=function(n,t){t.some(function(e){try{e.__h.some(Ns),e.__h=e.__h.filter(function(i){return!i.__||Sl(i)})}catch(i){t.some(function(o){o.__h&&(o.__h=[])}),t=[],Ie.__e(i,e.__v)}}),Du&&Du(n,t)},Ie.unmount=function(n){Lu&&Lu(n);var t,e=n.__c;e&&e.__H&&(e.__H.__.some(function(i){try{Ns(i)}catch(o){t=o}}),e.__H=void 0,t&&Ie.__e(t,e.__v))};var Nu=typeof requestAnimationFrame=="function";function lm(n){var t,e=function(){clearTimeout(i),Nu&&cancelAnimationFrame(t),setTimeout(n)},i=setTimeout(e,35);Nu&&(t=requestAnimationFrame(e))}function Ns(n){var t=Pe,e=n.__c;typeof e=="function"&&(n.__c=void 0,e()),Pe=t}function Sl(n){var t=Pe;n.__c=n.__(),Pe=t}function Bd(n,t){return!n||n.length!==t.length||t.some(function(e,i){return e!==n[i]})}function zd(n,t){return typeof t=="function"?t(n):t}let Uu=2e3;const ve={HALF:1,BASE_METERS_PER_UNIT:2e3,get METERS_PER_UNIT(){return Uu},SIZE_M:4e3,N_DEFAULT:129,N_DUNE:257,cellMeters:(n,t=Uu)=>2*t/(n-1)},Nn={dx:[1,1,0,-1,-1,-1,0,1],dy:[0,1,1,1,0,-1,-1,-1],stepFactor:[1,Math.SQRT2,1,Math.SQRT2,1,Math.SQRT2,1,Math.SQRT2]},cm=180/Math.PI;function um(n){let t=n>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function hm(n){const t=um(n);let e=null;const i=()=>{if(e!==null){const c=e;return e=null,c}let r=0;for(;r<1e-12;)r=t();const s=Math.sqrt(-2*Math.log(r)),a=2*Math.PI*t();return e=s*Math.sin(a),s*Math.cos(a)},o=(r,s)=>{if(!(r>0))return 0;if(r<1)return o(r+1,s)*Math.pow(t(),1/r);const a=r-1/3,c=1/Math.sqrt(9*a);for(;;){const l=i();let f=1+c*l;if(f<=0)continue;f=f*f*f;const h=t();if(h<1-.0331*l*l*l*l||Math.log(h)<.5*l*l+a*(1-f+Math.log(f)))return s*a*f}};return{seed:n,next:t,uniform:(r,s)=>r+(s-r)*t(),int:r=>Math.floor(t()*r),exp:r=>-Math.log(1-t())/r,gamma:o,normal:i,pick:r=>r[Math.floor(t()*r.length)]}}const Vr=[1,-1,0,0,Math.SQRT1_2,-Math.SQRT1_2,Math.SQRT1_2,-Math.SQRT1_2],Wr=[0,0,1,-1,Math.SQRT1_2,Math.SQRT1_2,-Math.SQRT1_2,-Math.SQRT1_2],Fu=n=>n*n*n*(n*(n*6-15)+10);function Hd(n){const t=hm(n),e=new Uint8Array(256);for(let c=0;c<256;c++)e[c]=c;for(let c=255;c>0;c--){const l=t.int(c+1),f=e[c];e[c]=e[l],e[l]=f}const i=new Uint8Array(512);for(let c=0;c<512;c++)i[c]=e[c&255];function o(c,l){const f=Math.floor(c),h=Math.floor(l),u=c-f,p=l-h,d=f&255,_=h&255,g=Fu(u),m=Fu(p),x=i[i[d]+_]&7,b=i[i[d+1]+_]&7,v=i[i[d]+_+1]&7,w=i[i[d+1]+_+1]&7,T=Vr[x]*u+Wr[x]*p,A=Vr[b]*(u-1)+Wr[b]*p,E=Vr[v]*u+Wr[v]*(p-1),y=Vr[w]*(u-1)+Wr[w]*(p-1),M=T+g*(A-T),S=E+g*(y-E);return(M+m*(S-M))*Math.SQRT2}function r(c,l,f=4,h=2,u=.5){let p=0,d=1,_=0,g=1;for(let m=0;m<f;m++)p+=d*o(c*g,l*g),_+=d,d*=u,g*=h;return _>0?p/_:0}function s(c,l,f=4){let h=0,u=1,p=0,d=1;for(let _=0;_<f;_++){let g=1-Math.abs(o(c*d,l*d));g*=g,h+=u*g,p+=u,u*=.5,d*=2}return p>0?h/p:0}function a(c,l){const f=Math.floor(c),h=Math.floor(l);let u=1/0,p=1/0;for(let d=-1;d<=1;d++)for(let _=-1;_<=1;_++){const g=f+_,m=h+d,x=i[i[g&255]+(m&255)],b=g+i[x]/255,v=m+i[x+57&255]/255,w=Math.hypot(b-c,v-l);w<u?(p=u,u=w):w<p&&(p=w)}return[u,p]}return{noise2:o,fbm:r,ridged:s,worley:a}}function dm(n,t){for(const e of[n,t&&t.metersPerUnit]){const i=Number(e);if(Number.isFinite(i)&&i>0)return i}return ve.METERS_PER_UNIT}function fm({heightAt:n,N:t=ve.N_DEFAULT,smooth:e=!1,metersPerUnit:i}){const o=dm(i,n),r=new Float32Array(t*t),s=2/(t-1);let a=1/0,c=-1/0;for(let l=0;l<t;l++){const f=-1+l*s;for(let h=0;h<t;h++){const u=n(-1+h*s,f);r[l*t+h]=u,u<a&&(a=u),u>c&&(c=u)}}if(e){const l=r.slice();for(let f=0;f<t;f++){const h=f>0?f-1:0,u=f<t-1?f+1:t-1;for(let p=0;p<t;p++){const d=p>0?p-1:0,_=p<t-1?p+1:t-1,g=(l[h*t+d]+2*l[h*t+p]+l[h*t+_]+2*l[f*t+d]+4*l[f*t+p]+2*l[f*t+_]+l[u*t+d]+2*l[u*t+p]+l[u*t+_])/16;r[f*t+p]=g}}a=1/0,c=-1/0;for(let f=0;f<r.length;f++){const h=r[f];h<a&&(a=h),h>c&&(c=h)}}return Gd({N:t,mpu:o,data:r,min:a,max:c})}function Gd({N:n,mpu:t,data:e,min:i,max:o}){const r=ve.cellMeters(n,t),s=2/(n-1);let a=null;const c={N:n,metersPerUnit:t,cellM:r,data:e,min:i,max:o,sample(l,f){let h=(l+ve.HALF)*.5*(n-1),u=(f+ve.HALF)*.5*(n-1);h<0?h=0:h>n-1&&(h=n-1),u<0?u=0:u>n-1&&(u=n-1);let p=Math.floor(h),d=Math.floor(u);p>n-2&&(p=n-2),d>n-2&&(d=n-2);const _=h-p,g=u-d,m=d*n+p,x=m+n,b=e[m]+(e[m+1]-e[m])*_,v=e[x]+(e[x+1]-e[x])*_;return b+(v-b)*g},slopeDeg(l,f){const h=l>0?l-1:0,u=l<n-1?l+1:n-1,p=f>0?f-1:0,d=f<n-1?f+1:n-1,_=f*n,g=(e[_+u]-e[_+h])/((u-h)*r),m=(e[d*n+l]-e[p*n+l])/((d-p)*r);return Math.atan(Math.hypot(g,m))*cm},slopeField(){if(!a){a=new Float32Array(n*n);for(let l=0;l<n;l++)for(let f=0;f<n;f++)a[l*n+f]=c.slopeDeg(f,l)}return a},toWorld(l,f){return[-1+l*s,-1+f*s]}};return c}function Vd(n){const t=n.data;let e=1/0,i=-1/0;for(let o=0;o<t.length;o++){const r=t[o];r<e&&(e=r),r>i&&(i=r)}return Gd({N:n.N,mpu:n.metersPerUnit,data:t,min:e,max:i})}let qn=new Float32Array(4096),Vi=0;function pm(n,t,e,i){if(Vi+4>qn.length){const o=new Float32Array(qn.length*2);o.set(qn),qn=o}qn[Vi++]=n,qn[Vi++]=t,qn[Vi++]=e,qn[Vi++]=i}function Rc(n,t){const e=n.N,i=n.data,o=2/(e-1);Vi=0;const r=[0,0,0,0],s=[0,0,0,0],a=(c,l)=>{const f=l*e+c,h=f+e,u=i[f],p=i[f+1],d=i[h+1],_=i[h],g=(u>t?1:0)|(p>t?2:0)|(d>t?4:0)|(_>t?8:0);if(g===0||g===15)return;const m=-1+c*o,x=-1+l*o,b=(t-u)/(p-u);r[0]=m+b*o,s[0]=x;const v=(t-p)/(d-p);r[1]=m+o,s[1]=x+v*o;const w=(t-_)/(d-_);r[2]=m+w*o,s[2]=x+o;const T=(t-u)/(_-u);r[3]=m,s[3]=x+T*o;const A=(E,y)=>pm(r[E],s[E],r[y],s[y]);switch(g){case 1:case 14:A(3,0);break;case 2:case 13:A(0,1);break;case 3:case 12:A(3,1);break;case 4:case 11:A(1,2);break;case 6:case 9:A(0,2);break;case 7:case 8:A(3,2);break;case 5:case 10:{const E=(u+p+d+_)/4;(g===5?E>t:E<=t)?(A(0,1),A(2,3)):(A(3,0),A(1,2));break}}};for(let c=0;c<e-1;c++)for(let l=0;l<e-1;l++)a(l,c);return qn.slice(0,Vi)}function Tr(n,t,e,i){const o=n.N,r=t[0],s=t[1],a=e[0],c=e[1],l=Math.hypot(a-r,c-s)*(n.metersPerUnit||ve.METERS_PER_UNIT);let f,h;i==null?(h=n.cellM,f=Math.max(2,Math.floor(l/h+1e-9)+1)):(f=Math.max(2,Math.floor(i)),h=l/(f-1));const u=new Float32Array(f),p=new Float32Array(f),d=new Int32Array(f),_=new Int32Array(f),g=ve.HALF;for(let m=0;m<f;m++){const x=l>0?m*h/l:0,b=r+(a-r)*x,v=s+(c-s)*x;u[m]=m*h,p[m]=n.sample(b,v);let w=Math.round((b+g)*.5*(o-1)),T=Math.round((v+g)*.5*(o-1));w<0?w=0:w>o-1&&(w=o-1),T<0?T=0:T>o-1&&(T=o-1),d[m]=w,_[m]=T}return{n:f,dist:u,h:p,i:d,j:_}}function ha(n){const t=n.N,e=n.data,i=n.cellM,o=t*t,r=new Int8Array(o).fill(-1),s=new Float32Array(o).fill(1),a=new Int32Array(o);for(let h=0;h<o;h++)a[h]=h;a.sort((h,u)=>e[u]-e[h]||h-u);const c=[1/i,1/(i*Math.SQRT2)],{dx:l,dy:f}=Nn;for(let h=0;h<t;h++)for(let u=0;u<t;u++){const p=h*t+u,d=e[p];let _=-1,g=0;for(let m=0;m<8;m++){const x=u+l[m],b=h+f[m];if(x<0||b<0||x>=t||b>=t)continue;const v=d-e[b*t+x];if(v<=0)continue;const w=v*c[m&1];w>g&&(g=w,_=m)}r[p]=_}for(let h=0;h<o;h++){const u=a[h],p=r[u];if(p<0)continue;const d=u%t+l[p],_=(u/t|0)+f[p];s[_*t+d]+=s[u]}return{dir:r,acc:s,order:a}}const je=Math.PI/180,Xe=Math.PI*2,Ks=n=>n<0?0:n>1?1:n,ee=(n,t,e)=>{const i=Ks((e-n)/(t-n));return i*i*(3-2*i)},Ou=160,Ri=n=>n>=0?n:-Ou*(1-Math.exp(n/Ou)),mm=[{id:"part-mixed",name:"复合地形",order:101,seed:5},{id:"part-peak",name:"山顶",order:102,seed:7},{id:"part-ridge",name:"山脊",order:103,seed:9},{id:"part-valley",name:"山谷",order:104,seed:13},{id:"part-saddle",name:"鞍部",order:105,seed:17},{id:"part-cliff",name:"陡崖",order:106,seed:19},{id:"part-basin",name:"盆地",order:107,seed:29}],gm=[{id:"barchan",name:"新月形沙丘"},{id:"transverse",name:"横向沙丘链"},{id:"longitudinal",name:"纵向沙垄"}],oe={A_MIN:20,A_MAX:30,A_DEFAULT:25,SHOW_MIN:30,SHOW_MAX:150,SHOW_DEFAULT:90,ALPHA_W_DEG:12,ALPHA_L_DEG:32,BED_M:203,SPACING_NUM:1e3,KEEP_P:.55,MIN_COUNT:6,MAX_COUNT:11,JITTER:.24,SIZE_MIN:.82,ROT_DEG:8,CHAIN_KEEP_P:.32,CHAIN_MIN_COUNT:6,CHAIN_MAX_COUNT:10,CHAIN_SEG_M:250,CHAIN_TAPER_M:60,CHAIN_JITTER:.2,TRANSVERSE_LAMBDA:250,LONGITUDINAL_S:250,RIPPLE_M:[5,15],KM_STEP_M:200};function ku(n){return n/Math.tan(oe.ALPHA_L_DEG*je)}function Bu(n){return n/Math.tan(oe.ALPHA_W_DEG*je)}function Wd(n){const t=Number(n);return Number.isFinite(t)?Math.min(oe.A_MAX,Math.max(oe.A_MIN,t)):oe.A_DEFAULT}function _m(n){const t=Number(n);return Number.isFinite(t)?Math.min(oe.SHOW_MAX,Math.max(oe.SHOW_MIN,t)):oe.SHOW_DEFAULT}function Xd(n,t){const e=Wd(t);return _m(n)/e}function jd(n,t){return ve.BASE_METERS_PER_UNIT/Xd(n,t)}function Fe(n,t,e){let i=Math.imul(n|0,374761393)^Math.imul(t|0,668265263)^Math.imul(e|0,1274126177);return i=Math.imul(i^i>>>13,1274126177),i^=i>>>16,(i>>>0)/4294967296}function Yo(n,t){const e=t*.137;return(i,o)=>[i*2.4+e+.3*n.fbm(i*1.05+3.7,o*1.05-5.2,2),o*2.4-e+.3*n.fbm(i*1.05-8.1,o*1.05+2.3,2)]}function Nr(n,t,e,i,o=.085){const r=Math.max(1,Math.min(8,Math.round(5*e)));return(s,a)=>{const[c,l]=i(s,a);return t*o*e*n.fbm(c,l,r)}}function Li(n,t,e,i,o){const r=n-e,s=t-i;return Math.exp(-(r*r+s*s)/(o*o))}const zu=62,vm=67;function Mm(n,t){const e=900*n.heightScale,i=Yo(t,n.seed),o=Nr(t,e,n.detail,i,.05),r=n.seed*1.31,s=n.seed*2.17,a=.02,c=.32;return(l,f)=>{const[h,u]=i(l,f),p=t.ridged(h*.35+1.3,u*.35-.7,5),d=130+e*Math.pow(p,1.25)+o(l,f),_=.16*Math.sin(2.3*l+r)+.05*Math.sin(5.3*l+s),g=Math.abs(f-_);if(g>=c)return Ri(d);const m=g<=a?0:(g-a)/(c-a);return Ri(zu+(d-zu)*m)}}const Ft={CELL:3,JITTER:.8,MAIN_FRAC:.35,A_MAIN:[250,380],A_SUB:[120,220],FOOT:[60,90],RATIO:[1,1.8],P:[1.6,2.2],Q:[1.45,1.8],CLUSTER_FRAC:.4,BASE:[.3,.45],BASE_R:1.7,SUMMIT_DEG:25,SLOPE_DEG:60,B_BASE:100,B_PER_A:.65,TROUGH_M:26,TROUGH_W:.3,SINK_M:38,SINK_W:.45,DOLINE_M:[32,56],DOLINE_R:[.08,.14],DOLINE_FRAC:.6,GROOVE_M:26,GROOVE_N:[4,6],GROOVE_W:[.3,.36],TEETH_M:8,GROOVE_SHADE:.2,TEETH_SHADE:.12};function xm(n,t,e,i){const o=E=>Fe(n,t,e+E),s=o(5)<Ft.MAIN_FRAC?Ft.A_MAIN[0]+(Ft.A_MAIN[1]-Ft.A_MAIN[0])*o(6):Ft.A_SUB[0]+(Ft.A_SUB[1]-Ft.A_SUB[0])*o(7),a=Ft.Q[0]+(Ft.Q[1]-Ft.Q[0])*o(9),c=Ft.RATIO[0]+(Ft.RATIO[1]-Ft.RATIO[0])*o(4),l=ve.cellMeters(ve.N_DEFAULT,i),f=(E,y,M)=>y>=E?s:s*(1-Math.pow(1-Math.pow(y/E,M),a)),h=(E,y)=>Math.max(f(E,2*l,y)/(2*l),Math.SQRT2*(f(E,l*Math.sqrt(5),y)-f(E,l,y))/(2*l)),u=Math.tan(Ft.SUMMIT_DEG*je),p=(E,y)=>h(E,y)<=u,d=Ft.P[0]+(Ft.P[1]-Ft.P[0])*o(8);let _=(Ft.B_BASE+Ft.B_PER_A*s)*(.9+.25*o(10)),g=d;if(!p(_,g)){let E=d,y=Ft.P[1];if(p(_,y)){for(let M=0;M<40;M++){const S=(E+y)/2;p(_,S)?y=S:E=S}g=y}else{g=Ft.P[1],E=_,y=1600;for(let M=0;M<40;M++){const S=(E+y)/2;p(S,g)?y=S:E=S}_=y}}const m=(g-1)/(g*a-1),x=g*a*Math.pow(m,(g-1)/g)*Math.pow(1-m,a-1);_=Math.max(_,x*s/Math.tan(Ft.SLOPE_DEG*je));const b=_*c,v=o(3)*Math.PI,w=Ft.GROOVE_N[0]+Math.floor(o(15)*(Ft.GROOVE_N[1]-Ft.GROOVE_N[0]+1)),T=Xe/w,A=[];for(let E=0;E<w;E++)A.push({az:(E+.5+.3*(o(20+E)-.5))*T,w:(Ft.GROOVE_W[0]+(Ft.GROOVE_W[1]-Ft.GROOVE_W[0])*o(40+E))*T,d:.7+.3*o(60+E)});return{x:n+.5+(o(1)-.5)*Ft.JITTER,y:t+.5+(o(2)-.5)*Ft.JITTER,cos:Math.cos(v),sin:Math.sin(v),aU:b/i*Ft.CELL,bU:_/i*Ft.CELL,A:s,pe:g,qe:a,cluster:o(11)<Ft.CLUSTER_FRAC,base:Ft.BASE[0]+(Ft.BASE[1]-Ft.BASE[0])*o(12),grooves:A}}function ym(n,t,e){const i=n.heightScale,o=Yo(t,n.seed),r=Nr(t,380*i,n.detail,o,.05),s=new Map,a=(u,p)=>{const d=(u+4096)*8192+(p+4096);let _=s.get(d);return _||(_=xm(u,p,n.seed,e),s.set(d,_)),_},c=Ft.CELL,l=1.9,f=(u,p)=>{const d=u*c,_=p*c,g=Math.floor(d),m=Math.floor(_);let x=0,b=1,v=9,w=0,T=0,A=null,E=1/0,y=1/0,M=1/0;for(let Z=-1;Z<=1;Z++)for(let H=-1;H<=1;H++){const nt=a(g+H,m+Z),ct=d-nt.x,vt=_-nt.y,Ot=(ct*nt.cos+vt*nt.sin)/nt.aU,xt=(-ct*nt.sin+vt*nt.cos)/nt.bU,Nt=Math.hypot(Ot,xt);Nt<E?(M=y,y=E,E=Nt):Nt<y?(M=y,y=Nt):Nt<M&&(M=Nt);let B=0;if(Nt<1&&(B=nt.A*i*Math.pow(1-Math.pow(Nt,nt.pe),nt.qe)),nt.cluster&&Nt<Ft.BASE_R){const Zt=1-Nt/Ft.BASE_R*(Nt/Ft.BASE_R),et=nt.A*i*nt.base*Zt*Zt;B=Math.pow(B**4+et**4,.25)}B>x&&(x=B,b=nt.A*i,v=Nt,w=Ot,T=xt,A=nt)}const S=Ft.FOOT[0]+(Ft.FOOT[1]-Ft.FOOT[0])*(.5+.5*t.fbm(u*1.2+2.2,p*1.2-1.3,2)),R=ee(.95,1.45,E),I=Ft.TROUGH_M*(1-ee(0,Ft.TROUGH_W,y-E))*ee(-.05,.2,t.fbm(u*1.5-6.1,p*1.5+3.9,2)),F=Ft.SINK_M*(1-ee(0,Ft.SINK_W,Math.max(y-E,M-E)))*ee(.05,.3,t.fbm(u*1.7+9.4,p*1.7+.8,2)),U=u*l+5.5,k=p*l-3.3,G=Math.floor(U),N=Math.floor(k);let O=0;for(let Z=-1;Z<=1;Z++)for(let H=-1;H<=1;H++){const nt=G+H,ct=N+Z;if(Fe(nt,ct,n.seed+47)>=Ft.DOLINE_FRAC)continue;const vt=nt+.5+(Fe(nt,ct,n.seed+41)-.5)*.8,Ot=ct+.5+(Fe(nt,ct,n.seed+43)-.5)*.8,xt=Ft.DOLINE_R[0]+(Ft.DOLINE_R[1]-Ft.DOLINE_R[0])*Fe(nt,ct,n.seed+44),Nt=Ft.DOLINE_M[0]+(Ft.DOLINE_M[1]-Ft.DOLINE_M[0])*Fe(nt,ct,n.seed+45),B=Math.hypot(vt-U,Ot-k)/(xt*l);B<1&&(O=Math.max(O,Nt*(1-ee(.45,1,B))))}const K=Math.max(I,F,O);let it=0;if(A&&v>.25&&v<.95){const Z=Math.hypot(w*A.aU,T*A.bU)*e/Ft.CELL,H=ee(80,140,Z)*(1-ee(.7,.95,v));if(H>0){const nt=Math.atan2(T,w);for(const ct of A.grooves){let vt=Math.abs(nt-ct.az)%Xe;vt>Math.PI&&(vt=Xe-vt),vt<ct.w&&(it=Math.max(it,ct.d*.5*(1+Math.cos(Math.PI*vt/ct.w))))}it*=Ft.GROOVE_M*H}}const J=Ft.TEETH_M*ee(.1,.55,t.fbm(u*24+3.1,p*24-7.3,2)),at=.3*(1-ee(.02,.22,x/b))+.7*ee(.15,.45,v),z=.5*(.125+.875*ee(.1,.5,v)),q=S+x-K*R+J*at-it+z*r(u,p);return{h:Ri(q),groove:it,teeth:J*at}};return{heightAt:(u,p)=>f(u,p).h,ripple:(u,p)=>{const d=f(u,p);return 1-Ft.GROOVE_SHADE*(d.groove/Ft.GROOVE_M)+Ft.TEETH_SHADE*(d.teeth/Ft.TEETH_M)}}}function bm(n){return[.08*Math.sin(n*1.7),.06*Math.cos(n*2.3)]}const Po=.085,Lo=.95,Hu=110,Sm=30.5,wm=6,Xr=.55,Aa=2.5,Em=4.5,Am=.5,Tm=[.82,.92];function wl(n,t){const e=t*Lo,i=Math.tan(Sm*je),o=Math.tan(wm*je),r=1-Xr;if(n>=Xr){const a=Math.min(1,(n-Xr)/r);return(i-o)*e*r*Math.pow(1-a,Aa+1)/(Aa+1)+o*e*(1-Math.min(1,n))}return(i-o)*e*r/(Aa+1)+o*e*r+i*e*(Xr-n)}const br=n=>(n=(n+Math.PI)%Xe,n<0&&(n+=Xe),n-Math.PI);function qd(n,t=ve.BASE_METERS_PER_UNIT){const[e,i]=bm(n),o=wl(Po/Lo,t),r=_=>Fe(_,977,n),s=15+Math.floor(r(1)*8),a=[];for(let _=0;_<s;_++)a.push({az:br((_+.5+.62*(r(10+_)-.5))/s*Xe),wob:.03+.04*r(40+_),freq:5+4*r(70+_),ph:Xe*r(100+_)});const c=a[0],l=br(c.az+(r(4)<.5?-1:1)*(75+90*r(3))*je),f=r(12)<Am,[h,u]=Tm,p=h+(u-h)*r(11),d=f?{x:e+p*Lo*Math.cos(l),y:i+p*Lo*Math.sin(l),r:.19+.02*r(13),heightM:o*(.3+.05*r(6)),craterR:.045,dist:p,az:l}:null;return{center:[e,i],gullies:a,breach:{az:c.az,halfWidth:20*je,depthM:62+38*r(5)},side:d,tongue:{az:c.az,r0:Po,length:.5+.3*r(7),halfWidth:.04+.01*r(8),heightM:12+3*r(9)}}}function Cm(n,t,e){const i=n.heightScale,o=qd(n.seed,e),[r,s]=o.center,a=Yo(t,n.seed),c=Nr(t,wl(Po/Lo,e)*i,n.detail,a),l=Lo,f=Math.tan(Em*je),h=w=>Xe*Fe(w,31,n.seed),u=h(1),p=h(2),d=h(3),_=h(4),g=h(5),m=h(6),x=h(7),b=h(8),v=(w,T)=>w.az+w.wob*Math.sin(T*w.freq+w.ph);return(w,T)=>{const A=w-r,E=T-s,y=Math.hypot(A,E),M=Math.atan2(E,A),S=y*(1+.07*Math.cos(M-x)+.04*Math.cos(2*M-b));let R=S<l?Hu+i*wl(S/l,e):Hu-(S-l)*e*f;const I=Po*(1+.06*Math.cos(M-u)+.035*Math.cos(2*M-p)+.02*Math.cos(3*M-d));if(y<I){const at=y/I;R-=210*i*Math.pow(1-at*at,1.5)}const F=20*Math.cos(M-_)+12*Math.cos(2*M-g)+8*Math.cos(3*M-m);R+=F*i*Math.exp(-(((y-I)/.045)**2));const U=Math.abs(br(M-o.breach.az));if(U<1.4*o.breach.halfWidth){const at=1-ee(.3*o.breach.halfWidth,1.4*o.breach.halfWidth,U);R-=o.breach.depthM*i*at*(1-ee(.9*Po,Po+.16,y))}const k=o.side?Math.hypot(w-o.side.x,T-o.side.y):1/0;if(o.side&&k<o.side.r){const at=k/o.side.r;if(R+=o.side.heightM*i*Math.pow(1-Math.pow(at,1.3),1.15),k<o.side.craterR){const z=k/o.side.craterR;R-=.22*o.side.heightM*i*Math.pow(1-z*z,1.5)}}let G=1/0,N=1/0;for(const at of o.gullies){const z=br(M-v(at,y));z>=0?z<N&&(N=z):-z<G&&(G=-z)}const O=ee(.16*l,.46*l,y)*(1-ee(.62*l,.9*l,y))*(o.side?ee(.7*o.side.r,o.side.r,k):1),K=32*i*O*Math.max(0,1-2*Math.min(G,N)/(G+N)),it=y-o.tongue.r0;let J=0;if(it>0&&it<o.tongue.length){const at=.6*o.tongue.halfWidth;let z=o.tongue.halfWidth*(.62+.38*Math.sqrt(it/o.tongue.length));if(it>o.tongue.length-at&&(z*=Math.sqrt(Math.max(0,1-((it-(o.tongue.length-at))/at)**2))),z>1e-4){const q=Math.abs(y*br(M-v(o.gullies[0],y)));J=(1-ee(.78*z,z,q))*ee(0,.03,it)}}return R+=o.tongue.heightM*J-K*(1-J)+.14*c(w,T),Ri(R)}}function Pc(n){const t=n.length/2,e=new Float64Array(t);for(let i=1;i<t;i++)e[i]=e[i-1]+Math.hypot(n[2*i]-n[2*i-2],n[2*i+1]-n[2*i-1]);return{pts:n,cum:e,S:e[t-1],n:t}}function _r(n,t){const e=n.length/2,i=[];for(let o=0;o<e-1;o++){const r=o>0?o-1:o,s=o+2<e?o+2:o+1,a=n[2*r],c=n[2*r+1],l=n[2*o],f=n[2*o+1],h=n[2*o+2],u=n[2*o+3],p=n[2*s],d=n[2*s+1],_=Math.max(2,Math.ceil(Math.hypot(h-l,u-f)/t));for(let g=0;g<_;g++){const m=g/_,x=m*m,b=x*m;i.push(.5*(2*l+(h-a)*m+(2*a-5*l+4*h-p)*x+(3*l-a-3*h+p)*b),.5*(2*f+(u-c)*m+(2*c-5*f+4*u-d)*x+(3*f-c-3*u+d)*b))}}return i.push(n[2*e-2],n[2*e-1]),Pc(Float64Array.from(i))}function Ta(n,t,e,i,o,r,s,a=1.25){const c=[n,t];let l=n,f=t;for(let h=0;h<14;h+=s){const u=e+i*Math.sin(Xe*h/o+r);if(l+=Math.cos(u)*s,f+=Math.sin(u)*s,c.push(l,f),Math.abs(l)>a||Math.abs(f)>a)break}return Pc(Float64Array.from(c))}function vr(n,t){const{cum:e,pts:i,n:o}=n;t<=0&&(t=0),t>=n.S&&(t=n.S);let r=0,s=o-2;for(;r<s;){const h=r+s+1>>1;e[h]<=t?r=h:s=h-1}const a=e[r+1]-e[r],c=a>0?(t-e[r])/a:0,l=i[2*r+2]-i[2*r],f=i[2*r+3]-i[2*r+1];return[i[2*r]+l*c,i[2*r+1]+f*c,Math.atan2(f,l)]}function Wi(n,t,e=40){const i=2/e,o=new Array(e*e);for(let h=0;h<o.length;h++)o[h]=[];let r=0;for(const h of n)r+=h.n-1;const s=new Float64Array(r*5),a=new Int32Array(r*2),c=h=>{const u=Math.floor((h+1)/i);return u<0?0:u>e-1?e-1:u};let l=0;for(let h=0;h<n.length;h++){const{pts:u,n:p}=n[h];for(let d=0;d<p-1;d++,l++){const _=u[2*d],g=u[2*d+1],m=u[2*d+2]-_,x=u[2*d+3]-g;s.set([_,g,m,x,m*m+x*x],l*5),a[l*2]=h,a[l*2+1]=d;const b=c(Math.min(_,_+m)-t),v=c(Math.max(_,_+m)+t),w=c(Math.min(g,g+x)-t),T=c(Math.max(g,g+x)+t);for(let A=w;A<=T;A++)for(let E=b;E<=v;E++)o[A*e+E].push(l)}}const f={d:1/0,k:-1,v:0,t:0};return(h,u)=>{let p=Math.floor((h+1)/i),d=Math.floor((u+1)/i);p<0?p=0:p>e-1&&(p=e-1),d<0?d=0:d>e-1&&(d=e-1);const _=o[d*e+p];let g=t*t,m=-1,x=0;for(let b=0;b<_.length;b++){const v=_[b]*5,w=h-s[v],T=u-s[v+1],A=s[v+2],E=s[v+3],y=s[v+4];let M=y>0?(w*A+T*E)/y:0;M<0?M=0:M>1&&(M=1);const S=w-A*M,R=T-E*M,I=S*S+R*R;I<g&&(g=I,m=_[b],x=M)}return m<0?(f.d=1/0,f.k=-1,f):(f.d=Math.sqrt(g),f.k=a[m*2],f.v=a[m*2+1],f.t=x,f)}}function Us(n,t){return n[t.v]+(n[t.v+1]-n[t.v])*t.t}const te={Y_BASE:-.45,LAND_SLOPE:.035,SEA_SLOPE:.08,HILL_M:34,CAPE_M:14,RIDGE_M:42,MAIN_HEAD_M:60,MAIN_MOUTH_M:-32,BAY_HEAD_T:.18,TRIB_HEAD_M:45,FLOOR_FRAC:.12,CLIFF_M:30,CLIFF_MIN_M:8,CLIFF_BACK:[6,12],CLIFF_FALL_M:.4,BEACH_DEG:3,BEACH_W_M:80,BLUFF:1,SPIT_W:.035,SPIT_M:4,EXPOSED_Y:[-.52,-.3]},Rm=n=>.5-Math.sin(Math.asin(1-2*Ks(n))/3);function Pm(n,t=1,e=ve.BASE_METERS_PER_UNIT){const i=Hd(n),o=S=>Math.sin(n*S),r=-.04+.08*Math.cos(n*1.1),s=[.05+.08*o(.7),.97,.34+.06*o(1.3),.74,-.2+.08*o(.9),.5,.3+.06*o(1.7),.24,-.24+.06*o(2.1),-.02,.2+.05*o(2.9),-.28,r,-.68],a=_r(s,.01),c=(S,R)=>{let I=0,F=1/0;for(let U=0;U<a.n;U++){const k=Math.hypot(a.pts[2*U]-S,a.pts[2*U+1]-R);k<F&&(F=k,I=U)}return I},l=S=>S<=te.BAY_HEAD_T?te.MAIN_HEAD_M*(1-S/te.BAY_HEAD_T):te.MAIN_MOUTH_M*(S-te.BAY_HEAD_T)/(1-te.BAY_HEAD_T),f=[{x:s[10]+.24,y:-.38,sx:.14,sy:.3,h:te.RIDGE_M},{x:r-.36,y:-.38,sx:.12,sy:.3,h:te.RIDGE_M*.9}],h=(S,R)=>{const I=R-te.Y_BASE;let F=I*e*(I>=0?te.LAND_SLOPE:te.SEA_SLOPE);const U=.3+.7*ee(-.75,-.1,R);F+=te.HILL_M*U*(.65*i.fbm(S*1.5+3.3,R*1.5-1.7,3)+.5*(i.ridged(S*2.1-5.1,R*2.1+2.9,2)-.5)),F+=6*i.fbm(S*6.5+1.3,R*6.5+8.1,3),F+=te.CAPE_M*ee(te.Y_BASE-.03,te.Y_BASE+.17,R)*(1-ee(-.2,.05,R));for(const k of f){const G=(S-k.x)/k.sx,N=(R-k.y)/k.sy;F+=k.h*Math.exp(-(G*G+N*N))}return F*t},u=[],p=(S,R,I,F)=>{const U=new Float64Array(S.n),k=new Float64Array(S.n),G=new Float64Array(S.n),N=new Float64Array(S.n);let O=0;for(let K=0;K<S.n;K++){const it=S.S>0?S.cum[K]/S.S:0;if(U[K]=R(it),k[K]=I(it),k[K]>O&&(O=k[K]),U[K]<0){const J=h(S.pts[2*K],S.pts[2*K+1]),at=J>U[K]?-U[K]/(J-U[K]):1;if(at<1){const z=Rm(at),q=te.FLOOR_FRAC+(1-te.FLOOR_FRAC)*z;G[K]=q*k[K],N[K]=(J-U[K])*(6*z*(1-z))/((1-te.FLOOR_FRAC)*k[K]*e)}}}u.push({path:S,floor:U,w:k,dw:G,gw:N,chan:F,maxW:O+.01})},d=(S,R)=>1+.24*i.fbm(S*7+R,.31*n,2);p(a,l,S=>(.045+.19*Math.pow(S,1.25))*d(S,1.7),{depthM:3.5,inner:.008,outer:.02,fade:!0});const _=S=>Math.pow(S,1.8)*(1+3*Math.pow(S,6))/4,g=S=>Math.max(te.TRIB_HEAD_M,h(S[0],S[1])-4),m=(S,R,I)=>{const F=-(R[1]-S[1]),U=R[0]-S[0],k=Math.hypot(F,U)||1;return[(S[0]+R[0])/2+I*F/k,(S[1]+R[1])/2+I*U/k]},x=(S,R,I,F)=>{const U=c(s[2*S],s[2*S+1]),k=a.cum[U]/a.S,G=[a.pts[2*U],a.pts[2*U+1]],N=m(G,R,.07*o(6.3+S)),O=m(R,I,.08*o(8.1+S)),K=_r([G[0],G[1],N[0],N[1],R[0],R[1],O[0],O[1],I[0],I[1]],.01),it=l(k),J=g(I);return p(K,at=>it+(J-it)*_(at),at=>(F+(.022-F)*at)*d(at,5.3+S),{depthM:1.6,inner:.006,outer:.014,fade:!0}),K},b=x(2,[-.48+.06*o(3.1),.4+.05*o(2.3)],[-.9,.8],.1),v=x(3,[.58+.06*o(1.9),.14+.05*o(2.9)],[.92,.5],.1),w=x(4,[-.52+.05*o(2.7),-.1+.04*o(1.3)],[-.92,.14],.1);x(5,[.52+.05*o(4.7),-.24+.04*o(2.1)],[.93,-.1],.085);const T=(S,R,I,F)=>{const U=vr(S,R*S.S),k=u.find(at=>at.path===S);let G=0;for(;G<S.n-2&&S.cum[G+1]<R*S.S;)G++;const N=k.floor[G],O=g(F),K=m(U,I,.05*o(7.9+R)),it=m(I,F,.05*o(9.7+R)),J=_r([U[0],U[1],K[0],K[1],I[0],I[1],it[0],it[1],F[0],F[1]],.01);p(J,at=>N+(O-N)*_(at),at=>(.055+(.02-.055)*at)*d(at,9.1+R),{depthM:1.2,inner:.005,outer:.012,fade:!0})};T(b,.2,[-.36+.05*o(4.3),.62],[-.34+.06*o(3.7),.84]),T(v,.2,[.5+.05*o(5.9),.44],[.5+.06*o(1.1),.74]),T(w,.2,[-.56,-.2+.04*o(6.1)],[-.8,-.14]);const A=(S,R,I,F,U,k,G)=>({x:S,y:R,r:I,e:F,rot:U,h:k,p1:1.7*o(G),p2:4.1*o(G+2.3)}),E=[A(r-.36,-.74,.1,1.3,.3,26+12*(.5+.5*o(4.1)),1),A(r+.24,-.82,.085,1.2,-.4,32+12*(.5+.5*o(5.3)),2),A(r+.62,-.64,.11,1.5,.8,38+16*(.5+.5*o(6.7)),3),A(r-.66,-.58,.04,1.2,1.1,14,4),A(r+.4,-.74,.045,1.3,.2,16,5),A(r-.08,-.93,.035,1.1,2,12,6)],y=_r([r+.33,-.47,r+.2,-.55,r+.08,-.6,r-.02,-.63],.006),M=te.SPIT_W/2;return{valleys:u,islands:E,spit:y,spitHalf:M,landAt:h,noise:i}}function Dm(n,t,e){const i=Pm(n.seed,n.heightScale,e),o=Yo(t,n.seed),r=Nr(t,150*n.heightScale,n.detail,o),s=n.heightScale,a=i.valleys.map(u=>Wi([u.path],u.maxW)),c=Wi([i.spit],3*i.spitHalf),l=Math.tan(te.BEACH_DEG*je),f=te.BEACH_W_M,h=i.noise;return(u,p)=>{let d=i.landAt(u,p),_=0;for(const x of i.islands){const b=u-x.x,v=p-x.y;if(Math.abs(b)>.26||Math.abs(v)>.26)continue;const w=Math.cos(x.rot),T=Math.sin(x.rot),A=b*w+v*T,E=(-b*T+v*w)/x.e,y=Math.atan2(E,A),M=Math.hypot(A,E)/(x.r*(1+.2*Math.sin(3*y+x.p1)+.12*Math.sin(5*y+x.p2)));M<1.5&&(_=s*x.h*.6,d=Math.max(d,s*x.h*(M<1?Math.pow(1-M*M,1.3):-3*(M-1))))}for(let x=0;x<a.length;x++){const b=a[x](u,p);if(b.k<0)continue;const v=i.valleys[x],w=b.d/Us(v.w,b);if(w>=1)continue;const T=Us(v.floor,b),A=Ks((w-te.FLOOR_FRAC)/(1-te.FLOOR_FRAC));let E=T+(d-T)*A*A*(3-2*A);const y=v.chan;b.d<y.outer&&(E-=y.depthM*s*(1-ee(y.inner,y.outer,b.d))*(y.fade?1-ee(.86,1,b.v/(v.path.n-1)):1));const M=Us(v.dw,b);if(M>0){const S=(b.d-M)*e,R=Math.abs(S),I=R<=f?l*S:S>0?l*f+(R-f)*te.BLUFF:-l*f-(R-f)*te.BLUFF;E=S>=0?Math.min(E,I):Math.max(E,I)}E<d&&(d=E)}const g=1-ee(te.EXPOSED_Y[0],te.EXPOSED_Y[1],p);if(g>0&&d>0){const b=i.landAt(u+.03,p)-i.landAt(u-.03,p),v=i.landAt(u,p+.03)-i.landAt(u,p-.03),w=Math.hypot(b,v),T=Math.max(_,w>1e-6?i.landAt(u+.09*b/w,p+.09*v/w):i.landAt(u,p+.09)),A=g*ee(te.CLIFF_BACK[0],te.CLIFF_BACK[1],T),y=Math.min(te.CLIFF_M*(1+.33*h.fbm(u*2.1+7.7,p*.6-3.1,2)),te.CLIFF_MIN_M+.9*T)*(1-Math.exp(-d/te.CLIFF_FALL_M));y>d&&(d+=A*(y-d))}const m=c(u,p);if(m.k>=0){const x=i.spitHalf*(.3+.7*(1-ee(.45,1,m.v/(i.spit.n-1)))),b=m.d<x?te.SPIT_M*(1-m.d/x*(m.d/x)):-(m.d-x)*e*1.2;b>d&&(d=b)}return Ri(d+.25*r(u,p)*Ks(Math.abs(d)/15))}}const Qt={BASE_M:100,RELIEF_M:2.5,WATER_M:92,MAIN_BED_M:78,MAIN_HALF:.006,MAIN_BANK:.034,TRIB_BED_M:[84,92],TRIB_HALF:.004,TRIB_BANK:.022,CHUTE_HALF:.005,CHUTE_BANK:.026,LEVEE_M:6,LEVEE_W:.075,OXBOW_BED_M:84,OXBOW_HALF:.007,OXBOW_BANK:.024,OXBOW_OFFSET:.085,BASIN_M:4.5,PALEO_M:5,PALEO_HALF:.018},Lm=Qt.WATER_M;function Ca(n){let t=0,e=-1,i=-1;for(let r=0;r<n.n-1;r++)Math.abs(n.pts[2*r])>1||Math.abs(n.pts[2*r+1])>1||(e<0&&(e=r),i=r,t+=Math.hypot(n.pts[2*r+2]-n.pts[2*r],n.pts[2*r+3]-n.pts[2*r+1]));if(e<0)return{len:0,chord:0,sin:0};const o=Math.hypot(n.pts[2*i+2]-n.pts[2*e],n.pts[2*i+3]-n.pts[2*e+1]);return{len:t,chord:o,sin:o>0?t/o:0}}function Im(n){const t=T=>Math.sin(n*T),e=(-20+3*t(.7))*je,i=1.62,o=.72,r=-1.15,s=-Math.tan(e)*1.15-.1,a=Ta(r,s,e,i,o,0,.002,1.2),c=(T,A)=>(A-s)*Math.cos(e)-(T-r)*Math.sin(e);let l=0;for(let T=0;T<a.n;T++)l=Math.max(l,c(a.pts[2*T],a.pts[2*T+1]));const f=T=>{const A=vr(a,T*o/2),E=c(A[0],A[1])-l/2>=0?1:-1;return{k:T,x:A[0],y:A[1],s:T*o/2,sg:E,out:[Math.sin(e)*-E,Math.cos(e)*E]}},h=T=>{const A=f(T),E=[];for(let y=-o/4;y<=o/4+1e-9;y+=.005){const M=vr(a,A.s+y),S=Qt.OXBOW_OFFSET*(.85+.15*Math.cos(Xe*y/o));E.push(M[0]-Math.sin(M[2])*A.sg*S,M[1]+Math.cos(M[2])*A.sg*S)}return Pc(Float64Array.from(E))},u=T=>{const A=f(T),E=vr(a,A.s-o/4.5),y=vr(a,A.s+o/4.5),M=(E[0]+y[0])/2,S=(E[1]+y[1])/2;return _r([E[0],E[1],M+.12*(A.x-M),S+.12*(A.y-S),y[0],y[1]],.005)},p=(T,A)=>{let E=0,y=1/0;for(let M=0;M<a.n;M++){const S=Math.hypot(a.pts[2*M]-T,a.pts[2*M+1]-A);S<y&&(y=S,E=M)}return E},d=(T,A,E,y,M,S,R)=>{const I=p(T,A);return Ta(a.pts[2*I],a.pts[2*I+1],Math.atan2(y-a.pts[2*I+1],E-a.pts[2*I]),M,S,R,.002,1.02)},_=[d(-.1,.05,-.2,1.05,1.36,.45,.6*t(2.3)),d(.42,-.15,.3,-1.05,1.4,.42,.6*t(3.1)),d(-.86,.22,-.98,-1.05,1.32,.48,.6*t(4.7))],g=[h(4),h(8),h(11)],m=u(6),x=(T,A)=>{const E=f(T);return{x:E.x+E.out[0]*A,y:E.y+E.out[1]*A,ax:[Math.cos(e),Math.sin(e)],sx:.12,sy:.06}},b=[x(9,.2),x(6,.2)],v=Ta(-.7,-.42,-38*je,1.35,.5,1.1,.004,1.05),w={main:Ca(a),tribs:_.map(Ca),chute:Ca(m)};return{main:a,tribs:_,chute:m,oxbows:g,basins:b,paleo:v,stats:w,phi:e,omega:i,lambda:o}}function jr(n,t,e,i,o){return n>=e+i?1/0:n<=e?t:t+(o-t)*((n-e)/i)}function Nm(n,t){const e=Im(n.seed),i=Yo(t,n.seed),o=n.heightScale,r=Wi([e.main],Qt.MAIN_HALF+Qt.MAIN_BANK+Qt.LEVEE_W+.004),s=Wi(e.tribs,Qt.TRIB_HALF+Qt.TRIB_BANK+.004),a=Wi([e.chute],Qt.CHUTE_HALF+Qt.CHUTE_BANK+.004),c=Wi(e.oxbows,Qt.OXBOW_HALF+Qt.OXBOW_BANK+.004),l=Wi([e.paleo],Qt.PALEO_HALF+.03),f=e.tribs.map(u=>{const p=new Float64Array(u.n);for(let d=0;d<u.n;d++)p[d]=Qt.TRIB_BED_M[0]+(Qt.TRIB_BED_M[1]-Qt.TRIB_BED_M[0])*(u.cum[d]/u.S);return p}),h=t;return(u,p)=>{const[d,_]=i(u,p);let g=Qt.BASE_M+Qt.RELIEF_M*o*h.fbm(d*.7,_*.7,4);for(const A of e.basins){const E=u-A.x,y=p-A.y;if(Math.abs(E)>.4||Math.abs(y)>.4)continue;const M=(E*A.ax[0]+y*A.ax[1])/A.sx,S=(-E*A.ax[1]+y*A.ax[0])/A.sy;g-=Qt.BASIN_M*o*Math.exp(-(M*M+S*S))}const m=l(u,p);m.k>=0&&(g-=Qt.PALEO_M*o*(1-ee(Qt.PALEO_HALF,Qt.PALEO_HALF+.03,m.d)));const x=r(u,p);let b=g;if(x.k>=0){const A=Qt.MAIN_HALF+Qt.MAIN_BANK,E=Qt.LEVEE_M*o*(1+.2*h.fbm(u*3.1+2.2,p*3.1-4.4,2));b=g+E*(1-ee(A,A+Qt.LEVEE_W,x.d))}g=b,x.k>=0&&(g=Math.min(g,jr(x.d,Qt.MAIN_BED_M,Qt.MAIN_HALF,Qt.MAIN_BANK,b)));const v=a(u,p);v.k>=0&&(g=Math.min(g,jr(v.d,Qt.MAIN_BED_M,Qt.CHUTE_HALF,Qt.CHUTE_BANK,b)));const w=s(u,p);w.k>=0&&(g=Math.min(g,jr(w.d,Us(f[w.k],w),Qt.TRIB_HALF,Qt.TRIB_BANK,b)));const T=c(u,p);return T.k>=0&&(g=Math.min(g,jr(T.d,Qt.OXBOW_BED_M,Qt.OXBOW_HALF,Qt.OXBOW_BANK,b))),Ri(g)}}const rn={STEP_M:20,BUND_M:.55,DISH_M:.15,BASE_M:180,RELIEF_M:200,FREQ:.7,OCT:2,BUND_CELLS:1.5,ARC_CELLS:2,FOOT_CELLS:1},qr={FIELD:0,BUND:1,ARC:2,FOOT:3};function $d(n,t,e){const i=rn.FREQ,o=n.seed*.37,r=rn.OCT,s=rn.STEP_M,a=ve.cellMeters(ve.N_DUNE,e),c=.5*a/e,l=(g,m)=>t.fbm(g*i+o,m*i-o,r);let f=1/0,h=-1/0;for(let g=0;g<=64;g++)for(let m=0;m<=64;m++){const x=l(-1+m/32,-1+g/32);x<f&&(f=x),x>h&&(h=x)}const u=h-f||1,p=rn.RELIEF_M*n.heightScale,d=(g,m)=>rn.BASE_M+1.5+(l(g,m)-f)/u*(p-3),_=2/(ve.N_DUNE-1);return(g,m,x)=>{const b=d(g,m),v=(d(g+c,m)-d(g-c,m))/(2*c*e),w=(d(g,m+c)-d(g,m-c))/(2*c*e),T=Math.hypot(v,w)*a/s,A=(b-rn.BASE_M)/s,E=Math.floor(A),y=A-E,M=rn.BASE_M+E*s;let S=Math.min(rn.BUND_CELLS*T,.45),R=Math.min(rn.ARC_CELLS*T,.25),I=Math.min(rn.FOOT_CELLS*T,.15);const F=S+R+I;if(F>.9){const k=.9/F;S*=k,R*=k,I*=k}const U=Math.min(1-Math.abs(g),1-Math.abs(m));if(x.level=E,U<.5*_||y<S)x.zone=qr.BUND,x.t=0,x.h=M+rn.BUND_M;else if(y<S+R){const k=(y-S)/R;x.zone=qr.ARC,x.t=k,x.h=M+rn.BUND_M*(1-Math.sqrt(1-(1-k)*(1-k)))}else if(y<1-I){const k=(y-S-R)/(1-S-R-I);x.zone=qr.FIELD,x.t=k,x.h=M-rn.DISH_M*4*k*(1-k)}else x.zone=qr.FOOT,x.t=0,x.h=M;return x}}function Um(n,t,e){const i=$d(n,t,e),o={h:0,level:0,zone:0,t:0};return(r,s)=>Ri(i(r,s,o).h)}function Fm(n,t,e){const i=$d(n,t,e);return(o,r)=>{const s=i(o,r,{h:0,level:0,zone:0,t:0});return{level:s.level,zone:s.zone,t:s.t}}}function Om(n){return Wd(n.duneA)}function km(n,t){const e=Om(n),i=Xd(n.duneShow,e),o=jd(n.duneShow,e),r=(Number(n.windDeg)||0)*je,s=Math.cos(r),a=Math.sin(r),c=-a,l=s,f=Bu(e),h=ku(e),u=n.duneKind,p=(v,w)=>oe.BED_M+2*t.fbm(v*1.3+5.1,w*1.3+.4,2)+.06*e*t.fbm(v*14+1.7,w*14-2.9,2),d=(v,w)=>{const T=v*o,A=w*o;return[T*s+A*a,T*c+A*l]};if(u==="transverse"||u==="longitudinal"){const v=oe.CHAIN_SEG_M,w=u==="transverse"?oe.TRANSVERSE_LAMBDA:oe.LONGITUDINAL_S,T=u==="transverse"?"m":"n",A=u==="transverse"?"n":"m",E=Fe(1,1,n.seed+71)*w,y=J=>26*t.fbm(J/420+3.3,.37*n.seed,2),M=J=>.6*t.fbm(J/700+9.4,.21*n.seed,2),S=(J,at)=>[(J*s+at*c)/o,(J*a+at*l)/o],R=(J,at)=>{const[z,q]=S(J,at);return Math.abs(z)<=1&&Math.abs(q)<=1},I=o*Math.SQRT2+v,F=Math.ceil(I/w)+1,U=Math.ceil(I/v)+1,k=[];for(let J=-F;J<=F;J++)for(let at=-U;at<=U;at++){const z=(u==="transverse"?at:J)*v;let q=!1;for(let Z=0;Z<5&&!q;Z++){const H=z+(Z/2-1)*v*.4;u==="transverse"?q=R(E+J*w+y(H),H):q=R(H,E+at*w-M(H)*w/Xe)}q&&k.push({n:J,m:at,u:Fe(J,at,n.seed+(u==="transverse"?11:23))})}k.sort((J,at)=>J.u-at.u);const G=Math.max(oe.CHAIN_MIN_COUNT,Math.min(oe.CHAIN_MAX_COUNT,k.filter(J=>J.u<oe.CHAIN_KEEP_P).length)),N=k.slice(0,G).map(J=>({line:J[A],c0:J[T]*v+(Fe(J.n,J.m,n.seed+37)-.5)*2*oe.CHAIN_JITTER*v,a:(oe.SIZE_MIN+(1-oe.SIZE_MIN)*Fe(J.n,J.m,n.seed+53))*e})),O=new Map;for(const J of N)O.has(J.line)||O.set(J.line,[]),O.get(J.line).push(J);const K=J=>ee(v/2,v/2-oe.CHAIN_TAPER_M,Math.abs(J)),it=(J,at,z)=>{const q=O.get(J);if(!q)return 0;let Z=0;for(const H of q){const nt=K(at-H.c0);nt>0&&(Z=Math.max(Z,H.a*z*nt))}return Z};return u==="transverse"?(J,at)=>{const[z,q]=d(J,at),Z=z-E-y(q),H=Math.round(Z/w),nt=Z-H*w,ct=nt<=0?nt>=-f?1+nt/f:0:nt<h?1-nt/h:0;return p(J,at)+(ct>0?it(H,q,ct):0)}:(J,at)=>{const[z,q]=d(J,at),Z=(q-E)/w+M(z)/Xe,H=Math.round(Z),nt=Math.pow(.5+.5*Math.cos(Xe*(Z-H)),1.5);return p(J,at)+(nt>0?it(H,z,nt):0)}}const _=oe.SPACING_NUM/i,g=[];for(let v=-2;v<=1;v++)for(let w=-2;w<=1;w++)g.push({gi:w,gj:v,u:Fe(w,v,n.seed+11)});g.sort((v,w)=>v.u-w.u);const m=Math.max(oe.MIN_COUNT,Math.min(oe.MAX_COUNT,g.filter(v=>v.u<oe.KEEP_P).length)),x=g.slice(0,m).map(({gi:v,gj:w})=>{const T=(oe.SIZE_MIN+(1-oe.SIZE_MIN)*Fe(v,w,n.seed+53))*e,A=(Fe(v,w,n.seed+97)-.5)*2*oe.ROT_DEG*je;return{s:(v+.5+(Fe(v,w,n.seed+23)-.5)*2*oe.JITTER)*_,t:(w+.5+(Fe(v,w,n.seed+37)-.5)*2*oe.JITTER)*_,a:T,Lw:Bu(T),Ll:ku(T),Wd:1.5*T*(.85+.3*Fe(v,w,n.seed+71)),horn:1.5*T*(.7+.6*Fe(v,w,n.seed+89)),cr:Math.cos(A),sr:Math.sin(A)}}),b=f+1.5*e*1.3*3.24+h;return(v,w)=>{const[T,A]=d(v,w);let E=0;for(const y of x){const M=T-y.s,S=A-y.t;if(Math.abs(M)>b||Math.abs(S)>b)continue;const R=M*y.cr+S*y.sr,I=-M*y.sr+S*y.cr,F=Math.abs(I)/y.Wd;if(F>1.8)continue;const U=R-y.horn*F*F;if(U<=-y.Lw||U>=y.Ll)continue;const k=U<=0?1-Math.pow(-U/y.Lw,1.3):1-U/y.Ll,G=y.a*Math.exp(-F*F)*k;G>E&&(E=G)}return p(v,w)+E}}function Bm({mpu:n,windDeg:t,cellM:e,seed:i=1,noise:o=null}){const[r,s]=oe.RIPPLE_M,a=3*e;if(!(a>=r&&a<=s))return null;const c=(Number(t)||0)*je,l=Math.cos(c),f=Math.sin(c),h=-f,u=l,p=.37*i;return(d,_)=>{const g=d*n,m=_*n,x=g*l+m*f,b=g*h+m*u,v=o?1.4*o.fbm(b/(a*9)+p,x/(a*40)-p,2):0;return 1+.045*Math.sin(Xe*x/a+v)}}function zm(n,t,e){const i=400*t.heightScale,o=Yo(e,t.seed),r=Nr(e,i,t.detail,o),s=.5+.15*Math.sin(t.seed),a=Math.sin(s),c=Math.cos(s),l=(p,d)=>p*a-d*c,f=(p,d)=>p*c+d*a;let h,u=[];switch(n){case"part-peak":h=(p,d)=>120+i*(Li(p,d,-.25,.1,.42)+.8*Li(p,d,.45,-.3,.3)),u=[{x:-.25,y:.1,kind:"山顶"},{x:.45,y:-.3,kind:"山顶"}];break;case"part-ridge":h=(p,d)=>110+i*Math.exp(-((l(p,d)/.2)**2))*(.78+.22*Math.cos(f(p,d)*1.6)),u=[{x:0,y:0,kind:"山脊"}];break;case"part-valley":h=(p,d)=>60+i*(1-.85*Math.exp(-((l(p,d)/.17)**2))),u=[{x:0,y:0,kind:"山谷"}];break;case"part-saddle":h=(p,d)=>110+i*(Li(p,d,-.42,0,.3)+Li(p,d,.42,0,.3)),u=[{x:-.42,y:0,kind:"山顶"},{x:.42,y:0,kind:"山顶"},{x:0,y:0,kind:"鞍部"}];break;case"part-cliff":h=(p,d)=>140+.65*i*ee(-.035,.035,l(p,d))+.15*i*l(p,d),u=[{x:0,y:0,kind:"陡崖"}];break;case"part-basin":h=(p,d)=>90+.95*i*ee(.25,.85,Math.hypot(p,d)),u=[{x:0,y:0,kind:"盆地"}];break;default:{const p={x:-.25,y:.42};h=(d,_)=>{let g=180;return g+=1.3*i*Li(d,_,-.48,-.42,.26),g+=1.05*i*Li(d,_,.18,-.52,.22),g+=.8*i*Math.exp(-(((d-p.x)*.3-(_-p.y)*.95)**2)/(.12*.12)),g-=.4*i*Math.exp(-(((_-(-.05+.1*d))/.1)**2)),g+=.5*i*ee(.55,.6,d)*(1-.5*ee(.2,.5,Math.abs(_))),g-=.3*i*Li(d,_,.42,.38,.2),g},u=[{x:-.48,y:-.42,kind:"山顶"},{x:.18,y:-.52,kind:"山顶"},{x:-.15,y:-.47,kind:"鞍部"},{x:-.25,y:.42,kind:"山脊"},{x:0,y:-.05,kind:"山谷"},{x:.575,y:0,kind:"陡崖"},{x:.42,y:.38,kind:"盆地"}];break}}return{heightAt:(p,d)=>Ri(h(p,d)+.5*r(p,d)),anchors:u}}function Hm(n){if(!n||!n.data||!(n.N>1))return()=>0;const{N:t,data:e}=n,i=2/(t-1);return(o,r)=>{let s=(o+ve.HALF)/i,a=(r+ve.HALF)/i;s<0?s=0:s>t-1&&(s=t-1),a<0?a=0:a>t-1&&(a=t-1);let c=Math.floor(s),l=Math.floor(a);c>t-2&&(c=t-2),l>t-2&&(l=t-2);const f=s-c,h=a-l,u=l*t+c,p=u+t,d=e[u]+(e[u+1]-e[u])*f,_=e[p]+(e[p+1]-e[p])*f;return d+(_-d)*h}}function Gm(n,t={},e=null){const i={seed:t.seed==null?1:Number(t.seed)||1,heightScale:t.heightScale==null?1:Number(t.heightScale),detail:t.detail==null?1:Number(t.detail),duneKind:t.duneKind||"barchan",windDeg:t.windDeg==null?0:Number(t.windDeg)||0,duneA:t.duneA==null?oe.A_DEFAULT:Number(t.duneA),duneShow:t.duneShow==null?oe.SHOW_DEFAULT:Number(t.duneShow)},o=Hd(i.seed),r=n==="dune"?jd(i.duneShow,i.duneA):ve.BASE_METERS_PER_UNIT;let s,a=ve.N_DEFAULT,c=!0,l=null,f=[],h=null,u=0,p=1e3,d=null;switch(n){case"alpine":s=Mm(i,o),l=vm;break;case"karst":{const m=ym(i,o,r);s=m.heightAt,d=m.ripple;break}case"volcano":s=Cm(i,o,r);break;case"coast":s=Dm(i,o,r),a=ve.N_DUNE,c=!1;break;case"plain":s=Nm(i,o),l=Lm,a=ve.N_DUNE,c=!1;break;case"terrace":s=Um(i,o,r),h=Fm(i,o,r),a=ve.N_DUNE,c=!1;break;case"dune":s=km(i,o),a=ve.N_DUNE,c=!1,u=oe.BED_M,p=oe.KM_STEP_M,d=Bm({mpu:r,windDeg:i.windDeg,cellM:ve.cellMeters(a,r),seed:i.seed,noise:o});break;default:{const m=zm(n,i,o);s=m.heightAt,f=m.anchors;break}}const _=Hm(e),g=_===null?s:(m,x)=>s(m,x)-_(m,x);return g.metersPerUnit=r,{heightAt:g,N:a,smooth:c,waterLevel:l,anchors:f,classify:h,metersPerUnit:r,datumM:u,kmStepM:p,ripple:d}}const Vm=.2,Wm=6,Yd=["山顶","盆地","陡崖","鞍部","山脊","山谷"],Kd={山顶:1,陡崖:.9,盆地:.85,鞍部:.8,山脊:.7,山谷:.7},Xm=.14,jm=.12,Gu=60,qm=6,Vu=45,$m=.09;function Ym(n,t,e){let i=Float32Array.from(n);for(let o=0;o<e;o++){const r=new Float32Array(t*t);for(let s=0;s<t;s++){const a=s>0?s-1:0,c=s<t-1?s+1:t-1;for(let l=0;l<t;l++){const f=l>0?l-1:0,h=l<t-1?l+1:t-1;r[s*t+l]=(i[a*t+f]+2*i[a*t+l]+i[a*t+h]+2*i[s*t+f]+4*i[s*t+l]+2*i[s*t+h]+i[c*t+f]+2*i[c*t+l]+i[c*t+h])/16}}i=r}return i}function Zd(n){const t=n.N,e=n.cellM,i=2/(t-1),o=Math.max(1,n.max-n.min),r=Ym(n.data,t,2),s=E=>E<0?0:E>t-1?t-1:E,a=(E,y)=>r[s(y)*t+s(E)],c=(E,y)=>{const M=s(E),S=s(y);let R=Math.floor(M),I=Math.floor(S);R>t-2&&(R=t-2),I>t-2&&(I=t-2);const F=M-R,U=S-I,k=I*t+R,G=k+t,N=r[k]+(r[k+1]-r[k])*F,O=r[G]+(r[G+1]-r[G])*F;return N+(O-N)*U},l=Math.max(4,Math.round(.1/i)),f=Math.max(3,Math.round(.12/i)),h=Math.max(6,Math.round(.22/i)),u=l+1,p=Math.max(30,.12*o),d=Math.max(15,.05*o),_=Math.max(2,.005*o),g=2*d/(l*e*(l*e)),m=(E,y)=>[-1+E*i,-1+y*i];function x(E,y){const M=a(E,y),S=(a(E+1,y)-2*M+a(E-1,y))/(e*e),R=(a(E,y+1)-2*M+a(E,y-1))/(e*e),I=(a(E+1,y+1)-a(E+1,y-1)-a(E-1,y+1)+a(E-1,y-1))/(4*e*e),F=Math.sqrt(Math.max(0,(S-R)*(S-R)+4*I*I)),U=(S+R-F)/2,k=(S+R+F)/2;let G,N;Math.abs(I)>1e-12?(G=U-R,N=I):S<=R?(G=1,N=0):(G=0,N=1);const O=Math.hypot(G,N)||1;G/=O,N/=O;const K=-N,it=G;let J=0,at=0,z=0,q=0,Z=-1/0,H=-1/0,nt=!0,ct=!0,vt=!0,Ot=!0;for(let xt=1;xt<=l;xt++){const Nt=c(E+G*xt,y+N*xt),B=c(E-G*xt,y-N*xt),Zt=c(E+K*xt,y+it*xt),et=c(E-K*xt,y-it*xt);(M-Nt<-_||M-B<-_)&&(nt=!1),(Zt-M<-_||et-M<-_)&&(ct=!1),Zt-M<-_&&(vt=!1),et-M<-_&&(Ot=!1),M-Nt>J&&(J=M-Nt),M-B>at&&(at=M-B),Zt-M>z&&(z=Zt-M),et-M>q&&(q=et-M),Nt-M>Z&&(Z=Nt-M),B-M>H&&(H=B-M)}return{h:M,l1:U,l2:k,crest:nt,trough:ct,upA2:vt,upB2:Ot,dropA:J,dropB:at,riseA:z,riseB:q,riseA1:Z,riseB1:H}}function b(E,y){const M=a(E,y);let S=!0,R=!0;for(let I=-1;I<=1;I++)for(let F=-1;F<=1;F++){if(!F&&!I)continue;const U=a(E+F,y+I);U>=M&&(S=!1),U<=M&&(R=!1)}return{h:M,isMax:S,isMin:R}}function v(E,y,M,S,R){for(let I=-M;I<=M;I++)for(let F=-M;F<=M;F++){if(!F&&!I||F*F+I*I>M*M)continue;const U=a(E+F,y+I);if(R?U>S:U<S)return!1}return!0}function w(E,y,M){let S=0;for(let R=0;R<16;R++){const I=R*Xe/16;S+=c(E+M*Math.cos(I),y+M*Math.sin(I))}return S/16}function T(E,y,M,S){let R=1/0;for(let I=0;I<16;I++){const F=I*Xe/16,U=Math.cos(F),k=Math.sin(F);let G=-1/0;for(let N=1;N<=M;N++){const O=c(E+U*N,y+k*N)-S;O>G&&(G=O)}G<R&&(R=G)}return R}function A(E,y){const M=Math.max(4,Math.round($m/i)),S=(K,it)=>n.data[s(it)*t+s(K)],R=(S(E+1,y)-S(E-1,y))/(2*e),I=(S(E,y+1)-S(E,y-1))/(2*e),F=Math.hypot(R,I);if(!(F>0))return!1;const U=R/F,k=I/F,G=K=>n.slopeDeg(s(Math.round(E+U*K)),s(Math.round(y+k*K))),N=(G(M)+G(M*1.5))/2,O=(G(-M)+G(-M*1.5))/2;return N<=Vu&&O<=Vu}return{N:t,cell:e,step:i,relief:o,at:a,atF:c,K:l,R1:f,RP:h,MARGIN:u,P:p,D:d,TOL:_,LAMBDA_MIN:g,world:m,profile:x,extremum:b,dominant:v,ringMean:w,closedRise:T,cliffBanded:A}}function Km(n){const t=Zd(n),{N:e,MARGIN:i,P:o,D:r,LAMBDA_MIN:s,at:a}=t,c=[],l=[],f=[],h=[],u=[],p=[];for(let d=i;d<e-i;d++)for(let _=i;_<e-i;_++){const g=t.extremum(_,d);if(g.isMax&&t.dominant(_,d,t.R1,g.h,!0)){const A=g.h-t.ringMean(_,d,t.RP);A>=o&&c.push({i:_,j:d,h:g.h,s:A})}if(g.isMin&&t.dominant(_,d,t.R1,g.h,!1)){const A=t.ringMean(_,d,t.RP)-g.h;A>=o&&t.closedRise(_,d,t.RP,g.h)>=r/2&&l.push({i:_,j:d,h:g.h,s:A})}if(n.slopeDeg(_,d)>=Gu){let A=0;for(let E=-4;E<=4;E++)for(let y=-4;y<=4;y++)n.slopeDeg(_+y,d+E)>=Gu&&A++;A>=qm&&t.cliffBanded(_,d)&&p.push({i:_,j:d,h:a(_,d),s:A})}const m=g.h,x=(a(_+1,d)-2*m+a(_-1,d))/(t.cell*t.cell),b=(a(_,d+1)-2*m+a(_,d-1))/(t.cell*t.cell),v=(a(_+1,d+1)-a(_+1,d-1)-a(_-1,d+1)+a(_-1,d-1))/(4*t.cell*t.cell),w=Math.sqrt(Math.max(0,(x-b)*(x-b)+4*v*v));if(Math.max(Math.abs((x+b-w)/2),Math.abs((x+b+w)/2))<s)continue;const T=t.profile(_,d);if(T.crest&&T.trough){const A=Math.min(T.dropA,T.dropB,T.riseA,T.riseB);A>=r&&u.push({i:_,j:d,h:m,s:A})}if(T.crest){const A=Math.min(T.dropA,T.dropB);A>=r&&(T.upA2||T.upB2)&&m-t.ringMean(_,d,t.RP)>=r&&f.push({i:_,j:d,h:m,s:A})}if(T.trough){const A=Math.min(T.riseA,T.riseB);A>=r&&Math.min(T.riseA1,T.riseB1)<r&&h.push({i:_,j:d,h:m,s:A})}}return{f:t,cands:{山顶:c,盆地:l,陡崖:p,鞍部:u,山脊:f,山谷:h}}}function Zm(n,t,e){const i=[];for(const o of Yd){if(i.length>=e)break;const s=(t[o]||[]).slice().sort((f,h)=>h.s-f.s).find(f=>{const[h,u]=n.world(f.i,f.j);return!i.some(p=>Math.hypot(p.x-h,p.y-u)<Vm)});if(!s)continue;const[a,c]=n.world(s.i,s.j),l=o==="陡崖"?Math.min(1,s.s/40):Math.min(1,s.s/n.relief);i.push({x:a,y:c,kind:o,score:s.s,rank:.6*l+.4*Kd[o]})}return i}function Jm(n,t){const e=Zd(n),i=Math.max(3,Math.round(Xm/e.step)),o=[];for(const s of t){const a=Math.round((s.x+ve.HALF)/e.step),c=Math.round((s.y+ve.HALF)/e.step),l=(u,p)=>{const[d,_]=e.world(u,p);return o.some(g=>Math.hypot(g.x-d,g.y-_)<jm)};let f=null;for(let u=-i;u<=i;u++)for(let p=-i;p<=i;p++){if(p*p+u*u>i*i)continue;const d=a+p,_=c+u;if(d<1||_<1||d>e.N-2||_>e.N-2||l(d,_))continue;let g=-1/0;if(s.kind==="山顶")e.extremum(d,_).isMax&&(g=e.at(d,_));else if(s.kind==="盆地")e.extremum(d,_).isMin&&(g=-e.at(d,_));else if(s.kind==="陡崖")g=n.slopeDeg(d,_);else{const m=e.profile(d,_);s.kind==="山脊"&&m.crest?g=Math.min(m.dropA,m.dropB):s.kind==="山谷"&&m.trough?g=Math.min(m.riseA,m.riseB):s.kind==="鞍部"&&m.crest&&m.trough&&(g=Math.min(m.dropA,m.dropB,m.riseA,m.riseB))}g>-1/0&&(!f||g>f.s)&&(f={i:d,j:_,s:g})}const h=f?e.world(f.i,f.j):[s.x,s.y];o.push({x:h[0],y:h[1],kind:s.kind,score:f?f.s:0,rank:.6+.4*(Kd[s.kind]||.5)})}const r=new Map;for(const s of o){const a=r.get(s.kind);(!a||s.score>a.score)&&r.set(s.kind,s)}return Yd.filter(s=>r.has(s)).map(s=>r.get(s))}function Qm(n,{max:t=Wm}={}){const{f:e,cands:i}=Km(n);return Zm(e,i,t)}function t0(n,t,e){if(!t)return[];let i;return e&&e.anchors&&e.anchors.length?i=Jm(t,e.anchors):n==="dune"?i=[]:i=Qm(t),i.map(o=>({x:o.x,y:o.y,kind:o.kind,rank:o.rank,text:`${o.kind} ${Math.round(t.sample(o.x,o.y))} m`}))}function e0(n){const t=new Float32Array(n),e=new Int32Array(n);let i=0;return{get size(){return i},push(o,r){let s=i++;for(;s>0;){const a=s-1>>1;if(t[a]<=r)break;t[s]=t[a],e[s]=e[a],s=a}t[s]=r,e[s]=o},pop(){const o=e[0],r=t[--i],s=e[i];let a=0;for(;;){let c=2*a+1;if(c>=i||(c+1<i&&t[c+1]<t[c]&&c++,t[c]>=r))break;t[a]=t[c],e[a]=e[c],a=c}return t[a]=r,e[a]=s,o}}}function Jd(n,t=1e-4){const e=n.N,i=n.data,o=e*e,r=new Float32Array(o),s=new Uint8Array(o),a=e0(o);for(let c=0;c<e;c++)for(let l=0;l<e;l++){if(l!==0&&c!==0&&l!==e-1&&c!==e-1)continue;const f=c*e+l;r[f]=i[f],s[f]=1,a.push(f,i[f])}for(;a.size>0;){const c=a.pop(),l=r[c]+t,f=c%e,h=c/e|0;for(let u=-1;u<=1;u++)for(let p=-1;p<=1;p++){if(!p&&!u)continue;const d=f+p,_=h+u;if(d<0||_<0||d>=e||_>=e)continue;const g=_*e+d;s[g]||(s[g]=1,r[g]=i[g]>l?i[g]:l,a.push(g,r[g]))}}return r}function n0(n){return ha({N:n.N,cellM:n.cellM,data:Jd(n)})}function i0(n,{threshold:t=80,m:e=.5,n:i=1}={}){const o=n.N,r=o*o,s=n0(n),a=n.cellM*n.cellM,c=new Float32Array(r),l=new Float32Array(r),f=new Float32Array(r),h=new Uint8Array(r);for(let u=0;u<r;u++){c[u]=s.acc[u]*a;const p=s.dir[u];let d;if(p>=0){const g=u%o+Nn.dx[p],m=(u/o|0)+Nn.dy[p];d=(n.data[u]-n.data[m*o+g])/(n.cellM*Nn.stepFactor[p])}else d=Math.tan(n.slopeDeg(u%o,u/o|0)*je);l[u]=d;const _=s.acc[u]>=t;h[u]=_?1:0,f[u]=_&&d>0?Math.pow(c[u],e)*Math.pow(d,i):0}return{A:c,S:l,omega:f,channel:h,dir:s.dir,acc:s.acc}}const o0={kStep:1.5,A_REF:1e5,S_REF:.1,maxDrop:8,m:.5,n:1};function r0(n,t,e={}){const i={...o0,...e},o=n.N*n.N,r=new Float32Array(o);for(let s=0;s<o;s++){if(!t.channel[s]||!(t.S[s]>0))continue;const a=i.kStep*Math.pow(t.A[s]/i.A_REF,i.m)*Math.pow(t.S[s]/i.S_REF,i.n);r[s]=Math.min(i.maxDrop,a)}return r}const s0=250,a0=.02;function l0(n,t,e){let i=0;for(let o=0;o<n.length;o++){const r=Math.min(e,n[o]+t[o]),s=r-n[o];n[o]=r,s>i&&(i=s)}return i}const El=[{id:"zhejiang_hill",i18nKey:"scenario.zhejiang",landformId:"terrace",seed:202601,defaultRain:85,stormDurationSec:25,budget:100,village:{count:12,zone:"footslope"},goalDamageMaxPct:15,debris:!1,conclusionKey:"result.conclusion.zhejiang"},{id:"southwest_gorge",i18nKey:"scenario.southwest",landformId:"alpine",seed:202602,defaultRain:90,stormDurationSec:25,budget:120,village:{count:14,zone:"fan"},goalDamageMaxPct:15,debris:!0,conclusionKey:"result.conclusion.southwest"},{id:"free_sandbox",i18nKey:"scenario.free",landformId:"alpine",seed:202603,defaultRain:50,stormDurationSec:25,budget:1/0,village:{count:10,zone:"footslope"},goalDamageMaxPct:null,debris:!0,free:!0,conclusionKey:"result.conclusion.free"}],gi={alpine:{seed:202602,defaultVE:1.45},karst:{seed:202604,defaultVE:1.8},volcano:{seed:202606,defaultVE:1.6},coast:{seed:41,defaultVE:2},plain:{seed:53,defaultVE:2.8},terrace:{seed:202601,defaultVE:3.2},dune:{seed:71,defaultVE:2.2}},c0={"part-mixed":2,"part-peak":1.8,"part-ridge":1.8,"part-valley":1.8,"part-saddle":1.7,"part-cliff":1.6,"part-basin":1.8},u0={"part-mixed":"part.mixed","part-peak":"part.peak","part-ridge":"part.ridge","part-valley":"part.valley","part-saddle":"part.saddle","part-cliff":"part.cliff","part-basin":"part.basin"},da=mm.map(n=>({id:n.id,key:u0[n.id]||n.id,seed:n.seed,order:n.order,defaultVE:c0[n.id]||1.8})),h0=gm.map((n,t)=>({id:n.id,key:["dune.barchan","dune.transverse","dune.longitudinal"][t]||n.id}));function fa(n){const t=gi[n];if(t)return t.defaultVE;const e=da.find(i=>i.id===n);return e?e.defaultVE:1}const Qd=[{id:"alpine",key:"landform.alpine",seed:gi.alpine.seed},{id:"karst",key:"landform.karst",seed:gi.karst.seed},{id:"volcano",key:"landform.volcano",seed:gi.volcano.seed},{id:"coast",key:"landform.coast",seed:gi.coast.seed},{id:"plain",key:"landform.plain",seed:gi.plain.seed},{id:"terrace",key:"landform.terrace",seed:gi.terrace.seed},{id:"dune",key:"landform.dune",seed:gi.dune.seed}],Wu=10,d0=100;function pa(n){return El.find(t=>t.id===n)||El[0]}function f0(n,t=!0){let e=Math.max(1,Math.floor(Number(n)||1));if(!t)return e;for(let i=0;i<200;i++){if(qd(e).side===null)return e;e++}return e}function p0(n){return!!da.find(t=>t.id===n)}function m0(n,t,e){if(e!=null&&Number.isFinite(Number(e)))return Number(e);const i=da.find(o=>o.id===t);if(i)return i.seed;if(n.free&&t){const o=Qd.find(r=>r.id===t);if(o)return o.seed}return n.seed}function tf(n,t,e,i={}){let r=t||n.landformId,s=m0(n,r,e);r==="volcano"&&(s=f0(s,i.forbidSidePeak!==!1));const a=Gm(r,{seed:s,duneKind:i.duneKind,windDeg:i.windDeg}),c=fm({heightAt:a.heightAt,N:a.N,smooth:a.smooth});return{grid:c,landformId:r,seed:s,built:{N:a.N,smooth:a.smooth,waterLevel:a.waterLevel,anchors:a.anchors||[],classify:a.classify||null,metersPerUnit:a.metersPerUnit||c.metersPerUnit,datumM:a.datumM||0,kmStepM:a.kmStepM||1e3,ripple:a.ripple||null}}}function g0(n,t){const e=n.N,i=e*e,o=new Float32Array(i);for(let d=0;d<e;d++)for(let _=0;_<e;_++)o[d*e+_]=n.slopeDeg(_,d);const r=t.zone==="fan",s=r?15:6,a=r?15:10,c=n.min+(r?10:.2*(n.max-n.min)),l=[];for(let d=2;d<e-2;d++)for(let _=2;_<e-2;_++){const g=d*e+_;if(!(o[g]>s||n.data[g]>c)){if(!r){let m=0;for(let x=-2;x<=2;x++)for(let b=-2;b<=2;b++)o[(d+x)*e+(_+b)]>=25&&m++;if(m<4)continue}l.push(g)}}l.sort((d,_)=>n.data[d]-n.data[_]||d-_);const f=l.length?l[0]:Math.floor(i/2),h=new Set([f]),u=[f],p=[];for(;u.length&&p.length<t.count;){const d=u.shift();p.push(d);const _=d%e,g=d/e|0;for(const[m,x]of[[1,0],[-1,0],[0,1],[0,-1]]){const b=_+m,v=g+x;if(b<0||v<0||b>=e||v>=e)continue;const w=v*e+b;h.has(w)||o[w]>=a||(h.add(w),u.push(w))}}if(p.length<t.count){const d=f%e,_=f/e|0,g=[];for(let m=1;m<e-1;m++)for(let x=1;x<e-1;x++){const b=m*e+x;h.has(b)||o[b]>=a||g.push({k:b,d:Math.hypot(x-d,m-_)})}g.sort((m,x)=>m.d-x.d||m.k-x.k);for(const m of g){if(p.length>=t.count)break;h.add(m.k),p.push(m.k)}}return p.map(d=>{const _=d%e,g=d/e|0,[m,x]=n.toWorld(_,g);return{k:d,i:_,j:g,x:m,y:x,evacuated:!1,damaged:!1}})}const Ra=Math.PI/180,_0={sand:28,loam:32,clay:20};function Ur(n){return _0[n]??32}const Io={cPrime:5,gamma:19,gammaW:9.8,crMax:15,rainMax:100},v0=2,ef=1.3,M0=60;function Zs(n){const t=Number(n);return Number.isFinite(t)?Io.crMax*Math.min(1,Math.max(0,t)):0}function Cr(n){const t=Number(n);return!Number.isFinite(t)||t<=0?0:Math.min(1,t/Io.rainMax)}function $r(n,t={}){const e={rain:0,z:2,phiDeg:32,slopeGain:1,...t},i=e.cPrime==null?Io.cPrime:Number(e.cPrime),o=e.gamma==null?Io.gamma:Number(e.gamma),r=e.gammaW==null?Io.gammaW:Number(e.gammaW),s=e.cr==null?0:Number(e.cr),a=Math.max(.01,Number(e.z)||2),c=Math.max(0,Number(e.slopeGain)||1),l=Cr(e.rain),f=l*r*a,h=Math.tan((Number(e.phiDeg)||0)*Ra),u=n.N,p=u*u,d=n.cellM*n.cellM,_=new Float32Array(p),g=new Float32Array(p),m=new Uint8Array(p),x=new Uint8Array(p);let b=0,v=0,w=1/0,T=0,A=0;for(let E=0;E<u;E++)for(let y=0;y<u;y++){const M=E*u+y,S=n.slopeDeg(y,E),R=Math.atan(Math.tan(S*Ra)*c),I=R/Ra;if(g[M]=I,I>=M0&&(x[M]=1,v++),I<v0){_[M]=99;continue}const F=Math.cos(R),U=Math.sin(R),k=i+s+(o*a*F*F-f)*h,G=o*a*U*F,N=k/G;_[M]=N,N<1&&(m[M]=1,b++),N<w&&(w=N),T+=N,A++}return{fos:_,beta:g,slide:m,slideCount:b,slideAreaM2:b*d,collapse:x,collapseCount:v,collapseAreaM2:v*d,minFoS:A?w:99,meanFoS:A?T/A:99,m:l,u:f,cr:s,phiDeg:Number(e.phiDeg)||0,tanPhi:h}}const Pa=Math.PI/180,pn={PHI_DEG:32,WET_FACTOR:.6,GAMMA:Io.gamma,COLLAPSE_DEG:60,REPOSE_DEG:35,RATE:.03,COLLAPSE_RATE:.12,DT:1,REG_MIN:.05,MIN_DELTA_M:.02,ZONE_EPS_M:.01},x0=[1,1,0,-1,-1,-1,0,1],y0=[0,1,1,1,0,-1,-1,-1];function b0(n,{reg:t=2,m:e=0}={}){const i=n.N,o=i*i,r=Math.max(pn.REG_MIN,Number(t)||0),s=Math.min(1,Math.max(0,Number(e)||0));return{N:i,cellM:n.cellM,h:Float32Array.from(n.data),h0:Float32Array.from(n.data),reg:new Float32Array(o).fill(r),m:new Float32Array(o).fill(s),reg0:r,m0:s,steps:0,movedM3:0}}function S0(n,t={}){const e={cr:0,phiDeg:pn.PHI_DEG,gamma:pn.GAMMA,rate:pn.RATE,dt:pn.DT,gate:null,...t},{N:i,cellM:o,h:r,reg:s,m:a}=n,c=Math.tan(e.phiDeg*Pa),l=Math.tan(pn.COLLAPSE_DEG*Pa),f=Math.tan(pn.REPOSE_DEG*Pa),h=e.gate;let u=0,p=0;for(let d=0;d<i;d++)for(let _=0;_<i;_++){const g=d*i+_;if(h&&!h[g])continue;const m=s[g];if(!(m>pn.REG_MIN))continue;const x=r[g];let b=-1,v=0,w=1;for(let A=0;A<8;A++){const E=_+x0[A],y=d+y0[A];if(E<0||y<0||E>=i||y>=i)continue;const M=y*i+E,S=x-r[M];if(S<=0)continue;const R=A&1?Math.SQRT2:1,I=S/(R*o);I>v&&(v=I,b=M,w=R)}if(b<0)continue;let T;if(v>=l){const A=x-r[b]-f*w*o;if(!(A>0))continue;T=A/2*pn.COLLAPSE_RATE}else{const A=c*(1-pn.WET_FACTOR*a[g])+e.cr/(e.gamma*m);if(!(v>A))continue;T=e.rate*(v-A)*e.dt*o}T>=pn.MIN_DELTA_M&&(T>m&&(T=m),r[g]=x-T,r[b]+=T,s[g]=m-T,s[b]+=T,u+=T,p++)}return n.steps++,n.movedM3+=u*o*o,{moved:u,movedM3:u*o*o,activeCells:p}}function nf(n){const{cellM:t,h:e,h0:i}=n,o=t*t,r=pn.ZONE_EPS_M;let s=0,a=0,c=0,l=0,f=0,h=0,u=0,p=0;for(let d=0;d<e.length;d++){const _=e[d]-i[d];c+=i[d],l+=e[d],_<-r?(s-=_,f++,-_>u&&(u=-_)):_>r&&(a+=_,h++,_>p&&(p=_))}return{sourceVolumeM3:s*o,depositVolumeM3:a*o,volumeBeforeM3:c*o,volumeAfterM3:l*o,balanceError:Math.abs(l-c)/Math.max(Math.abs(c),1e-9),sourceCells:f,depositCells:h,maxCutM:u,maxFillM:p}}const Fs=Math.PI/180,w0=86400,of=1/(1e3*w0),Ki={slopeMinDeg:17,aCrCoef:1790,qCoef:.78,qDmExp:1.5,qTanExp:1.27,supplyLoDeg:25,supplyHiDeg:45},An={minCells:30,sourceThreshold:.1,rainMax:100,maxPaths:40};function E0(n){return n>0?Ki.aCrCoef*Math.pow(n,-1.84):1/0}function A0(n,t){return!(t>0)||!(n>0)?1/0:Ki.qCoef*Math.pow(n,Ki.qDmExp)/Math.pow(t,Ki.qTanExp)}function T0(n,t,e,i){return!(t>0)||!(e>0)||!(i>0)||!Number.isFinite(n)?1/0:n*e/(i*t)/of}function ma(n,{minCells:t=An.minCells}={}){const e=n.N,i=e*e,o=Jd(n),r=ha({N:e,cellM:n.cellM,data:o}),s=n.cellM*n.cellM,a=new Int32Array(i).fill(-1),c=new Float32Array(i),l=new Float32Array(i),f=new Uint8Array(i);for(let h=0;h<i;h++){c[h]=r.acc[h]*s;const u=r.dir[h];let p=0;if(u>=0){const d=h%e,g=((h/e|0)+Nn.dy[u])*e+d+Nn.dx[u];a[h]=g;const m=n.cellM*Nn.stepFactor[u],x=n.data[h]-n.data[g];p=x>0?x/m:(o[h]-o[g])/m}l[h]=p,f[h]=r.acc[h]>=t?1:0}return{N:e,next:a,acc:r.acc,dir:r.dir,A:c,S:l,channel:f,cellArea:s,minCells:t}}function Dc(n){const t=n.N;let e=0;for(let i=0;i<t;i++)for(let o=0;o<t;o++){const r=n.slopeDeg(o,i);r>=Ki.supplyLoDeg&&r<=Ki.supplyHiDeg&&e++}return e*n.cellM*n.cellM}function Lc(n,t={}){const{rain:e=0,dM:i=.05,C:o=.5,W:r=31.25,sourceOK:s=!1,sourceRain:a=0}=t,c=n.A.length,l=new Uint8Array(c),f=new Uint8Array(c),h=new Uint8Array(c),u=new Uint8Array(c),p=new Uint8Array(c),d=new Float32Array(c),_=Math.tan(Ki.slopeMinDeg*Fs),g={channel:0,slope:0,area:0,hydro:0,start:0};let m=1/0,x=1/0,b=-1,v=-1,w=-1;for(let E=0;E<c;E++){if(!n.channel[E])continue;g.channel++;const y=n.A[E],M=n.S[E],S=M>=_,R=y>=E0(M),I=T0(A0(i,M),y,r,o),F=e>=I;d[E]=I,h[E]=S?1:0,u[E]=R?1:0,p[E]=F?1:0,S&&g.slope++,R&&g.area++,F&&g.hydro++;const U=(S?1:0)+(R?1:0)+(F?1:0)+(s?1:0);if(l[E]=U,U===4&&(f[E]=1,g.start++),S&&R){y>w&&(w=y,v=E),I<x&&(x=I,b=E);const k=Math.max(I,a);k<m&&(m=k)}}const T=v>=0?{cell:v,A:w,thetaDeg:Math.atan(n.S[v])/Fs,iMin:d[v]}:null,A={rain:m,cell:b,A:b>=0?n.A[b]:0,thetaDeg:b>=0?Math.atan(n.S[b])/Fs:0};return{k:l,start:f,slopeOK:h,areaOK:u,hydroOK:p,iMin:d,counts:g,sourceOK:!!s,first:A,biggest:T}}function C0(n,t,e,{maxPaths:i=An.maxPaths}={}){const o=n.N,r=o*o,s=new Uint8Array(r);for(let h=0;h<r;h++){if(!e[h])continue;const u=t.next[h];u>=0&&e[u]&&s[u]++}const a=[];for(let h=0;h<r;h++)e[h]&&s[h]===0&&a.push(h);a.sort((h,u)=>t.A[u]-t.A[h]||h-u);const c=new Uint8Array(r),l=2/(o-1),f=[];for(const h of a){if(f.length>=i)break;const u=[],p=[];let d=h,_=0;for(;d>=0&&!c[d]&&_++<r;)c[d]=1,u.push(d),p.push([-1+d%o*l,-1+(d/o|0)*l]),d=t.next[d];u.length>=2&&f.push({head:h,cells:u,points:p})}return f}const fe={manningN:.05,shields:.047,rho:2e3,rhoS:2650,g:9.8,sMin:.002,depositSlopeDeg:8,erodeRate:11e-6,maxCutStepM:.25,maxCutM:16,fanFraction:.25,fanNominalM:3,fanRMin:2,fanRMax:16,fanClimbM:12,fanMaxM:30,dt:60};function Rr(n,t,e){return!(t>0)||!(e>0)?0:e*n*of*t}function Al(n,t,e,i=fe.manningN){return!(n>0)||!(t>0)||!(e>0)||!(i>0)?0:Math.pow(i*n/(e*Math.sqrt(t)),3/5)}function R0(n,t,e=fe.manningN){return!(n>0)||!(t>0)||!(e>0)?0:Math.pow(n,2/3)*Math.sqrt(t)/e}function rf(n,t,e=fe.rho,i=fe.g){return!(n>0)||!(t>0)?0:e*i*n*t}function Tl(n,t=fe.shields,e=fe.rhoS,i=fe.rho,o=fe.g){const r=Number(n);return r>0?t*(e-i)*o*r:1/0}function P0(n,t){const e=t*t;if(!(e>0)||!(n>0))return fe.fanRMin;const i=Math.sqrt(n/(Math.PI*e*fe.fanNominalM));return Math.min(fe.fanRMax,Math.max(fe.fanRMin,i))}function D0(n,t,e){const{N:i,cellM:o}=n,r=i*i,s=Math.tan(fe.depositSlopeDeg*Fs),a=new Int32Array(r).fill(-1),c=(e||[]).map(f=>({head:f.head,cells:f.cells,points:f.points,front:0,pool:0,fanM3:0,apex:-1,down:-1,step:new Float32Array(f.cells.length)}));c.forEach((f,h)=>{for(const u of f.cells)a[u]=h});const l=new Uint8Array(r);return c.forEach(f=>{const h=f.cells.length;for(let d=0;d<h;d++){const _=t.dir[f.cells[d]];f.step[d]=_>=0?Nn.stepFactor[_]:1}let u=h;for(;u>0&&t.S[f.cells[u-1]]<s;)u--;u<h?f.apex=u:t.next[f.cells[h-1]]<0?f.apex=h-1:f.down=a[t.next[f.cells[h-1]]];const p=f.apex>=0?f.apex:h;for(let d=0;d<p;d++)l[f.cells[d]]=1}),{N:i,cellM:o,h:Float32Array.from(n.data),h0:Float32Array.from(n.data),paths:c,erodeZone:l,A:t.A,next:t.next,steps:0,erodedM3:0,depositedM3:0}}function Xu(n,t,e){const{h:i,cellM:o}=n,r=t.cells.length,s=t.cells[e];let a=-1,c=t.step[e];if(e<r-1?a=t.cells[e+1]:n.next[s]>=0&&(a=n.next[s]),a<0)return r>=2?Math.max((i[t.cells[r-2]]-i[s])/(o*t.step[r-2]),fe.sMin):fe.sMin;const l=(i[s]-i[a])/(o*c);return l>fe.sMin?l:fe.sMin}function L0(n,t,e){const{N:i,cellM:o,h:r,h0:s,erodeZone:a}=n,c=t.cells[t.apex];t.fanM3+=e;const l=P0(t.fanM3,o),f=Math.ceil(l),h=c%i,u=c/i|0,p=s[c]+fe.fanClimbM,d=[],_=[];let g=0;for(let b=-f;b<=f;b++)for(let v=-f;v<=f;v++){const w=h+v,T=u+b;if(w<0||T<0||w>=i||T>=i)continue;const A=Math.hypot(v,b);if(A>=l)continue;const E=T*i+w;if(s[E]>p||a[E]||r[E]-s[E]>=fe.fanMaxM)continue;const y=1-A/l*(A/l);d.push(E),_.push(y),g+=y}if(!(g>0))return 0;const m=o*o;let x=0;for(let b=0;b<d.length;b++){const v=d[b];let w=e*_[b]/(g*m);const T=fe.fanMaxM-(r[v]-s[v]);w>T&&(w=T),w>0&&(r[v]+=w,x+=w)}return x*m}function I0(n,t={}){const e={rain:0,C:.5,W:31.25,dM:.05,dt:fe.dt,...t},{cellM:i,h:o,h0:r,paths:s,A:a}=n,c=i*i,l=Tl(e.dM);let f=0,h=0,u=!0;for(const d of s){const _=d.cells.length;if(d.front<_){const v=Math.min(_-1,Math.floor(d.front)),w=d.cells[v],T=Xu(n,d,v),A=Al(Rr(e.rain,a[w],e.C),T,e.W);d.front=Math.min(_,d.front+R0(A,T)*e.dt/(i*d.step[v]))}d.front<_&&(u=!1);const g=Math.floor(d.front),m=d.apex>=0?d.apex:_;let x=0;for(let v=0;v<g&&v<m;v++){const w=d.cells[v],T=r[w]-o[w];if(T>=fe.maxCutM)continue;const A=Xu(n,d,v),E=Al(Rr(e.rain,a[w],e.C),A,e.W),y=rf(E,A);if(!(y>l))continue;let M=fe.erodeRate*(y-l)*e.dt;M>fe.maxCutStepM&&(M=fe.maxCutStepM),T+M>fe.maxCutM&&(M=fe.maxCutM-T),M>0&&(o[w]=r[w]-(T+M),x+=M,h++)}const b=x*c;d.pool+=b,f+=b,d.down>=0&&d.front>=_&&d.pool>0&&(s[d.down].pool+=d.pool,d.pool=0)}let p=0;for(const d of s){if(d.apex<0||d.front<d.apex+1||!(d.pool>0))continue;const _=L0(n,d,d.pool*fe.fanFraction);d.pool-=_,p+=_}return n.steps++,n.erodedM3+=f,n.depositedM3+=p,{erodedM3:f,depositedM3:p,active:h,arrived:u}}function sf(n){const{h:t,h0:e,cellM:i,paths:o}=n,r=i*i;let s=0,a=0,c=0,l=0,f=0,h=0;for(let g=0;g<t.length;g++){const m=t[g]-e[g];m<-1e-4?(s-=m,f++,-m>c&&(c=-m)):m>1e-4&&(a+=m,h++,m>l&&(l=m))}let u=0,p=0,d=0,_=!0;for(const g of o)u+=g.pool,p+=Math.min(g.cells.length,g.front),d+=g.cells.length,g.front<g.cells.length&&(_=!1);return{erodedM3:s*r,depositedM3:a*r,poolM3:u,maxCutM:c,maxFillM:l,cutCells:f,fillCells:h,progress:d?p/d:0,arrived:_,steps:n.steps}}const af=6.5,N0=5.5,U0=9.8,F0=5,Cl=.5,lf=.9,Js=.3,Rl=100,O0=Math.PI/180,Pr=(n,t,e)=>n<t?t:n>e?e:n;function k0(n){const t=n.N,e=n.cellM,i=n.data,o=new Float32Array(t*t),r=new Float32Array(t*t);for(let s=0;s<t;s++){const a=s>0?s-1:0,c=s<t-1?s+1:t-1;for(let l=0;l<t;l++){const f=l>0?l-1:0,h=l<t-1?l+1:t-1,u=s*t+l;o[u]=(i[s*t+h]-i[s*t+f])/((h-f)*e),r[u]=(i[c*t+l]-i[a*t+l])/((c-a)*e)}}return{gx:o,gy:r}}function B0(n,t,e){const i=k0(n),o=(Number(t)||0)*O0,r=Math.cos(o),s=Math.sin(o),a=i.gx.length,c=new Float32Array(a);for(let l=0;l<a;l++){const f=i.gx[l],h=i.gy[l],u=(f*r+h*s)/Math.sqrt(1+f*f+h*h);c[l]=Pr(u+.5,0,1)}return c}function z0(n){const t=n.data,e=new Float32Array(t.length);for(let i=0;i<t.length;i++)e[i]=Pr((t[i]-n.min)/1e3,0,lf);return e}function H0(n,t){return Js+(1+Cl*n-Js)*t}function G0(n,t){const e=n.data,i=new Float32Array(e.length);for(let o=0;o<e.length;o++){const r=(U0-N0)*(n.max-e[o])/1e3;i[o]=(1-t[o])*Math.min(F0,r>0?r:0)}return i}function V0(n,t,e){const i=Pr(Number(e)||0,0,Rl)/Rl;return Pr((t-.8)/.2,0,1)*((1+Cl*n-Js)/(1+Cl*lf-Js))*i}function W0(n,{t0:t,rain:e,windDirDeg:i}){const o=B0(n,i),r=z0(n),s=new Float32Array(o.length);for(let u=0;u<o.length;u++)s[u]=H0(r[u],o[u]);const a=G0(n,o),c=new Float32Array(o.length),l=new Float32Array(o.length),f=new Float32Array(o.length),h=Pr(Number(e)||0,0,Rl);for(let u=0;u<o.length;u++)c[u]=t-af*n.data[u]/1e3+a[u],l[u]=h*s[u],f[u]=V0(r[u],o[u],h);return{w:o,lift:r,mult:s,delta:a,temp:c,precip:l,cloud:f}}function X0(n,t){const e=n.data,i=e.length;let o=0,r=0,s=0,a=0,c=0,l=0,f=0,h=0,u=1/0,p=-1/0;for(let d=0;d<i;d++){const _=t.w[d];_>=1?(o++,a+=t.precip[d]):_<=0?(r++,c+=t.precip[d]):s++,t.delta[d]>l&&(l=t.delta[d]),e[d]>e[f]&&(f=d),e[d]<e[h]&&(h=d);const g=t.temp[d];g<u&&(u=g),g>p&&(p=g)}return{windward:o,leeward:r,transition:s,meanPrecipWindward:o?a/o:0,meanPrecipLeeward:r?c/r:0,maxDelta:l,summitH:e[f],summitT:t.temp[f],lowestH:e[h],lowestT:t.temp[h],tempMin:u,tempMax:p}}function j0(n,t){return t-af*n.max/1e3}const Ic={raise:{key:"brush.raise",gain:18},lower:{key:"brush.lower",gain:-18},smooth:{key:"brush.smooth",gain:0},trench:{key:"brush.trench",gain:-26}},Pl=[3,6,10],q0=42;function Nc(n){return!!Ic[n]}function cf(n,t){const e=Math.max(0,Math.min(Pl.length-1,Number(t)||0));return Math.max(2,Math.round(Pl[e]*n/129))}function uf(n){return new Float32Array(n*n)}function Uc(n){const t=n*n;return{target:new Float32Array(t),shown:new Float32Array(t),maxStep:0,animating:!1}}function $0(n,t,e,i,o,r){const s=Ic[i];if(!s)return!1;const a=o%e,c=o/e|0,l=Math.max(1,r|0),f=l*l;if(i==="smooth"){const u=2*l+1,p=new Float32Array(u*u);for(let d=-l;d<=l;d++)for(let _=-l;_<=l;_++){const g=a+_,m=c+d;if(g<0||m<0||g>=e||m>=e)continue;const x=m*e+g;p[(d+l)*u+(_+l)]=n[x]+t[x]}for(let d=-l;d<=l;d++)for(let _=-l;_<=l;_++){const g=_*_+d*d;if(g>f)continue;const m=a+_,x=c+d;if(m<0||x<0||m>=e||x>=e)continue;const b=x*e+m,v=Math.exp(-g/(f*.45));let w=0,T=0;for(let y=-1;y<=1;y++)for(let M=-1;M<=1;M++){const S=m+M,R=x+y;if(S<0||R<0||S>=e||R>=e)continue;const I=S-a,F=R-c,U=Math.abs(I)<=l&&Math.abs(F)<=l;w+=U?p[(F+l)*u+(I+l)]:n[R*e+S]+t[R*e+S],T++}const A=w/T,E=n[b]+t[b];t[b]+=(A-E)*v*.85}return!0}const h=i==="trench"?.32:.5;for(let u=-l;u<=l;u++)for(let p=-l;p<=l;p++){const d=p*p+u*u;if(d>f)continue;const _=a+p,g=c+u;if(_<0||g<0||_>=e||g>=e)continue;const m=Math.exp(-d/(f*h));t[g*e+_]+=s.gain*m}return!0}function hf(n,t,e){const i=Float32Array.from(n.data);for(let o=0;o<i.length;o++)i[o]+=t[o],e&&(i[o]-=e[o]);return Vd({N:n.N,metersPerUnit:n.metersPerUnit,data:i})}function Y0(n,t,e={}){const i=i0(n,{threshold:e.threshold||80}),o=r0(n,i,e),r=l0(t.target,o,q0);return t.maxStep=Math.max(t.maxStep,r),t.animating=r>.01,{sp:i,drop:o,stepMax:r}}function K0(n,t){const{shown:e,target:i}=n,o=1-Math.exp(-t/s0);let r=0;for(let s=0;s<e.length;s++){const a=i[s],c=e[s];if(c===a)continue;const l=c+(a-c)*o,f=Math.abs(a-l);f>r&&(r=f),e[s]=l}return r<=a0*Math.max(.5,n.maxStep)?(e.set(i),n.animating=!1,{done:!0,remain:0}):{done:!1,remain:r}}const ti={forest:{cost:1,key:"brush.forest"},ditch:{cost:2,key:"brush.ditch"},wall:{cost:4,key:"brush.wall"},evacuate:{cost:3,key:"brush.evacuate"}},Z0=8,J0=4,Q0=2,tg=4,Yr=2;function eg(n){return Math.max(3,Math.round(n/36))}function df(n){return Math.max(1,Math.round(n/85))}function Fc(n){const t=n*n;return{N:n,veg:new Uint8Array(t),treeCenter:new Uint8Array(t),ditch:new Uint8Array(t),ditchSide:new Uint8Array(t),wall:new Uint8Array(t),drained:new Uint8Array(t),wallCap:new Float32Array(t)}}function ng(n,t,e,i){const o=n.N,r=i*i;for(let s=-i;s<=i;s++)for(let a=-i;a<=i;a++){if(a*a+s*s>=r)continue;const l=t+a,f=e+s;if(!(l<0||f<0||l>=o||f>=o)&&n.treeCenter[f*o+l])return!0}return!1}function ig(n,t,e,i){const o=n.N,r=i*i;for(let s=-i;s<=i;s++)for(let a=-i;a<=i;a++){if(a*a+s*s>r)continue;const c=t+a,l=e+s;c<0||l<0||c>=o||l>=o||(n.veg[l*o+c]=1)}}function og(n,t){const e=n.N,i=t%e,o=t/e|0;for(let r=-Yr;r<=Yr;r++)for(let s=-Yr;s<=Yr;s++){const a=i+s,c=o+r;a<0||c<0||a>=e||c>=e||(n.drained[c*e+a]=1)}}function Os(n,t,e){if(t==="forest"){const i=n.N,o=e%i,r=e/i|0;return ng(n,o,r,eg(i))?0:(n.treeCenter[e]=1,ig(n,o,r,df(i)),ti.forest.cost)}if(t==="ditch"){if(n.ditch[e])return 0;n.ditch[e]=1,n.ditchSide[e]=0;const i=n.N,o=e%i,r=e/i|0,s=[[o+1,r],[o-1,r],[o,r+1],[o,r-1]];for(const[a,c]of s){if(a<0||c<0||a>=i||c>=i)continue;const l=c*i+a;n.ditch[l]||(n.ditchSide[l]=1)}return og(n,e),ti.ditch.cost}return t==="wall"?n.wall[e]?0:(n.wall[e]=1,n.wallCap[e]=tg,ti.wall.cost):0}function rg(n,t){const e=Float32Array.from(n.data);for(let i=0;i<e.length;i++)t.ditch[i]?e[i]-=Z0:t.ditchSide[i]&&(e[i]-=J0),t.wall[i]&&(e[i]+=Q0);return Vd({N:n.N,metersPerUnit:n.metersPerUnit,data:e})}function ff(n,t,e={}){const i=Number(e.rain)||0,o=e.z==null?2:Number(e.z),r=e.phiDeg==null?Ur("loam"):Number(e.phiDeg),s=e.vegFactor==null?1:Math.max(0,Math.min(1,Number(e.vegFactor))),a={z:o,phiDeg:r,slopeGain:1},c=Zs(s),l=$r(n,{...a,rain:i,cr:0}),f=$r(n,{...a,rain:i*.75,cr:0}),h=$r(n,{...a,rain:i,cr:c}),u=$r(n,{...a,rain:i*.75,cr:c}),p=t.veg.length,d=new Float32Array(p),_=new Uint8Array(p),g=new Uint8Array(p);let m=0,x=0,b=0;for(let w=0;w<p;w++){const T=t.veg[w]===1,A=t.drained[w]===1,E=T?A?u:h:A?f:l;d[w]=E.fos[w];const y=E.slide[w]||E.collapse[w]?1:0;_[w]=E.slide[w]?1:0,y&&m++,t.wall[w]?g[w]=0:g[w]=y,d[w]<99&&(x+=d[w],b++)}const v=n.cellM*n.cellM;return{bare:l,bareD:f,veg:h,vegD:u,fos:d,slide:_,gate:g,slideCount:m,slideAreaM2:m*v,meanFos:b?x/b:99}}function sg(n,t,e,i=20){const o=b0(n,{reg:i,m:Cr(e)}),r=Cr(e*.75);for(let s=0;s<o.m.length;s++)t.drained[s]&&(o.m[s]=r);return o}function ag(n,t){const e=n.N,i=new Int32Array(e*e).fill(-1),o=[1,1,0,-1,-1,-1,0,1],r=[0,1,1,1,0,-1,-1,-1];for(let s=0;s<i.length;s++){if(!t.wall[s])continue;const a=s%e,c=s/e|0;let l=-1,f=0;for(let h=0;h<8;h++){const u=a+o[h],p=c+r[h];if(u<0||p<0||u>=e||p>=e)continue;const d=p*e+u,_=n.data[s]-n.data[d];if(_<=0)continue;const g=_/((h&1?Math.SQRT2:1)*n.cellM);g>f&&(f=g,l=d)}i[s]=l}return i}function lg(n,t,e,i){for(let o=0;o<t.wall.length;o++){if(!t.wall[o]||t.wallCap[o]<=0)continue;const r=[o,e[o]];for(const s of r){if(s<0)continue;const a=n.h[s]-i[s];if(!(a>0))continue;const c=Math.min(a,t.wallCap[o]);if(n.h[s]-=c,n.reg[s]=Math.max(0,n.reg[s]-c),t.wallCap[o]-=c,t.wallCap[o]<=0)break}}}function No(n,t,e){if(!(t>0))return 0;const i=e===n.rain?n.physics:ff(n.workGrid,n.int,{rain:e,z:n.soilZ,phiDeg:Ur(n.soil),vegFactor:n.baseVeg});let o=0;const r=i.slide;for(let a=0;a<r.length;a++)r[a]&&o++;const s=n.workGrid.cellM*n.workGrid.cellM;return Math.min(1,o*s/t)}function pf(n,t,e,i){if(No(n,t,0)>=e)return 0;if(No(n,t,i)<e)return 1/0;let o=0,r=i;for(let s=0;s<8;s++){const a=(o+r)/2;No(n,t,a)>=e?r=a:o=a}return r}function cg(n){const t=n.workGrid,e=ma(t),i=Dc(t),o=No(n,i,n.rain),r=pf(n,i,An.sourceThreshold,An.rainMax),s=Lc(e,{rain:n.rain,dM:.05,C:.5,W:31.25,sourceOK:o>=An.sourceThreshold,sourceRain:r});n.flowInfo={fields:e,supply:i,ev:s,sourceAmount:o,sourceRain:r};let a=0;for(let c=0;c<e.channel.length;c++){if(!e.channel[c])continue;const l=Rr(n.rain,e.A[c],.5);l>a&&(a=l)}if(n.peakRunoff=a,s.counts.start>0){const c=C0(t,e,s.start);n.flow=D0(t,e,c)}}function ug(n,t,e){const i=I0(n,e),o=n.cellM*n.cellM;for(const r of n.paths)for(let s=0;s<r.cells.length;s++){const a=r.cells[s];if(!(!t.wall[a]||t.wallCap[a]<=0)&&r.front>s+.5){r.front=s+.5;const c=Rr(e.rain,n.A[a],e.C),l=Math.max(0,c*e.dt/o);t.wallCap[a]=Math.max(0,t.wallCap[a]-l);break}}return i}const hg=ti.evacuate.cost,dg=25,fg=32;function Oc(n,t){return g0(n,t).map((i,o)=>({id:o+1,origI:i.i,origJ:i.j,i:i.i,j:i.j,k:i.k,x:i.x,y:i.y,relocated:!1,evacuated:!1,damaged:!1,damageCause:"none",damageMetric:0,deposit:0,peakWaterDepth:0,minFos:1/0}))}function pg(n){return n.map(t=>({id:t.id,origI:t.origI,origJ:t.origJ,i:t.i,j:t.j,k:t.k,x:t.x,y:t.y,relocated:t.relocated,evacuated:t.evacuated,damaged:t.damaged,damageCause:t.damageCause,damageMetric:t.damageMetric,deposit:t.deposit,peakWaterDepth:t.peakWaterDepth,minFos:t.minFos}))}function mg(n,t){for(let e=0;e<n.length;e++){const i=t[e];i&&Object.assign(n[e],i)}}function mf(n){const t=n.workGrid||n.grid;if(n._siteCache&&n._siteCache.grid===t)return n._siteCache;const e=ma(t),i=t.N,o=i*i,r=new Int32Array(o).fill(99),s=[];for(let a=0;a<o;a++)e.channel[a]&&(r[a]=0,s.push(a));for(let a=0;a<s.length;a++){const c=s[a],l=r[c];if(l>=2)continue;const f=c%i,h=c/i|0,u=[[f+1,h],[f-1,h],[f,h+1],[f,h-1]];for(const[p,d]of u){if(p<0||d<0||p>=i||d>=i)continue;const _=d*i+p;r[_]>l+1&&(r[_]=l+1,s.push(_))}}return n._siteCache={grid:t,dist:r},n._siteCache}function gf(n,t,e){const i=n.workGrid||n.grid,o=i.N,r=Math.max(0,Math.min(o-1,t|0)),s=Math.max(0,Math.min(o-1,e|0)),a=s*o+r,c=n.physics&&n.physics.fos?n.physics.fos[a]:99,l=i.slopeDeg(r,s),f=mf(n).dist[a],h=f===0,u=n.built&&n.built.waterLevel!=null?n.built.waterLevel:null,p=u==null||i.data[a]>u+1,d=[];let _=!1,g=!1;return c<1?(_=!0,d.push("fos")):c<ef&&(g=!0,d.push("fos")),l>fg?(_=!0,d.push("slope")):l>dg&&(g=!0,d.push("slope")),h?(_=!0,d.push("channel")):f<=2&&(g=!0,d.push("channel")),p||(_=!0,d.push("water")),{k:a,i:r,j:s,fos:c,slope:l,distChannel:f,onChannel:h,aboveWater:p,level:_?"danger":g?"warn":"safe",reasons:d}}function gg(n,t,e,i){const o=n.workGrid||n.grid,r=o.N,{dist:s}=mf(n),a=[],c=new Set,l=[],f=(h,u,p)=>{if(h<1||u<1||h>=r-1||u>=r-1)return;const d=u*r+h;l.push({k:d,i:h,j:u,ring:p,slope:o.slopeDeg(h,u),ch:s[d]})};f(e,i,0);for(let h=1;h<=4;h++)for(let u=-h;u<=h;u++)for(let p=-h;p<=h;p++)Math.max(Math.abs(p),Math.abs(u))===h&&f(e+p,i+u,h);l.sort((h,u)=>(h.ch>0?0:1)-(u.ch>0?0:1)||h.ring-u.ring||h.slope-u.slope||h.k-u.k);for(const h of l){if(a.length>=t)break;if(c.has(h.k))continue;let u=!1;for(const p of c)if(Math.hypot(p%r-h.i,(p/r|0)-h.j)<1.5){u=!0;break}u||(c.add(h.k),a.push(h))}return a}function _g(n,t,e,i){const o=t.filter(l=>n.houses[l]&&!n.houses[l].relocated);if(!o.length)return{ok:!1,reason:"none"};const r=hg*o.length;if(n.budget<r)return{ok:!1,reason:"budget"};const s=gg(n,o.length,e,i);if(!s.length)return{ok:!1,reason:"none"};const a=n.grid.N;let c=0;for(let l=0;l<o.length&&l<s.length;l++){const f=n.houses[o[l]],h=s[l];f.i=h.i,f.j=h.j,f.k=h.j*a+h.i;const[u,p]=n.grid.toWorld(h.i,h.j);f.x=u,f.y=p,f.relocated=!0,f.evacuated=!0,f.damaged=!1,f.damageCause="none",f.damageMetric=0,f.deposit=0,f.peakWaterDepth=0,f.minFos=1/0,c++}return n.budget-=r,n.version++,{ok:!0,cost:r,count:c,sites:s,level:gf(n,e,i).level}}function vg(n){let t=0,e=0,i=0;for(const o of n)o.damaged?i++:o.relocated?e++:t++;return{total:n.length,origSafe:t,relocated:e,damaged:i}}const kc=6,Mg=2,ju=.3,xg=.4,yg=.25,_f=2,bg=20,Da={windDirDeg:45,windSpeed:6,t0:20};function Bc(n,t={}){const e=t.landformId||n.landformId,i=tf(n,e,t.seed,{duneKind:t.duneKind,forbidSidePeak:t.forbidSidePeak}),o=i.grid,r={scenario:n,landformId:i.landformId,seed:i.seed,built:i.built,duneKind:t.duneKind||"barchan",forbidSidePeak:t.forbidSidePeak!==!1,soil:t.soil||"loam",soilZ:t.soilZ==null?_f:Number(t.soilZ),baseVeg:t.baseVeg==null?1:Math.max(0,Math.min(1,Number(t.baseVeg))),ve:t.ve!=null?Number(t.ve):fa(e),weather:{windDirDeg:t.windDirDeg==null?Da.windDirDeg:Number(t.windDirDeg),windSpeed:t.windSpeed==null?Da.windSpeed:Number(t.windSpeed),t0:t.t0==null?Da.t0:Number(t.t0)},grid:o,baseGrid:o,sculptDelta:uf(o.N),erosion:Uc(o.N),datum:o.min,int:Fc(o.N),workGrid:null,physics:null,dyn:null,flow:null,flowInfo:null,wallDown:null,prevH:new Float32Array(o.N*o.N),houses:Oc(o,n.village),rain:n.defaultRain,budget:n.budget,running:!1,done:!1,steps:0,totalSteps:Math.round(n.stormDurationSec*kc),peakRunoff:0,lastResult:null,diagCache:null,diagKey:"",version:0,_siteCache:null,_wxCache:null};return Rn(r),r}function Sg(n){for(const t of n.houses)t.damaged=!1,t.damageCause="none",t.damageMetric=0,t.deposit=0,t.peakWaterDepth=0,t.minFos=1/0}function Rn(n){n.workGrid=rg(n.grid,n.int),n.physics=ff(n.workGrid,n.int,{rain:n.rain,z:n.soilZ,phiDeg:Ur(n.soil),vegFactor:n.baseVeg}),n.wallDown=ag(n.workGrid,n.int),n.dyn=sg(n.workGrid,n.int,n.rain,bg),n.flow=null,n.flowInfo=null,n.running=!1,n.done=!1,n.steps=0,n.peakRunoff=0,n.lastResult=null,n._siteCache=null,n._wxCache=null,Sg(n),n.version++}function vf(n){n.grid=n.baseGrid,n.sculptDelta.fill(0),n.erosion=Uc(n.grid.N),n.datum=n.baseGrid.min,n.ve=fa(n.landformId),n.int=Fc(n.grid.N),n.houses=Oc(n.grid,n.scenario.village),n.budget=n.scenario.budget,n.rain=n.scenario.defaultRain,Rn(n)}function Mf(n,t,e,i={}){const o=n.landformId===t,r=tf(n.scenario,t,e,{duneKind:i.duneKind||n.duneKind,forbidSidePeak:i.forbidSidePeak==null?n.forbidSidePeak:i.forbidSidePeak});n.landformId=r.landformId,n.seed=r.seed,n.built=r.built,i.duneKind&&(n.duneKind=i.duneKind),i.forbidSidePeak!=null&&(n.forbidSidePeak=i.forbidSidePeak),n.grid=r.grid,n.baseGrid=r.grid,n.sculptDelta=uf(r.grid.N),n.erosion=Uc(r.grid.N),n.datum=r.grid.min,(!o||i.resetVE)&&(n.ve=fa(t)),n.int=Fc(r.grid.N),n.prevH=new Float32Array(r.grid.N*r.grid.N),n.houses=Oc(r.grid,n.scenario.village),n.budget=n.scenario.budget,n.diagCache=null,n.diagKey="",Rn(n)}function xf(n,t){n.running||(n.rain=Math.max(10,Math.min(100,Number(t)||10)),Rn(n))}function zc(n,t,e){n.running||(t&&(n.soil=t),e!=null&&(n.soilZ=Math.max(.2,Number(e)||_f)),Rn(n))}function yf(n,t){n.running||(n.baseVeg=Math.max(0,Math.min(1,Number(t))),Rn(n))}function Qs(n,t){n.ve=Math.max(.5,Math.min(6,Number(t)||1)),n.version++}function bf(n,t={}){const e=n.weather;t.windDirDeg!=null&&(e.windDirDeg=(Number(t.windDirDeg)%360+360)%360),t.windSpeed!=null&&(e.windSpeed=Math.max(0,Math.min(20,Number(t.windSpeed)||0))),t.t0!=null&&(e.t0=Math.max(-10,Math.min(45,Number(t.t0)))),n._wxCache=null,n.version++}function Hc(n){const t=n.workGrid||n.grid,e=n.weather,i=n._wxCache;if(i&&i.grid===t&&i.t0===e.t0&&i.rain===n.rain&&i.dir===e.windDirDeg)return i.fields;const o=W0(t,{t0:e.t0,rain:n.rain,windDirDeg:e.windDirDeg});return n._wxCache={grid:t,t0:e.t0,rain:n.rain,dir:e.windDirDeg,fields:o},o}function Gc(n){n.grid=hf(n.baseGrid,n.sculptDelta,n.erosion.shown),Rn(n)}function wg(n,t,e,i){if(n.running)return{ok:!1,reason:"busy"};const o=cf(n.grid.N,i);return $0(n.baseGrid.data,n.sculptDelta,n.grid.N,t,e,o)?(Gc(n),{ok:!0,cost:0}):{ok:!1,reason:"noop"}}function Eg(n){if(n.running)return{ok:!1,reason:"busy"};const{stepMax:t}=Y0(n.grid,n.erosion);return t>.01?(n.version++,{ok:!0,stepMax:t}):{ok:!1,reason:"noop"}}function Ag(n,t){if(!n.erosion.animating)return!1;const e=K0(n.erosion,t);return Gc(n),!e.done}function Tg(n,t,e){if(n.running)return{ok:!1,reason:"busy"};if(!ti[t]||t==="evacuate")return{ok:!1,reason:"none"};const i=ti[t].cost;if(n.budget<i)return{ok:!1,reason:"budget"};const o=Os(n.int,t,e);return o===0?{ok:!1,reason:"noop"}:(n.budget-=o,Rn(n),{ok:!0,cost:o})}function ga(n){return{budget:n.budget,rain:n.rain,veg:n.int.veg.slice(),treeCenter:n.int.treeCenter.slice(),ditch:n.int.ditch.slice(),ditchSide:n.int.ditchSide.slice(),wall:n.int.wall.slice(),drained:n.int.drained.slice(),wallCap:n.int.wallCap.slice(),houses:pg(n.houses),sculptDelta:n.sculptDelta.slice(),erosionTarget:n.erosion.target.slice(),erosionShown:n.erosion.shown.slice()}}function Cg(n,t){n.budget=t.budget,n.rain=t.rain,n.int.veg.set(t.veg),t.treeCenter&&n.int.treeCenter.set(t.treeCenter),n.int.ditch.set(t.ditch),t.ditchSide&&n.int.ditchSide.set(t.ditchSide),n.int.wall.set(t.wall),n.int.drained.set(t.drained),n.int.wallCap.set(t.wallCap),t.houses&&mg(n.houses,t.houses),t.sculptDelta&&n.sculptDelta.set(t.sculptDelta),t.erosionTarget&&t.erosionShown&&(n.erosion.target.set(t.erosionTarget),n.erosion.shown.set(t.erosionShown)),(t.sculptDelta||t.erosionShown)&&(n.grid=hf(n.baseGrid,n.sculptDelta,n.erosion.shown)),Rn(n)}function Rg(n){return n.running||n.done||n.steps===0?!1:(n.running=!0,!0)}function Sf(n){return n.running?!1:!n.done&&n.steps>0?Rg(n):(Rn(n),n.running=!0,n.done=!1,n.scenario.debris&&cg(n),!0)}function Pg(n){n.running=!1}function wf(n){for(const t of n.houses){const e=t.k,i=n.dyn.h[e]-n.dyn.h0[e],o=n.flow?n.flow.h[e]-n.flow.h0[e]:0,r=Math.max(0,i),s=Math.max(0,o),a=n.physics.fos[e];a<t.minFos&&(t.minFos=a),t.deposit=r+s,t.peakWaterDepth=Math.max(t.peakWaterDepth,Math.max(0,i)*(n.physics.gate[e]?0:1));let c="none",l=0;s>=ju?(c="debris",l=s):r>=ju||a<1&&r>yg?(c="slide",l=r):t.peakWaterDepth>=xg&&(c="flood",l=t.peakWaterDepth),t.damaged=c!=="none",t.damageCause=c,t.damageMetric=l}}function Ef(n){if(!n.running)return null;if(n.prevH.set(n.dyn.h),S0(n.dyn,{cr:0,phiDeg:Ur(n.soil),gate:n.physics.gate}),lg(n.dyn,n.int,n.wallDown,n.prevH),n.flow){const t={rain:n.rain,C:.5,W:31.25,dM:.05,dt:60};for(let e=0;e<Mg;e++)ug(n.flow,n.int,t)}return wf(n),n.steps++,n.steps>=n.totalSteps&&(n.running=!1,n.done=!0,n.lastResult=Af(n)),n.lastResult}function Af(n){wf(n);const t=n.houses.length,e=n.houses.filter(f=>f.relocated).length,i=n.houses.filter(f=>f.damaged).length,o=t?i/t*100:0,r=nf(n.dyn),s=n.flow?sf(n.flow):null,a=s?s.depositedM3:0,c=n.scenario.goalDamageMaxPct==null?null:o<=n.scenario.goalDamageMaxPct,l={forest:0,ditch:0,wall:0};for(let f=0;f<n.int.treeCenter.length;f++)n.int.treeCenter[f]&&l.forest++,n.int.ditch[f]&&l.ditch++,n.int.wall[f]&&l.wall++;return{works:l,total:t,safe:t-i,damaged:i,evacuated:e,relocated:e,damagePct:o,goalPass:c,slideVolumeM3:r.depositVolumeM3,debrisM3:a,volumeM3:r.depositVolumeM3+a,meanFos:n.physics.meanFos,steps:n.steps,scenarioId:n.scenario.id,landformId:n.landformId,seed:n.seed,rain:n.rain,soil:n.soil,soilZ:n.soilZ,budgetLeft:n.budget,budgetMax:n.scenario.budget,houses:n.houses.map((f,h)=>({n:h+1,k:f.k,i:f.i,j:f.j,origI:f.origI,origJ:f.origJ,relocated:!!f.relocated,damaged:!!f.damaged,damageCause:f.damageCause,damageMetric:f.damageMetric||0,deposit:f.deposit||0,peakWaterDepth:f.peakWaterDepth||0}))}}function Dg(n){const t=nf(n.dyn),e=n.flow?sf(n.flow):null,i=n.houses.length,o=n.houses.filter(s=>s.damaged).length,r=n.grid.cellM*n.grid.cellM*n.grid.N*n.grid.N;return{slideAreaPct:r>0?n.physics.slideAreaM2/r*100:0,slideVolumeM3:t.depositVolumeM3,debrisStatus:e?e.arrived?"done":"flowing":"idle",meanFos:n.physics.meanFos,peakRunoff:n.peakRunoff,damagePct:i?o/i*100:0}}const Co=new Map,nr=new Map,Tf="geo_v5_badges",qu="geo_v5_landforms",Cf=["zero_loss","eco_first","precise_relocate","frugal","turnaround","master"];let La=null;function Rf(n,t){try{if(typeof localStorage>"u")return t;const e=localStorage.getItem(n);return e?JSON.parse(e):t}catch{return t}}function Pf(n,t){try{typeof localStorage<"u"&&localStorage.setItem(n,JSON.stringify(t))}catch{}}function Lg(n){if(!n.scenario.debris)return{applicable:!1};const t=Dr(n);if(n.diagCache&&n.diagKey===t)return n.diagCache;const e=n.workGrid,i=ma(e),o=Dc(e),r=No(n,o,n.rain),s=Lc(i,{rain:n.rain,dM:.05,C:.5,W:31.25,sourceOK:r>=An.sourceThreshold,sourceRain:0}),a={applicable:!0,counts:s.counts,sourceOK:s.sourceOK,sourceAmount:r,sourceThreshold:An.sourceThreshold};return n.diagCache=a,n.diagKey=t,a}function Dr(n){return[n.scenario.id,n.landformId,n.seed,n.rain,n.soil,n.soilZ,n.baseVeg,n.duneKind||"barchan"].join("|")}function Ig(n){return Co.get(Dr(n))||null}function Ng(n,t){const e=Dr(n);if(Co.has(e)){t&&t(Co.get(e));return}if(nr.has(e)){t&&nr.get(e).push(t);return}nr.set(e,t?[t]:[]);const i={landformId:n.landformId,seed:n.seed,soil:n.soil,soilZ:n.soilZ,baseVeg:n.baseVeg,duneKind:n.duneKind,forbidSidePeak:n.forbidSidePeak},o=()=>{if(!Co.has(e)){const s=Bc(n.scenario,i);for(Sf(s);s.running;)Ef(s);Co.set(e,Af(s))}const r=nr.get(e)||[];nr.delete(e);for(const s of r)s(Co.get(e))};typeof requestIdleCallback=="function"?requestIdleCallback(o,{timeout:1200}):setTimeout(o,0)}function Vc(n,t,e){const i=Number.isFinite(e)&&e>0?t/e:1;return n.damaged===0&&i>=.2?{grade:"S",stars:3}:n.damagePct<=15?{grade:"A",stars:n.damaged===0?2:1}:n.damagePct<=40?{grade:"B",stars:1}:{grade:"C",stars:0}}function Wc(){return La||(La=Rf(Tf,{})||{}),La}function Ug(n){const t=Wc();return t[n]?!1:(t[n]=!0,Pf(Tf,t),!0)}function $u(){const n=Wc();return Cf.filter(t=>n[t])}function Fg(n,t,e,i){const o=[],r=Number.isFinite(e)&&e>0?t/e:1,s=n.works||{forest:0},a=l=>{Ug(l)&&o.push(l)};n.total>0&&n.damaged===0&&a("zero_loss"),n.damaged===0&&s.forest>=6&&a("eco_first"),n.damaged===0&&(n.relocated||0)>0&&a("precise_relocate"),n.damaged===0&&r>=.5&&a("frugal"),i&&i.damaged>0&&n.damaged===0&&a("turnaround");const c=Wc();return Cf.slice(0,5).every(l=>c[l])&&a("master"),o}function Xc(n){const t=Rf(qu,[])||[];return t.includes(n)||(t.push(n),Pf(qu,t)),t.length}function jc(n){const t=ie(),e=Vt();if(!t||t.running||!e.relocHouses.length)return{ok:!1};const i=t.grid.N,o=ga(t),r=_g(t,e.relocHouses,n%i,n/i|0);return r.ok?(pu({kind:"sim",snap:o}),Object.assign(e,{brush:null,relocStage:"idle",relocHouses:[],relocPreview:null}),Ne("hint.relocated",{n:r.count}),Ee(),Lt(),r):(r.reason==="budget"&&Ne("hint.budgetEmpty"),Lt(),r)}function Og(){const n=ie(),t=Vt();if(!n||n.running)return;const e=[];n.houses.forEach((i,o)=>{i.relocated||e.push(o)}),e.length&&(t.brush="evacuate",t.relocHouses=e,t.relocStage="pick",Ne("hint.pickSite"),Lt())}function Df(n){const t=ie(),e=Vt();if(!t||e.relocStage!=="pick"||!n){e.relocPreview&&(e.relocPreview=null,Lt());return}const i=gf(t,n.i,n.j),o=e.relocPreview;o&&o.k===i.k&&o.level===i.level||(e.relocPreview={k:i.k,i:i.i,j:i.j,level:i.level,reasons:i.reasons},Ne(i.level==="safe"?"hint.siteSafe":i.level==="warn"?"hint.siteWarn":"hint.siteDanger"),Lt())}function Lf(){const n=Vt();Object.assign(n,{relocStage:"idle",relocHouses:[],relocPreview:null}),n.brush==="evacuate"&&(n.brush=null),Ne(null),Lt()}const kg=5;function qc(n,t){const e=[],i=[],o=[],r=n.int;for(let a=0;a<r.treeCenter.length;a++)r.treeCenter[a]&&e.push(a),r.ditch[a]&&i.push(a),r.wall[a]&&o.push(a);const s=t&&t.profile;return{v:kg,scenarioId:n.scenario.id,landformId:n.landformId,seed:n.seed,duneKind:n.duneKind||"barchan",forbidSidePeak:n.forbidSidePeak!==!1,ve:n.ve,rain:n.rain,soil:n.soil,soilZ:n.soilZ,baseVeg:n.baseVeg,weather:{...n.weather},budget:Number.isFinite(n.budget)?n.budget:null,trees:e,ditches:i,walls:o,houses:n.houses.map(a=>({i:a.i,j:a.j,relocated:!!a.relocated})),a:s&&s.a?[Number(s.a[0]),Number(s.a[1])]:null,b:s&&s.b?[Number(s.b[0]),Number(s.b[1])]:null}}function $c(n,t){if(!t||typeof t!="object"||!t.landformId)return!1;Mf(n,t.landformId,t.seed,{duneKind:t.duneKind,forbidSidePeak:t.forbidSidePeak,resetVE:!0}),t.rain!=null&&xf(n,t.rain),t.soil&&zc(n,t.soil,t.soilZ),t.baseVeg!=null&&yf(n,t.baseVeg),t.ve!=null&&Qs(n,t.ve),t.weather&&bf(n,t.weather);const e=n.int;for(const o of t.ditches||[])Os(e,"ditch",o);for(const o of t.trees||[])Os(e,"forest",o);for(const o of t.walls||[])Os(e,"wall",o);const i=n.grid.N;return(t.houses||[]).forEach((o,r)=>{const s=n.houses[r];if(!s)return;const a=Math.max(0,Math.min(i-1,o.i|0)),c=Math.max(0,Math.min(i-1,o.j|0));s.i=a,s.j=c,s.k=c*i+a;const[l,f]=n.grid.toWorld(a,c);s.x=l,s.y=f,s.relocated=!!o.relocated,s.evacuated=!!o.relocated}),n.budget=t.budget==null?n.scenario.budget:t.budget,Rn(n),!0}const Bg=n=>typeof btoa=="function"?btoa(unescape(encodeURIComponent(n))):Buffer.from(n,"utf8").toString("base64"),zg=n=>typeof atob=="function"?decodeURIComponent(escape(atob(n))):Buffer.from(n,"base64").toString("utf8");function Hg(n){return Bg(JSON.stringify(n)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function Gg(n){try{const t=String(n||"").replace(/-/g,"+").replace(/_/g,"/"),e=t+"=".repeat((4-t.length%4)%4),i=JSON.parse(zg(e));return i&&typeof i=="object"?i:null}catch{return null}}function Vg(n){const e=String(n||"").match(/[#&?]s=([A-Za-z0-9\-_]+)/);return e?Gg(e[1]):null}function Wg(n,t,e,i){if(!t)return null;const o=t.works||{forest:0,ditch:0,wall:0};return{budgetLeft:t.budgetLeft,budgetMax:Number.isFinite(t.budgetMax)?t.budgetMax:null,works:{...o},relocated:t.relocated||0,damaged:t.damaged,damagePct:t.damagePct,slideVolumeM3:t.slideVolumeM3,debrisM3:t.debrisM3,grade:e.grade,stars:e.stars,baselineDamaged:i?i.damaged:null}}const Xg={"app.title":"地质灾害与地形测绘沙盘","status.ready":"待命","status.running":"暴雨演进中","status.eroding":"侵蚀演进中","status.done":"灾后复盘","mode.defense":"防灾实训","mode.lab":"自由沙盘","scenario.zhejiang":"浙江丘陵村落","scenario.southwest":"西南高山峡谷","scenario.free":"自由沙盘","hud.goal":"目标：村落民居受损率 ≤ {p}%","hud.badges":"勋章 {n}/6","top.winContour":"2D等高线","top.winProfile":"A–B剖面","top.winThreshold":"灾害阈值","top.winBorehole":"钻孔探针","top.winInspector":"图层参数","top.winCompare":"方案对比","top.measure":"测距","top.lecture":"教学导览","top.misconceptions":"易错问答","top.citations":"公式与出处","top.export":"导出","export.png":"高清测绘截图 PNG","export.svg":"等高线矢量 SVG","export.html":"图文实验报告 HTML","export.link":"复制 #s= 分享链接","export.json":"导出 JSON 工程","export.import":"导入 JSON 工程","export.resetLayout":"重置窗口布局","theme.atlas":"图册","theme.night":"夜间","theme.projector":"投影","camera.persp":"斜视全景","camera.top":"正射俯视","camera.low":"低角侧视","camera.village":"村落近景","camera.profile":"剖面正视","camera.orbit":"环绕","landform.alpine":"高山峡谷","landform.karst":"喀斯特峰林","landform.volcano":"火山锥","landform.coast":"海岸岬湾","landform.plain":"平原河网","landform.terrace":"丘陵梯田","landform.dune":"风沙·沙丘","part.mixed":"复合地形","part.peak":"山顶","part.ridge":"山脊","part.valley":"山谷","part.saddle":"鞍部","part.cliff":"陡崖","part.basin":"盆地","dune.barchan":"新月形","dune.transverse":"横向链","dune.longitudinal":"纵向垄","lab.partPreset":"地形部位预设","lab.randomSeed":"随机种子","lab.seed":"种子 {n}","lab.singlePeak":"单主锥（无寄生侧锥）","brush.forest":"植树护坡","brush.ditch":"截水排洪沟","brush.wall":"坡脚挡土墙","brush.evacuate":"异地搬迁","brush.mech.forest":"固土增黏聚","brush.mech.ditch":"降孔压导流","brush.mech.wall":"拦挡泥石流","brush.mech.evacuate":"迁建安全新址","brush.costGrid":"每格 {n} 分","brush.costHouse":"每户 {n} 分","brush.raise":"抬升","brush.lower":"下切","brush.smooth":"平滑","brush.trench":"刻槽","brush.radius":"半径 {n} 格","brush.free":"免费","dock.houses":"村落民居（共 {n} 户）","dock.origSafe":"原址完好 {n} 户","dock.relocated":"异地新址 {n} 户","dock.damaged":"已受损 {n} 户","dock.budget":"防灾工程预算：剩余 {left} / {max} 分","dock.budgetFree":"自由沙盘 · 预算不限","dock.budgetHint":"（在地形施工下方工程扣分）","dock.erosion":"流水侵蚀演进","dock.relocateStep":"第1步：点选待搬迁民居（或点 [整村搬迁]）→ 第2步：在3D地形或2D等高线图点选新址","dock.relocateAll":"整村搬迁","dock.cancelPick":"取消","rain.label":"日降雨量","rain.mod":"中雨","rain.heavy":"大雨","rain.storm":"暴雨","rain.extreme":"特大暴雨","action.undo":"撤销","action.undoN":"撤销 ({n})","action.start":"开始暴雨模拟","action.pause":"暂停","action.reset":"重置","hint.budgetEmpty":"预算已用完，不能再放置工程","hint.relocated":"已搬迁 {n} 户民居","hint.selectHouse":"请点击一栋民居，或点 [整村搬迁]","hint.pickSite":"在 3D 地形或 2D 等高线图上点选新址（绿=安全 琥珀=警戒 红=高危）","hint.siteSafe":"选址安全：FoS 充足、坡度平缓、避开沟道","hint.siteWarn":"选址警戒：FoS 或坡度接近临界，或临近沟道","hint.siteDanger":"选址高危：FoS 不足、坡度过陡、位于沟道或水面以下","hint.erosionDone":"侵蚀推进：本步最大下切 {v} m","hint.erosionNone":"当前地形已无可下切沟道","hint.noHouse":"附近没有待搬迁民居","hint.copied":"已复制 #s= 分享链接","hint.imported":"已导入 JSON 工程","hint.importFail":"JSON 工程格式不正确","win.contour":"2D 等高线平面图","win.profile":"A–B 地形剖面","win.threshold":"灾害判据与阈值","win.borehole":"钻孔岩土柱状探针","win.inspector":"图层、气象与地质参数","win.compare":"方案 A/B 对比","win.collapse":"折叠","win.close":"关闭","contour.hachure":"示坡线","contour.stream":"河网","contour.hint":"拖拽 A/B 手柄或方向键微调（Alt+方向键调 B）","profile.dist":"水平距 {v} m","profile.delta":"最大高差 {v} m","profile.slope":"平均坡度 {v}°","profile.abs":"绝对高程","profile.rel":"相对基准","profile.pickA":"点击地形选择 A 点","profile.pickB":"点击地形选择 B 点","profile.reset":"重设 A/B","profile.ve":"垂直夸大 {v}×","threshold.fos":"滑坡失稳（FoS）","threshold.fosRule":"FoS < 1.0 红区失稳 · 1.0–1.3 黄区临界 · ≥ 1.3 绿区稳定","threshold.slideArea":"失稳面积 {v}%","threshold.pore":"孔隙水压比 m = {v}","threshold.root":"根系黏聚力 {lo}–{hi} kPa","threshold.debris":"泥石流启动","threshold.rainNow":"当前雨强 {v} mm/d","threshold.rainCrit":"临界启动雨强 {v} mm/d","threshold.supply":"供源指数 {v}%","threshold.shear":"沟道切应力 τ = {a} Pa / 临界 τc = {b} Pa","threshold.start":"起动沟道 {n} 条","threshold.noDebris":"不适用（当前剧本无泥石流沟道）","threshold.damage":"民居受损红线","threshold.damageRule":"淤埋 ≥ 0.30 m · 地基滑塌（FoS 低于 1.0 且位移大于 0.25 m）· 积水 ≥ 0.40 m","threshold.houses":"逐户状态与死因","threshold.houseLine":"#{n} {pos} · {cause} · {metric} m","cause.none":"完好","cause.debris":"泥石流淤埋","cause.slide":"滑坡滑塌","cause.flood":"暴雨积水","borehole.veg":"植被根系层","borehole.weathered":"风化土层","borehole.water":"地下浸润水位","borehole.bedrock":"基岩","borehole.noPick":"点击 3D 地形或 2D 等高线图插入钻孔标钉","borehole.elev":"高程 {v} m","borehole.slope":"坡度 {v}°","borehole.aspect":"坡向 {v}°","borehole.catchment":"汇水面积 {v} m²","borehole.phi":"内摩擦角 {v}°","borehole.cohesion":"有效黏聚力 {v} kPa","borehole.fos":"安全系数 FoS {v}","borehole.temp":"气温 {v} ℃","borehole.precip":"地形降水 {v} mm/d","borehole.depth":"土厚 {v} m","inspector.layers":"专题图层","view.real":"真实地层","view.fos":"安全系数 FoS","view.slope":"坡度","view.aspect":"坡向","view.flow":"汇流与流域","view.elev":"高程分层","view.temp":"气温分布","view.precip":"地形降水","inspector.display":"显示叠加","view.contours":"等高线","view.hachure":"示坡线","view.kmGrid":"公里格网","view.wire":"线框","view.xray":"线框透视","view.base":"地质块体底座","view.windArrows":"风场箭头","view.parts":"地貌部位标注","view.colorblind":"色觉辅助纹理","inspector.weather":"气象沙盘","weather.windDir":"风向 {n}°","weather.windSpeed":"风速 {n} m/s","weather.t0":"海平面气温 {n} ℃","weather.summitTemp":"山顶气温 {v} ℃","weather.windward":"迎风坡均雨 {v} mm/d","weather.leeward":"背风坡均雨 {v} mm/d","weather.foehn":"最大焚风增温 +{v} ℃","inspector.geo":"地质参数","geo.soil":"土质","geo.soilZ":"土厚 {n} m","geo.veg":"基底植被 {n}%","geo.ve":"垂直夸大 {n}×","geo.labOnly":"自由沙盘模式可调","soil.sand":"砂土","soil.loam":"壤土","soil.clay":"黏土","geo.contourStep":"等高距 {v} m","measure.hint":"依次点击地形两点测距","measure.dh":"水平距 {v} m","measure.ds":"地表距 {v} m","measure.dz":"高差 {v} m","measure.slope":"平均坡度 {v}°","compare.planA":"方案 A","compare.planB":"方案 B","compare.saveA":"保存为方案 A","compare.saveB":"保存为方案 B","compare.empty":"暴雨模拟结束后保存方案，再并排比较预算、工程量、受损户数与星级。","compare.budget":"剩余预算","compare.works":"工程量（树/沟/墙）","compare.damaged":"受损户数","compare.stars":"星级","compare.volume":"滑坡方量","compare.before":"暴雨前","compare.after":"灾后","lecture.title":"教学导览","lecture.prev":"上一步","lecture.next":"下一步","lecture.exit":"退出导览","lecture.step":"第 {n} / 7 步","misc.title":"高中地理与地灾易错点","misc.demo":"一键在沙盘中演示","citations.title":"公式与出处","citations.note":"系数取值见各公式说明，未查到文献的一律标为演示设定。","citations.group.debris":"泥石流判据与流动","citations.group.slope":"边坡稳定与滑坡","citations.group.erosion":"土壤侵蚀与流域","result.title":"灾情复盘","result.grade":"综合评级 {g}","result.grade.S":"S 级 · 零损伤高效益","result.grade.A":"A 级 · 达标","result.grade.B":"B 级 · 部分受损","result.grade.C":"C 级 · 严重受损","result.stars":"{n} 星","result.baseline":"零干预基线：受损 {d} 户 · 方量 {v} m³","result.baselinePending":"零干预基线计算中…","result.houses":"逐户受损与搬迁明细","result.noDamage":"无民居受损","result.badges":"实训勋章","result.newBadges":"新解锁：{list}","result.again":"再试一次","result.exportHtml":"导出实验报告 HTML","result.exportPng":"导出测绘截图 PNG","result.compare":"分屏对比","result.goalPass":"防灾达标：受损率不超过 {p}%","result.goalFail":"未达标：受损率超过 {p}%","result.conclusion.zhejiang":"植被根系提高土体黏聚力，截水沟降低孔隙水压，坡脚挡土墙拦挡下滑土体；三者配合能减少坡脚民居受损。","result.conclusion.southwest":"沟口冲积扇是泥石流堆积区；挡土墙拦挡或引导泥石流，迁建安全新址能避免人员财产损失。","result.conclusion.free":"地形坡度、降雨与植被共同决定边坡稳定；动手改一改，看失稳面积和村落受损怎么变。","badge.zero_loss":"零损卫士","badge.eco_first":"生态优先","badge.precise_relocate":"精准迁村","badge.frugal":"精打细算","badge.turnaround":"逆天改命","badge.master":"全能总工","report.title":"地质灾害推演实验报告","report.q1":"对比零干预基线，你的工程组合各自减少了哪一类受损？","report.q2":"迁入沟道的新址在暴雨中是否仍然受损？说明选址为什么要看 FoS、坡度与沟道。","report.q3":"若把雨强从 50 mm/d 提高到 100 mm/d，孔隙水压比与失稳面积会怎样变化？","report.footer":"本报告由离线沙盘在浏览器本地生成，无真实数据。","report.scenario":"剧本","report.landform":"地貌","report.params":"参数","unit.m":"m","unit.km":"km","unit.mm_d":"mm/d","unit.deg":"°","unit.mps":"m/s","unit.c":"℃","unit.pct":"%","unit.m3":"m³","unit.m2":"m²","unit.kpa":"kPa","hover.house":"民居 #{n} · 淤积 {d} m {op} {t} m","label.village":"山谷村落 · {n} 户","label.villageNew":"新村 · {n} 户","label.dist":"Dh {dh} m · Ds {ds} m · ΔH {dz} m","pos.orig":"原址","pos.new":"新址","snap.done":"已保存方案"},jg={"app.title":"地質災害與地形測繪沙盤","status.ready":"待命","status.running":"暴雨演進中","status.eroding":"侵蝕演進中","status.done":"災後復盤","mode.defense":"防災實訓","mode.lab":"自由沙盤","scenario.zhejiang":"浙江丘陵村落","scenario.southwest":"西南高山峽谷","scenario.free":"自由沙盤","hud.goal":"目標：村落民居受損率 ≤ {p}%","hud.badges":"勳章 {n}/6","top.winContour":"2D等高線","top.winProfile":"A–B剖面","top.winThreshold":"災害閾值","top.winBorehole":"鑽孔探針","top.winInspector":"圖層參數","top.winCompare":"方案對比","top.measure":"測距","top.lecture":"教學導覽","top.misconceptions":"易錯問答","top.citations":"公式與出處","top.export":"匯出","export.png":"高清測繪截圖 PNG","export.svg":"等高線向量 SVG","export.html":"圖文實驗報告 HTML","export.link":"複製 #s= 分享連結","export.json":"匯出 JSON 工程","export.import":"匯入 JSON 工程","export.resetLayout":"重置視窗佈局","theme.atlas":"圖冊","theme.night":"夜間","theme.projector":"投影","camera.persp":"斜視全景","camera.top":"正射俯視","camera.low":"低角側視","camera.village":"村落近景","camera.profile":"剖面正視","camera.orbit":"環繞","landform.alpine":"高山峽谷","landform.karst":"喀斯特峰林","landform.volcano":"火山錐","landform.coast":"海岸岬灣","landform.plain":"平原河網","landform.terrace":"丘陵梯田","landform.dune":"風沙·沙丘","part.mixed":"複合地形","part.peak":"山頂","part.ridge":"山脊","part.valley":"山谷","part.saddle":"鞍部","part.cliff":"陡崖","part.basin":"盆地","dune.barchan":"新月形","dune.transverse":"橫向鏈","dune.longitudinal":"縱向壟","lab.partPreset":"地形部位預設","lab.randomSeed":"隨機種子","lab.seed":"種子 {n}","lab.singlePeak":"單主錐（無寄生側錐）","brush.forest":"植樹護坡","brush.ditch":"截水排洪溝","brush.wall":"坡腳擋土牆","brush.evacuate":"異地搬遷","brush.mech.forest":"固土增黏聚","brush.mech.ditch":"降孔壓導流","brush.mech.wall":"攔擋泥石流","brush.mech.evacuate":"遷建安全新址","brush.costGrid":"每格 {n} 分","brush.costHouse":"每戶 {n} 分","brush.raise":"抬升","brush.lower":"下切","brush.smooth":"平滑","brush.trench":"刻槽","brush.radius":"半徑 {n} 格","brush.free":"免費","dock.houses":"村落民居（共 {n} 戶）","dock.origSafe":"原址完好 {n} 戶","dock.relocated":"異地新址 {n} 戶","dock.damaged":"已受損 {n} 戶","dock.budget":"防災工程預算：剩餘 {left} / {max} 分","dock.budgetFree":"自由沙盤 · 預算不限","dock.budgetHint":"（在地形施工下方工程扣分）","dock.erosion":"流水侵蝕演進","dock.relocateStep":"第1步：點選待搬遷民居（或點 [整村搬遷]）→ 第2步：在3D地形或2D等高線圖點選新址","dock.relocateAll":"整村搬遷","dock.cancelPick":"取消","rain.label":"日降雨量","rain.mod":"中雨","rain.heavy":"大雨","rain.storm":"暴雨","rain.extreme":"特大暴雨","action.undo":"撤銷","action.undoN":"撤銷 ({n})","action.start":"開始暴雨模擬","action.pause":"暫停","action.reset":"重置","hint.budgetEmpty":"預算已用完，不能再放置工程","hint.relocated":"已搬遷 {n} 戶民居","hint.selectHouse":"請點擊一棟民居，或點 [整村搬遷]","hint.pickSite":"在 3D 地形或 2D 等高線圖上點選新址（綠=安全 琥珀=警戒 紅=高危）","hint.siteSafe":"選址安全：FoS 充足、坡度平緩、避開溝道","hint.siteWarn":"選址警戒：FoS 或坡度接近臨界，或臨近溝道","hint.siteDanger":"選址高危：FoS 不足、坡度過陡、位於溝道或水面以下","hint.erosionDone":"侵蝕推進：本步最大下切 {v} m","hint.erosionNone":"當前地形已無可下切溝道","hint.noHouse":"附近沒有待搬遷民居","hint.copied":"已複製 #s= 分享連結","hint.imported":"已匯入 JSON 工程","hint.importFail":"JSON 工程格式不正確","win.contour":"2D 等高線平面圖","win.profile":"A–B 地形剖面","win.threshold":"災害判據與閾值","win.borehole":"鑽孔岩土柱狀探針","win.inspector":"圖層、氣象與地質參數","win.compare":"方案 A/B 對比","win.collapse":"折疊","win.close":"關閉","contour.hachure":"示坡線","contour.stream":"河網","contour.hint":"拖拽 A/B 手柄或方向鍵微調（Alt+方向鍵調 B）","profile.dist":"水平距 {v} m","profile.delta":"最大高差 {v} m","profile.slope":"平均坡度 {v}°","profile.abs":"絕對高程","profile.rel":"相對基準","profile.pickA":"點擊地形選擇 A 點","profile.pickB":"點擊地形選擇 B 點","profile.reset":"重設 A/B","profile.ve":"垂直誇大 {v}×","threshold.fos":"滑坡失穩（FoS）","threshold.fosRule":"FoS < 1.0 紅區失穩 · 1.0–1.3 黃區臨界 · ≥ 1.3 綠區穩定","threshold.slideArea":"失穩面積 {v}%","threshold.pore":"孔隙水壓比 m = {v}","threshold.root":"根系黏聚力 {lo}–{hi} kPa","threshold.debris":"泥石流啟動","threshold.rainNow":"當前雨強 {v} mm/d","threshold.rainCrit":"臨界啟動雨強 {v} mm/d","threshold.supply":"供源指數 {v}%","threshold.shear":"溝道切應力 τ = {a} Pa / 臨界 τc = {b} Pa","threshold.start":"起動溝道 {n} 條","threshold.noDebris":"不適用（當前劇本無泥石流溝道）","threshold.damage":"民居受損紅線","threshold.damageRule":"淤埋 ≥ 0.30 m · 地基滑塌（FoS 低於 1.0 且位移大於 0.25 m）· 積水 ≥ 0.40 m","threshold.houses":"逐戶狀態與死因","threshold.houseLine":"#{n} {pos} · {cause} · {metric} m","cause.none":"完好","cause.debris":"泥石流淤埋","cause.slide":"滑坡滑塌","cause.flood":"暴雨積水","borehole.veg":"植被根系層","borehole.weathered":"風化土層","borehole.water":"地下浸潤水位","borehole.bedrock":"基岩","borehole.noPick":"點擊 3D 地形或 2D 等高線圖插入鑽孔標釘","borehole.elev":"高程 {v} m","borehole.slope":"坡度 {v}°","borehole.aspect":"坡向 {v}°","borehole.catchment":"匯水面積 {v} m²","borehole.phi":"內摩擦角 {v}°","borehole.cohesion":"有效黏聚力 {v} kPa","borehole.fos":"安全係數 FoS {v}","borehole.temp":"氣溫 {v} ℃","borehole.precip":"地形降水 {v} mm/d","borehole.depth":"土厚 {v} m","inspector.layers":"專題圖層","view.real":"真實地層","view.fos":"安全係數 FoS","view.slope":"坡度","view.aspect":"坡向","view.flow":"匯流與流域","view.elev":"高程分層","view.temp":"氣溫分布","view.precip":"地形降水","inspector.display":"顯示疊加","view.contours":"等高線","view.hachure":"示坡線","view.kmGrid":"公里格網","view.wire":"線框","view.xray":"線框透視","view.base":"地質塊體底座","view.windArrows":"風場箭頭","view.parts":"地貌部位標註","view.colorblind":"色覺輔助紋理","inspector.weather":"氣象沙盤","weather.windDir":"風向 {n}°","weather.windSpeed":"風速 {n} m/s","weather.t0":"海平面氣溫 {n} ℃","weather.summitTemp":"山頂氣溫 {v} ℃","weather.windward":"迎風坡均雨 {v} mm/d","weather.leeward":"背風坡均雨 {v} mm/d","weather.foehn":"最大焚風增溫 +{v} ℃","inspector.geo":"地質參數","geo.soil":"土質","geo.soilZ":"土厚 {n} m","geo.veg":"基底植被 {n}%","geo.ve":"垂直誇大 {n}×","geo.labOnly":"自由沙盤模式可調","soil.sand":"砂土","soil.loam":"壤土","soil.clay":"黏土","geo.contourStep":"等高距 {v} m","measure.hint":"依次點擊地形兩點測距","measure.dh":"水平距 {v} m","measure.ds":"地表距 {v} m","measure.dz":"高差 {v} m","measure.slope":"平均坡度 {v}°","compare.planA":"方案 A","compare.planB":"方案 B","compare.saveA":"保存為方案 A","compare.saveB":"保存為方案 B","compare.empty":"暴雨模擬結束後保存方案，再並排比較預算、工程量、受損戶數與星級。","compare.budget":"剩餘預算","compare.works":"工程量（樹/溝/牆）","compare.damaged":"受損戶數","compare.stars":"星級","compare.volume":"滑坡方量","compare.before":"暴雨前","compare.after":"災後","lecture.title":"教學導覽","lecture.prev":"上一步","lecture.next":"下一步","lecture.exit":"退出導覽","lecture.step":"第 {n} / 7 步","misc.title":"高中地理與地災易錯點","misc.demo":"一鍵在沙盤中演示","citations.title":"公式與出處","citations.note":"係數取值見各公式說明，未查到文獻的一律標為演示設定。","citations.group.debris":"泥石流判據與流動","citations.group.slope":"邊坡穩定與滑坡","citations.group.erosion":"土壤侵蝕與流域","result.title":"災情復盤","result.grade":"綜合評級 {g}","result.grade.S":"S 級 · 零損傷高效益","result.grade.A":"A 級 · 達標","result.grade.B":"B 級 · 部分受損","result.grade.C":"C 級 · 嚴重受損","result.stars":"{n} 星","result.baseline":"零干預基線：受損 {d} 戶 · 方量 {v} m³","result.baselinePending":"零干預基線計算中…","result.houses":"逐戶受損與搬遷明細","result.noDamage":"無民居受損","result.badges":"實訓勳章","result.newBadges":"新解鎖：{list}","result.again":"再試一次","result.exportHtml":"匯出實驗報告 HTML","result.exportPng":"匯出測繪截圖 PNG","result.compare":"分屏對比","result.goalPass":"防災達標：受損率不超過 {p}%","result.goalFail":"未達標：受損率超過 {p}%","result.conclusion.zhejiang":"植被根系提高土體黏聚力，截水溝降低孔隙水壓，坡腳擋土牆攔擋下滑土體；三者配合能減少坡腳民居受損。","result.conclusion.southwest":"溝口沖積扇是泥石流堆積區；擋土牆攔擋或引導泥石流，遷建安全新址能避免人員財產損失。","result.conclusion.free":"地形坡度、降雨與植被共同決定邊坡穩定；動手改一改，看失穩面積和村落受損怎麼變。","badge.zero_loss":"零損衛士","badge.eco_first":"生態優先","badge.precise_relocate":"精準遷村","badge.frugal":"精打細算","badge.turnaround":"逆天改命","badge.master":"全能總工","report.title":"地質災害推演實驗報告","report.q1":"對比零干預基線，你的工程組合各自減少了哪一類受損？","report.q2":"遷入溝道的新址在暴雨中是否仍然受損？說明選址為什麼要看 FoS、坡度與溝道。","report.q3":"若把雨強從 50 mm/d 提高到 100 mm/d，孔隙水壓比與失穩面積會怎樣變化？","report.footer":"本報告由離線沙盤在瀏覽器本地生成，無真實資料。","report.scenario":"劇本","report.landform":"地貌","report.params":"參數","unit.m":"m","unit.km":"km","unit.mm_d":"mm/d","unit.deg":"°","unit.mps":"m/s","unit.c":"℃","unit.pct":"%","unit.m3":"m³","unit.m2":"m²","unit.kpa":"kPa","hover.house":"民居 #{n} · 淤積 {d} m {op} {t} m","label.village":"山谷村落 · {n} 戶","label.villageNew":"新村 · {n} 戶","label.dist":"Dh {dh} m · Ds {ds} m · ΔH {dz} m","pos.orig":"原址","pos.new":"新址","snap.done":"已保存方案"},qg={"app.title":"Geohazard & Terrain Survey Sandbox","status.ready":"Standby","status.running":"Storm running","status.eroding":"Erosion running","status.done":"Review","mode.defense":"Defense Drill","mode.lab":"Free Sandbox","scenario.zhejiang":"Zhejiang Hills","scenario.southwest":"SW Alpine Gorge","scenario.free":"Free Sandbox","hud.goal":"Goal: village damage rate ≤ {p}%","hud.badges":"Badges {n}/6","top.winContour":"2D Contours","top.winProfile":"A–B Profile","top.winThreshold":"Thresholds","top.winBorehole":"Borehole","top.winInspector":"Layers & Data","top.winCompare":"Plans","top.measure":"Measure","top.lecture":"Guided Tour","top.misconceptions":"Misconceptions","top.citations":"Formulas & Sources","top.export":"Export","export.png":"Survey screenshot PNG","export.svg":"Contour vector SVG","export.html":"Lab report HTML","export.link":"Copy #s= share link","export.json":"Export JSON project","export.import":"Import JSON project","export.resetLayout":"Reset window layout","theme.atlas":"Atlas","theme.night":"Night","theme.projector":"Projector","camera.persp":"Perspective","camera.top":"Top-down","camera.low":"Low side","camera.village":"Village","camera.profile":"Profile view","camera.orbit":"Orbit","landform.alpine":"Alpine Gorge","landform.karst":"Karst Peaks","landform.volcano":"Volcano","landform.coast":"Coastal Bay","landform.plain":"Alluvial Plain","landform.terrace":"Hilly Terraces","landform.dune":"Sand Dunes","part.mixed":"Mixed relief","part.peak":"Peak","part.ridge":"Ridge","part.valley":"Valley","part.saddle":"Saddle","part.cliff":"Cliff","part.basin":"Basin","dune.barchan":"Barchan","dune.transverse":"Transverse","dune.longitudinal":"Longitudinal","lab.partPreset":"Landform part preset","lab.randomSeed":"Random seed","lab.seed":"Seed {n}","lab.singlePeak":"Single cone (no side cone)","brush.forest":"Plant trees","brush.ditch":"Drainage ditch","brush.wall":"Toe retaining wall","brush.evacuate":"Relocate village","brush.mech.forest":"Root cohesion","brush.mech.ditch":"Lower pore pressure","brush.mech.wall":"Block debris flow","brush.mech.evacuate":"Safe new site","brush.costGrid":"{n} pts / cell","brush.costHouse":"{n} pts / house","brush.raise":"Raise","brush.lower":"Lower","brush.smooth":"Smooth","brush.trench":"Trench","brush.radius":"Radius {n} cells","brush.free":"Free","dock.houses":"Village houses ({n} total)","dock.origSafe":"Orig. safe {n}","dock.relocated":"Relocated {n}","dock.damaged":"Damaged {n}","dock.budget":"Budget left {left} / {max}","dock.budgetFree":"Free sandbox · unlimited budget","dock.budgetHint":"(cost deducted below terrain tools)","dock.erosion":"Fluvial erosion step","dock.relocateStep":"Step 1: pick a house (or [Relocate all]) → Step 2: pick a new site on the 3D terrain or 2D contour map","dock.relocateAll":"Relocate all","dock.cancelPick":"Cancel","rain.label":"Daily rainfall","rain.mod":"Moderate","rain.heavy":"Heavy","rain.storm":"Storm","rain.extreme":"Extreme","action.undo":"Undo","action.undoN":"Undo ({n})","action.start":"Start storm","action.pause":"Pause","action.reset":"Reset","hint.budgetEmpty":"Budget exhausted — no more works","hint.relocated":"Relocated {n} houses","hint.selectHouse":"Click a house, or click [Relocate all]","hint.pickSite":"Pick a new site on 3D terrain or 2D map (green=safe amber=warn red=danger)","hint.siteSafe":"Safe site: adequate FoS, gentle slope, off-channel","hint.siteWarn":"Caution: FoS or slope near threshold, or near channel","hint.siteDanger":"Danger: low FoS, steep slope, in channel or below water","hint.erosionDone":"Erosion step: max incision {v} m","hint.erosionNone":"No incising channel left on this terrain","hint.noHouse":"No house to relocate nearby","hint.copied":"#s= share link copied","hint.imported":"JSON project imported","hint.importFail":"Invalid JSON project","win.contour":"2D Contour Map","win.profile":"A–B Terrain Profile","win.threshold":"Hazard Criteria & Thresholds","win.borehole":"Borehole Soil Column","win.inspector":"Layers, Weather & Geology","win.compare":"Plan A/B Compare","win.collapse":"Collapse","win.close":"Close","contour.hachure":"Hachures","contour.stream":"Streams","contour.hint":"Drag A/B handles or use arrow keys (Alt+arrows for B)","profile.dist":"Horizontal {v} m","profile.delta":"Max relief {v} m","profile.slope":"Mean slope {v}°","profile.abs":"Absolute","profile.rel":"Relative","profile.pickA":"Click terrain to pick A","profile.pickB":"Click terrain to pick B","profile.reset":"Reset A/B","profile.ve":"Vertical exaggeration {v}×","threshold.fos":"Slope stability (FoS)","threshold.fosRule":"FoS < 1.0 unstable · 1.0–1.3 critical · ≥ 1.3 stable","threshold.slideArea":"Unstable area {v}%","threshold.pore":"Pore pressure ratio m = {v}","threshold.root":"Root cohesion {lo}–{hi} kPa","threshold.debris":"Debris-flow initiation","threshold.rainNow":"Rain now {v} mm/d","threshold.rainCrit":"Critical rain {v} mm/d","threshold.supply":"Supply index {v}%","threshold.shear":"Bed shear τ = {a} Pa / critical τc = {b} Pa","threshold.start":"Starting channels {n}","threshold.noDebris":"Not applicable (no debris channel in this scenario)","threshold.damage":"House damage thresholds","threshold.damageRule":"Burial ≥ 0.30 m · foundation slide (FoS below 1.0 & disp over 0.25 m) · ponding ≥ 0.40 m","threshold.houses":"Per-house status & cause","threshold.houseLine":"#{n} {pos} · {cause} · {metric} m","cause.none":"Intact","cause.debris":"Debris burial","cause.slide":"Landslide","cause.flood":"Rain ponding","borehole.veg":"Root zone","borehole.weathered":"Weathered soil","borehole.water":"Water table","borehole.bedrock":"Bedrock","borehole.noPick":"Click the 3D terrain or 2D map to place a borehole pin","borehole.elev":"Elevation {v} m","borehole.slope":"Slope {v}°","borehole.aspect":"Aspect {v}°","borehole.catchment":"Catchment {v} m²","borehole.phi":"Friction angle {v}°","borehole.cohesion":"Effective cohesion {v} kPa","borehole.fos":"FoS {v}","borehole.temp":"Air temp {v} ℃","borehole.precip":"Orographic rain {v} mm/d","borehole.depth":"Soil depth {v} m","inspector.layers":"Thematic layers","view.real":"Real strata","view.fos":"Safety factor FoS","view.slope":"Slope","view.aspect":"Aspect","view.flow":"Flow & catchment","view.elev":"Hypsometric","view.temp":"Temperature","view.precip":"Orographic rain","inspector.display":"Overlays","view.contours":"Contours","view.hachure":"Hachures","view.kmGrid":"km grid","view.wire":"Wireframe","view.xray":"X-ray wire","view.base":"Geologic block base","view.windArrows":"Wind arrows","view.parts":"Landform part labels","view.colorblind":"Color-blind texture","inspector.weather":"Weather sandbox","weather.windDir":"Wind dir {n}°","weather.windSpeed":"Wind speed {n} m/s","weather.t0":"Sea-level temp {n} ℃","weather.summitTemp":"Summit temp {v} ℃","weather.windward":"Windward rain {v} mm/d","weather.leeward":"Leeward rain {v} mm/d","weather.foehn":"Max foehn warming +{v} ℃","inspector.geo":"Geology","geo.soil":"Soil","geo.soilZ":"Soil depth {n} m","geo.veg":"Baseline veg {n}%","geo.ve":"Vertical exaggeration {n}×","geo.labOnly":"Editable in Free Sandbox","soil.sand":"Sand","soil.loam":"Loam","soil.clay":"Clay","geo.contourStep":"Contour interval {v} m","measure.hint":"Click two terrain points to measure","measure.dh":"Horizontal {v} m","measure.ds":"Surface {v} m","measure.dz":"Relief {v} m","measure.slope":"Mean slope {v}°","compare.planA":"Plan A","compare.planB":"Plan B","compare.saveA":"Save as Plan A","compare.saveB":"Save as Plan B","compare.empty":"Save plans after a storm to compare budget, works, damage and stars side by side.","compare.budget":"Budget left","compare.works":"Works (tree/ditch/wall)","compare.damaged":"Damaged houses","compare.stars":"Stars","compare.volume":"Slide volume","compare.before":"Before storm","compare.after":"After storm","lecture.title":"Guided Tour","lecture.prev":"Prev","lecture.next":"Next","lecture.exit":"Exit tour","lecture.step":"Step {n} / 7","misc.title":"Geography Misconceptions","misc.demo":"Demo in sandbox","citations.title":"Formulas & Sources","citations.note":"Coefficients are documented per formula; items without a source are marked as demo settings.","citations.group.debris":"Debris-flow criteria & flow","citations.group.slope":"Slope stability & landslides","citations.group.erosion":"Soil erosion & catchments","result.title":"Storm Review","result.grade":"Grade {g}","result.grade.S":"S · Zero loss, high efficiency","result.grade.A":"A · Goal met","result.grade.B":"B · Partial damage","result.grade.C":"C · Severe damage","result.stars":"{n} stars","result.baseline":"No-intervention baseline: {d} damaged · {v} m³","result.baselinePending":"Computing baseline…","result.houses":"Per-house damage & relocation","result.noDamage":"No house damaged","result.badges":"Drill badges","result.newBadges":"Unlocked: {list}","result.again":"Try again","result.exportHtml":"Export report HTML","result.exportPng":"Export screenshot PNG","result.compare":"Split compare","result.goalPass":"Goal met: damage rate ≤ {p}%","result.goalFail":"Not met: damage rate exceeds {p}%","result.conclusion.zhejiang":"Roots raise soil cohesion, ditches lower pore pressure, toe walls block sliding soil; together they protect footslope houses.","result.conclusion.southwest":"The fan at the gorge mouth is a debris deposition zone; walls block or guide debris, and relocating to a safe site avoids loss.","result.conclusion.free":"Slope, rainfall and vegetation jointly control stability; edit the terrain and watch unstable area and village damage change.","badge.zero_loss":"Zero-loss Guardian","badge.eco_first":"Ecology First","badge.precise_relocate":"Precise Relocation","badge.frugal":"Cost Saver","badge.turnaround":"Game Changer","badge.master":"Master Engineer","report.title":"Geohazard Drill Lab Report","report.q1":"Compared with the no-intervention baseline, which damage type did each of your works reduce?","report.q2":"Does a new site inside the channel still get damaged in the storm? Explain why site selection checks FoS, slope and channels.","report.q3":"If rainfall rises from 50 to 100 mm/d, how do pore pressure ratio and unstable area change?","report.footer":"Generated locally in the browser by an offline sandbox; no real data.","report.scenario":"Scenario","report.landform":"Landform","report.params":"Parameters","unit.m":"m","unit.km":"km","unit.mm_d":"mm/d","unit.deg":"°","unit.mps":"m/s","unit.c":"℃","unit.pct":"%","unit.m3":"m³","unit.m2":"m²","unit.kpa":"kPa","hover.house":"House #{n} · deposit {d} m {op} {t} m","label.village":"Valley village · {n} houses","label.villageNew":"New village · {n} houses","label.dist":"Dh {dh} m · Ds {ds} m · ΔH {dz} m","pos.orig":"Original site","pos.new":"New site","snap.done":"Plan saved"},$g={steps:[{id:"s1",title:"一张平面图，藏着整座山",body:"切到正射俯视并压平垂直夸大，同时打开 2D 等高线图：平面上的每一条闭合曲线，都是山上同一高度的点连成的线。"},{id:"s2",title:"让等高线站起来",body:"还原垂直夸大倍率，回到斜视全景：平面上的等高线立刻变成有高有低的三维山体，等高线越密的地方坡越陡。"},{id:"s3",title:"疏密就是坡度",body:"切到坡度专题图层：颜色越红坡度越陡。对比等高线疏密与坡度色带，验证「密陡疏缓」。"},{id:"s4",title:"凸低为脊，凸高为谷",body:"切到汇流与流域图层，打开示坡线与地貌部位标注：等高线向低处凸出是山脊，向高处凸出是山谷，山谷是水流汇集的通道。"},{id:"s5",title:"切一刀，看地形剖面",body:"切到剖面正视机位并打开 A–B 剖面窗：沿剖面线读取高程变化，曲线下方的色带标出每段的 FoS 风险。"},{id:"s6",title:"为何泥石流专挑山谷冲",body:"切到村落近景并打开灾害阈值窗：沟道纵比降、汇水面积与物源共同决定泥石流是否启动，沟口冲积扇正是村落所在的危险区。"},{id:"s7",title:"工程减灾与科学迁村",body:"回到斜视全景：底部工程台可植树、挖截水沟、筑挡土墙与异地搬迁，暴雨模拟后逐户核对受损死因。"}],cards:[{id:"c1",title:"等高线会相交吗？",body:"同一高度面上，两条等高线不可能相交；只有在陡崖处，多条等高线才会重合在一起，形成锯齿状的陡崖符号。",demo:"part-cliff"},{id:"c2",title:"凸低为脊，凸高为谷",body:"等高线向海拔低处凸出，中间比两侧高，是山脊；向海拔高处凸出，中间比两侧低，是山谷。判断要看凸出方向指向高处还是低处。",demo:"part-ridge"},{id:"c3",title:"疏密判坡度有前提",body:"同一幅图、同一等高距下，等高线越密坡度越陡；不同图幅之间必须先换算等高距与比例尺，不能直接比疏密。",demo:"part-valley"},{id:"c4",title:"示坡线指向哪里？",body:"示坡线是垂直于等高线、指向海拔降低方向的小短线，用来标出山脊两侧的下坡方向，不能把它当作水流方向。",demo:"part-peak"},{id:"c5",title:"垂直夸大不是真实坡度",body:"为了看清起伏把垂直方向放大后，画面上山坡看起来更陡，但真实坡度必须用水平距与高差直接计算，不能用夸大后的图量角。",demo:"part-saddle"},{id:"c6",title:"陡崖相对高度怎么算？",body:"陡崖处有 n 条等高线重合、等高距为 d 时，相对高度 H 满足 (n−1)d ≤ H < (n+1)d，不能直接写成 n·d。",demo:"part-cliff"},{id:"c7",title:"暴雨为什么会触发滑坡？",body:"降雨入渗抬高地下水位，孔隙水压比 m 随雨强增大，有效应力下降，无限边坡安全系数 FoS 随之降低，低于 1.0 时失稳。",demo:"terrace"},{id:"c8",title:"泥石流为什么堆在沟口？",body:"泥石流沿沟道下泄，到沟口坡度骤减、断面展宽，流速下降，固体物质在沟口堆积成扇形冲积扇，所以扇体上不宜建村。",demo:"alpine"},{id:"c9",title:"植树能挡住所有滑坡吗？",body:"植被根系提高土体黏聚力，但只对浅层滑坡有效；陡崖垮塌、深厚滑坡与沟道泥石流不能只靠植树，需要配合截排水与拦挡工程。",demo:"karst"},{id:"c10",title:"迁村选址要看什么？",body:"新址要同时满足 FoS 充足、坡度平缓、避开沟道与冲积扇、高于洪水位；迁入沟道的新址在暴雨中依然会受损。",demo:"part-basin"}]},Yg={steps:[{id:"s1",title:"一張平面圖，藏著整座山",body:"切到正射俯視並壓平垂直誇大，同時打開 2D 等高線圖：平面上的每一條閉合曲線，都是山上同一高度的點連成的線。"},{id:"s2",title:"讓等高線站起來",body:"還原垂直誇大倍率，回到斜視全景：平面上的等高線立刻變成有高有低的三維山體，等高線越密的地方坡越陡。"},{id:"s3",title:"疏密就是坡度",body:"切到坡度專題圖層：顏色越紅坡度越陡。對比等高線疏密與坡度色帶，驗證「密陡疏緩」。"},{id:"s4",title:"凸低為脊，凸高為谷",body:"切到匯流與流域圖層，打開示坡線與地貌部位標註：等高線向低處凸出是山脊，向高處凸出是山谷，山谷是水流匯集的通道。"},{id:"s5",title:"切一刀，看地形剖面",body:"切到剖面正視機位並打開 A–B 剖面窗：沿剖面線讀取高程變化，曲線下方的色帶標出每段的 FoS 風險。"},{id:"s6",title:"為何泥石流專挑山谷衝",body:"切到村落近景並打開災害閾值窗：溝道縱比降、匯水面積與物源共同決定泥石流是否啟動，溝口沖積扇正是村落所在的危險區。"},{id:"s7",title:"工程減災與科學遷村",body:"回到斜視全景：底部工程台可植樹、挖截水溝、築擋土牆與異地搬遷，暴雨模擬後逐戶核對受損死因。"}],cards:[{id:"c1",title:"等高線會相交嗎？",body:"同一高度面上，兩條等高線不可能相交；只有在陡崖處，多條等高線才會重合在一起，形成鋸齒狀的陡崖符號。",demo:"part-cliff"},{id:"c2",title:"凸低為脊，凸高為谷",body:"等高線向海拔低處凸出，中間比兩側高，是山脊；向海拔高處凸出，中間比兩側低，是山谷。判斷要看凸出方向指向高處還是低處。",demo:"part-ridge"},{id:"c3",title:"疏密判坡度有前提",body:"同一幅圖、同一等高距下，等高線越密坡度越陡；不同圖幅之間必須先換算等高距與比例尺，不能直接比疏密。",demo:"part-valley"},{id:"c4",title:"示坡線指向哪裡？",body:"示坡線是垂直於等高線、指向海拔降低方向的小短線，用來標出山脊兩側的下坡方向，不能把它當作水流方向。",demo:"part-peak"},{id:"c5",title:"垂直誇大不是真實坡度",body:"為了看清起伏把垂直方向放大後，畫面上山坡看起來更陡，但真實坡度必須用水平距與高差直接計算，不能用誇大後的圖量角。",demo:"part-saddle"},{id:"c6",title:"陡崖相對高度怎麼算？",body:"陡崖處有 n 條等高線重合、等高距為 d 時，相對高度 H 滿足 (n−1)d ≤ H < (n+1)d，不能直接寫成 n·d。",demo:"part-cliff"},{id:"c7",title:"暴雨為什麼會觸發滑坡？",body:"降雨入滲抬高地下水位，孔隙水壓比 m 隨雨強增大，有效應力下降，無限邊坡安全係數 FoS 隨之降低，低於 1.0 時失穩。",demo:"terrace"},{id:"c8",title:"泥石流為什麼堆在溝口？",body:"泥石流沿溝道下洩，到溝口坡度驟減、斷面展寬，流速下降，固體物質在溝口堆積成扇形沖積扇，所以扇體上不宜建村。",demo:"alpine"},{id:"c9",title:"植樹能擋住所有滑坡嗎？",body:"植被根系提高土體黏聚力，但只對淺層滑坡有效；陡崖垮塌、深厚滑坡與溝道泥石流不能只靠植樹，需要配合截排水與攔擋工程。",demo:"karst"},{id:"c10",title:"遷村選址要看什麼？",body:"新址要同時滿足 FoS 充足、坡度平緩、避開溝道與沖積扇、高於洪水位；遷入溝道的新址在暴雨中依然會受損。",demo:"part-basin"}]},Kg={steps:[{id:"s1",title:"A flat map hides a whole mountain",body:"Switch to top-down view, flatten the vertical exaggeration and open the 2D contour map: each closed curve joins points of equal elevation."},{id:"s2",title:"Make contours stand up",body:"Restore the vertical exaggeration and return to perspective: the flat contours become a 3D mountain, and closer contours mean steeper slopes."},{id:"s3",title:"Spacing is slope",body:'Switch to the slope layer: redder means steeper. Compare contour spacing with the slope bands to confirm "close = steep, wide = gentle".'},{id:"s4",title:"Convex to low = ridge, convex to high = valley",body:"Switch to the flow layer, turn on hachures and part labels: contours bulging toward lower ground mark a ridge, toward higher ground a valley where water collects."},{id:"s5",title:"Slice it and read the profile",body:"Switch to the profile camera and open the A–B profile window: read elevation along the line, and the band below the curve shows FoS risk per segment."},{id:"s6",title:"Why debris flows rush down valleys",body:"Switch to the village view and open the threshold window: channel slope, catchment area and supply decide initiation; the fan at the gorge mouth is the danger zone."},{id:"s7",title:"Engineering and scientific relocation",body:"Return to perspective: plant trees, dig ditches, build toe walls or relocate houses in the bottom dock, then check each house cause after the storm."}],cards:[{id:"c1",title:"Can contour lines cross?",body:"On the same elevation surface two contours cannot cross; only at a cliff do several contours coincide, forming the jagged cliff symbol.",demo:"part-cliff"},{id:"c2",title:"Convex low = ridge, convex high = valley",body:"Contours bulging toward lower elevation mean the middle is higher — a ridge. Bulging toward higher elevation means a valley. Check the direction of the bulge.",demo:"part-ridge"},{id:"c3",title:"Spacing-to-slope needs a precondition",body:"On the same map with the same contour interval, closer contours mean steeper slopes; across different maps you must convert interval and scale first.",demo:"part-valley"},{id:"c4",title:"Where do hachures point?",body:"Hachure ticks are short lines perpendicular to contours pointing downhill, marking the downhill side of a ridge; they are not flow directions.",demo:"part-peak"},{id:"c5",title:"Exaggeration is not real slope",body:"Amplifying the vertical axis makes slopes look steeper on screen, but real slope must be computed from horizontal distance and relief, not measured on an exaggerated model.",demo:"part-saddle"},{id:"c6",title:"Cliff relative height formula",body:"If n contours coincide at a cliff with interval d, the relative height H satisfies (n−1)d ≤ H < (n+1)d, not simply n·d.",demo:"part-cliff"},{id:"c7",title:"Why storms trigger landslides",body:"Rainfall raises the water table and pore pressure ratio m, reducing effective stress; the infinite-slope FoS drops and failure occurs below 1.0.",demo:"terrace"},{id:"c8",title:"Why debris piles up at the gorge mouth",body:"Debris slows and spreads where the channel leaves the gorge, depositing a fan; building villages on the fan is dangerous.",demo:"alpine"},{id:"c9",title:"Can trees stop every landslide?",body:"Roots add cohesion and help shallow slides only; cliff collapse, deep slides and channel debris flows also need drainage and retaining works.",demo:"karst"},{id:"c10",title:"What makes a safe relocation site?",body:"A new site needs adequate FoS, gentle slope, no channel or fan, and ground above flood level; a site inside the channel still gets damaged in the storm.",demo:"part-basin"}]},ta=["zh-CN","zh-TW","en"],Sr={"zh-CN":Xg,"zh-TW":jg,en:qg},Yu={"zh-CN":$g,"zh-TW":Yg,en:Kg},If="geo_v5_locale",Zg=new Set;function Jg(){try{const n=localStorage.getItem(If);if(n&&Sr[n])return n}catch{}return ta[0]}let xi=Jg();function Nf(){return xi}function Qg(n){if(!Sr[n]||n===xi)return xi;xi=n;try{localStorage.setItem(If,n)}catch{}typeof document<"u"&&(document.documentElement.lang=n),typeof window<"u"&&window.dispatchEvent(new Event("geo-locale"));for(const t of Zg)t(xi);return xi}function V(n,t){let i=(Sr[xi]||Sr[ta[0]])[n];return i==null&&(i=Sr[ta[0]][n]??n),t&&(i=i.replace(/\{(\w+)\}/g,(o,r)=>t[r]==null?o:String(t[r]))),i}function Uf(){return Yu[xi]||Yu[ta[0]]}let Qe=null,Ii=null,Ia=!1;function ea(n){try{if(typeof window>"u")return;const t=window.AudioContext||window.webkitAudioContext;if(!t)return;if(!n){Ii&&Qe&&Ii.gain.setTargetAtTime(0,Qe.currentTime,.18);return}if(!Qe){Qe=new t;const i=Math.floor(Qe.sampleRate*2),o=Qe.createBuffer(1,i,Qe.sampleRate),r=o.getChannelData(0);for(let c=0;c<i;c++)r[c]=Math.random()*2-1;const s=Qe.createBufferSource();s.buffer=o,s.loop=!0;const a=Qe.createBiquadFilter();a.type="bandpass",a.frequency.value=1300,a.Q.value=.55,Ii=Qe.createGain(),Ii.gain.value=0,s.connect(a),a.connect(Ii),Ii.connect(Qe.destination),s.start(),Ia=!0}Qe.state==="suspended"&&Qe.resume();const e=Math.min(.32,.03+n/100*.28);Ii.gain.setTargetAtTime(e,Qe.currentTime,.25),Ia||(Ia=!0)}catch{}}const _a=["contour2d","profile","threshold","borehole","inspector","compare"],Zi={contour2d:{w:320,h:396,key:"win.contour"},profile:{w:360,h:268,key:"win.profile"},threshold:{w:344,h:388,key:"win.threshold"},borehole:{w:320,h:366,key:"win.borehole"},inspector:{w:334,h:486,key:"win.inspector"},compare:{w:360,h:300,key:"win.compare"}},Ff="geo_v5_windows",Dl=new Set;let Uo=30,ne=null;function Yc(){return typeof window>"u"?{vw:1440,vh:900}:{vw:window.innerWidth||1440,vh:window.innerHeight||900}}function Yn(n,t,e){const{vw:i,vh:o}=Yc(),r=Zi[n],s=Math.max(8,i-r.w-8),a=Math.max(80,o-132);return{x:Math.max(8,Math.min(s,Math.round(t))),y:Math.max(80,Math.min(a,Math.round(e)))}}function Of(){const{vw:n,vh:t}=Yc(),e=Math.max(8,n-Zi.contour2d.w-12),i={};return _a.forEach((o,r)=>{i[o]={x:16,y:96,open:!1,collapsed:!1,z:30+r}}),i.contour2d={...i.contour2d,...Yn("contour2d",e,84),open:!0,collapsed:!1,z:31},i.threshold={...i.threshold,...Yn("threshold",e-14,84+Zi.contour2d.h+10),open:!0,collapsed:t<820,z:32},i.profile={...i.profile,...Yn("profile",16,t-132-268),open:!1,z:33},i.borehole={...i.borehole,...Yn("borehole",16,96),open:!1,z:34},i.inspector={...i.inspector,...Yn("inspector",e-Zi.inspector.w-12,96),open:!1,z:35},i.compare={...i.compare,...Yn("compare",Math.round(n/2-180),96),open:!1,z:36},i}function t_(){let n=null;try{const e=localStorage.getItem(Ff);e&&(n=JSON.parse(e))}catch{n=null}const t=Of();if(n&&typeof n=="object")for(const e of _a){const i=n[e];if(!i)continue;const o=Yn(e,Number(i.x)||t[e].x,Number(i.y)||t[e].y);t[e]={x:o.x,y:o.y,open:i.open==null?t[e].open:!!i.open,collapsed:!!i.collapsed,z:Number(i.z)||t[e].z}}return t}function e_(){try{localStorage.setItem(Ff,JSON.stringify(ne))}catch{}}function so(){e_();for(const n of Dl)n(ne)}function Ko(){ne||(ne=t_()),Uo=30;for(const n of _a)Uo=Math.max(Uo,ne[n].z||30);return ne}function n_(){return ne||Ko(),ne}function i_(n){return Dl.add(n),()=>Dl.delete(n)}function kf(n){!ne||!ne[n]||(Uo=Math.max(Uo+1,31),ne[n].z=Uo,so())}function yi(n){ne||Ko(),ne[n]&&(ne[n].open=!0,kf(n),so())}function Bf(n){!ne||!ne[n]||(ne[n].open=!1,so())}function o_(n){ne||Ko(),ne[n]&&(ne[n].open?Bf(n):yi(n))}function r_(n){!ne||!ne[n]||(ne[n].collapsed=!ne[n].collapsed,so())}function s_(n,t,e,i=!0){if(!ne||!ne[n])return;const{vw:o,vh:r}=Yc();let s=t,a=e;i&&(s<20&&(s=8),s>o-Zi[n].w-8-12&&(s=o-Zi[n].w-8),a<92&&(a=80),a>r-132-12&&(a=r-132));const c=Yn(n,s,a);ne[n].x=c.x,ne[n].y=c.y,so()}function a_(){ne=Of(),so()}function l_(){if(ne){for(const n of _a){const t=Yn(n,ne[n].x,ne[n].y);ne[n].x=t.x,ne[n].y=t.y}so()}}const Na=[5,10,20,50,100,200],zn=n=>String(n??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function c_(n){for(const t of Na)if(n/t<=18)return t;return Na[Na.length-1]}function u_(n,t,e){const i=c_(n.max-n.min),o=[],r=[],s=[],a=Math.ceil((n.min+1e-6)/i),c=Math.floor((n.max-1e-6)/i);for(let l=a;l<=c;l++){const f=l*i,h=Rc(n,f);let u="",p=null;for(let _=0;_<h.length;_+=4)u+=`M${t(h[_]).toFixed(1)} ${e(h[_+1]).toFixed(1)}L${t(h[_+2]).toFixed(1)} ${e(h[_+3]).toFixed(1)}`,!p&&_===Math.floor(h.length/8)*4&&(p=[t((h[_]+h[_+2])/2),e((h[_+1]+h[_+3])/2)]);if(!u)continue;const d=l%5===0;(d?r:o).push(u),d&&p&&s.push({x:p[0],y:p[1],text:String(Math.round(f))})}return{minor:o,major:r,labels:s,step:i}}function zf(n,t){const e=n.workGrid||n.grid,i=640,o=34,r=i-o*2,s=x=>o+(x+1)/2*r,a=x=>o+(1-(x+1)/2)*r,{minor:c,major:l,labels:f,step:h}=u_(e,s,a),u=t&&t.profile||{a:[-.75,-.35],b:[.75,.35]},p=s(u.a[0]),d=a(u.a[1]),_=s(u.b[0]),g=a(u.b[1]),m=[];m.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${i}" viewBox="0 0 ${i} ${i}">`),m.push('<rect width="100%" height="100%" fill="#fcfbf8"/>'),m.push(`<rect x="${o}" y="${o}" width="${r}" height="${r}" fill="none" stroke="#182026" stroke-width="1.4"/>`),m.push(`<text x="${o}" y="22" font-family="sans-serif" font-size="13" fill="#182026">等高线图 · 等高距 ${h} m · 范围 ${Math.round(e.min)}–${Math.round(e.max)} m</text>`),m.push(`<path d="${c.join("")}" fill="none" stroke="#8c5a32" stroke-width="0.7" opacity="0.75"/>`),m.push(`<path d="${l.join("")}" fill="none" stroke="#5c3b22" stroke-width="1.7"/>`);for(const x of f)m.push(`<text x="${x.x.toFixed(1)}" y="${x.y.toFixed(1)}" font-family="monospace" font-size="10" fill="#3b2010">${x.text}</text>`);return m.push(`<line x1="${p.toFixed(1)}" y1="${d.toFixed(1)}" x2="${_.toFixed(1)}" y2="${g.toFixed(1)}" stroke="#d93829" stroke-width="2" stroke-dasharray="7 4"/>`),m.push(`<circle cx="${p.toFixed(1)}" cy="${d.toFixed(1)}" r="6" fill="#d93829"/><text x="${(p+8).toFixed(1)}" y="${(d-6).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="13" fill="#d93829">A</text>`),m.push(`<circle cx="${_.toFixed(1)}" cy="${g.toFixed(1)}" r="6" fill="#1d64d8"/><text x="${(_+8).toFixed(1)}" y="${(g-6).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="13" fill="#1d64d8">B</text>`),m.push("</svg>"),m.join("")}function h_(n,t){const e=n.workGrid||n.grid,i=Tr(e,t.a,t.b,128),o=460,r=150,s=18;let a=1/0,c=-1/0;for(let _=0;_<i.n;_++)i.h[_]<a&&(a=i.h[_]),i.h[_]>c&&(c=i.h[_]);const l=Math.max(1,c-a),f=_=>s+(o-s*2)*_/(i.n-1),h=_=>r-s-(_-a)/l*(r-s*2);let u="";for(let _=0;_<i.n;_++)u+=`${_===0?"M":"L"}${f(_).toFixed(1)} ${h(i.h[_]).toFixed(1)}`;const p=[],d=e.N;for(let _=0;_<i.n-1;_++){const g=i.j[_]*d+i.i[_],m=n.physics&&n.physics.fos?n.physics.fos[g]:99,x=m<1?"#bf2a2a":m<1.3?"#b4690e":"#1f6f43",b=f(_),v=f(_+1)-b+.6,w=h(i.h[_])+4;p.push(`<rect x="${b.toFixed(1)}" y="${w.toFixed(1)}" width="${v.toFixed(1)}" height="5" fill="${x}"/>`)}return[`<svg xmlns="http://www.w3.org/2000/svg" width="${o}" height="${r}" viewBox="0 0 ${o} ${r}">`,'<rect width="100%" height="100%" fill="#fcfbf8"/>',`<path d="${u}" fill="none" stroke="#0e5a78" stroke-width="2"/>`,p.join(""),`<text x="${s}" y="13" font-family="monospace" font-size="10" fill="#182026">A</text>`,`<text x="${o-s-8}" y="13" font-family="monospace" font-size="10" fill="#182026">B</text>`,"</svg>"].join("")}function Hf(n,t={}){if(!n||typeof document>"u")return null;const e=n.width,i=n.height,o=58,r=34,s=document.createElement("canvas");s.width=e,s.height=i+o+r;const a=s.getContext("2d");a.fillStyle="#fcfbf8",a.fillRect(0,0,s.width,s.height),a.fillStyle="#182026",a.font="bold 20px sans-serif",a.fillText(t.title||"地质灾害与地形测绘沙盘",18,26),a.font="12px monospace",a.fillStyle="#3b4752",a.fillText(t.sub||"",18,46);try{a.drawImage(n,0,o)}catch{}const c=Math.max(1e-4,Number(t.metersPerPx)||1);let l=100;for(const _ of[10,20,50,100,200,500,1e3,2e3])if(_>=c*120){l=_;break}const f=Math.max(20,Math.min(180,l/c)),h=o+i+22;a.strokeStyle="#182026",a.lineWidth=2,a.beginPath(),a.moveTo(18,h),a.lineTo(18+f,h),a.stroke(),a.fillStyle="#182026",a.font="11px monospace",a.fillText(l>=1e3?`${l/1e3} km`:`${l} m`,24+f,h+4);const u=Number(t.azimuth)||0,p=s.width-34,d=h-8;return a.save(),a.translate(p,d),a.rotate(-u),a.fillStyle="#bf2a2a",a.beginPath(),a.moveTo(0,-16),a.lineTo(6,8),a.lineTo(0,4),a.lineTo(-6,8),a.closePath(),a.fill(),a.restore(),a.fillStyle="#182026",a.font="bold 11px sans-serif",a.fillText("N",p-4,d-20),s.toDataURL("image/png")}function d_(n){const t=n.result||{},e=n.grade||{grade:"-",stars:0},i=t.works||{forest:0,ditch:0,wall:0},r=(t.houses||[]).map(c=>`<tr><td>${c.n}</td><td>${c.relocated?"新址":"原址"}</td><td>${c.damaged?"受损":"完好"}</td><td>${zn(n.causeName?n.causeName(c.damageCause):c.damageCause)}</td><td>${Number(c.deposit||0).toFixed(2)} m</td></tr>`).join(""),s=(n.badges||[]).map(c=>`<span class="badge">${zn(n.badgeName?n.badgeName(c):c)}</span>`).join(" ")||"—",a=n.questions||[];return`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${zn(n.title||"实验报告")}</title>
<style>body{font-family:"PingFang SC","Noto Sans SC",sans-serif;color:#182026;background:#fcfbf8;margin:0;padding:28px;line-height:1.6}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;border-bottom:1px solid #cfc8b8;padding-bottom:4px}
.meta{color:#5d6974;font-size:12px;font-family:monospace}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
img,svg{max-width:100%;border:1px solid #cfc8b8;background:#fff}table{width:100%;border-collapse:collapse;font-size:12px}
th,td{border:1px solid #cfc8b8;padding:4px 6px;text-align:left}th{background:#eae5d8}
.badge{display:inline-block;border:1px solid #0e5a78;color:#0e5a78;padding:1px 6px;margin-right:4px;font-size:12px}
.kpi{display:flex;gap:18px;flex-wrap:wrap;font-family:monospace;font-size:13px}.kpi b{font-size:18px}
ol{padding-left:20px}@media print{body{padding:10mm}}</style></head><body>
<h1>${zn(n.title||"地质灾害推演实验报告")}</h1>
<div class="meta">${zn(n.sub||"")} · ${zn(n.dateStr||"")}</div>
<h2>一、实验参数与结果</h2>
<div class="kpi"><span>评级 <b>${zn(e.grade)}</b>（${e.stars} 星）</span><span>受损 <b>${t.damaged}</b> / ${t.total} 户</span>
<span>搬迁 <b>${t.relocated||0}</b> 户</span><span>剩余预算 <b>${t.budgetLeft}</b></span><span>滑坡方量 <b>${Math.round(t.slideVolumeM3||0)}</b> m³</span></div>
<p>工程量：植树 ${i.forest} 株 · 截水排洪沟 ${i.ditch} 格 · 挡土墙 ${i.wall} 格。零干预基线：${n.baseline?`受损 ${n.baseline.damaged} 户`:"计算中"}。</p>
<h2>二、3D 灾后图与 2D 等高线图</h2>
<div class="grid">${n.pngDataUrl?`<img src="${n.pngDataUrl}" alt="3D 截图"/>`:"<p>（无 3D 截图）</p>"}${n.contourSvg||""}</div>
<h2>三、A–B 地形剖面</h2>${n.profileSvg||""}
<h2>四、逐户受损与搬迁明细</h2>
<table><thead><tr><th>#</th><th>位置</th><th>状态</th><th>死因</th><th>淤积</th></tr></thead><tbody>${r}</tbody></table>
<h2>五、已获勋章</h2><p>${s}</p>
<h2>六、探究思考题</h2><ol>${a.map(c=>`<li>${zn(c)}</li>`).join("")}</ol>
<p class="meta">${zn(n.footer||"本报告由离线沙盘在浏览器本地生成，无真实数据。")}</p>
</body></html>`}function Kc(n,t,e="text/plain;charset=utf-8"){if(typeof document>"u")return;const i=new Blob([t],{type:e}),o=URL.createObjectURL(i),r=document.createElement("a");r.href=o,r.download=n,document.body.appendChild(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(o),1500)}function f_(n,t){if(typeof document>"u"||!t)return;const e=document.createElement("a");e.href=t,e.download=n,document.body.appendChild(e),e.click(),e.remove()}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Zc="170",ei={ROTATE:0,DOLLY:1,PAN:2},Si={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},p_=0,Ku=1,m_=2,Gf=1,Vf=2,$n=3,Pi=0,Ke=1,_n=2,Ei=0,Fo=1,Zu=2,Ju=3,Qu=4,g_=5,Xi=100,__=101,v_=102,M_=103,x_=104,y_=200,b_=201,S_=202,w_=203,Ll=204,Il=205,E_=206,A_=207,T_=208,C_=209,R_=210,P_=211,D_=212,L_=213,I_=214,Nl=0,Ul=1,Fl=2,Go=3,Ol=4,kl=5,Bl=6,zl=7,Jc=0,N_=1,U_=2,Ai=0,F_=1,O_=2,k_=3,B_=4,z_=5,H_=6,G_=7,Wf=300,Vo=301,Wo=302,Hl=303,Gl=304,va=306,Vl=1e3,Zn=1001,Wl=1002,cn=1003,V_=1004,Kr=1005,vn=1006,Ua=1007,$i=1008,Un=1009,Xf=1010,jf=1011,Lr=1012,Qc=1013,no=1014,In=1015,Fr=1016,tu=1017,eu=1018,Xo=1020,qf=35902,$f=1021,Yf=1022,Mn=1023,Kf=1024,Zf=1025,Oo=1026,jo=1027,nu=1028,iu=1029,Jf=1030,ou=1031,ru=1033,ks=33776,Bs=33777,zs=33778,Hs=33779,Xl=35840,jl=35841,ql=35842,$l=35843,Yl=36196,Kl=37492,Zl=37496,Jl=37808,Ql=37809,tc=37810,ec=37811,nc=37812,ic=37813,oc=37814,rc=37815,sc=37816,ac=37817,lc=37818,cc=37819,uc=37820,hc=37821,Gs=36492,dc=36494,fc=36495,Qf=36283,pc=36284,mc=36285,gc=36286,W_=3200,X_=3201,su=0,j_=1,bi="",ln="srgb",Zo="srgb-linear",Ma="linear",de="srgb",ho=7680,th=519,q_=512,$_=513,Y_=514,tp=515,K_=516,Z_=517,J_=518,Q_=519,eh=35044,tv=35048,nh="300 es",Jn=2e3,na=2001;class ao{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const o=this._listeners[t];if(o!==void 0){const r=o.indexOf(e);r!==-1&&o.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const o=i.slice(0);for(let r=0,s=o.length;r<s;r++)o[r].call(this,t);t.target=null}}}const He=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Vs=Math.PI/180,_c=180/Math.PI;function Or(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(He[n&255]+He[n>>8&255]+He[n>>16&255]+He[n>>24&255]+"-"+He[t&255]+He[t>>8&255]+"-"+He[t>>16&15|64]+He[t>>24&255]+"-"+He[e&63|128]+He[e>>8&255]+"-"+He[e>>16&255]+He[e>>24&255]+He[i&255]+He[i>>8&255]+He[i>>16&255]+He[i>>24&255]).toLowerCase()}function Ye(n,t,e){return Math.max(t,Math.min(e,n))}function ev(n,t){return(n%t+t)%t}function Fa(n,t,e){return(1-e)*n+e*t}function ir(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function tn(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const nv={DEG2RAD:Vs};class Xt{constructor(t=0,e=0){Xt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,o=t.elements;return this.x=o[0]*e+o[3]*i+o[6],this.y=o[1]*e+o[4]*i+o[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ye(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),o=Math.sin(e),r=this.x-t.x,s=this.y-t.y;return this.x=r*i-s*o+t.x,this.y=r*o+s*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Kt{constructor(t,e,i,o,r,s,a,c,l){Kt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,o,r,s,a,c,l)}set(t,e,i,o,r,s,a,c,l){const f=this.elements;return f[0]=t,f[1]=o,f[2]=a,f[3]=e,f[4]=r,f[5]=c,f[6]=i,f[7]=s,f[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,o=e.elements,r=this.elements,s=i[0],a=i[3],c=i[6],l=i[1],f=i[4],h=i[7],u=i[2],p=i[5],d=i[8],_=o[0],g=o[3],m=o[6],x=o[1],b=o[4],v=o[7],w=o[2],T=o[5],A=o[8];return r[0]=s*_+a*x+c*w,r[3]=s*g+a*b+c*T,r[6]=s*m+a*v+c*A,r[1]=l*_+f*x+h*w,r[4]=l*g+f*b+h*T,r[7]=l*m+f*v+h*A,r[2]=u*_+p*x+d*w,r[5]=u*g+p*b+d*T,r[8]=u*m+p*v+d*A,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],o=t[2],r=t[3],s=t[4],a=t[5],c=t[6],l=t[7],f=t[8];return e*s*f-e*a*l-i*r*f+i*a*c+o*r*l-o*s*c}invert(){const t=this.elements,e=t[0],i=t[1],o=t[2],r=t[3],s=t[4],a=t[5],c=t[6],l=t[7],f=t[8],h=f*s-a*l,u=a*c-f*r,p=l*r-s*c,d=e*h+i*u+o*p;if(d===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/d;return t[0]=h*_,t[1]=(o*l-f*i)*_,t[2]=(a*i-o*s)*_,t[3]=u*_,t[4]=(f*e-o*c)*_,t[5]=(o*r-a*e)*_,t[6]=p*_,t[7]=(i*c-l*e)*_,t[8]=(s*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,o,r,s,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*s+l*a)+s+t,-o*l,o*c,-o*(-l*s+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Oa.makeScale(t,e)),this}rotate(t){return this.premultiply(Oa.makeRotation(-t)),this}translate(t,e){return this.premultiply(Oa.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let o=0;o<9;o++)if(e[o]!==i[o])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Oa=new Kt;function ep(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function ia(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function iv(){const n=ia("canvas");return n.style.display="block",n}const ih={};function Mr(n){n in ih||(ih[n]=!0,console.warn(n))}function ov(n,t,e){return new Promise(function(i,o){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:o();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function rv(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function sv(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const re={enabled:!0,workingColorSpace:Zo,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===de&&(n.r=ni(n.r),n.g=ni(n.g),n.b=ni(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===de&&(n.r=ko(n.r),n.g=ko(n.g),n.b=ko(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===bi?Ma:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function ni(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function ko(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const oh=[.64,.33,.3,.6,.15,.06],rh=[.2126,.7152,.0722],sh=[.3127,.329],ah=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),lh=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);re.define({[Zo]:{primaries:oh,whitePoint:sh,transfer:Ma,toXYZ:ah,fromXYZ:lh,luminanceCoefficients:rh,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:oh,whitePoint:sh,transfer:de,toXYZ:ah,fromXYZ:lh,luminanceCoefficients:rh,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}});let fo;class av{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{fo===void 0&&(fo=ia("canvas")),fo.width=t.width,fo.height=t.height;const i=fo.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=fo}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=ia("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const o=i.getImageData(0,0,t.width,t.height),r=o.data;for(let s=0;s<r.length;s++)r[s]=ni(r[s]/255)*255;return i.putImageData(o,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ni(e[i]/255)*255):e[i]=ni(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let lv=0;class np{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:lv++}),this.uuid=Or(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},o=this.data;if(o!==null){let r;if(Array.isArray(o)){r=[];for(let s=0,a=o.length;s<a;s++)o[s].isDataTexture?r.push(ka(o[s].image)):r.push(ka(o[s]))}else r=ka(o);i.url=r}return e||(t.images[this.uuid]=i),i}}function ka(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?av.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let cv=0;class Ze extends ao{constructor(t=Ze.DEFAULT_IMAGE,e=Ze.DEFAULT_MAPPING,i=Zn,o=Zn,r=vn,s=$i,a=Mn,c=Un,l=Ze.DEFAULT_ANISOTROPY,f=bi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:cv++}),this.uuid=Or(),this.name="",this.source=new np(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=o,this.magFilter=r,this.minFilter=s,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Xt(0,0),this.repeat=new Xt(1,1),this.center=new Xt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Wf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Vl:t.x=t.x-Math.floor(t.x);break;case Zn:t.x=t.x<0?0:1;break;case Wl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Vl:t.y=t.y-Math.floor(t.y);break;case Zn:t.y=t.y<0?0:1;break;case Wl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Ze.DEFAULT_IMAGE=null;Ze.DEFAULT_MAPPING=Wf;Ze.DEFAULT_ANISOTROPY=1;class Ce{constructor(t=0,e=0,i=0,o=1){Ce.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=o}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,o){return this.x=t,this.y=e,this.z=i,this.w=o,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,o=this.z,r=this.w,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*o+s[12]*r,this.y=s[1]*e+s[5]*i+s[9]*o+s[13]*r,this.z=s[2]*e+s[6]*i+s[10]*o+s[14]*r,this.w=s[3]*e+s[7]*i+s[11]*o+s[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,o,r;const c=t.elements,l=c[0],f=c[4],h=c[8],u=c[1],p=c[5],d=c[9],_=c[2],g=c[6],m=c[10];if(Math.abs(f-u)<.01&&Math.abs(h-_)<.01&&Math.abs(d-g)<.01){if(Math.abs(f+u)<.1&&Math.abs(h+_)<.1&&Math.abs(d+g)<.1&&Math.abs(l+p+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(l+1)/2,v=(p+1)/2,w=(m+1)/2,T=(f+u)/4,A=(h+_)/4,E=(d+g)/4;return b>v&&b>w?b<.01?(i=0,o=.707106781,r=.707106781):(i=Math.sqrt(b),o=T/i,r=A/i):v>w?v<.01?(i=.707106781,o=0,r=.707106781):(o=Math.sqrt(v),i=T/o,r=E/o):w<.01?(i=.707106781,o=.707106781,r=0):(r=Math.sqrt(w),i=A/r,o=E/r),this.set(i,o,r,e),this}let x=Math.sqrt((g-d)*(g-d)+(h-_)*(h-_)+(u-f)*(u-f));return Math.abs(x)<.001&&(x=1),this.x=(g-d)/x,this.y=(h-_)/x,this.z=(u-f)/x,this.w=Math.acos((l+p+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class uv extends ao{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ce(0,0,t,e),this.scissorTest=!1,this.viewport=new Ce(0,0,t,e);const o={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:vn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const r=new Ze(o,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];const s=i.count;for(let a=0;a<s;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let o=0,r=this.textures.length;o<r;o++)this.textures[o].image.width=t,this.textures[o].image.height=e,this.textures[o].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,o=t.textures.length;i<o;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new np(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class io extends uv{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class ip extends Ze{constructor(t=null,e=1,i=1,o=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:o},this.magFilter=cn,this.minFilter=cn,this.wrapR=Zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class hv extends Ze{constructor(t=null,e=1,i=1,o=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:o},this.magFilter=cn,this.minFilter=cn,this.wrapR=Zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class oo{constructor(t=0,e=0,i=0,o=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=o}static slerpFlat(t,e,i,o,r,s,a){let c=i[o+0],l=i[o+1],f=i[o+2],h=i[o+3];const u=r[s+0],p=r[s+1],d=r[s+2],_=r[s+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=f,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=d,t[e+3]=_;return}if(h!==_||c!==u||l!==p||f!==d){let g=1-a;const m=c*u+l*p+f*d+h*_,x=m>=0?1:-1,b=1-m*m;if(b>Number.EPSILON){const w=Math.sqrt(b),T=Math.atan2(w,m*x);g=Math.sin(g*T)/w,a=Math.sin(a*T)/w}const v=a*x;if(c=c*g+u*v,l=l*g+p*v,f=f*g+d*v,h=h*g+_*v,g===1-a){const w=1/Math.sqrt(c*c+l*l+f*f+h*h);c*=w,l*=w,f*=w,h*=w}}t[e]=c,t[e+1]=l,t[e+2]=f,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,o,r,s){const a=i[o],c=i[o+1],l=i[o+2],f=i[o+3],h=r[s],u=r[s+1],p=r[s+2],d=r[s+3];return t[e]=a*d+f*h+c*p-l*u,t[e+1]=c*d+f*u+l*h-a*p,t[e+2]=l*d+f*p+a*u-c*h,t[e+3]=f*d-a*h-c*u-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,o){return this._x=t,this._y=e,this._z=i,this._w=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,o=t._y,r=t._z,s=t._order,a=Math.cos,c=Math.sin,l=a(i/2),f=a(o/2),h=a(r/2),u=c(i/2),p=c(o/2),d=c(r/2);switch(s){case"XYZ":this._x=u*f*h+l*p*d,this._y=l*p*h-u*f*d,this._z=l*f*d+u*p*h,this._w=l*f*h-u*p*d;break;case"YXZ":this._x=u*f*h+l*p*d,this._y=l*p*h-u*f*d,this._z=l*f*d-u*p*h,this._w=l*f*h+u*p*d;break;case"ZXY":this._x=u*f*h-l*p*d,this._y=l*p*h+u*f*d,this._z=l*f*d+u*p*h,this._w=l*f*h-u*p*d;break;case"ZYX":this._x=u*f*h-l*p*d,this._y=l*p*h+u*f*d,this._z=l*f*d-u*p*h,this._w=l*f*h+u*p*d;break;case"YZX":this._x=u*f*h+l*p*d,this._y=l*p*h+u*f*d,this._z=l*f*d-u*p*h,this._w=l*f*h-u*p*d;break;case"XZY":this._x=u*f*h-l*p*d,this._y=l*p*h-u*f*d,this._z=l*f*d+u*p*h,this._w=l*f*h+u*p*d;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+s)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,o=Math.sin(i);return this._x=t.x*o,this._y=t.y*o,this._z=t.z*o,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],o=e[4],r=e[8],s=e[1],a=e[5],c=e[9],l=e[2],f=e[6],h=e[10],u=i+a+h;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(f-c)*p,this._y=(r-l)*p,this._z=(s-o)*p}else if(i>a&&i>h){const p=2*Math.sqrt(1+i-a-h);this._w=(f-c)/p,this._x=.25*p,this._y=(o+s)/p,this._z=(r+l)/p}else if(a>h){const p=2*Math.sqrt(1+a-i-h);this._w=(r-l)/p,this._x=(o+s)/p,this._y=.25*p,this._z=(c+f)/p}else{const p=2*Math.sqrt(1+h-i-a);this._w=(s-o)/p,this._x=(r+l)/p,this._y=(c+f)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ye(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const o=Math.min(1,e/i);return this.slerp(t,o),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,o=t._y,r=t._z,s=t._w,a=e._x,c=e._y,l=e._z,f=e._w;return this._x=i*f+s*a+o*l-r*c,this._y=o*f+s*c+r*a-i*l,this._z=r*f+s*l+i*c-o*a,this._w=s*f-i*a-o*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,o=this._y,r=this._z,s=this._w;let a=s*t._w+i*t._x+o*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=s,this._x=i,this._y=o,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-e;return this._w=p*s+e*this._w,this._x=p*i+e*this._x,this._y=p*o+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),f=Math.atan2(l,a),h=Math.sin((1-e)*f)/l,u=Math.sin(e*f)/l;return this._w=s*h+this._w*u,this._x=i*h+this._x*u,this._y=o*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),o=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(o*Math.sin(t),o*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class X{constructor(t=0,e=0,i=0){X.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ch.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ch.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,o=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*o,this.y=r[1]*e+r[4]*i+r[7]*o,this.z=r[2]*e+r[5]*i+r[8]*o,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,o=this.z,r=t.elements,s=1/(r[3]*e+r[7]*i+r[11]*o+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*o+r[12])*s,this.y=(r[1]*e+r[5]*i+r[9]*o+r[13])*s,this.z=(r[2]*e+r[6]*i+r[10]*o+r[14])*s,this}applyQuaternion(t){const e=this.x,i=this.y,o=this.z,r=t.x,s=t.y,a=t.z,c=t.w,l=2*(s*o-a*i),f=2*(a*e-r*o),h=2*(r*i-s*e);return this.x=e+c*l+s*h-a*f,this.y=i+c*f+a*l-r*h,this.z=o+c*h+r*f-s*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,o=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*o,this.y=r[1]*e+r[5]*i+r[9]*o,this.z=r[2]*e+r[6]*i+r[10]*o,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,o=t.y,r=t.z,s=e.x,a=e.y,c=e.z;return this.x=o*c-r*a,this.y=r*s-i*c,this.z=i*a-o*s,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ba.copy(this).projectOnVector(t),this.sub(Ba)}reflect(t){return this.sub(Ba.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ye(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,o=this.z-t.z;return e*e+i*i+o*o}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const o=Math.sin(e)*t;return this.x=o*Math.sin(i),this.y=Math.cos(e)*t,this.z=o*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),o=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=o,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ba=new X,ch=new oo;class lo{constructor(t=new X(1/0,1/0,1/0),e=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(bn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(bn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=bn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let s=0,a=r.count;s<a;s++)t.isMesh===!0?t.getVertexPosition(s,bn):bn.fromBufferAttribute(r,s),bn.applyMatrix4(t.matrixWorld),this.expandByPoint(bn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Zr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Zr.copy(i.boundingBox)),Zr.applyMatrix4(t.matrixWorld),this.union(Zr)}const o=t.children;for(let r=0,s=o.length;r<s;r++)this.expandByObject(o[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,bn),bn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(or),Jr.subVectors(this.max,or),po.subVectors(t.a,or),mo.subVectors(t.b,or),go.subVectors(t.c,or),si.subVectors(mo,po),ai.subVectors(go,mo),Ni.subVectors(po,go);let e=[0,-si.z,si.y,0,-ai.z,ai.y,0,-Ni.z,Ni.y,si.z,0,-si.x,ai.z,0,-ai.x,Ni.z,0,-Ni.x,-si.y,si.x,0,-ai.y,ai.x,0,-Ni.y,Ni.x,0];return!za(e,po,mo,go,Jr)||(e=[1,0,0,0,1,0,0,0,1],!za(e,po,mo,go,Jr))?!1:(Qr.crossVectors(si,ai),e=[Qr.x,Qr.y,Qr.z],za(e,po,mo,go,Jr))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,bn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(bn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Hn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Hn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Hn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Hn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Hn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Hn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Hn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Hn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Hn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Hn=[new X,new X,new X,new X,new X,new X,new X,new X],bn=new X,Zr=new lo,po=new X,mo=new X,go=new X,si=new X,ai=new X,Ni=new X,or=new X,Jr=new X,Qr=new X,Ui=new X;function za(n,t,e,i,o){for(let r=0,s=n.length-3;r<=s;r+=3){Ui.fromArray(n,r);const a=o.x*Math.abs(Ui.x)+o.y*Math.abs(Ui.y)+o.z*Math.abs(Ui.z),c=t.dot(Ui),l=e.dot(Ui),f=i.dot(Ui);if(Math.max(-Math.max(c,l,f),Math.min(c,l,f))>a)return!1}return!0}const dv=new lo,rr=new X,Ha=new X;class co{constructor(t=new X,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):dv.setFromPoints(t).getCenter(i);let o=0;for(let r=0,s=t.length;r<s;r++)o=Math.max(o,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(o),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;rr.subVectors(t,this.center);const e=rr.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),o=(i-this.radius)*.5;this.center.addScaledVector(rr,o/i),this.radius+=o}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ha.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(rr.copy(t.center).add(Ha)),this.expandByPoint(rr.copy(t.center).sub(Ha))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Gn=new X,Ga=new X,ts=new X,li=new X,Va=new X,es=new X,Wa=new X;class kr{constructor(t=new X,e=new X(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Gn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Gn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Gn.copy(this.origin).addScaledVector(this.direction,e),Gn.distanceToSquared(t))}distanceSqToSegment(t,e,i,o){Ga.copy(t).add(e).multiplyScalar(.5),ts.copy(e).sub(t).normalize(),li.copy(this.origin).sub(Ga);const r=t.distanceTo(e)*.5,s=-this.direction.dot(ts),a=li.dot(this.direction),c=-li.dot(ts),l=li.lengthSq(),f=Math.abs(1-s*s);let h,u,p,d;if(f>0)if(h=s*c-a,u=s*a-c,d=r*f,h>=0)if(u>=-d)if(u<=d){const _=1/f;h*=_,u*=_,p=h*(h+s*u+2*a)+u*(s*h+u+2*c)+l}else u=r,h=Math.max(0,-(s*u+a)),p=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(s*u+a)),p=-h*h+u*(u+2*c)+l;else u<=-d?(h=Math.max(0,-(-s*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),p=-h*h+u*(u+2*c)+l):u<=d?(h=0,u=Math.min(Math.max(-r,-c),r),p=u*(u+2*c)+l):(h=Math.max(0,-(s*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),p=-h*h+u*(u+2*c)+l);else u=s>0?-r:r,h=Math.max(0,-(s*u+a)),p=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),o&&o.copy(Ga).addScaledVector(ts,u),p}intersectSphere(t,e){Gn.subVectors(t.center,this.origin);const i=Gn.dot(this.direction),o=Gn.dot(Gn)-i*i,r=t.radius*t.radius;if(o>r)return null;const s=Math.sqrt(r-o),a=i-s,c=i+s;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,o,r,s,a,c;const l=1/this.direction.x,f=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(t.min.x-u.x)*l,o=(t.max.x-u.x)*l):(i=(t.max.x-u.x)*l,o=(t.min.x-u.x)*l),f>=0?(r=(t.min.y-u.y)*f,s=(t.max.y-u.y)*f):(r=(t.max.y-u.y)*f,s=(t.min.y-u.y)*f),i>s||r>o||((r>i||isNaN(i))&&(i=r),(s<o||isNaN(o))&&(o=s),h>=0?(a=(t.min.z-u.z)*h,c=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,c=(t.min.z-u.z)*h),i>c||a>o)||((a>i||i!==i)&&(i=a),(c<o||o!==o)&&(o=c),o<0)?null:this.at(i>=0?i:o,e)}intersectsBox(t){return this.intersectBox(t,Gn)!==null}intersectTriangle(t,e,i,o,r){Va.subVectors(e,t),es.subVectors(i,t),Wa.crossVectors(Va,es);let s=this.direction.dot(Wa),a;if(s>0){if(o)return null;a=1}else if(s<0)a=-1,s=-s;else return null;li.subVectors(this.origin,t);const c=a*this.direction.dot(es.crossVectors(li,es));if(c<0)return null;const l=a*this.direction.dot(Va.cross(li));if(l<0||c+l>s)return null;const f=-a*li.dot(Wa);return f<0?null:this.at(f/s,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class me{constructor(t,e,i,o,r,s,a,c,l,f,h,u,p,d,_,g){me.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,o,r,s,a,c,l,f,h,u,p,d,_,g)}set(t,e,i,o,r,s,a,c,l,f,h,u,p,d,_,g){const m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=o,m[1]=r,m[5]=s,m[9]=a,m[13]=c,m[2]=l,m[6]=f,m[10]=h,m[14]=u,m[3]=p,m[7]=d,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new me().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,o=1/_o.setFromMatrixColumn(t,0).length(),r=1/_o.setFromMatrixColumn(t,1).length(),s=1/_o.setFromMatrixColumn(t,2).length();return e[0]=i[0]*o,e[1]=i[1]*o,e[2]=i[2]*o,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*s,e[9]=i[9]*s,e[10]=i[10]*s,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,o=t.y,r=t.z,s=Math.cos(i),a=Math.sin(i),c=Math.cos(o),l=Math.sin(o),f=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const u=s*f,p=s*h,d=a*f,_=a*h;e[0]=c*f,e[4]=-c*h,e[8]=l,e[1]=p+d*l,e[5]=u-_*l,e[9]=-a*c,e[2]=_-u*l,e[6]=d+p*l,e[10]=s*c}else if(t.order==="YXZ"){const u=c*f,p=c*h,d=l*f,_=l*h;e[0]=u+_*a,e[4]=d*a-p,e[8]=s*l,e[1]=s*h,e[5]=s*f,e[9]=-a,e[2]=p*a-d,e[6]=_+u*a,e[10]=s*c}else if(t.order==="ZXY"){const u=c*f,p=c*h,d=l*f,_=l*h;e[0]=u-_*a,e[4]=-s*h,e[8]=d+p*a,e[1]=p+d*a,e[5]=s*f,e[9]=_-u*a,e[2]=-s*l,e[6]=a,e[10]=s*c}else if(t.order==="ZYX"){const u=s*f,p=s*h,d=a*f,_=a*h;e[0]=c*f,e[4]=d*l-p,e[8]=u*l+_,e[1]=c*h,e[5]=_*l+u,e[9]=p*l-d,e[2]=-l,e[6]=a*c,e[10]=s*c}else if(t.order==="YZX"){const u=s*c,p=s*l,d=a*c,_=a*l;e[0]=c*f,e[4]=_-u*h,e[8]=d*h+p,e[1]=h,e[5]=s*f,e[9]=-a*f,e[2]=-l*f,e[6]=p*h+d,e[10]=u-_*h}else if(t.order==="XZY"){const u=s*c,p=s*l,d=a*c,_=a*l;e[0]=c*f,e[4]=-h,e[8]=l*f,e[1]=u*h+_,e[5]=s*f,e[9]=p*h-d,e[2]=d*h-p,e[6]=a*f,e[10]=_*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(fv,t,pv)}lookAt(t,e,i){const o=this.elements;return sn.subVectors(t,e),sn.lengthSq()===0&&(sn.z=1),sn.normalize(),ci.crossVectors(i,sn),ci.lengthSq()===0&&(Math.abs(i.z)===1?sn.x+=1e-4:sn.z+=1e-4,sn.normalize(),ci.crossVectors(i,sn)),ci.normalize(),ns.crossVectors(sn,ci),o[0]=ci.x,o[4]=ns.x,o[8]=sn.x,o[1]=ci.y,o[5]=ns.y,o[9]=sn.y,o[2]=ci.z,o[6]=ns.z,o[10]=sn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,o=e.elements,r=this.elements,s=i[0],a=i[4],c=i[8],l=i[12],f=i[1],h=i[5],u=i[9],p=i[13],d=i[2],_=i[6],g=i[10],m=i[14],x=i[3],b=i[7],v=i[11],w=i[15],T=o[0],A=o[4],E=o[8],y=o[12],M=o[1],S=o[5],R=o[9],I=o[13],F=o[2],U=o[6],k=o[10],G=o[14],N=o[3],O=o[7],K=o[11],it=o[15];return r[0]=s*T+a*M+c*F+l*N,r[4]=s*A+a*S+c*U+l*O,r[8]=s*E+a*R+c*k+l*K,r[12]=s*y+a*I+c*G+l*it,r[1]=f*T+h*M+u*F+p*N,r[5]=f*A+h*S+u*U+p*O,r[9]=f*E+h*R+u*k+p*K,r[13]=f*y+h*I+u*G+p*it,r[2]=d*T+_*M+g*F+m*N,r[6]=d*A+_*S+g*U+m*O,r[10]=d*E+_*R+g*k+m*K,r[14]=d*y+_*I+g*G+m*it,r[3]=x*T+b*M+v*F+w*N,r[7]=x*A+b*S+v*U+w*O,r[11]=x*E+b*R+v*k+w*K,r[15]=x*y+b*I+v*G+w*it,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],o=t[8],r=t[12],s=t[1],a=t[5],c=t[9],l=t[13],f=t[2],h=t[6],u=t[10],p=t[14],d=t[3],_=t[7],g=t[11],m=t[15];return d*(+r*c*h-o*l*h-r*a*u+i*l*u+o*a*p-i*c*p)+_*(+e*c*p-e*l*u+r*s*u-o*s*p+o*l*f-r*c*f)+g*(+e*l*h-e*a*p-r*s*h+i*s*p+r*a*f-i*l*f)+m*(-o*a*f-e*c*h+e*a*u+o*s*h-i*s*u+i*c*f)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const o=this.elements;return t.isVector3?(o[12]=t.x,o[13]=t.y,o[14]=t.z):(o[12]=t,o[13]=e,o[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],o=t[2],r=t[3],s=t[4],a=t[5],c=t[6],l=t[7],f=t[8],h=t[9],u=t[10],p=t[11],d=t[12],_=t[13],g=t[14],m=t[15],x=h*g*l-_*u*l+_*c*p-a*g*p-h*c*m+a*u*m,b=d*u*l-f*g*l-d*c*p+s*g*p+f*c*m-s*u*m,v=f*_*l-d*h*l+d*a*p-s*_*p-f*a*m+s*h*m,w=d*h*c-f*_*c-d*a*u+s*_*u+f*a*g-s*h*g,T=e*x+i*b+o*v+r*w;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const A=1/T;return t[0]=x*A,t[1]=(_*u*r-h*g*r-_*o*p+i*g*p+h*o*m-i*u*m)*A,t[2]=(a*g*r-_*c*r+_*o*l-i*g*l-a*o*m+i*c*m)*A,t[3]=(h*c*r-a*u*r-h*o*l+i*u*l+a*o*p-i*c*p)*A,t[4]=b*A,t[5]=(f*g*r-d*u*r+d*o*p-e*g*p-f*o*m+e*u*m)*A,t[6]=(d*c*r-s*g*r-d*o*l+e*g*l+s*o*m-e*c*m)*A,t[7]=(s*u*r-f*c*r+f*o*l-e*u*l-s*o*p+e*c*p)*A,t[8]=v*A,t[9]=(d*h*r-f*_*r-d*i*p+e*_*p+f*i*m-e*h*m)*A,t[10]=(s*_*r-d*a*r+d*i*l-e*_*l-s*i*m+e*a*m)*A,t[11]=(f*a*r-s*h*r-f*i*l+e*h*l+s*i*p-e*a*p)*A,t[12]=w*A,t[13]=(f*_*o-d*h*o+d*i*u-e*_*u-f*i*g+e*h*g)*A,t[14]=(d*a*o-s*_*o-d*i*c+e*_*c+s*i*g-e*a*g)*A,t[15]=(s*h*o-f*a*o+f*i*c-e*h*c-s*i*u+e*a*u)*A,this}scale(t){const e=this.elements,i=t.x,o=t.y,r=t.z;return e[0]*=i,e[4]*=o,e[8]*=r,e[1]*=i,e[5]*=o,e[9]*=r,e[2]*=i,e[6]*=o,e[10]*=r,e[3]*=i,e[7]*=o,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],o=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,o))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),o=Math.sin(e),r=1-i,s=t.x,a=t.y,c=t.z,l=r*s,f=r*a;return this.set(l*s+i,l*a-o*c,l*c+o*a,0,l*a+o*c,f*a+i,f*c-o*s,0,l*c-o*a,f*c+o*s,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,o,r,s){return this.set(1,i,r,0,t,1,s,0,e,o,1,0,0,0,0,1),this}compose(t,e,i){const o=this.elements,r=e._x,s=e._y,a=e._z,c=e._w,l=r+r,f=s+s,h=a+a,u=r*l,p=r*f,d=r*h,_=s*f,g=s*h,m=a*h,x=c*l,b=c*f,v=c*h,w=i.x,T=i.y,A=i.z;return o[0]=(1-(_+m))*w,o[1]=(p+v)*w,o[2]=(d-b)*w,o[3]=0,o[4]=(p-v)*T,o[5]=(1-(u+m))*T,o[6]=(g+x)*T,o[7]=0,o[8]=(d+b)*A,o[9]=(g-x)*A,o[10]=(1-(u+_))*A,o[11]=0,o[12]=t.x,o[13]=t.y,o[14]=t.z,o[15]=1,this}decompose(t,e,i){const o=this.elements;let r=_o.set(o[0],o[1],o[2]).length();const s=_o.set(o[4],o[5],o[6]).length(),a=_o.set(o[8],o[9],o[10]).length();this.determinant()<0&&(r=-r),t.x=o[12],t.y=o[13],t.z=o[14],Sn.copy(this);const l=1/r,f=1/s,h=1/a;return Sn.elements[0]*=l,Sn.elements[1]*=l,Sn.elements[2]*=l,Sn.elements[4]*=f,Sn.elements[5]*=f,Sn.elements[6]*=f,Sn.elements[8]*=h,Sn.elements[9]*=h,Sn.elements[10]*=h,e.setFromRotationMatrix(Sn),i.x=r,i.y=s,i.z=a,this}makePerspective(t,e,i,o,r,s,a=Jn){const c=this.elements,l=2*r/(e-t),f=2*r/(i-o),h=(e+t)/(e-t),u=(i+o)/(i-o);let p,d;if(a===Jn)p=-(s+r)/(s-r),d=-2*s*r/(s-r);else if(a===na)p=-s/(s-r),d=-s*r/(s-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=d,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,o,r,s,a=Jn){const c=this.elements,l=1/(e-t),f=1/(i-o),h=1/(s-r),u=(e+t)*l,p=(i+o)*f;let d,_;if(a===Jn)d=(s+r)*h,_=-2*h;else if(a===na)d=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*f,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-d,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let o=0;o<16;o++)if(e[o]!==i[o])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const _o=new X,Sn=new me,fv=new X(0,0,0),pv=new X(1,1,1),ci=new X,ns=new X,sn=new X,uh=new me,hh=new oo;class Cn{constructor(t=0,e=0,i=0,o=Cn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=o}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,o=this._order){return this._x=t,this._y=e,this._z=i,this._order=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const o=t.elements,r=o[0],s=o[4],a=o[8],c=o[1],l=o[5],f=o[9],h=o[2],u=o[6],p=o[10];switch(e){case"XYZ":this._y=Math.asin(Ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-f,p),this._z=Math.atan2(-s,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ye(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-s,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ye(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-s,l));break;case"YZX":this._z=Math.asin(Ye(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-f,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Ye(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-f,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return uh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(uh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return hh.setFromEuler(this),this.setFromQuaternion(hh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Cn.DEFAULT_ORDER="XYZ";class au{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let mv=0;const dh=new X,vo=new oo,Vn=new me,is=new X,sr=new X,gv=new X,_v=new oo,fh=new X(1,0,0),ph=new X(0,1,0),mh=new X(0,0,1),gh={type:"added"},vv={type:"removed"},Mo={type:"childadded",child:null},Xa={type:"childremoved",child:null};class De extends ao{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mv++}),this.uuid=Or(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=De.DEFAULT_UP.clone();const t=new X,e=new Cn,i=new oo,o=new X(1,1,1);function r(){i.setFromEuler(e,!1)}function s(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:o},modelViewMatrix:{value:new me},normalMatrix:{value:new Kt}}),this.matrix=new me,this.matrixWorld=new me,this.matrixAutoUpdate=De.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new au,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return vo.setFromAxisAngle(t,e),this.quaternion.multiply(vo),this}rotateOnWorldAxis(t,e){return vo.setFromAxisAngle(t,e),this.quaternion.premultiply(vo),this}rotateX(t){return this.rotateOnAxis(fh,t)}rotateY(t){return this.rotateOnAxis(ph,t)}rotateZ(t){return this.rotateOnAxis(mh,t)}translateOnAxis(t,e){return dh.copy(t).applyQuaternion(this.quaternion),this.position.add(dh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(fh,t)}translateY(t){return this.translateOnAxis(ph,t)}translateZ(t){return this.translateOnAxis(mh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Vn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?is.copy(t):is.set(t,e,i);const o=this.parent;this.updateWorldMatrix(!0,!1),sr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vn.lookAt(sr,is,this.up):Vn.lookAt(is,sr,this.up),this.quaternion.setFromRotationMatrix(Vn),o&&(Vn.extractRotation(o.matrixWorld),vo.setFromRotationMatrix(Vn),this.quaternion.premultiply(vo.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(gh),Mo.child=t,this.dispatchEvent(Mo),Mo.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(vv),Xa.child=t,this.dispatchEvent(Xa),Xa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Vn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Vn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Vn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(gh),Mo.child=t,this.dispatchEvent(Mo),Mo.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,o=this.children.length;i<o;i++){const s=this.children[i].getObjectByProperty(t,e);if(s!==void 0)return s}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const o=this.children;for(let r=0,s=o.length;r<s;r++)o[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sr,t,gv),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(sr,_v,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,o=e.length;i<o;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,o=e.length;i<o;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,o=e.length;i<o;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const o=this.children;for(let r=0,s=o.length;r<s;r++)o[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const o={};o.uuid=this.uuid,o.type=this.type,this.name!==""&&(o.name=this.name),this.castShadow===!0&&(o.castShadow=!0),this.receiveShadow===!0&&(o.receiveShadow=!0),this.visible===!1&&(o.visible=!1),this.frustumCulled===!1&&(o.frustumCulled=!1),this.renderOrder!==0&&(o.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(o.userData=this.userData),o.layers=this.layers.mask,o.matrix=this.matrix.toArray(),o.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(o.matrixAutoUpdate=!1),this.isInstancedMesh&&(o.type="InstancedMesh",o.count=this.count,o.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(o.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(o.type="BatchedMesh",o.perObjectFrustumCulled=this.perObjectFrustumCulled,o.sortObjects=this.sortObjects,o.drawRanges=this._drawRanges,o.reservedRanges=this._reservedRanges,o.visibility=this._visibility,o.active=this._active,o.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),o.maxInstanceCount=this._maxInstanceCount,o.maxVertexCount=this._maxVertexCount,o.maxIndexCount=this._maxIndexCount,o.geometryInitialized=this._geometryInitialized,o.geometryCount=this._geometryCount,o.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(o.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(o.boundingSphere={center:o.boundingSphere.center.toArray(),radius:o.boundingSphere.radius}),this.boundingBox!==null&&(o.boundingBox={min:o.boundingBox.min.toArray(),max:o.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?o.background=this.background.toJSON():this.background.isTexture&&(o.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(o.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){o.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,f=c.length;l<f;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(o.bindMode=this.bindMode,o.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),o.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));o.material=a}else o.material=r(t.materials,this.material);if(this.children.length>0){o.children=[];for(let a=0;a<this.children.length;a++)o.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){o.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];o.animations.push(r(t.animations,c))}}if(e){const a=s(t.geometries),c=s(t.materials),l=s(t.textures),f=s(t.images),h=s(t.shapes),u=s(t.skeletons),p=s(t.animations),d=s(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),f.length>0&&(i.images=f),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),d.length>0&&(i.nodes=d)}return i.object=o,i;function s(a){const c=[];for(const l in a){const f=a[l];delete f.metadata,c.push(f)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const o=t.children[i];this.add(o.clone())}return this}}De.DEFAULT_UP=new X(0,1,0);De.DEFAULT_MATRIX_AUTO_UPDATE=!0;De.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const wn=new X,Wn=new X,ja=new X,Xn=new X,xo=new X,yo=new X,_h=new X,qa=new X,$a=new X,Ya=new X,Ka=new Ce,Za=new Ce,Ja=new Ce;class En{constructor(t=new X,e=new X,i=new X){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,o){o.subVectors(i,e),wn.subVectors(t,e),o.cross(wn);const r=o.lengthSq();return r>0?o.multiplyScalar(1/Math.sqrt(r)):o.set(0,0,0)}static getBarycoord(t,e,i,o,r){wn.subVectors(o,e),Wn.subVectors(i,e),ja.subVectors(t,e);const s=wn.dot(wn),a=wn.dot(Wn),c=wn.dot(ja),l=Wn.dot(Wn),f=Wn.dot(ja),h=s*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,p=(l*c-a*f)*u,d=(s*f-a*c)*u;return r.set(1-p-d,d,p)}static containsPoint(t,e,i,o){return this.getBarycoord(t,e,i,o,Xn)===null?!1:Xn.x>=0&&Xn.y>=0&&Xn.x+Xn.y<=1}static getInterpolation(t,e,i,o,r,s,a,c){return this.getBarycoord(t,e,i,o,Xn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Xn.x),c.addScaledVector(s,Xn.y),c.addScaledVector(a,Xn.z),c)}static getInterpolatedAttribute(t,e,i,o,r,s){return Ka.setScalar(0),Za.setScalar(0),Ja.setScalar(0),Ka.fromBufferAttribute(t,e),Za.fromBufferAttribute(t,i),Ja.fromBufferAttribute(t,o),s.setScalar(0),s.addScaledVector(Ka,r.x),s.addScaledVector(Za,r.y),s.addScaledVector(Ja,r.z),s}static isFrontFacing(t,e,i,o){return wn.subVectors(i,e),Wn.subVectors(t,e),wn.cross(Wn).dot(o)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,o){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[o]),this}setFromAttributeAndIndices(t,e,i,o){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,o),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return wn.subVectors(this.c,this.b),Wn.subVectors(this.a,this.b),wn.cross(Wn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return En.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return En.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,o,r){return En.getInterpolation(t,this.a,this.b,this.c,e,i,o,r)}containsPoint(t){return En.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return En.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,o=this.b,r=this.c;let s,a;xo.subVectors(o,i),yo.subVectors(r,i),qa.subVectors(t,i);const c=xo.dot(qa),l=yo.dot(qa);if(c<=0&&l<=0)return e.copy(i);$a.subVectors(t,o);const f=xo.dot($a),h=yo.dot($a);if(f>=0&&h<=f)return e.copy(o);const u=c*h-f*l;if(u<=0&&c>=0&&f<=0)return s=c/(c-f),e.copy(i).addScaledVector(xo,s);Ya.subVectors(t,r);const p=xo.dot(Ya),d=yo.dot(Ya);if(d>=0&&p<=d)return e.copy(r);const _=p*l-c*d;if(_<=0&&l>=0&&d<=0)return a=l/(l-d),e.copy(i).addScaledVector(yo,a);const g=f*d-p*h;if(g<=0&&h-f>=0&&p-d>=0)return _h.subVectors(r,o),a=(h-f)/(h-f+(p-d)),e.copy(o).addScaledVector(_h,a);const m=1/(g+_+u);return s=_*m,a=u*m,e.copy(i).addScaledVector(xo,s).addScaledVector(yo,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const op={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ui={h:0,s:0,l:0},os={h:0,s:0,l:0};function Qa(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class St{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const o=t;o&&o.isColor?this.copy(o):typeof o=="number"?this.setHex(o):typeof o=="string"&&this.setStyle(o)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ln){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,re.toWorkingColorSpace(this,e),this}setRGB(t,e,i,o=re.workingColorSpace){return this.r=t,this.g=e,this.b=i,re.toWorkingColorSpace(this,o),this}setHSL(t,e,i,o=re.workingColorSpace){if(t=ev(t,1),e=Ye(e,0,1),i=Ye(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,s=2*i-r;this.r=Qa(s,r,t+1/3),this.g=Qa(s,r,t),this.b=Qa(s,r,t-1/3)}return re.toWorkingColorSpace(this,o),this}setStyle(t,e=ln){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let o;if(o=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const s=o[1],a=o[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(o=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=o[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(s===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ln){const i=op[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ni(t.r),this.g=ni(t.g),this.b=ni(t.b),this}copyLinearToSRGB(t){return this.r=ko(t.r),this.g=ko(t.g),this.b=ko(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ln){return re.fromWorkingColorSpace(Ge.copy(this),t),Math.round(Ye(Ge.r*255,0,255))*65536+Math.round(Ye(Ge.g*255,0,255))*256+Math.round(Ye(Ge.b*255,0,255))}getHexString(t=ln){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=re.workingColorSpace){re.fromWorkingColorSpace(Ge.copy(this),e);const i=Ge.r,o=Ge.g,r=Ge.b,s=Math.max(i,o,r),a=Math.min(i,o,r);let c,l;const f=(a+s)/2;if(a===s)c=0,l=0;else{const h=s-a;switch(l=f<=.5?h/(s+a):h/(2-s-a),s){case i:c=(o-r)/h+(o<r?6:0);break;case o:c=(r-i)/h+2;break;case r:c=(i-o)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=f,t}getRGB(t,e=re.workingColorSpace){return re.fromWorkingColorSpace(Ge.copy(this),e),t.r=Ge.r,t.g=Ge.g,t.b=Ge.b,t}getStyle(t=ln){re.fromWorkingColorSpace(Ge.copy(this),t);const e=Ge.r,i=Ge.g,o=Ge.b;return t!==ln?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${o.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(o*255)})`}offsetHSL(t,e,i){return this.getHSL(ui),this.setHSL(ui.h+t,ui.s+e,ui.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ui),t.getHSL(os);const i=Fa(ui.h,os.h,e),o=Fa(ui.s,os.s,e),r=Fa(ui.l,os.l,e);return this.setHSL(i,o,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,o=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*o,this.g=r[1]*e+r[4]*i+r[7]*o,this.b=r[2]*e+r[5]*i+r[8]*o,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ge=new St;St.NAMES=op;let Mv=0;class ii extends ao{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mv++}),this.uuid=Or(),this.name="",this.blending=Fo,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ll,this.blendDst=Il,this.blendEquation=Xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new St(0,0,0),this.blendAlpha=0,this.depthFunc=Go,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=th,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ho,this.stencilZFail=ho,this.stencilZPass=ho,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const o=this[e];if(o===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}o&&o.isColor?o.set(i):o&&o.isVector3&&i&&i.isVector3?o.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Fo&&(i.blending=this.blending),this.side!==Pi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Ll&&(i.blendSrc=this.blendSrc),this.blendDst!==Il&&(i.blendDst=this.blendDst),this.blendEquation!==Xi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Go&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==th&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ho&&(i.stencilFail=this.stencilFail),this.stencilZFail!==ho&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==ho&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function o(r){const s=[];for(const a in r){const c=r[a];delete c.metadata,s.push(c)}return s}if(e){const r=o(t.textures),s=o(t.images);r.length>0&&(i.textures=r),s.length>0&&(i.images=s)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const o=e.length;i=new Array(o);for(let r=0;r!==o;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class mn extends ii{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=Jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Le=new X,rs=new Xt;class be{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=eh,this.updateRanges=[],this.gpuType=In,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let o=0,r=this.itemSize;o<r;o++)this.array[t+o]=e.array[i+o];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)rs.fromBufferAttribute(this,e),rs.applyMatrix3(t),this.setXY(e,rs.x,rs.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix3(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=ir(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=tn(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ir(e,this.array)),e}setX(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ir(e,this.array)),e}setY(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ir(e,this.array)),e}setZ(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ir(e,this.array)),e}setW(t,e){return this.normalized&&(e=tn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=tn(e,this.array),i=tn(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,o){return t*=this.itemSize,this.normalized&&(e=tn(e,this.array),i=tn(i,this.array),o=tn(o,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=o,this}setXYZW(t,e,i,o,r){return t*=this.itemSize,this.normalized&&(e=tn(e,this.array),i=tn(i,this.array),o=tn(o,this.array),r=tn(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=o,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==eh&&(t.usage=this.usage),t}}class rp extends be{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class sp extends be{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class we extends be{constructor(t,e,i){super(new Float32Array(t),e,i)}}let xv=0;const dn=new me,tl=new De,bo=new X,an=new lo,ar=new lo,Be=new X;class Se extends ao{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xv++}),this.uuid=Or(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ep(t)?sp:rp)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Kt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const o=this.attributes.tangent;return o!==void 0&&(o.transformDirection(t),o.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return dn.makeRotationFromQuaternion(t),this.applyMatrix4(dn),this}rotateX(t){return dn.makeRotationX(t),this.applyMatrix4(dn),this}rotateY(t){return dn.makeRotationY(t),this.applyMatrix4(dn),this}rotateZ(t){return dn.makeRotationZ(t),this.applyMatrix4(dn),this}translate(t,e,i){return dn.makeTranslation(t,e,i),this.applyMatrix4(dn),this}scale(t,e,i){return dn.makeScale(t,e,i),this.applyMatrix4(dn),this}lookAt(t){return tl.lookAt(t),tl.updateMatrix(),this.applyMatrix4(tl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(bo).negate(),this.translate(bo.x,bo.y,bo.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let o=0,r=t.length;o<r;o++){const s=t[o];i.push(s.x,s.y,s.z||0)}this.setAttribute("position",new we(i,3))}else{for(let i=0,o=e.count;i<o;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new lo);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,o=e.length;i<o;i++){const r=e[i];an.setFromBufferAttribute(r),this.morphTargetsRelative?(Be.addVectors(this.boundingBox.min,an.min),this.boundingBox.expandByPoint(Be),Be.addVectors(this.boundingBox.max,an.max),this.boundingBox.expandByPoint(Be)):(this.boundingBox.expandByPoint(an.min),this.boundingBox.expandByPoint(an.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new co);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(t){const i=this.boundingSphere.center;if(an.setFromBufferAttribute(t),e)for(let r=0,s=e.length;r<s;r++){const a=e[r];ar.setFromBufferAttribute(a),this.morphTargetsRelative?(Be.addVectors(an.min,ar.min),an.expandByPoint(Be),Be.addVectors(an.max,ar.max),an.expandByPoint(Be)):(an.expandByPoint(ar.min),an.expandByPoint(ar.max))}an.getCenter(i);let o=0;for(let r=0,s=t.count;r<s;r++)Be.fromBufferAttribute(t,r),o=Math.max(o,i.distanceToSquared(Be));if(e)for(let r=0,s=e.length;r<s;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,f=a.count;l<f;l++)Be.fromBufferAttribute(a,l),c&&(bo.fromBufferAttribute(t,l),Be.add(bo)),o=Math.max(o,i.distanceToSquared(Be))}this.boundingSphere.radius=Math.sqrt(o),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,o=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new be(new Float32Array(4*i.count),4));const s=this.getAttribute("tangent"),a=[],c=[];for(let E=0;E<i.count;E++)a[E]=new X,c[E]=new X;const l=new X,f=new X,h=new X,u=new Xt,p=new Xt,d=new Xt,_=new X,g=new X;function m(E,y,M){l.fromBufferAttribute(i,E),f.fromBufferAttribute(i,y),h.fromBufferAttribute(i,M),u.fromBufferAttribute(r,E),p.fromBufferAttribute(r,y),d.fromBufferAttribute(r,M),f.sub(l),h.sub(l),p.sub(u),d.sub(u);const S=1/(p.x*d.y-d.x*p.y);isFinite(S)&&(_.copy(f).multiplyScalar(d.y).addScaledVector(h,-p.y).multiplyScalar(S),g.copy(h).multiplyScalar(p.x).addScaledVector(f,-d.x).multiplyScalar(S),a[E].add(_),a[y].add(_),a[M].add(_),c[E].add(g),c[y].add(g),c[M].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let E=0,y=x.length;E<y;++E){const M=x[E],S=M.start,R=M.count;for(let I=S,F=S+R;I<F;I+=3)m(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const b=new X,v=new X,w=new X,T=new X;function A(E){w.fromBufferAttribute(o,E),T.copy(w);const y=a[E];b.copy(y),b.sub(w.multiplyScalar(w.dot(y))).normalize(),v.crossVectors(T,y);const S=v.dot(c[E])<0?-1:1;s.setXYZW(E,b.x,b.y,b.z,S)}for(let E=0,y=x.length;E<y;++E){const M=x[E],S=M.start,R=M.count;for(let I=S,F=S+R;I<F;I+=3)A(t.getX(I+0)),A(t.getX(I+1)),A(t.getX(I+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new be(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);const o=new X,r=new X,s=new X,a=new X,c=new X,l=new X,f=new X,h=new X;if(t)for(let u=0,p=t.count;u<p;u+=3){const d=t.getX(u+0),_=t.getX(u+1),g=t.getX(u+2);o.fromBufferAttribute(e,d),r.fromBufferAttribute(e,_),s.fromBufferAttribute(e,g),f.subVectors(s,r),h.subVectors(o,r),f.cross(h),a.fromBufferAttribute(i,d),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,g),a.add(f),c.add(f),l.add(f),i.setXYZ(d,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let u=0,p=e.count;u<p;u+=3)o.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),s.fromBufferAttribute(e,u+2),f.subVectors(s,r),h.subVectors(o,r),f.cross(h),i.setXYZ(u+0,f.x,f.y,f.z),i.setXYZ(u+1,f.x,f.y,f.z),i.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Be.fromBufferAttribute(t,e),Be.normalize(),t.setXYZ(e,Be.x,Be.y,Be.z)}toNonIndexed(){function t(a,c){const l=a.array,f=a.itemSize,h=a.normalized,u=new l.constructor(c.length*f);let p=0,d=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*f;for(let m=0;m<f;m++)u[d++]=l[p++]}return new be(u,f,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Se,i=this.index.array,o=this.attributes;for(const a in o){const c=o[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let f=0,h=l.length;f<h;f++){const u=l[f],p=t(u,i);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const s=this.groups;for(let a=0,c=s.length;a<c;a++){const l=s[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const o={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],f=[];for(let h=0,u=l.length;h<u;h++){const p=l[h];f.push(p.toJSON(t.data))}f.length>0&&(o[c]=f,r=!0)}r&&(t.data.morphAttributes=o,t.data.morphTargetsRelative=this.morphTargetsRelative);const s=this.groups;s.length>0&&(t.data.groups=JSON.parse(JSON.stringify(s)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const o=t.attributes;for(const l in o){const f=o[l];this.setAttribute(l,f.clone(e))}const r=t.morphAttributes;for(const l in r){const f=[],h=r[l];for(let u=0,p=h.length;u<p;u++)f.push(h[u].clone(e));this.morphAttributes[l]=f}this.morphTargetsRelative=t.morphTargetsRelative;const s=t.groups;for(let l=0,f=s.length;l<f;l++){const h=s[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const vh=new me,Fi=new kr,ss=new co,Mh=new X,as=new X,ls=new X,cs=new X,el=new X,us=new X,xh=new X,hs=new X;class Te extends De{constructor(t=new Se,e=new mn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const o=e[i[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=o.length;r<s;r++){const a=o[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,o=i.attributes.position,r=i.morphAttributes.position,s=i.morphTargetsRelative;e.fromBufferAttribute(o,t);const a=this.morphTargetInfluences;if(r&&a){us.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const f=a[c],h=r[c];f!==0&&(el.fromBufferAttribute(h,t),s?us.addScaledVector(el,f):us.addScaledVector(el.sub(e),f))}e.add(us)}return e}raycast(t,e){const i=this.geometry,o=this.material,r=this.matrixWorld;o!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ss.copy(i.boundingSphere),ss.applyMatrix4(r),Fi.copy(t.ray).recast(t.near),!(ss.containsPoint(Fi.origin)===!1&&(Fi.intersectSphere(ss,Mh)===null||Fi.origin.distanceToSquared(Mh)>(t.far-t.near)**2))&&(vh.copy(r).invert(),Fi.copy(t.ray).applyMatrix4(vh),!(i.boundingBox!==null&&Fi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Fi)))}_computeIntersections(t,e,i){let o;const r=this.geometry,s=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,f=r.attributes.uv1,h=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(s))for(let d=0,_=u.length;d<_;d++){const g=u[d],m=s[g.materialIndex],x=Math.max(g.start,p.start),b=Math.min(a.count,Math.min(g.start+g.count,p.start+p.count));for(let v=x,w=b;v<w;v+=3){const T=a.getX(v),A=a.getX(v+1),E=a.getX(v+2);o=ds(this,m,t,i,l,f,h,T,A,E),o&&(o.faceIndex=Math.floor(v/3),o.face.materialIndex=g.materialIndex,e.push(o))}}else{const d=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let g=d,m=_;g<m;g+=3){const x=a.getX(g),b=a.getX(g+1),v=a.getX(g+2);o=ds(this,s,t,i,l,f,h,x,b,v),o&&(o.faceIndex=Math.floor(g/3),e.push(o))}}else if(c!==void 0)if(Array.isArray(s))for(let d=0,_=u.length;d<_;d++){const g=u[d],m=s[g.materialIndex],x=Math.max(g.start,p.start),b=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let v=x,w=b;v<w;v+=3){const T=v,A=v+1,E=v+2;o=ds(this,m,t,i,l,f,h,T,A,E),o&&(o.faceIndex=Math.floor(v/3),o.face.materialIndex=g.materialIndex,e.push(o))}}else{const d=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let g=d,m=_;g<m;g+=3){const x=g,b=g+1,v=g+2;o=ds(this,s,t,i,l,f,h,x,b,v),o&&(o.faceIndex=Math.floor(g/3),e.push(o))}}}}function yv(n,t,e,i,o,r,s,a){let c;if(t.side===Ke?c=i.intersectTriangle(s,r,o,!0,a):c=i.intersectTriangle(o,r,s,t.side===Pi,a),c===null)return null;hs.copy(a),hs.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(hs);return l<e.near||l>e.far?null:{distance:l,point:hs.clone(),object:n}}function ds(n,t,e,i,o,r,s,a,c,l){n.getVertexPosition(a,as),n.getVertexPosition(c,ls),n.getVertexPosition(l,cs);const f=yv(n,t,e,i,as,ls,cs,xh);if(f){const h=new X;En.getBarycoord(xh,as,ls,cs,h),o&&(f.uv=En.getInterpolatedAttribute(o,a,c,l,h,new Xt)),r&&(f.uv1=En.getInterpolatedAttribute(r,a,c,l,h,new Xt)),s&&(f.normal=En.getInterpolatedAttribute(s,a,c,l,h,new X),f.normal.dot(i.direction)>0&&f.normal.multiplyScalar(-1));const u={a,b:c,c:l,normal:new X,materialIndex:0};En.getNormal(as,ls,cs,u.normal),f.face=u,f.barycoord=h}return f}class We extends Se{constructor(t=1,e=1,i=1,o=1,r=1,s=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:o,heightSegments:r,depthSegments:s};const a=this;o=Math.floor(o),r=Math.floor(r),s=Math.floor(s);const c=[],l=[],f=[],h=[];let u=0,p=0;d("z","y","x",-1,-1,i,e,t,s,r,0),d("z","y","x",1,-1,i,e,-t,s,r,1),d("x","z","y",1,1,t,i,e,o,s,2),d("x","z","y",1,-1,t,i,-e,o,s,3),d("x","y","z",1,-1,t,e,i,o,r,4),d("x","y","z",-1,-1,t,e,-i,o,r,5),this.setIndex(c),this.setAttribute("position",new we(l,3)),this.setAttribute("normal",new we(f,3)),this.setAttribute("uv",new we(h,2));function d(_,g,m,x,b,v,w,T,A,E,y){const M=v/A,S=w/E,R=v/2,I=w/2,F=T/2,U=A+1,k=E+1;let G=0,N=0;const O=new X;for(let K=0;K<k;K++){const it=K*S-I;for(let J=0;J<U;J++){const at=J*M-R;O[_]=at*x,O[g]=it*b,O[m]=F,l.push(O.x,O.y,O.z),O[_]=0,O[g]=0,O[m]=T>0?1:-1,f.push(O.x,O.y,O.z),h.push(J/A),h.push(1-K/E),G+=1}}for(let K=0;K<E;K++)for(let it=0;it<A;it++){const J=u+it+U*K,at=u+it+U*(K+1),z=u+(it+1)+U*(K+1),q=u+(it+1)+U*K;c.push(J,at,q),c.push(at,z,q),N+=6}a.addGroup(p,N,y),p+=N,u+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new We(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function qo(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const o=n[e][i];o&&(o.isColor||o.isMatrix3||o.isMatrix4||o.isVector2||o.isVector3||o.isVector4||o.isTexture||o.isQuaternion)?o.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=o.clone():Array.isArray(o)?t[e][i]=o.slice():t[e][i]=o}}return t}function $e(n){const t={};for(let e=0;e<n.length;e++){const i=qo(n[e]);for(const o in i)t[o]=i[o]}return t}function bv(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function ap(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:re.workingColorSpace}const Sv={clone:qo,merge:$e};var wv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ev=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Fn extends ii{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=wv,this.fragmentShader=Ev,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=qo(t.uniforms),this.uniformsGroups=bv(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const o in this.uniforms){const s=this.uniforms[o].value;s&&s.isTexture?e.uniforms[o]={type:"t",value:s.toJSON(t).uuid}:s&&s.isColor?e.uniforms[o]={type:"c",value:s.getHex()}:s&&s.isVector2?e.uniforms[o]={type:"v2",value:s.toArray()}:s&&s.isVector3?e.uniforms[o]={type:"v3",value:s.toArray()}:s&&s.isVector4?e.uniforms[o]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?e.uniforms[o]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?e.uniforms[o]={type:"m4",value:s.toArray()}:e.uniforms[o]={value:s}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const o in this.extensions)this.extensions[o]===!0&&(i[o]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class lp extends De{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new me,this.projectionMatrix=new me,this.projectionMatrixInverse=new me,this.coordinateSystem=Jn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const hi=new X,yh=new Xt,bh=new Xt;class gn extends lp{constructor(t=50,e=1,i=.1,o=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=o,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=_c*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Vs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return _c*2*Math.atan(Math.tan(Vs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){hi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(hi.x,hi.y).multiplyScalar(-t/hi.z),hi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(hi.x,hi.y).multiplyScalar(-t/hi.z)}getViewSize(t,e){return this.getViewBounds(t,yh,bh),e.subVectors(bh,yh)}setViewOffset(t,e,i,o,r,s){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=o,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Vs*.5*this.fov)/this.zoom,i=2*e,o=this.aspect*i,r=-.5*o;const s=this.view;if(this.view!==null&&this.view.enabled){const c=s.fullWidth,l=s.fullHeight;r+=s.offsetX*o/c,e-=s.offsetY*i/l,o*=s.width/c,i*=s.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+o,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const So=-90,wo=1;class Av extends De{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const o=new gn(So,wo,t,e);o.layers=this.layers,this.add(o);const r=new gn(So,wo,t,e);r.layers=this.layers,this.add(r);const s=new gn(So,wo,t,e);s.layers=this.layers,this.add(s);const a=new gn(So,wo,t,e);a.layers=this.layers,this.add(a);const c=new gn(So,wo,t,e);c.layers=this.layers,this.add(c);const l=new gn(So,wo,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,o,r,s,a,c]=e;for(const l of e)this.remove(l);if(t===Jn)i.up.set(0,1,0),i.lookAt(1,0,0),o.up.set(0,1,0),o.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),s.up.set(0,0,1),s.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===na)i.up.set(0,-1,0),i.lookAt(-1,0,0),o.up.set(0,-1,0),o.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),s.up.set(0,0,-1),s.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:o}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,s,a,c,l,f]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),d=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,o),t.render(e,r),t.setRenderTarget(i,1,o),t.render(e,s),t.setRenderTarget(i,2,o),t.render(e,a),t.setRenderTarget(i,3,o),t.render(e,c),t.setRenderTarget(i,4,o),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,o),t.render(e,f),t.setRenderTarget(h,u,p),t.xr.enabled=d,i.texture.needsPMREMUpdate=!0}}class cp extends Ze{constructor(t,e,i,o,r,s,a,c,l,f){t=t!==void 0?t:[],e=e!==void 0?e:Vo,super(t,e,i,o,r,s,a,c,l,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Tv extends io{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},o=[i,i,i,i,i,i];this.texture=new cp(o,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:vn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},o=new We(5,5,5),r=new Fn({name:"CubemapFromEquirect",uniforms:qo(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ke,blending:Ei});r.uniforms.tEquirect.value=e;const s=new Te(o,r),a=e.minFilter;return e.minFilter===$i&&(e.minFilter=vn),new Av(1,10,this).update(t,s),e.minFilter=a,s.geometry.dispose(),s.material.dispose(),this}clear(t,e,i,o){const r=t.getRenderTarget();for(let s=0;s<6;s++)t.setRenderTarget(this,s),t.clear(e,i,o);t.setRenderTarget(r)}}const nl=new X,Cv=new X,Rv=new Kt;class Mi{constructor(t=new X(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,o){return this.normal.set(t,e,i),this.constant=o,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const o=nl.subVectors(i,e).cross(Cv.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(o,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(nl),o=this.normal.dot(i);if(o===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/o;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Rv.getNormalMatrix(t),o=this.coplanarPoint(nl).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-o.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Oi=new co,fs=new X;class lu{constructor(t=new Mi,e=new Mi,i=new Mi,o=new Mi,r=new Mi,s=new Mi){this.planes=[t,e,i,o,r,s]}set(t,e,i,o,r,s){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(o),a[4].copy(r),a[5].copy(s),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Jn){const i=this.planes,o=t.elements,r=o[0],s=o[1],a=o[2],c=o[3],l=o[4],f=o[5],h=o[6],u=o[7],p=o[8],d=o[9],_=o[10],g=o[11],m=o[12],x=o[13],b=o[14],v=o[15];if(i[0].setComponents(c-r,u-l,g-p,v-m).normalize(),i[1].setComponents(c+r,u+l,g+p,v+m).normalize(),i[2].setComponents(c+s,u+f,g+d,v+x).normalize(),i[3].setComponents(c-s,u-f,g-d,v-x).normalize(),i[4].setComponents(c-a,u-h,g-_,v-b).normalize(),e===Jn)i[5].setComponents(c+a,u+h,g+_,v+b).normalize();else if(e===na)i[5].setComponents(a,h,_,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Oi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Oi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Oi)}intersectsSprite(t){return Oi.center.set(0,0,0),Oi.radius=.7071067811865476,Oi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Oi)}intersectsSphere(t){const e=this.planes,i=t.center,o=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<o)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const o=e[i];if(fs.x=o.normal.x>0?t.max.x:t.min.x,fs.y=o.normal.y>0?t.max.y:t.min.y,fs.z=o.normal.z>0?t.max.z:t.min.z,o.distanceToPoint(fs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function up(){let n=null,t=!1,e=null,i=null;function o(r,s){e(r,s),i=n.requestAnimationFrame(o)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(o),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Pv(n){const t=new WeakMap;function e(a,c){const l=a.array,f=a.usage,h=l.byteLength,u=n.createBuffer();n.bindBuffer(c,u),n.bufferData(c,l,f),a.onUploadCallback();let p;if(l instanceof Float32Array)p=n.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=n.SHORT;else if(l instanceof Uint32Array)p=n.UNSIGNED_INT;else if(l instanceof Int32Array)p=n.INT;else if(l instanceof Int8Array)p=n.BYTE;else if(l instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function i(a,c,l){const f=c.array,h=c.updateRanges;if(n.bindBuffer(l,a),h.length===0)n.bufferSubData(l,0,f);else{h.sort((p,d)=>p.start-d.start);let u=0;for(let p=1;p<h.length;p++){const d=h[u],_=h[p];_.start<=d.start+d.count+1?d.count=Math.max(d.count,_.start+_.count-d.start):(++u,h[u]=_)}h.length=u+1;for(let p=0,d=h.length;p<d;p++){const _=h[p];n.bufferSubData(l,_.start*f.BYTES_PER_ELEMENT,f,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function o(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(n.deleteBuffer(c.buffer),t.delete(a))}function s(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const f=t.get(a);(!f||f.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,a,c),l.version=a.version}}return{get:o,remove:r,update:s}}class xa extends Se{constructor(t=1,e=1,i=1,o=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:o};const r=t/2,s=e/2,a=Math.floor(i),c=Math.floor(o),l=a+1,f=c+1,h=t/a,u=e/c,p=[],d=[],_=[],g=[];for(let m=0;m<f;m++){const x=m*u-s;for(let b=0;b<l;b++){const v=b*h-r;d.push(v,-x,0),_.push(0,0,1),g.push(b/a),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let x=0;x<a;x++){const b=x+l*m,v=x+l*(m+1),w=x+1+l*(m+1),T=x+1+l*m;p.push(b,v,T),p.push(v,w,T)}this.setIndex(p),this.setAttribute("position",new we(d,3)),this.setAttribute("normal",new we(_,3)),this.setAttribute("uv",new we(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new xa(t.width,t.height,t.widthSegments,t.heightSegments)}}var Dv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Lv=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Iv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Nv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Uv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Fv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Ov=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,kv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Bv=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,zv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Hv=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vv=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Wv=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xv=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,jv=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,qv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,$v=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Yv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Kv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Zv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Jv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Qv=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,tM=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,eM=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,nM=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,iM=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,oM=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rM=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sM=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,aM="gl_FragColor = linearToOutputTexel( gl_FragColor );",lM=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,cM=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,uM=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,hM=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,dM=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fM=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,pM=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,mM=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,gM=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,_M=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,vM=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,MM=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xM=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,yM=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,bM=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,SM=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,wM=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,EM=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,AM=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,TM=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,CM=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,RM=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,PM=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,DM=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,LM=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,IM=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,NM=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,UM=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,FM=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,OM=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,kM=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,BM=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,zM=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,HM=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,GM=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,VM=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,WM=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,XM=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jM=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,qM=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,$M=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,YM=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,KM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,ZM=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,JM=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,QM=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,tx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ex=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ix=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,ox=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,rx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ax=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ux=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,hx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,dx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,fx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,px=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,mx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,gx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,_x=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,vx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Mx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,xx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,yx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,bx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Sx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,wx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Ex=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Ax=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Cx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Rx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Px=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Dx=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ix=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ux=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Fx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ox=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,kx=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Bx=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,zx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Hx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gx=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Vx=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Wx=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Xx=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jx=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,qx=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,$x=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yx=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Kx=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Zx=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Jx=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qx=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ty=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ey=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ny=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,iy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ry=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sy=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ay=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ly=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,cy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Jt={alphahash_fragment:Dv,alphahash_pars_fragment:Lv,alphamap_fragment:Iv,alphamap_pars_fragment:Nv,alphatest_fragment:Uv,alphatest_pars_fragment:Fv,aomap_fragment:Ov,aomap_pars_fragment:kv,batching_pars_vertex:Bv,batching_vertex:zv,begin_vertex:Hv,beginnormal_vertex:Gv,bsdfs:Vv,iridescence_fragment:Wv,bumpmap_pars_fragment:Xv,clipping_planes_fragment:jv,clipping_planes_pars_fragment:qv,clipping_planes_pars_vertex:$v,clipping_planes_vertex:Yv,color_fragment:Kv,color_pars_fragment:Zv,color_pars_vertex:Jv,color_vertex:Qv,common:tM,cube_uv_reflection_fragment:eM,defaultnormal_vertex:nM,displacementmap_pars_vertex:iM,displacementmap_vertex:oM,emissivemap_fragment:rM,emissivemap_pars_fragment:sM,colorspace_fragment:aM,colorspace_pars_fragment:lM,envmap_fragment:cM,envmap_common_pars_fragment:uM,envmap_pars_fragment:hM,envmap_pars_vertex:dM,envmap_physical_pars_fragment:SM,envmap_vertex:fM,fog_vertex:pM,fog_pars_vertex:mM,fog_fragment:gM,fog_pars_fragment:_M,gradientmap_pars_fragment:vM,lightmap_pars_fragment:MM,lights_lambert_fragment:xM,lights_lambert_pars_fragment:yM,lights_pars_begin:bM,lights_toon_fragment:wM,lights_toon_pars_fragment:EM,lights_phong_fragment:AM,lights_phong_pars_fragment:TM,lights_physical_fragment:CM,lights_physical_pars_fragment:RM,lights_fragment_begin:PM,lights_fragment_maps:DM,lights_fragment_end:LM,logdepthbuf_fragment:IM,logdepthbuf_pars_fragment:NM,logdepthbuf_pars_vertex:UM,logdepthbuf_vertex:FM,map_fragment:OM,map_pars_fragment:kM,map_particle_fragment:BM,map_particle_pars_fragment:zM,metalnessmap_fragment:HM,metalnessmap_pars_fragment:GM,morphinstance_vertex:VM,morphcolor_vertex:WM,morphnormal_vertex:XM,morphtarget_pars_vertex:jM,morphtarget_vertex:qM,normal_fragment_begin:$M,normal_fragment_maps:YM,normal_pars_fragment:KM,normal_pars_vertex:ZM,normal_vertex:JM,normalmap_pars_fragment:QM,clearcoat_normal_fragment_begin:tx,clearcoat_normal_fragment_maps:ex,clearcoat_pars_fragment:nx,iridescence_pars_fragment:ix,opaque_fragment:ox,packing:rx,premultiplied_alpha_fragment:sx,project_vertex:ax,dithering_fragment:lx,dithering_pars_fragment:cx,roughnessmap_fragment:ux,roughnessmap_pars_fragment:hx,shadowmap_pars_fragment:dx,shadowmap_pars_vertex:fx,shadowmap_vertex:px,shadowmask_pars_fragment:mx,skinbase_vertex:gx,skinning_pars_vertex:_x,skinning_vertex:vx,skinnormal_vertex:Mx,specularmap_fragment:xx,specularmap_pars_fragment:yx,tonemapping_fragment:bx,tonemapping_pars_fragment:Sx,transmission_fragment:wx,transmission_pars_fragment:Ex,uv_pars_fragment:Ax,uv_pars_vertex:Tx,uv_vertex:Cx,worldpos_vertex:Rx,background_vert:Px,background_frag:Dx,backgroundCube_vert:Lx,backgroundCube_frag:Ix,cube_vert:Nx,cube_frag:Ux,depth_vert:Fx,depth_frag:Ox,distanceRGBA_vert:kx,distanceRGBA_frag:Bx,equirect_vert:zx,equirect_frag:Hx,linedashed_vert:Gx,linedashed_frag:Vx,meshbasic_vert:Wx,meshbasic_frag:Xx,meshlambert_vert:jx,meshlambert_frag:qx,meshmatcap_vert:$x,meshmatcap_frag:Yx,meshnormal_vert:Kx,meshnormal_frag:Zx,meshphong_vert:Jx,meshphong_frag:Qx,meshphysical_vert:ty,meshphysical_frag:ey,meshtoon_vert:ny,meshtoon_frag:iy,points_vert:oy,points_frag:ry,shadow_vert:sy,shadow_frag:ay,sprite_vert:ly,sprite_frag:cy},Et={common:{diffuse:{value:new St(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new Xt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new St(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new St(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new St(16777215)},opacity:{value:1},center:{value:new Xt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},Ln={basic:{uniforms:$e([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:$e([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new St(0)}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:$e([Et.common,Et.specularmap,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,Et.lights,{emissive:{value:new St(0)},specular:{value:new St(1118481)},shininess:{value:30}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:$e([Et.common,Et.envmap,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.roughnessmap,Et.metalnessmap,Et.fog,Et.lights,{emissive:{value:new St(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:$e([Et.common,Et.aomap,Et.lightmap,Et.emissivemap,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.gradientmap,Et.fog,Et.lights,{emissive:{value:new St(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:$e([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,Et.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:$e([Et.points,Et.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:$e([Et.common,Et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:$e([Et.common,Et.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:$e([Et.common,Et.bumpmap,Et.normalmap,Et.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:$e([Et.sprite,Et.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distanceRGBA:{uniforms:$e([Et.common,Et.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distanceRGBA_vert,fragmentShader:Jt.distanceRGBA_frag},shadow:{uniforms:$e([Et.lights,Et.fog,{color:{value:new St(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};Ln.physical={uniforms:$e([Ln.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new Xt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new St(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new Xt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new St(0)},specularColor:{value:new St(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new Xt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};const ps={r:0,b:0,g:0},ki=new Cn,uy=new me;function hy(n,t,e,i,o,r,s){const a=new St(0);let c=r===!0?0:1,l,f,h=null,u=0,p=null;function d(x){let b=x.isScene===!0?x.background:null;return b&&b.isTexture&&(b=(x.backgroundBlurriness>0?e:t).get(b)),b}function _(x){let b=!1;const v=d(x);v===null?m(a,c):v&&v.isColor&&(m(v,1),b=!0);const w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,s):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,s),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(x,b){const v=d(b);v&&(v.isCubeTexture||v.mapping===va)?(f===void 0&&(f=new Te(new We(1,1,1),new Fn({name:"BackgroundCubeMaterial",uniforms:qo(Ln.backgroundCube.uniforms),vertexShader:Ln.backgroundCube.vertexShader,fragmentShader:Ln.backgroundCube.fragmentShader,side:Ke,depthTest:!1,depthWrite:!1,fog:!1})),f.geometry.deleteAttribute("normal"),f.geometry.deleteAttribute("uv"),f.onBeforeRender=function(w,T,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(f.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),o.update(f)),ki.copy(b.backgroundRotation),ki.x*=-1,ki.y*=-1,ki.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),f.material.uniforms.envMap.value=v,f.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,f.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,f.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,f.material.uniforms.backgroundRotation.value.setFromMatrix4(uy.makeRotationFromEuler(ki)),f.material.toneMapped=re.getTransfer(v.colorSpace)!==de,(h!==v||u!==v.version||p!==n.toneMapping)&&(f.material.needsUpdate=!0,h=v,u=v.version,p=n.toneMapping),f.layers.enableAll(),x.unshift(f,f.geometry,f.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Te(new xa(2,2),new Fn({name:"BackgroundMaterial",uniforms:qo(Ln.background.uniforms),vertexShader:Ln.background.vertexShader,fragmentShader:Ln.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),o.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=re.getTransfer(v.colorSpace)!==de,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,p=n.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function m(x,b){x.getRGB(ps,ap(n)),i.buffers.color.setClear(ps.r,ps.g,ps.b,b,s)}return{getClearColor:function(){return a},setClearColor:function(x,b=1){a.set(x),c=b,m(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(x){c=x,m(a,c)},render:_,addToRenderList:g}}function dy(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},o=u(null);let r=o,s=!1;function a(M,S,R,I,F){let U=!1;const k=h(I,R,S);r!==k&&(r=k,l(r.object)),U=p(M,I,R,F),U&&d(M,I,R,F),F!==null&&t.update(F,n.ELEMENT_ARRAY_BUFFER),(U||s)&&(s=!1,v(M,S,R,I),F!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(F).buffer))}function c(){return n.createVertexArray()}function l(M){return n.bindVertexArray(M)}function f(M){return n.deleteVertexArray(M)}function h(M,S,R){const I=R.wireframe===!0;let F=i[M.id];F===void 0&&(F={},i[M.id]=F);let U=F[S.id];U===void 0&&(U={},F[S.id]=U);let k=U[I];return k===void 0&&(k=u(c()),U[I]=k),k}function u(M){const S=[],R=[],I=[];for(let F=0;F<e;F++)S[F]=0,R[F]=0,I[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:R,attributeDivisors:I,object:M,attributes:{},index:null}}function p(M,S,R,I){const F=r.attributes,U=S.attributes;let k=0;const G=R.getAttributes();for(const N in G)if(G[N].location>=0){const K=F[N];let it=U[N];if(it===void 0&&(N==="instanceMatrix"&&M.instanceMatrix&&(it=M.instanceMatrix),N==="instanceColor"&&M.instanceColor&&(it=M.instanceColor)),K===void 0||K.attribute!==it||it&&K.data!==it.data)return!0;k++}return r.attributesNum!==k||r.index!==I}function d(M,S,R,I){const F={},U=S.attributes;let k=0;const G=R.getAttributes();for(const N in G)if(G[N].location>=0){let K=U[N];K===void 0&&(N==="instanceMatrix"&&M.instanceMatrix&&(K=M.instanceMatrix),N==="instanceColor"&&M.instanceColor&&(K=M.instanceColor));const it={};it.attribute=K,K&&K.data&&(it.data=K.data),F[N]=it,k++}r.attributes=F,r.attributesNum=k,r.index=I}function _(){const M=r.newAttributes;for(let S=0,R=M.length;S<R;S++)M[S]=0}function g(M){m(M,0)}function m(M,S){const R=r.newAttributes,I=r.enabledAttributes,F=r.attributeDivisors;R[M]=1,I[M]===0&&(n.enableVertexAttribArray(M),I[M]=1),F[M]!==S&&(n.vertexAttribDivisor(M,S),F[M]=S)}function x(){const M=r.newAttributes,S=r.enabledAttributes;for(let R=0,I=S.length;R<I;R++)S[R]!==M[R]&&(n.disableVertexAttribArray(R),S[R]=0)}function b(M,S,R,I,F,U,k){k===!0?n.vertexAttribIPointer(M,S,R,F,U):n.vertexAttribPointer(M,S,R,I,F,U)}function v(M,S,R,I){_();const F=I.attributes,U=R.getAttributes(),k=S.defaultAttributeValues;for(const G in U){const N=U[G];if(N.location>=0){let O=F[G];if(O===void 0&&(G==="instanceMatrix"&&M.instanceMatrix&&(O=M.instanceMatrix),G==="instanceColor"&&M.instanceColor&&(O=M.instanceColor)),O!==void 0){const K=O.normalized,it=O.itemSize,J=t.get(O);if(J===void 0)continue;const at=J.buffer,z=J.type,q=J.bytesPerElement,Z=z===n.INT||z===n.UNSIGNED_INT||O.gpuType===Qc;if(O.isInterleavedBufferAttribute){const H=O.data,nt=H.stride,ct=O.offset;if(H.isInstancedInterleavedBuffer){for(let vt=0;vt<N.locationSize;vt++)m(N.location+vt,H.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let vt=0;vt<N.locationSize;vt++)g(N.location+vt);n.bindBuffer(n.ARRAY_BUFFER,at);for(let vt=0;vt<N.locationSize;vt++)b(N.location+vt,it/N.locationSize,z,K,nt*q,(ct+it/N.locationSize*vt)*q,Z)}else{if(O.isInstancedBufferAttribute){for(let H=0;H<N.locationSize;H++)m(N.location+H,O.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=O.meshPerAttribute*O.count)}else for(let H=0;H<N.locationSize;H++)g(N.location+H);n.bindBuffer(n.ARRAY_BUFFER,at);for(let H=0;H<N.locationSize;H++)b(N.location+H,it/N.locationSize,z,K,it*q,it/N.locationSize*H*q,Z)}}else if(k!==void 0){const K=k[G];if(K!==void 0)switch(K.length){case 2:n.vertexAttrib2fv(N.location,K);break;case 3:n.vertexAttrib3fv(N.location,K);break;case 4:n.vertexAttrib4fv(N.location,K);break;default:n.vertexAttrib1fv(N.location,K)}}}}x()}function w(){E();for(const M in i){const S=i[M];for(const R in S){const I=S[R];for(const F in I)f(I[F].object),delete I[F];delete S[R]}delete i[M]}}function T(M){if(i[M.id]===void 0)return;const S=i[M.id];for(const R in S){const I=S[R];for(const F in I)f(I[F].object),delete I[F];delete S[R]}delete i[M.id]}function A(M){for(const S in i){const R=i[S];if(R[M.id]===void 0)continue;const I=R[M.id];for(const F in I)f(I[F].object),delete I[F];delete R[M.id]}}function E(){y(),s=!0,r!==o&&(r=o,l(r.object))}function y(){o.geometry=null,o.program=null,o.wireframe=!1}return{setup:a,reset:E,resetDefaultState:y,dispose:w,releaseStatesOfGeometry:T,releaseStatesOfProgram:A,initAttributes:_,enableAttribute:g,disableUnusedAttributes:x}}function fy(n,t,e){let i;function o(l){i=l}function r(l,f){n.drawArrays(i,l,f),e.update(f,i,1)}function s(l,f,h){h!==0&&(n.drawArraysInstanced(i,l,f,h),e.update(f,i,h))}function a(l,f,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,f,0,h);let p=0;for(let d=0;d<h;d++)p+=f[d];e.update(p,i,1)}function c(l,f,h,u){if(h===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let d=0;d<l.length;d++)s(l[d],f[d],u[d]);else{p.multiDrawArraysInstancedWEBGL(i,l,0,f,0,u,0,h);let d=0;for(let _=0;_<h;_++)d+=f[_]*u[_];e.update(d,i,1)}}this.setMode=o,this.render=r,this.renderInstances=s,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function py(n,t,e,i){let o;function r(){if(o!==void 0)return o;if(t.has("EXT_texture_filter_anisotropic")===!0){const A=t.get("EXT_texture_filter_anisotropic");o=n.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else o=0;return o}function s(A){return!(A!==Mn&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){const E=A===Fr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(A!==Un&&i.convert(A)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==In&&!E)}function c(A){if(A==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const f=c(l);f!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",f,"instead."),l=f);const h=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),d=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=d>0,T=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:s,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:d,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:v,vertexTextures:w,maxSamples:T}}function my(n){const t=this;let e=null,i=0,o=!1,r=!1;const s=new Mi,a=new Kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const p=h.length!==0||u||i!==0||o;return o=u,i=h.length,p},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=f(h,u,0)},this.setState=function(h,u,p){const d=h.clippingPlanes,_=h.clipIntersection,g=h.clipShadows,m=n.get(h);if(!o||d===null||d.length===0||r&&!g)r?f(null):l();else{const x=r?0:i,b=x*4;let v=m.clippingState||null;c.value=v,v=f(d,u,b,p);for(let w=0;w!==b;++w)v[w]=e[w];m.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function f(h,u,p,d){const _=h!==null?h.length:0;let g=null;if(_!==0){if(g=c.value,d!==!0||g===null){const m=p+_*4,x=u.matrixWorldInverse;a.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let b=0,v=p;b!==_;++b,v+=4)s.copy(h[b]).applyMatrix4(x,a),s.normal.toArray(g,v),g[v+3]=s.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function gy(n){let t=new WeakMap;function e(s,a){return a===Hl?s.mapping=Vo:a===Gl&&(s.mapping=Wo),s}function i(s){if(s&&s.isTexture){const a=s.mapping;if(a===Hl||a===Gl)if(t.has(s)){const c=t.get(s).texture;return e(c,s.mapping)}else{const c=s.image;if(c&&c.height>0){const l=new Tv(c.height);return l.fromEquirectangularTexture(n,s),t.set(s,l),s.addEventListener("dispose",o),e(l.texture,s.mapping)}else return null}}return s}function o(s){const a=s.target;a.removeEventListener("dispose",o);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class hp extends lp{constructor(t=-1,e=1,i=1,o=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=o,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,o,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=o,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,o=(this.top+this.bottom)/2;let r=i-t,s=i+t,a=o+e,c=o-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,s=r+l*this.view.width,a-=f*this.view.offsetY,c=a-f*this.view.height}this.projectionMatrix.makeOrthographic(r,s,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Do=4,Sh=[.125,.215,.35,.446,.526,.582],ji=20,il=new hp,wh=new St;let ol=null,rl=0,sl=0,al=!1;const Gi=(1+Math.sqrt(5))/2,Eo=1/Gi,Eh=[new X(-Gi,Eo,0),new X(Gi,Eo,0),new X(-Eo,0,Gi),new X(Eo,0,Gi),new X(0,Gi,-Eo),new X(0,Gi,Eo),new X(-1,1,-1),new X(1,1,-1),new X(-1,1,1),new X(1,1,1)];class Ah{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,o=100){ol=this._renderer.getRenderTarget(),rl=this._renderer.getActiveCubeFace(),sl=this._renderer.getActiveMipmapLevel(),al=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,o,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Rh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ch(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ol,rl,sl),this._renderer.xr.enabled=al,t.scissorTest=!1,ms(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Vo||t.mapping===Wo?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ol=this._renderer.getRenderTarget(),rl=this._renderer.getActiveCubeFace(),sl=this._renderer.getActiveMipmapLevel(),al=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:vn,minFilter:vn,generateMipmaps:!1,type:Fr,format:Mn,colorSpace:Zo,depthBuffer:!1},o=Th(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Th(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=_y(r)),this._blurMaterial=vy(r,t,e)}return o}_compileMaterial(t){const e=new Te(this._lodPlanes[0],t);this._renderer.compile(e,il)}_sceneToCubeUV(t,e,i,o){const a=new gn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,u=f.toneMapping;f.getClearColor(wh),f.toneMapping=Ai,f.autoClear=!1;const p=new mn({name:"PMREM.Background",side:Ke,depthWrite:!1,depthTest:!1}),d=new Te(new We,p);let _=!1;const g=t.background;g?g.isColor&&(p.color.copy(g),t.background=null,_=!0):(p.color.copy(wh),_=!0);for(let m=0;m<6;m++){const x=m%3;x===0?(a.up.set(0,c[m],0),a.lookAt(l[m],0,0)):x===1?(a.up.set(0,0,c[m]),a.lookAt(0,l[m],0)):(a.up.set(0,c[m],0),a.lookAt(0,0,l[m]));const b=this._cubeSize;ms(o,x*b,m>2?b:0,b,b),f.setRenderTarget(o),_&&f.render(d,a),f.render(t,a)}d.geometry.dispose(),d.material.dispose(),f.toneMapping=u,f.autoClear=h,t.background=g}_textureToCubeUV(t,e){const i=this._renderer,o=t.mapping===Vo||t.mapping===Wo;o?(this._cubemapMaterial===null&&(this._cubemapMaterial=Rh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ch());const r=o?this._cubemapMaterial:this._equirectMaterial,s=new Te(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;ms(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(s,il)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const o=this._lodPlanes.length;for(let r=1;r<o;r++){const s=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Eh[(o-r-1)%Eh.length];this._blur(t,r-1,r,s,a)}e.autoClear=i}_blur(t,e,i,o,r){const s=this._pingPongRenderTarget;this._halfBlur(t,s,e,i,o,"latitudinal",r),this._halfBlur(s,t,i,i,o,"longitudinal",r)}_halfBlur(t,e,i,o,r,s,a){const c=this._renderer,l=this._blurMaterial;s!=="latitudinal"&&s!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const f=3,h=new Te(this._lodPlanes[o],l),u=l.uniforms,p=this._sizeLods[i]-1,d=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ji-1),_=r/d,g=isFinite(r)?1+Math.floor(f*_):ji;g>ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ji}`);const m=[];let x=0;for(let A=0;A<ji;++A){const E=A/_,y=Math.exp(-E*E/2);m.push(y),A===0?x+=y:A<g&&(x+=2*y)}for(let A=0;A<m.length;A++)m[A]=m[A]/x;u.envMap.value=t.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=s==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:b}=this;u.dTheta.value=d,u.mipInt.value=b-i;const v=this._sizeLods[o],w=3*v*(o>b-Do?o-b+Do:0),T=4*(this._cubeSize-v);ms(e,w,T,3*v,2*v),c.setRenderTarget(e),c.render(h,il)}}function _y(n){const t=[],e=[],i=[];let o=n;const r=n-Do+1+Sh.length;for(let s=0;s<r;s++){const a=Math.pow(2,o);e.push(a);let c=1/a;s>n-Do?c=Sh[s-n+Do-1]:s===0&&(c=0),i.push(c);const l=1/(a-2),f=-l,h=1+l,u=[f,f,h,f,h,h,f,f,h,h,f,h],p=6,d=6,_=3,g=2,m=1,x=new Float32Array(_*d*p),b=new Float32Array(g*d*p),v=new Float32Array(m*d*p);for(let T=0;T<p;T++){const A=T%3*2/3-1,E=T>2?0:-1,y=[A,E,0,A+2/3,E,0,A+2/3,E+1,0,A,E,0,A+2/3,E+1,0,A,E+1,0];x.set(y,_*d*T),b.set(u,g*d*T);const M=[T,T,T,T,T,T];v.set(M,m*d*T)}const w=new Se;w.setAttribute("position",new be(x,_)),w.setAttribute("uv",new be(b,g)),w.setAttribute("faceIndex",new be(v,m)),t.push(w),o>Do&&o--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Th(n,t,e){const i=new io(n,t,e);return i.texture.mapping=va,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function ms(n,t,e,i,o){n.viewport.set(t,e,i,o),n.scissor.set(t,e,i,o)}function vy(n,t,e){const i=new Float32Array(ji),o=new X(0,1,0);return new Fn({name:"SphericalGaussianBlur",defines:{n:ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:o}},vertexShader:cu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function Ch(){return new Fn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:cu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function Rh(){return new Fn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:cu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function cu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function My(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===Hl||c===Gl,f=c===Vo||c===Wo;if(l||f){let h=t.get(a);const u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new Ah(n)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{const p=a.image;return l&&p&&p.height>0||f&&p&&o(p)?(e===null&&(e=new Ah(n)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function o(a){let c=0;const l=6;for(let f=0;f<l;f++)a[f]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function s(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:s}}function xy(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let o;switch(i){case"WEBGL_depth_texture":o=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":o=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":o=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":o=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:o=n.getExtension(i)}return t[i]=o,o}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const o=e(i);return o===null&&Mr("THREE.WebGLRenderer: "+i+" extension not supported."),o}}}function yy(n,t,e,i){const o={},r=new WeakMap;function s(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const d in u.attributes)t.remove(u.attributes[d]);for(const d in u.morphAttributes){const _=u.morphAttributes[d];for(let g=0,m=_.length;g<m;g++)t.remove(_[g])}u.removeEventListener("dispose",s),delete o[u.id];const p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return o[u.id]===!0||(u.addEventListener("dispose",s),o[u.id]=!0,e.memory.geometries++),u}function c(h){const u=h.attributes;for(const d in u)t.update(u[d],n.ARRAY_BUFFER);const p=h.morphAttributes;for(const d in p){const _=p[d];for(let g=0,m=_.length;g<m;g++)t.update(_[g],n.ARRAY_BUFFER)}}function l(h){const u=[],p=h.index,d=h.attributes.position;let _=0;if(p!==null){const x=p.array;_=p.version;for(let b=0,v=x.length;b<v;b+=3){const w=x[b+0],T=x[b+1],A=x[b+2];u.push(w,T,T,A,A,w)}}else if(d!==void 0){const x=d.array;_=d.version;for(let b=0,v=x.length/3-1;b<v;b+=3){const w=b+0,T=b+1,A=b+2;u.push(w,T,T,A,A,w)}}else return;const g=new(ep(u)?sp:rp)(u,1);g.version=_;const m=r.get(h);m&&t.remove(m),r.set(h,g)}function f(h){const u=r.get(h);if(u){const p=h.index;p!==null&&u.version<p.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:f}}function by(n,t,e){let i;function o(u){i=u}let r,s;function a(u){r=u.type,s=u.bytesPerElement}function c(u,p){n.drawElements(i,p,r,u*s),e.update(p,i,1)}function l(u,p,d){d!==0&&(n.drawElementsInstanced(i,p,r,u*s,d),e.update(p,i,d))}function f(u,p,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,u,0,d);let g=0;for(let m=0;m<d;m++)g+=p[m];e.update(g,i,1)}function h(u,p,d,_){if(d===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<u.length;m++)l(u[m]/s,p[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,u,0,_,0,d);let m=0;for(let x=0;x<d;x++)m+=p[x]*_[x];e.update(m,i,1)}}this.setMode=o,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=f,this.renderMultiDrawInstances=h}function Sy(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,s,a){switch(e.calls++,s){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",s);break}}function o(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:o,update:i}}function wy(n,t,e){const i=new WeakMap,o=new Ce;function r(s,a,c){const l=s.morphTargetInfluences,f=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=f!==void 0?f.length:0;let u=i.get(a);if(u===void 0||u.count!==h){let M=function(){E.dispose(),i.delete(a),a.removeEventListener("dispose",M)};var p=M;u!==void 0&&u.texture.dispose();const d=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],b=a.morphAttributes.color||[];let v=0;d===!0&&(v=1),_===!0&&(v=2),g===!0&&(v=3);let w=a.attributes.position.count*v,T=1;w>t.maxTextureSize&&(T=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const A=new Float32Array(w*T*4*h),E=new ip(A,w,T,h);E.type=In,E.needsUpdate=!0;const y=v*4;for(let S=0;S<h;S++){const R=m[S],I=x[S],F=b[S],U=w*T*4*S;for(let k=0;k<R.count;k++){const G=k*y;d===!0&&(o.fromBufferAttribute(R,k),A[U+G+0]=o.x,A[U+G+1]=o.y,A[U+G+2]=o.z,A[U+G+3]=0),_===!0&&(o.fromBufferAttribute(I,k),A[U+G+4]=o.x,A[U+G+5]=o.y,A[U+G+6]=o.z,A[U+G+7]=0),g===!0&&(o.fromBufferAttribute(F,k),A[U+G+8]=o.x,A[U+G+9]=o.y,A[U+G+10]=o.z,A[U+G+11]=F.itemSize===4?o.w:1)}}u={count:h,texture:E,size:new Xt(w,T)},i.set(a,u),a.addEventListener("dispose",M)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",s.morphTexture,e);else{let d=0;for(let g=0;g<l.length;g++)d+=l[g];const _=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(n,"morphTargetBaseInfluence",_),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function Ey(n,t,e,i){let o=new WeakMap;function r(c){const l=i.render.frame,f=c.geometry,h=t.get(c,f);if(o.get(h)!==l&&(t.update(h),o.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),o.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),o.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;o.get(u)!==l&&(u.update(),o.set(u,l))}return h}function s(){o=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:s}}class dp extends Ze{constructor(t,e,i,o,r,s,a,c,l,f=Oo){if(f!==Oo&&f!==jo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&f===Oo&&(i=no),i===void 0&&f===jo&&(i=Xo),super(null,o,r,s,a,c,f,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:cn,this.minFilter=c!==void 0?c:cn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const fp=new Ze,Ph=new dp(1,1),pp=new ip,mp=new hv,gp=new cp,Dh=[],Lh=[],Ih=new Float32Array(16),Nh=new Float32Array(9),Uh=new Float32Array(4);function Jo(n,t,e){const i=n[0];if(i<=0||i>0)return n;const o=t*e;let r=Dh[o];if(r===void 0&&(r=new Float32Array(o),Dh[o]=r),t!==0){i.toArray(r,0);for(let s=1,a=0;s!==t;++s)a+=e,n[s].toArray(r,a)}return r}function Oe(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function ke(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function ya(n,t){let e=Lh[t];e===void 0&&(e=new Int32Array(t),Lh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function Ay(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Ty(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2fv(this.addr,t),ke(e,t)}}function Cy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;n.uniform3fv(this.addr,t),ke(e,t)}}function Ry(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4fv(this.addr,t),ke(e,t)}}function Py(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),ke(e,t)}else{if(Oe(e,i))return;Uh.set(i),n.uniformMatrix2fv(this.addr,!1,Uh),ke(e,i)}}function Dy(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),ke(e,t)}else{if(Oe(e,i))return;Nh.set(i),n.uniformMatrix3fv(this.addr,!1,Nh),ke(e,i)}}function Ly(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Oe(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),ke(e,t)}else{if(Oe(e,i))return;Ih.set(i),n.uniformMatrix4fv(this.addr,!1,Ih),ke(e,i)}}function Iy(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Ny(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2iv(this.addr,t),ke(e,t)}}function Uy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;n.uniform3iv(this.addr,t),ke(e,t)}}function Fy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4iv(this.addr,t),ke(e,t)}}function Oy(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function ky(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;n.uniform2uiv(this.addr,t),ke(e,t)}}function By(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;n.uniform3uiv(this.addr,t),ke(e,t)}}function zy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;n.uniform4uiv(this.addr,t),ke(e,t)}}function Hy(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o);let r;this.type===n.SAMPLER_2D_SHADOW?(Ph.compareFunction=tp,r=Ph):r=fp,e.setTexture2D(t||r,o)}function Gy(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o),e.setTexture3D(t||mp,o)}function Vy(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o),e.setTextureCube(t||gp,o)}function Wy(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o),e.setTexture2DArray(t||pp,o)}function Xy(n){switch(n){case 5126:return Ay;case 35664:return Ty;case 35665:return Cy;case 35666:return Ry;case 35674:return Py;case 35675:return Dy;case 35676:return Ly;case 5124:case 35670:return Iy;case 35667:case 35671:return Ny;case 35668:case 35672:return Uy;case 35669:case 35673:return Fy;case 5125:return Oy;case 36294:return ky;case 36295:return By;case 36296:return zy;case 35678:case 36198:case 36298:case 36306:case 35682:return Hy;case 35679:case 36299:case 36307:return Gy;case 35680:case 36300:case 36308:case 36293:return Vy;case 36289:case 36303:case 36311:case 36292:return Wy}}function jy(n,t){n.uniform1fv(this.addr,t)}function qy(n,t){const e=Jo(t,this.size,2);n.uniform2fv(this.addr,e)}function $y(n,t){const e=Jo(t,this.size,3);n.uniform3fv(this.addr,e)}function Yy(n,t){const e=Jo(t,this.size,4);n.uniform4fv(this.addr,e)}function Ky(n,t){const e=Jo(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function Zy(n,t){const e=Jo(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function Jy(n,t){const e=Jo(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Qy(n,t){n.uniform1iv(this.addr,t)}function tb(n,t){n.uniform2iv(this.addr,t)}function eb(n,t){n.uniform3iv(this.addr,t)}function nb(n,t){n.uniform4iv(this.addr,t)}function ib(n,t){n.uniform1uiv(this.addr,t)}function ob(n,t){n.uniform2uiv(this.addr,t)}function rb(n,t){n.uniform3uiv(this.addr,t)}function sb(n,t){n.uniform4uiv(this.addr,t)}function ab(n,t,e){const i=this.cache,o=t.length,r=ya(e,o);Oe(i,r)||(n.uniform1iv(this.addr,r),ke(i,r));for(let s=0;s!==o;++s)e.setTexture2D(t[s]||fp,r[s])}function lb(n,t,e){const i=this.cache,o=t.length,r=ya(e,o);Oe(i,r)||(n.uniform1iv(this.addr,r),ke(i,r));for(let s=0;s!==o;++s)e.setTexture3D(t[s]||mp,r[s])}function cb(n,t,e){const i=this.cache,o=t.length,r=ya(e,o);Oe(i,r)||(n.uniform1iv(this.addr,r),ke(i,r));for(let s=0;s!==o;++s)e.setTextureCube(t[s]||gp,r[s])}function ub(n,t,e){const i=this.cache,o=t.length,r=ya(e,o);Oe(i,r)||(n.uniform1iv(this.addr,r),ke(i,r));for(let s=0;s!==o;++s)e.setTexture2DArray(t[s]||pp,r[s])}function hb(n){switch(n){case 5126:return jy;case 35664:return qy;case 35665:return $y;case 35666:return Yy;case 35674:return Ky;case 35675:return Zy;case 35676:return Jy;case 5124:case 35670:return Qy;case 35667:case 35671:return tb;case 35668:case 35672:return eb;case 35669:case 35673:return nb;case 5125:return ib;case 36294:return ob;case 36295:return rb;case 36296:return sb;case 35678:case 36198:case 36298:case 36306:case 35682:return ab;case 35679:case 36299:case 36307:return lb;case 35680:case 36300:case 36308:case 36293:return cb;case 36289:case 36303:case 36311:case 36292:return ub}}class db{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Xy(e.type)}}class fb{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=hb(e.type)}}class pb{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const o=this.seq;for(let r=0,s=o.length;r!==s;++r){const a=o[r];a.setValue(t,e[a.id],i)}}}const ll=/(\w+)(\])?(\[|\.)?/g;function Fh(n,t){n.seq.push(t),n.map[t.id]=t}function mb(n,t,e){const i=n.name,o=i.length;for(ll.lastIndex=0;;){const r=ll.exec(i),s=ll.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&s+2===o){Fh(e,l===void 0?new db(a,n,t):new fb(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new pb(a),Fh(e,h)),e=h}}}class Ws{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const r=t.getActiveUniform(e,o),s=t.getUniformLocation(e,r.name);mb(r,s,this)}}setValue(t,e,i,o){const r=this.map[e];r!==void 0&&r.setValue(t,i,o)}setOptional(t,e,i){const o=e[i];o!==void 0&&this.setValue(t,i,o)}static upload(t,e,i,o){for(let r=0,s=e.length;r!==s;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,o)}}static seqWithValue(t,e){const i=[];for(let o=0,r=t.length;o!==r;++o){const s=t[o];s.id in e&&i.push(s)}return i}}function Oh(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const gb=37297;let _b=0;function vb(n,t){const e=n.split(`
`),i=[],o=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let s=o;s<r;s++){const a=s+1;i.push(`${a===t?">":" "} ${a}: ${e[s]}`)}return i.join(`
`)}const kh=new Kt;function Mb(n){re._getMatrix(kh,re.workingColorSpace,n);const t=`mat3( ${kh.elements.map(e=>e.toFixed(4))} )`;switch(re.getTransfer(n)){case Ma:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Bh(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),o=n.getShaderInfoLog(t).trim();if(i&&o==="")return"";const r=/ERROR: 0:(\d+)/.exec(o);if(r){const s=parseInt(r[1]);return e.toUpperCase()+`

`+o+`

`+vb(n.getShaderSource(t),s)}else return o}function xb(n,t){const e=Mb(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function yb(n,t){let e;switch(t){case F_:e="Linear";break;case O_:e="Reinhard";break;case k_:e="Cineon";break;case B_:e="ACESFilmic";break;case H_:e="AgX";break;case G_:e="Neutral";break;case z_:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const gs=new X;function bb(){re.getLuminanceCoefficients(gs);const n=gs.x.toFixed(4),t=gs.y.toFixed(4),e=gs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Sb(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xr).join(`
`)}function wb(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Eb(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let o=0;o<i;o++){const r=n.getActiveAttrib(t,o),s=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[s]={type:r.type,location:n.getAttribLocation(t,s),locationSize:a}}return e}function xr(n){return n!==""}function zh(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Hh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Ab=/^[ \t]*#include +<([\w\d./]+)>/gm;function vc(n){return n.replace(Ab,Cb)}const Tb=new Map;function Cb(n,t){let e=Jt[t];if(e===void 0){const i=Tb.get(t);if(i!==void 0)e=Jt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return vc(e)}const Rb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gh(n){return n.replace(Rb,Pb)}function Pb(n,t,e,i){let o="";for(let r=parseInt(t);r<parseInt(e);r++)o+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return o}function Vh(n){let t=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?t+=`
#define HIGH_PRECISION`:n.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Db(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===Gf?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Vf?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===$n&&(t="SHADOWMAP_TYPE_VSM"),t}function Lb(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case Vo:case Wo:t="ENVMAP_TYPE_CUBE";break;case va:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Ib(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Wo:t="ENVMAP_MODE_REFRACTION";break}return t}function Nb(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Jc:t="ENVMAP_BLENDING_MULTIPLY";break;case N_:t="ENVMAP_BLENDING_MIX";break;case U_:t="ENVMAP_BLENDING_ADD";break}return t}function Ub(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Fb(n,t,e,i){const o=n.getContext(),r=e.defines;let s=e.vertexShader,a=e.fragmentShader;const c=Db(e),l=Lb(e),f=Ib(e),h=Nb(e),u=Ub(e),p=Sb(e),d=wb(r),_=o.createProgram();let g,m,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(xr).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(xr).join(`
`),m.length>0&&(m+=`
`)):(g=[Vh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+f:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xr).join(`
`),m=[Vh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+f:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ai?"#define TONE_MAPPING":"",e.toneMapping!==Ai?Jt.tonemapping_pars_fragment:"",e.toneMapping!==Ai?yb("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,xb("linearToOutputTexel",e.outputColorSpace),bb(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(xr).join(`
`)),s=vc(s),s=zh(s,e),s=Hh(s,e),a=vc(a),a=zh(a,e),a=Hh(a,e),s=Gh(s),a=Gh(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===nh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===nh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const b=x+g+s,v=x+m+a,w=Oh(o,o.VERTEX_SHADER,b),T=Oh(o,o.FRAGMENT_SHADER,v);o.attachShader(_,w),o.attachShader(_,T),e.index0AttributeName!==void 0?o.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&o.bindAttribLocation(_,0,"position"),o.linkProgram(_);function A(S){if(n.debug.checkShaderErrors){const R=o.getProgramInfoLog(_).trim(),I=o.getShaderInfoLog(w).trim(),F=o.getShaderInfoLog(T).trim();let U=!0,k=!0;if(o.getProgramParameter(_,o.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(o,_,w,T);else{const G=Bh(o,w,"vertex"),N=Bh(o,T,"fragment");console.error("THREE.WebGLProgram: Shader Error "+o.getError()+" - VALIDATE_STATUS "+o.getProgramParameter(_,o.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+R+`
`+G+`
`+N)}else R!==""?console.warn("THREE.WebGLProgram: Program Info Log:",R):(I===""||F==="")&&(k=!1);k&&(S.diagnostics={runnable:U,programLog:R,vertexShader:{log:I,prefix:g},fragmentShader:{log:F,prefix:m}})}o.deleteShader(w),o.deleteShader(T),E=new Ws(o,_),y=Eb(o,_)}let E;this.getUniforms=function(){return E===void 0&&A(this),E};let y;this.getAttributes=function(){return y===void 0&&A(this),y};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=o.getProgramParameter(_,gb)),M},this.destroy=function(){i.releaseStatesOfProgram(this),o.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=_b++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=T,this}let Ob=0;class kb{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,o=this._getShaderStage(e),r=this._getShaderStage(i),s=this._getShaderCacheForMaterial(t);return s.has(o)===!1&&(s.add(o),o.usedTimes++),s.has(r)===!1&&(s.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Bb(t),e.set(t,i)),i}}class Bb{constructor(t){this.id=Ob++,this.code=t,this.usedTimes=0}}function zb(n,t,e,i,o,r,s){const a=new au,c=new kb,l=new Set,f=[],h=o.logarithmicDepthBuffer,u=o.vertexTextures;let p=o.precision;const d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(y){return l.add(y),y===0?"uv":`uv${y}`}function g(y,M,S,R,I){const F=R.fog,U=I.geometry,k=y.isMeshStandardMaterial?R.environment:null,G=(y.isMeshStandardMaterial?e:t).get(y.envMap||k),N=G&&G.mapping===va?G.image.height:null,O=d[y.type];y.precision!==null&&(p=o.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));const K=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,it=K!==void 0?K.length:0;let J=0;U.morphAttributes.position!==void 0&&(J=1),U.morphAttributes.normal!==void 0&&(J=2),U.morphAttributes.color!==void 0&&(J=3);let at,z,q,Z;if(O){const ue=Ln[O];at=ue.vertexShader,z=ue.fragmentShader}else at=y.vertexShader,z=y.fragmentShader,c.update(y),q=c.getVertexShaderID(y),Z=c.getFragmentShaderID(y);const H=n.getRenderTarget(),nt=n.state.buffers.depth.getReversed(),ct=I.isInstancedMesh===!0,vt=I.isBatchedMesh===!0,Ot=!!y.map,xt=!!y.matcap,Nt=!!G,B=!!y.aoMap,Zt=!!y.lightMap,et=!!y.bumpMap,ft=!!y.normalMap,ut=!!y.displacementMap,gt=!!y.emissiveMap,ht=!!y.metalnessMap,L=!!y.roughnessMap,C=y.anisotropy>0,j=y.clearcoat>0,ot=y.dispersion>0,dt=y.iridescence>0,lt=y.sheen>0,Pt=y.transmission>0,_t=C&&!!y.anisotropyMap,yt=j&&!!y.clearcoatMap,Gt=j&&!!y.clearcoatNormalMap,rt=j&&!!y.clearcoatRoughnessMap,bt=dt&&!!y.iridescenceMap,It=dt&&!!y.iridescenceThicknessMap,Ut=lt&&!!y.sheenColorMap,wt=lt&&!!y.sheenRoughnessMap,qt=!!y.specularMap,Wt=!!y.specularColorMap,se=!!y.specularIntensityMap,W=Pt&&!!y.transmissionMap,At=Pt&&!!y.thicknessMap,st=!!y.gradientMap,pt=!!y.alphaMap,Dt=y.alphaTest>0,Tt=!!y.alphaHash,$t=!!y.extensions;let Ae=Ai;y.toneMapped&&(H===null||H.isXRRenderTarget===!0)&&(Ae=n.toneMapping);const ze={shaderID:O,shaderType:y.type,shaderName:y.name,vertexShader:at,fragmentShader:z,defines:y.defines,customVertexShaderID:q,customFragmentShaderID:Z,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:vt,batchingColor:vt&&I._colorsTexture!==null,instancing:ct,instancingColor:ct&&I.instanceColor!==null,instancingMorph:ct&&I.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:H===null?n.outputColorSpace:H.isXRRenderTarget===!0?H.texture.colorSpace:Zo,alphaToCoverage:!!y.alphaToCoverage,map:Ot,matcap:xt,envMap:Nt,envMapMode:Nt&&G.mapping,envMapCubeUVHeight:N,aoMap:B,lightMap:Zt,bumpMap:et,normalMap:ft,displacementMap:u&&ut,emissiveMap:gt,normalMapObjectSpace:ft&&y.normalMapType===j_,normalMapTangentSpace:ft&&y.normalMapType===su,metalnessMap:ht,roughnessMap:L,anisotropy:C,anisotropyMap:_t,clearcoat:j,clearcoatMap:yt,clearcoatNormalMap:Gt,clearcoatRoughnessMap:rt,dispersion:ot,iridescence:dt,iridescenceMap:bt,iridescenceThicknessMap:It,sheen:lt,sheenColorMap:Ut,sheenRoughnessMap:wt,specularMap:qt,specularColorMap:Wt,specularIntensityMap:se,transmission:Pt,transmissionMap:W,thicknessMap:At,gradientMap:st,opaque:y.transparent===!1&&y.blending===Fo&&y.alphaToCoverage===!1,alphaMap:pt,alphaTest:Dt,alphaHash:Tt,combine:y.combine,mapUv:Ot&&_(y.map.channel),aoMapUv:B&&_(y.aoMap.channel),lightMapUv:Zt&&_(y.lightMap.channel),bumpMapUv:et&&_(y.bumpMap.channel),normalMapUv:ft&&_(y.normalMap.channel),displacementMapUv:ut&&_(y.displacementMap.channel),emissiveMapUv:gt&&_(y.emissiveMap.channel),metalnessMapUv:ht&&_(y.metalnessMap.channel),roughnessMapUv:L&&_(y.roughnessMap.channel),anisotropyMapUv:_t&&_(y.anisotropyMap.channel),clearcoatMapUv:yt&&_(y.clearcoatMap.channel),clearcoatNormalMapUv:Gt&&_(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&_(y.clearcoatRoughnessMap.channel),iridescenceMapUv:bt&&_(y.iridescenceMap.channel),iridescenceThicknessMapUv:It&&_(y.iridescenceThicknessMap.channel),sheenColorMapUv:Ut&&_(y.sheenColorMap.channel),sheenRoughnessMapUv:wt&&_(y.sheenRoughnessMap.channel),specularMapUv:qt&&_(y.specularMap.channel),specularColorMapUv:Wt&&_(y.specularColorMap.channel),specularIntensityMapUv:se&&_(y.specularIntensityMap.channel),transmissionMapUv:W&&_(y.transmissionMap.channel),thicknessMapUv:At&&_(y.thicknessMap.channel),alphaMapUv:pt&&_(y.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(ft||C),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!U.attributes.uv&&(Ot||pt),fog:!!F,useFog:y.fog===!0,fogExp2:!!F&&F.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:nt,skinning:I.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:it,morphTextureStride:J,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&S.length>0,shadowMapType:n.shadowMap.type,toneMapping:Ae,decodeVideoTexture:Ot&&y.map.isVideoTexture===!0&&re.getTransfer(y.map.colorSpace)===de,decodeVideoTextureEmissive:gt&&y.emissiveMap.isVideoTexture===!0&&re.getTransfer(y.emissiveMap.colorSpace)===de,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===_n,flipSided:y.side===Ke,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:$t&&y.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:($t&&y.extensions.multiDraw===!0||vt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return ze.vertexUv1s=l.has(1),ze.vertexUv2s=l.has(2),ze.vertexUv3s=l.has(3),l.clear(),ze}function m(y){const M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(const S in y.defines)M.push(S),M.push(y.defines[S]);return y.isRawShaderMaterial===!1&&(x(M,y),b(M,y),M.push(n.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function x(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function b(y,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),y.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),y.push(a.mask)}function v(y){const M=d[y.type];let S;if(M){const R=Ln[M];S=Sv.clone(R.uniforms)}else S=y.uniforms;return S}function w(y,M){let S;for(let R=0,I=f.length;R<I;R++){const F=f[R];if(F.cacheKey===M){S=F,++S.usedTimes;break}}return S===void 0&&(S=new Fb(n,M,y,r),f.push(S)),S}function T(y){if(--y.usedTimes===0){const M=f.indexOf(y);f[M]=f[f.length-1],f.pop(),y.destroy()}}function A(y){c.remove(y)}function E(){c.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:v,acquireProgram:w,releaseProgram:T,releaseShaderCache:A,programs:f,dispose:E}}function Hb(){let n=new WeakMap;function t(s){return n.has(s)}function e(s){let a=n.get(s);return a===void 0&&(a={},n.set(s,a)),a}function i(s){n.delete(s)}function o(s,a,c){n.get(s)[a]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:o,dispose:r}}function Gb(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Wh(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Xh(){const n=[];let t=0;const e=[],i=[],o=[];function r(){t=0,e.length=0,i.length=0,o.length=0}function s(h,u,p,d,_,g){let m=n[t];return m===void 0?(m={id:h.id,object:h,geometry:u,material:p,groupOrder:d,renderOrder:h.renderOrder,z:_,group:g},n[t]=m):(m.id=h.id,m.object=h,m.geometry=u,m.material=p,m.groupOrder=d,m.renderOrder=h.renderOrder,m.z=_,m.group=g),t++,m}function a(h,u,p,d,_,g){const m=s(h,u,p,d,_,g);p.transmission>0?i.push(m):p.transparent===!0?o.push(m):e.push(m)}function c(h,u,p,d,_,g){const m=s(h,u,p,d,_,g);p.transmission>0?i.unshift(m):p.transparent===!0?o.unshift(m):e.unshift(m)}function l(h,u){e.length>1&&e.sort(h||Gb),i.length>1&&i.sort(u||Wh),o.length>1&&o.sort(u||Wh)}function f(){for(let h=t,u=n.length;h<u;h++){const p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:o,init:r,push:a,unshift:c,finish:f,sort:l}}function Vb(){let n=new WeakMap;function t(i,o){const r=n.get(i);let s;return r===void 0?(s=new Xh,n.set(i,[s])):o>=r.length?(s=new Xh,r.push(s)):s=r[o],s}function e(){n=new WeakMap}return{get:t,dispose:e}}function Wb(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new X,color:new St};break;case"SpotLight":e={position:new X,direction:new X,color:new St,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new X,color:new St,distance:0,decay:0};break;case"HemisphereLight":e={direction:new X,skyColor:new St,groundColor:new St};break;case"RectAreaLight":e={color:new St,position:new X,halfWidth:new X,halfHeight:new X};break}return n[t.id]=e,e}}}function Xb(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let jb=0;function qb(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function $b(n){const t=new Wb,e=Xb(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new X);const o=new X,r=new me,s=new me;function a(l){let f=0,h=0,u=0;for(let y=0;y<9;y++)i.probe[y].set(0,0,0);let p=0,d=0,_=0,g=0,m=0,x=0,b=0,v=0,w=0,T=0,A=0;l.sort(qb);for(let y=0,M=l.length;y<M;y++){const S=l[y],R=S.color,I=S.intensity,F=S.distance,U=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)f+=R.r*I,h+=R.g*I,u+=R.b*I;else if(S.isLightProbe){for(let k=0;k<9;k++)i.probe[k].addScaledVector(S.sh.coefficients[k],I);A++}else if(S.isDirectionalLight){const k=t.get(S);if(k.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){const G=S.shadow,N=e.get(S);N.shadowIntensity=G.intensity,N.shadowBias=G.bias,N.shadowNormalBias=G.normalBias,N.shadowRadius=G.radius,N.shadowMapSize=G.mapSize,i.directionalShadow[p]=N,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=S.shadow.matrix,x++}i.directional[p]=k,p++}else if(S.isSpotLight){const k=t.get(S);k.position.setFromMatrixPosition(S.matrixWorld),k.color.copy(R).multiplyScalar(I),k.distance=F,k.coneCos=Math.cos(S.angle),k.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),k.decay=S.decay,i.spot[_]=k;const G=S.shadow;if(S.map&&(i.spotLightMap[w]=S.map,w++,G.updateMatrices(S),S.castShadow&&T++),i.spotLightMatrix[_]=G.matrix,S.castShadow){const N=e.get(S);N.shadowIntensity=G.intensity,N.shadowBias=G.bias,N.shadowNormalBias=G.normalBias,N.shadowRadius=G.radius,N.shadowMapSize=G.mapSize,i.spotShadow[_]=N,i.spotShadowMap[_]=U,v++}_++}else if(S.isRectAreaLight){const k=t.get(S);k.color.copy(R).multiplyScalar(I),k.halfWidth.set(S.width*.5,0,0),k.halfHeight.set(0,S.height*.5,0),i.rectArea[g]=k,g++}else if(S.isPointLight){const k=t.get(S);if(k.color.copy(S.color).multiplyScalar(S.intensity),k.distance=S.distance,k.decay=S.decay,S.castShadow){const G=S.shadow,N=e.get(S);N.shadowIntensity=G.intensity,N.shadowBias=G.bias,N.shadowNormalBias=G.normalBias,N.shadowRadius=G.radius,N.shadowMapSize=G.mapSize,N.shadowCameraNear=G.camera.near,N.shadowCameraFar=G.camera.far,i.pointShadow[d]=N,i.pointShadowMap[d]=U,i.pointShadowMatrix[d]=S.shadow.matrix,b++}i.point[d]=k,d++}else if(S.isHemisphereLight){const k=t.get(S);k.skyColor.copy(S.color).multiplyScalar(I),k.groundColor.copy(S.groundColor).multiplyScalar(I),i.hemi[m]=k,m++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Et.LTC_FLOAT_1,i.rectAreaLTC2=Et.LTC_FLOAT_2):(i.rectAreaLTC1=Et.LTC_HALF_1,i.rectAreaLTC2=Et.LTC_HALF_2)),i.ambient[0]=f,i.ambient[1]=h,i.ambient[2]=u;const E=i.hash;(E.directionalLength!==p||E.pointLength!==d||E.spotLength!==_||E.rectAreaLength!==g||E.hemiLength!==m||E.numDirectionalShadows!==x||E.numPointShadows!==b||E.numSpotShadows!==v||E.numSpotMaps!==w||E.numLightProbes!==A)&&(i.directional.length=p,i.spot.length=_,i.rectArea.length=g,i.point.length=d,i.hemi.length=m,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=v+w-T,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=T,i.numLightProbes=A,E.directionalLength=p,E.pointLength=d,E.spotLength=_,E.rectAreaLength=g,E.hemiLength=m,E.numDirectionalShadows=x,E.numPointShadows=b,E.numSpotShadows=v,E.numSpotMaps=w,E.numLightProbes=A,i.version=jb++)}function c(l,f){let h=0,u=0,p=0,d=0,_=0;const g=f.matrixWorldInverse;for(let m=0,x=l.length;m<x;m++){const b=l[m];if(b.isDirectionalLight){const v=i.directional[h];v.direction.setFromMatrixPosition(b.matrixWorld),o.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(o),v.direction.transformDirection(g),h++}else if(b.isSpotLight){const v=i.spot[p];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(b.matrixWorld),o.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(o),v.direction.transformDirection(g),p++}else if(b.isRectAreaLight){const v=i.rectArea[d];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(g),s.identity(),r.copy(b.matrixWorld),r.premultiply(g),s.extractRotation(r),v.halfWidth.set(b.width*.5,0,0),v.halfHeight.set(0,b.height*.5,0),v.halfWidth.applyMatrix4(s),v.halfHeight.applyMatrix4(s),d++}else if(b.isPointLight){const v=i.point[u];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(g),u++}else if(b.isHemisphereLight){const v=i.hemi[_];v.direction.setFromMatrixPosition(b.matrixWorld),v.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:i}}function jh(n){const t=new $b(n),e=[],i=[];function o(f){l.camera=f,e.length=0,i.length=0}function r(f){e.push(f)}function s(f){i.push(f)}function a(){t.setup(e)}function c(f){t.setupView(e,f)}const l={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:o,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:s}}function Yb(n){let t=new WeakMap;function e(o,r=0){const s=t.get(o);let a;return s===void 0?(a=new jh(n),t.set(o,[a])):r>=s.length?(a=new jh(n),s.push(a)):a=s[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}class Kb extends ii{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=W_,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Zb extends ii{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Jb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Qb=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function tS(n,t,e){let i=new lu;const o=new Xt,r=new Xt,s=new Ce,a=new Kb({depthPacking:X_}),c=new Zb,l={},f=e.maxTextureSize,h={[Pi]:Ke,[Ke]:Pi,[_n]:_n},u=new Fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xt},radius:{value:4}},vertexShader:Jb,fragmentShader:Qb}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const d=new Se;d.setAttribute("position",new be(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Te(d,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gf;let m=this.type;this.render=function(T,A,E){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||T.length===0)return;const y=n.getRenderTarget(),M=n.getActiveCubeFace(),S=n.getActiveMipmapLevel(),R=n.state;R.setBlending(Ei),R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);const I=m!==$n&&this.type===$n,F=m===$n&&this.type!==$n;for(let U=0,k=T.length;U<k;U++){const G=T[U],N=G.shadow;if(N===void 0){console.warn("THREE.WebGLShadowMap:",G,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;o.copy(N.mapSize);const O=N.getFrameExtents();if(o.multiply(O),r.copy(N.mapSize),(o.x>f||o.y>f)&&(o.x>f&&(r.x=Math.floor(f/O.x),o.x=r.x*O.x,N.mapSize.x=r.x),o.y>f&&(r.y=Math.floor(f/O.y),o.y=r.y*O.y,N.mapSize.y=r.y)),N.map===null||I===!0||F===!0){const it=this.type!==$n?{minFilter:cn,magFilter:cn}:{};N.map!==null&&N.map.dispose(),N.map=new io(o.x,o.y,it),N.map.texture.name=G.name+".shadowMap",N.camera.updateProjectionMatrix()}n.setRenderTarget(N.map),n.clear();const K=N.getViewportCount();for(let it=0;it<K;it++){const J=N.getViewport(it);s.set(r.x*J.x,r.y*J.y,r.x*J.z,r.y*J.w),R.viewport(s),N.updateMatrices(G,it),i=N.getFrustum(),v(A,E,N.camera,G,this.type)}N.isPointLightShadow!==!0&&this.type===$n&&x(N,E),N.needsUpdate=!1}m=this.type,g.needsUpdate=!1,n.setRenderTarget(y,M,S)};function x(T,A){const E=t.update(_);u.defines.VSM_SAMPLES!==T.blurSamples&&(u.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new io(o.x,o.y)),u.uniforms.shadow_pass.value=T.map.texture,u.uniforms.resolution.value=T.mapSize,u.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(A,null,E,u,_,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(A,null,E,p,_,null)}function b(T,A,E,y){let M=null;const S=E.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(S!==void 0)M=S;else if(M=E.isPointLight===!0?c:a,n.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0){const R=M.uuid,I=A.uuid;let F=l[R];F===void 0&&(F={},l[R]=F);let U=F[I];U===void 0&&(U=M.clone(),F[I]=U,A.addEventListener("dispose",w)),M=U}if(M.visible=A.visible,M.wireframe=A.wireframe,y===$n?M.side=A.shadowSide!==null?A.shadowSide:A.side:M.side=A.shadowSide!==null?A.shadowSide:h[A.side],M.alphaMap=A.alphaMap,M.alphaTest=A.alphaTest,M.map=A.map,M.clipShadows=A.clipShadows,M.clippingPlanes=A.clippingPlanes,M.clipIntersection=A.clipIntersection,M.displacementMap=A.displacementMap,M.displacementScale=A.displacementScale,M.displacementBias=A.displacementBias,M.wireframeLinewidth=A.wireframeLinewidth,M.linewidth=A.linewidth,E.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const R=n.properties.get(M);R.light=E}return M}function v(T,A,E,y,M){if(T.visible===!1)return;if(T.layers.test(A.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&M===$n)&&(!T.frustumCulled||i.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,T.matrixWorld);const I=t.update(T),F=T.material;if(Array.isArray(F)){const U=I.groups;for(let k=0,G=U.length;k<G;k++){const N=U[k],O=F[N.materialIndex];if(O&&O.visible){const K=b(T,O,y,M);T.onBeforeShadow(n,T,A,E,I,K,N),n.renderBufferDirect(E,null,I,K,T,N),T.onAfterShadow(n,T,A,E,I,K,N)}}}else if(F.visible){const U=b(T,F,y,M);T.onBeforeShadow(n,T,A,E,I,U,null),n.renderBufferDirect(E,null,I,U,T,null),T.onAfterShadow(n,T,A,E,I,U,null)}}const R=T.children;for(let I=0,F=R.length;I<F;I++)v(R[I],A,E,y,M)}function w(T){T.target.removeEventListener("dispose",w);for(const E in l){const y=l[E],M=T.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}const eS={[Nl]:Ul,[Fl]:Bl,[Ol]:zl,[Go]:kl,[Ul]:Nl,[Bl]:Fl,[zl]:Ol,[kl]:Go};function nS(n,t){function e(){let W=!1;const At=new Ce;let st=null;const pt=new Ce(0,0,0,0);return{setMask:function(Dt){st!==Dt&&!W&&(n.colorMask(Dt,Dt,Dt,Dt),st=Dt)},setLocked:function(Dt){W=Dt},setClear:function(Dt,Tt,$t,Ae,ze){ze===!0&&(Dt*=Ae,Tt*=Ae,$t*=Ae),At.set(Dt,Tt,$t,Ae),pt.equals(At)===!1&&(n.clearColor(Dt,Tt,$t,Ae),pt.copy(At))},reset:function(){W=!1,st=null,pt.set(-1,0,0,0)}}}function i(){let W=!1,At=!1,st=null,pt=null,Dt=null;return{setReversed:function(Tt){if(At!==Tt){const $t=t.get("EXT_clip_control");At?$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.ZERO_TO_ONE_EXT):$t.clipControlEXT($t.LOWER_LEFT_EXT,$t.NEGATIVE_ONE_TO_ONE_EXT);const Ae=Dt;Dt=null,this.setClear(Ae)}At=Tt},getReversed:function(){return At},setTest:function(Tt){Tt?H(n.DEPTH_TEST):nt(n.DEPTH_TEST)},setMask:function(Tt){st!==Tt&&!W&&(n.depthMask(Tt),st=Tt)},setFunc:function(Tt){if(At&&(Tt=eS[Tt]),pt!==Tt){switch(Tt){case Nl:n.depthFunc(n.NEVER);break;case Ul:n.depthFunc(n.ALWAYS);break;case Fl:n.depthFunc(n.LESS);break;case Go:n.depthFunc(n.LEQUAL);break;case Ol:n.depthFunc(n.EQUAL);break;case kl:n.depthFunc(n.GEQUAL);break;case Bl:n.depthFunc(n.GREATER);break;case zl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}pt=Tt}},setLocked:function(Tt){W=Tt},setClear:function(Tt){Dt!==Tt&&(At&&(Tt=1-Tt),n.clearDepth(Tt),Dt=Tt)},reset:function(){W=!1,st=null,pt=null,Dt=null,At=!1}}}function o(){let W=!1,At=null,st=null,pt=null,Dt=null,Tt=null,$t=null,Ae=null,ze=null;return{setTest:function(ue){W||(ue?H(n.STENCIL_TEST):nt(n.STENCIL_TEST))},setMask:function(ue){At!==ue&&!W&&(n.stencilMask(ue),At=ue)},setFunc:function(ue,xn,kn){(st!==ue||pt!==xn||Dt!==kn)&&(n.stencilFunc(ue,xn,kn),st=ue,pt=xn,Dt=kn)},setOp:function(ue,xn,kn){(Tt!==ue||$t!==xn||Ae!==kn)&&(n.stencilOp(ue,xn,kn),Tt=ue,$t=xn,Ae=kn)},setLocked:function(ue){W=ue},setClear:function(ue){ze!==ue&&(n.clearStencil(ue),ze=ue)},reset:function(){W=!1,At=null,st=null,pt=null,Dt=null,Tt=null,$t=null,Ae=null,ze=null}}}const r=new e,s=new i,a=new o,c=new WeakMap,l=new WeakMap;let f={},h={},u=new WeakMap,p=[],d=null,_=!1,g=null,m=null,x=null,b=null,v=null,w=null,T=null,A=new St(0,0,0),E=0,y=!1,M=null,S=null,R=null,I=null,F=null;const U=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let k=!1,G=0;const N=n.getParameter(n.VERSION);N.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(N)[1]),k=G>=1):N.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),k=G>=2);let O=null,K={};const it=n.getParameter(n.SCISSOR_BOX),J=n.getParameter(n.VIEWPORT),at=new Ce().fromArray(it),z=new Ce().fromArray(J);function q(W,At,st,pt){const Dt=new Uint8Array(4),Tt=n.createTexture();n.bindTexture(W,Tt),n.texParameteri(W,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(W,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let $t=0;$t<st;$t++)W===n.TEXTURE_3D||W===n.TEXTURE_2D_ARRAY?n.texImage3D(At,0,n.RGBA,1,1,pt,0,n.RGBA,n.UNSIGNED_BYTE,Dt):n.texImage2D(At+$t,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Dt);return Tt}const Z={};Z[n.TEXTURE_2D]=q(n.TEXTURE_2D,n.TEXTURE_2D,1),Z[n.TEXTURE_CUBE_MAP]=q(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[n.TEXTURE_2D_ARRAY]=q(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Z[n.TEXTURE_3D]=q(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),a.setClear(0),H(n.DEPTH_TEST),s.setFunc(Go),et(!1),ft(Ku),H(n.CULL_FACE),B(Ei);function H(W){f[W]!==!0&&(n.enable(W),f[W]=!0)}function nt(W){f[W]!==!1&&(n.disable(W),f[W]=!1)}function ct(W,At){return h[W]!==At?(n.bindFramebuffer(W,At),h[W]=At,W===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=At),W===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=At),!0):!1}function vt(W,At){let st=p,pt=!1;if(W){st=u.get(At),st===void 0&&(st=[],u.set(At,st));const Dt=W.textures;if(st.length!==Dt.length||st[0]!==n.COLOR_ATTACHMENT0){for(let Tt=0,$t=Dt.length;Tt<$t;Tt++)st[Tt]=n.COLOR_ATTACHMENT0+Tt;st.length=Dt.length,pt=!0}}else st[0]!==n.BACK&&(st[0]=n.BACK,pt=!0);pt&&n.drawBuffers(st)}function Ot(W){return d!==W?(n.useProgram(W),d=W,!0):!1}const xt={[Xi]:n.FUNC_ADD,[__]:n.FUNC_SUBTRACT,[v_]:n.FUNC_REVERSE_SUBTRACT};xt[M_]=n.MIN,xt[x_]=n.MAX;const Nt={[y_]:n.ZERO,[b_]:n.ONE,[S_]:n.SRC_COLOR,[Ll]:n.SRC_ALPHA,[R_]:n.SRC_ALPHA_SATURATE,[T_]:n.DST_COLOR,[E_]:n.DST_ALPHA,[w_]:n.ONE_MINUS_SRC_COLOR,[Il]:n.ONE_MINUS_SRC_ALPHA,[C_]:n.ONE_MINUS_DST_COLOR,[A_]:n.ONE_MINUS_DST_ALPHA,[P_]:n.CONSTANT_COLOR,[D_]:n.ONE_MINUS_CONSTANT_COLOR,[L_]:n.CONSTANT_ALPHA,[I_]:n.ONE_MINUS_CONSTANT_ALPHA};function B(W,At,st,pt,Dt,Tt,$t,Ae,ze,ue){if(W===Ei){_===!0&&(nt(n.BLEND),_=!1);return}if(_===!1&&(H(n.BLEND),_=!0),W!==g_){if(W!==g||ue!==y){if((m!==Xi||v!==Xi)&&(n.blendEquation(n.FUNC_ADD),m=Xi,v=Xi),ue)switch(W){case Fo:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Zu:n.blendFunc(n.ONE,n.ONE);break;case Ju:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qu:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}else switch(W){case Fo:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Zu:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ju:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qu:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",W);break}x=null,b=null,w=null,T=null,A.set(0,0,0),E=0,g=W,y=ue}return}Dt=Dt||At,Tt=Tt||st,$t=$t||pt,(At!==m||Dt!==v)&&(n.blendEquationSeparate(xt[At],xt[Dt]),m=At,v=Dt),(st!==x||pt!==b||Tt!==w||$t!==T)&&(n.blendFuncSeparate(Nt[st],Nt[pt],Nt[Tt],Nt[$t]),x=st,b=pt,w=Tt,T=$t),(Ae.equals(A)===!1||ze!==E)&&(n.blendColor(Ae.r,Ae.g,Ae.b,ze),A.copy(Ae),E=ze),g=W,y=!1}function Zt(W,At){W.side===_n?nt(n.CULL_FACE):H(n.CULL_FACE);let st=W.side===Ke;At&&(st=!st),et(st),W.blending===Fo&&W.transparent===!1?B(Ei):B(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),s.setFunc(W.depthFunc),s.setTest(W.depthTest),s.setMask(W.depthWrite),r.setMask(W.colorWrite);const pt=W.stencilWrite;a.setTest(pt),pt&&(a.setMask(W.stencilWriteMask),a.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),a.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),gt(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?H(n.SAMPLE_ALPHA_TO_COVERAGE):nt(n.SAMPLE_ALPHA_TO_COVERAGE)}function et(W){M!==W&&(W?n.frontFace(n.CW):n.frontFace(n.CCW),M=W)}function ft(W){W!==p_?(H(n.CULL_FACE),W!==S&&(W===Ku?n.cullFace(n.BACK):W===m_?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):nt(n.CULL_FACE),S=W}function ut(W){W!==R&&(k&&n.lineWidth(W),R=W)}function gt(W,At,st){W?(H(n.POLYGON_OFFSET_FILL),(I!==At||F!==st)&&(n.polygonOffset(At,st),I=At,F=st)):nt(n.POLYGON_OFFSET_FILL)}function ht(W){W?H(n.SCISSOR_TEST):nt(n.SCISSOR_TEST)}function L(W){W===void 0&&(W=n.TEXTURE0+U-1),O!==W&&(n.activeTexture(W),O=W)}function C(W,At,st){st===void 0&&(O===null?st=n.TEXTURE0+U-1:st=O);let pt=K[st];pt===void 0&&(pt={type:void 0,texture:void 0},K[st]=pt),(pt.type!==W||pt.texture!==At)&&(O!==st&&(n.activeTexture(st),O=st),n.bindTexture(W,At||Z[W]),pt.type=W,pt.texture=At)}function j(){const W=K[O];W!==void 0&&W.type!==void 0&&(n.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function ot(){try{n.compressedTexImage2D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function dt(){try{n.compressedTexImage3D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function lt(){try{n.texSubImage2D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Pt(){try{n.texSubImage3D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function _t(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function yt(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Gt(){try{n.texStorage2D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function rt(){try{n.texStorage3D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function bt(){try{n.texImage2D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function It(){try{n.texImage3D.apply(n,arguments)}catch(W){console.error("THREE.WebGLState:",W)}}function Ut(W){at.equals(W)===!1&&(n.scissor(W.x,W.y,W.z,W.w),at.copy(W))}function wt(W){z.equals(W)===!1&&(n.viewport(W.x,W.y,W.z,W.w),z.copy(W))}function qt(W,At){let st=l.get(At);st===void 0&&(st=new WeakMap,l.set(At,st));let pt=st.get(W);pt===void 0&&(pt=n.getUniformBlockIndex(At,W.name),st.set(W,pt))}function Wt(W,At){const pt=l.get(At).get(W);c.get(At)!==pt&&(n.uniformBlockBinding(At,pt,W.__bindingPointIndex),c.set(At,pt))}function se(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),s.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),f={},O=null,K={},h={},u=new WeakMap,p=[],d=null,_=!1,g=null,m=null,x=null,b=null,v=null,w=null,T=null,A=new St(0,0,0),E=0,y=!1,M=null,S=null,R=null,I=null,F=null,at.set(0,0,n.canvas.width,n.canvas.height),z.set(0,0,n.canvas.width,n.canvas.height),r.reset(),s.reset(),a.reset()}return{buffers:{color:r,depth:s,stencil:a},enable:H,disable:nt,bindFramebuffer:ct,drawBuffers:vt,useProgram:Ot,setBlending:B,setMaterial:Zt,setFlipSided:et,setCullFace:ft,setLineWidth:ut,setPolygonOffset:gt,setScissorTest:ht,activeTexture:L,bindTexture:C,unbindTexture:j,compressedTexImage2D:ot,compressedTexImage3D:dt,texImage2D:bt,texImage3D:It,updateUBOMapping:qt,uniformBlockBinding:Wt,texStorage2D:Gt,texStorage3D:rt,texSubImage2D:lt,texSubImage3D:Pt,compressedTexSubImage2D:_t,compressedTexSubImage3D:yt,scissor:Ut,viewport:wt,reset:se}}function qh(n,t,e,i){const o=iS(i);switch(e){case $f:return n*t;case Kf:return n*t;case Zf:return n*t*2;case nu:return n*t/o.components*o.byteLength;case iu:return n*t/o.components*o.byteLength;case Jf:return n*t*2/o.components*o.byteLength;case ou:return n*t*2/o.components*o.byteLength;case Yf:return n*t*3/o.components*o.byteLength;case Mn:return n*t*4/o.components*o.byteLength;case ru:return n*t*4/o.components*o.byteLength;case ks:case Bs:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case zs:case Hs:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case jl:case $l:return Math.max(n,16)*Math.max(t,8)/4;case Xl:case ql:return Math.max(n,8)*Math.max(t,8)/2;case Yl:case Kl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Zl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Jl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Ql:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case tc:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case ec:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case nc:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case ic:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case oc:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case rc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case sc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case ac:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case lc:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case cc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case uc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case hc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case Gs:case dc:case fc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Qf:case pc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case mc:case gc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function iS(n){switch(n){case Un:case Xf:return{byteLength:1,components:1};case Lr:case jf:case Fr:return{byteLength:2,components:1};case tu:case eu:return{byteLength:2,components:4};case no:case Qc:case In:return{byteLength:4,components:1};case qf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function oS(n,t,e,i,o,r,s){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Xt,f=new WeakMap;let h;const u=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function d(L,C){return p?new OffscreenCanvas(L,C):ia("canvas")}function _(L,C,j){let ot=1;const dt=ht(L);if((dt.width>j||dt.height>j)&&(ot=j/Math.max(dt.width,dt.height)),ot<1)if(typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&L instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&L instanceof ImageBitmap||typeof VideoFrame<"u"&&L instanceof VideoFrame){const lt=Math.floor(ot*dt.width),Pt=Math.floor(ot*dt.height);h===void 0&&(h=d(lt,Pt));const _t=C?d(lt,Pt):h;return _t.width=lt,_t.height=Pt,_t.getContext("2d").drawImage(L,0,0,lt,Pt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+dt.width+"x"+dt.height+") to ("+lt+"x"+Pt+")."),_t}else return"data"in L&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+dt.width+"x"+dt.height+")."),L;return L}function g(L){return L.generateMipmaps}function m(L){n.generateMipmap(L)}function x(L){return L.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:L.isWebGL3DRenderTarget?n.TEXTURE_3D:L.isWebGLArrayRenderTarget||L.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(L,C,j,ot,dt=!1){if(L!==null){if(n[L]!==void 0)return n[L];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+L+"'")}let lt=C;if(C===n.RED&&(j===n.FLOAT&&(lt=n.R32F),j===n.HALF_FLOAT&&(lt=n.R16F),j===n.UNSIGNED_BYTE&&(lt=n.R8)),C===n.RED_INTEGER&&(j===n.UNSIGNED_BYTE&&(lt=n.R8UI),j===n.UNSIGNED_SHORT&&(lt=n.R16UI),j===n.UNSIGNED_INT&&(lt=n.R32UI),j===n.BYTE&&(lt=n.R8I),j===n.SHORT&&(lt=n.R16I),j===n.INT&&(lt=n.R32I)),C===n.RG&&(j===n.FLOAT&&(lt=n.RG32F),j===n.HALF_FLOAT&&(lt=n.RG16F),j===n.UNSIGNED_BYTE&&(lt=n.RG8)),C===n.RG_INTEGER&&(j===n.UNSIGNED_BYTE&&(lt=n.RG8UI),j===n.UNSIGNED_SHORT&&(lt=n.RG16UI),j===n.UNSIGNED_INT&&(lt=n.RG32UI),j===n.BYTE&&(lt=n.RG8I),j===n.SHORT&&(lt=n.RG16I),j===n.INT&&(lt=n.RG32I)),C===n.RGB_INTEGER&&(j===n.UNSIGNED_BYTE&&(lt=n.RGB8UI),j===n.UNSIGNED_SHORT&&(lt=n.RGB16UI),j===n.UNSIGNED_INT&&(lt=n.RGB32UI),j===n.BYTE&&(lt=n.RGB8I),j===n.SHORT&&(lt=n.RGB16I),j===n.INT&&(lt=n.RGB32I)),C===n.RGBA_INTEGER&&(j===n.UNSIGNED_BYTE&&(lt=n.RGBA8UI),j===n.UNSIGNED_SHORT&&(lt=n.RGBA16UI),j===n.UNSIGNED_INT&&(lt=n.RGBA32UI),j===n.BYTE&&(lt=n.RGBA8I),j===n.SHORT&&(lt=n.RGBA16I),j===n.INT&&(lt=n.RGBA32I)),C===n.RGB&&j===n.UNSIGNED_INT_5_9_9_9_REV&&(lt=n.RGB9_E5),C===n.RGBA){const Pt=dt?Ma:re.getTransfer(ot);j===n.FLOAT&&(lt=n.RGBA32F),j===n.HALF_FLOAT&&(lt=n.RGBA16F),j===n.UNSIGNED_BYTE&&(lt=Pt===de?n.SRGB8_ALPHA8:n.RGBA8),j===n.UNSIGNED_SHORT_4_4_4_4&&(lt=n.RGBA4),j===n.UNSIGNED_SHORT_5_5_5_1&&(lt=n.RGB5_A1)}return(lt===n.R16F||lt===n.R32F||lt===n.RG16F||lt===n.RG32F||lt===n.RGBA16F||lt===n.RGBA32F)&&t.get("EXT_color_buffer_float"),lt}function v(L,C){let j;return L?C===null||C===no||C===Xo?j=n.DEPTH24_STENCIL8:C===In?j=n.DEPTH32F_STENCIL8:C===Lr&&(j=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===no||C===Xo?j=n.DEPTH_COMPONENT24:C===In?j=n.DEPTH_COMPONENT32F:C===Lr&&(j=n.DEPTH_COMPONENT16),j}function w(L,C){return g(L)===!0||L.isFramebufferTexture&&L.minFilter!==cn&&L.minFilter!==vn?Math.log2(Math.max(C.width,C.height))+1:L.mipmaps!==void 0&&L.mipmaps.length>0?L.mipmaps.length:L.isCompressedTexture&&Array.isArray(L.image)?C.mipmaps.length:1}function T(L){const C=L.target;C.removeEventListener("dispose",T),E(C),C.isVideoTexture&&f.delete(C)}function A(L){const C=L.target;C.removeEventListener("dispose",A),M(C)}function E(L){const C=i.get(L);if(C.__webglInit===void 0)return;const j=L.source,ot=u.get(j);if(ot){const dt=ot[C.__cacheKey];dt.usedTimes--,dt.usedTimes===0&&y(L),Object.keys(ot).length===0&&u.delete(j)}i.remove(L)}function y(L){const C=i.get(L);n.deleteTexture(C.__webglTexture);const j=L.source,ot=u.get(j);delete ot[C.__cacheKey],s.memory.textures--}function M(L){const C=i.get(L);if(L.depthTexture&&(L.depthTexture.dispose(),i.remove(L.depthTexture)),L.isWebGLCubeRenderTarget)for(let ot=0;ot<6;ot++){if(Array.isArray(C.__webglFramebuffer[ot]))for(let dt=0;dt<C.__webglFramebuffer[ot].length;dt++)n.deleteFramebuffer(C.__webglFramebuffer[ot][dt]);else n.deleteFramebuffer(C.__webglFramebuffer[ot]);C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer[ot])}else{if(Array.isArray(C.__webglFramebuffer))for(let ot=0;ot<C.__webglFramebuffer.length;ot++)n.deleteFramebuffer(C.__webglFramebuffer[ot]);else n.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&n.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&n.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let ot=0;ot<C.__webglColorRenderbuffer.length;ot++)C.__webglColorRenderbuffer[ot]&&n.deleteRenderbuffer(C.__webglColorRenderbuffer[ot]);C.__webglDepthRenderbuffer&&n.deleteRenderbuffer(C.__webglDepthRenderbuffer)}const j=L.textures;for(let ot=0,dt=j.length;ot<dt;ot++){const lt=i.get(j[ot]);lt.__webglTexture&&(n.deleteTexture(lt.__webglTexture),s.memory.textures--),i.remove(j[ot])}i.remove(L)}let S=0;function R(){S=0}function I(){const L=S;return L>=o.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+L+" texture units while this GPU supports only "+o.maxTextures),S+=1,L}function F(L){const C=[];return C.push(L.wrapS),C.push(L.wrapT),C.push(L.wrapR||0),C.push(L.magFilter),C.push(L.minFilter),C.push(L.anisotropy),C.push(L.internalFormat),C.push(L.format),C.push(L.type),C.push(L.generateMipmaps),C.push(L.premultiplyAlpha),C.push(L.flipY),C.push(L.unpackAlignment),C.push(L.colorSpace),C.join()}function U(L,C){const j=i.get(L);if(L.isVideoTexture&&ut(L),L.isRenderTargetTexture===!1&&L.version>0&&j.__version!==L.version){const ot=L.image;if(ot===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{z(j,L,C);return}}e.bindTexture(n.TEXTURE_2D,j.__webglTexture,n.TEXTURE0+C)}function k(L,C){const j=i.get(L);if(L.version>0&&j.__version!==L.version){z(j,L,C);return}e.bindTexture(n.TEXTURE_2D_ARRAY,j.__webglTexture,n.TEXTURE0+C)}function G(L,C){const j=i.get(L);if(L.version>0&&j.__version!==L.version){z(j,L,C);return}e.bindTexture(n.TEXTURE_3D,j.__webglTexture,n.TEXTURE0+C)}function N(L,C){const j=i.get(L);if(L.version>0&&j.__version!==L.version){q(j,L,C);return}e.bindTexture(n.TEXTURE_CUBE_MAP,j.__webglTexture,n.TEXTURE0+C)}const O={[Vl]:n.REPEAT,[Zn]:n.CLAMP_TO_EDGE,[Wl]:n.MIRRORED_REPEAT},K={[cn]:n.NEAREST,[V_]:n.NEAREST_MIPMAP_NEAREST,[Kr]:n.NEAREST_MIPMAP_LINEAR,[vn]:n.LINEAR,[Ua]:n.LINEAR_MIPMAP_NEAREST,[$i]:n.LINEAR_MIPMAP_LINEAR},it={[q_]:n.NEVER,[Q_]:n.ALWAYS,[$_]:n.LESS,[tp]:n.LEQUAL,[Y_]:n.EQUAL,[J_]:n.GEQUAL,[K_]:n.GREATER,[Z_]:n.NOTEQUAL};function J(L,C){if(C.type===In&&t.has("OES_texture_float_linear")===!1&&(C.magFilter===vn||C.magFilter===Ua||C.magFilter===Kr||C.magFilter===$i||C.minFilter===vn||C.minFilter===Ua||C.minFilter===Kr||C.minFilter===$i)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(L,n.TEXTURE_WRAP_S,O[C.wrapS]),n.texParameteri(L,n.TEXTURE_WRAP_T,O[C.wrapT]),(L===n.TEXTURE_3D||L===n.TEXTURE_2D_ARRAY)&&n.texParameteri(L,n.TEXTURE_WRAP_R,O[C.wrapR]),n.texParameteri(L,n.TEXTURE_MAG_FILTER,K[C.magFilter]),n.texParameteri(L,n.TEXTURE_MIN_FILTER,K[C.minFilter]),C.compareFunction&&(n.texParameteri(L,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(L,n.TEXTURE_COMPARE_FUNC,it[C.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===cn||C.minFilter!==Kr&&C.minFilter!==$i||C.type===In&&t.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||i.get(C).__currentAnisotropy){const j=t.get("EXT_texture_filter_anisotropic");n.texParameterf(L,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,o.getMaxAnisotropy())),i.get(C).__currentAnisotropy=C.anisotropy}}}function at(L,C){let j=!1;L.__webglInit===void 0&&(L.__webglInit=!0,C.addEventListener("dispose",T));const ot=C.source;let dt=u.get(ot);dt===void 0&&(dt={},u.set(ot,dt));const lt=F(C);if(lt!==L.__cacheKey){dt[lt]===void 0&&(dt[lt]={texture:n.createTexture(),usedTimes:0},s.memory.textures++,j=!0),dt[lt].usedTimes++;const Pt=dt[L.__cacheKey];Pt!==void 0&&(dt[L.__cacheKey].usedTimes--,Pt.usedTimes===0&&y(C)),L.__cacheKey=lt,L.__webglTexture=dt[lt].texture}return j}function z(L,C,j){let ot=n.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(ot=n.TEXTURE_2D_ARRAY),C.isData3DTexture&&(ot=n.TEXTURE_3D);const dt=at(L,C),lt=C.source;e.bindTexture(ot,L.__webglTexture,n.TEXTURE0+j);const Pt=i.get(lt);if(lt.version!==Pt.__version||dt===!0){e.activeTexture(n.TEXTURE0+j);const _t=re.getPrimaries(re.workingColorSpace),yt=C.colorSpace===bi?null:re.getPrimaries(C.colorSpace),Gt=C.colorSpace===bi||_t===yt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Gt);let rt=_(C.image,!1,o.maxTextureSize);rt=gt(C,rt);const bt=r.convert(C.format,C.colorSpace),It=r.convert(C.type);let Ut=b(C.internalFormat,bt,It,C.colorSpace,C.isVideoTexture);J(ot,C);let wt;const qt=C.mipmaps,Wt=C.isVideoTexture!==!0,se=Pt.__version===void 0||dt===!0,W=lt.dataReady,At=w(C,rt);if(C.isDepthTexture)Ut=v(C.format===jo,C.type),se&&(Wt?e.texStorage2D(n.TEXTURE_2D,1,Ut,rt.width,rt.height):e.texImage2D(n.TEXTURE_2D,0,Ut,rt.width,rt.height,0,bt,It,null));else if(C.isDataTexture)if(qt.length>0){Wt&&se&&e.texStorage2D(n.TEXTURE_2D,At,Ut,qt[0].width,qt[0].height);for(let st=0,pt=qt.length;st<pt;st++)wt=qt[st],Wt?W&&e.texSubImage2D(n.TEXTURE_2D,st,0,0,wt.width,wt.height,bt,It,wt.data):e.texImage2D(n.TEXTURE_2D,st,Ut,wt.width,wt.height,0,bt,It,wt.data);C.generateMipmaps=!1}else Wt?(se&&e.texStorage2D(n.TEXTURE_2D,At,Ut,rt.width,rt.height),W&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,rt.width,rt.height,bt,It,rt.data)):e.texImage2D(n.TEXTURE_2D,0,Ut,rt.width,rt.height,0,bt,It,rt.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){Wt&&se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,At,Ut,qt[0].width,qt[0].height,rt.depth);for(let st=0,pt=qt.length;st<pt;st++)if(wt=qt[st],C.format!==Mn)if(bt!==null)if(Wt){if(W)if(C.layerUpdates.size>0){const Dt=qh(wt.width,wt.height,C.format,C.type);for(const Tt of C.layerUpdates){const $t=wt.data.subarray(Tt*Dt/wt.data.BYTES_PER_ELEMENT,(Tt+1)*Dt/wt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,st,0,0,Tt,wt.width,wt.height,1,bt,$t)}C.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,st,0,0,0,wt.width,wt.height,rt.depth,bt,wt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,st,Ut,wt.width,wt.height,rt.depth,0,wt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Wt?W&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,st,0,0,0,wt.width,wt.height,rt.depth,bt,It,wt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,st,Ut,wt.width,wt.height,rt.depth,0,bt,It,wt.data)}else{Wt&&se&&e.texStorage2D(n.TEXTURE_2D,At,Ut,qt[0].width,qt[0].height);for(let st=0,pt=qt.length;st<pt;st++)wt=qt[st],C.format!==Mn?bt!==null?Wt?W&&e.compressedTexSubImage2D(n.TEXTURE_2D,st,0,0,wt.width,wt.height,bt,wt.data):e.compressedTexImage2D(n.TEXTURE_2D,st,Ut,wt.width,wt.height,0,wt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Wt?W&&e.texSubImage2D(n.TEXTURE_2D,st,0,0,wt.width,wt.height,bt,It,wt.data):e.texImage2D(n.TEXTURE_2D,st,Ut,wt.width,wt.height,0,bt,It,wt.data)}else if(C.isDataArrayTexture)if(Wt){if(se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,At,Ut,rt.width,rt.height,rt.depth),W)if(C.layerUpdates.size>0){const st=qh(rt.width,rt.height,C.format,C.type);for(const pt of C.layerUpdates){const Dt=rt.data.subarray(pt*st/rt.data.BYTES_PER_ELEMENT,(pt+1)*st/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,pt,rt.width,rt.height,1,bt,It,Dt)}C.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,bt,It,rt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ut,rt.width,rt.height,rt.depth,0,bt,It,rt.data);else if(C.isData3DTexture)Wt?(se&&e.texStorage3D(n.TEXTURE_3D,At,Ut,rt.width,rt.height,rt.depth),W&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,bt,It,rt.data)):e.texImage3D(n.TEXTURE_3D,0,Ut,rt.width,rt.height,rt.depth,0,bt,It,rt.data);else if(C.isFramebufferTexture){if(se)if(Wt)e.texStorage2D(n.TEXTURE_2D,At,Ut,rt.width,rt.height);else{let st=rt.width,pt=rt.height;for(let Dt=0;Dt<At;Dt++)e.texImage2D(n.TEXTURE_2D,Dt,Ut,st,pt,0,bt,It,null),st>>=1,pt>>=1}}else if(qt.length>0){if(Wt&&se){const st=ht(qt[0]);e.texStorage2D(n.TEXTURE_2D,At,Ut,st.width,st.height)}for(let st=0,pt=qt.length;st<pt;st++)wt=qt[st],Wt?W&&e.texSubImage2D(n.TEXTURE_2D,st,0,0,bt,It,wt):e.texImage2D(n.TEXTURE_2D,st,Ut,bt,It,wt);C.generateMipmaps=!1}else if(Wt){if(se){const st=ht(rt);e.texStorage2D(n.TEXTURE_2D,At,Ut,st.width,st.height)}W&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,bt,It,rt)}else e.texImage2D(n.TEXTURE_2D,0,Ut,bt,It,rt);g(C)&&m(ot),Pt.__version=lt.version,C.onUpdate&&C.onUpdate(C)}L.__version=C.version}function q(L,C,j){if(C.image.length!==6)return;const ot=at(L,C),dt=C.source;e.bindTexture(n.TEXTURE_CUBE_MAP,L.__webglTexture,n.TEXTURE0+j);const lt=i.get(dt);if(dt.version!==lt.__version||ot===!0){e.activeTexture(n.TEXTURE0+j);const Pt=re.getPrimaries(re.workingColorSpace),_t=C.colorSpace===bi?null:re.getPrimaries(C.colorSpace),yt=C.colorSpace===bi||Pt===_t?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,C.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,C.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,yt);const Gt=C.isCompressedTexture||C.image[0].isCompressedTexture,rt=C.image[0]&&C.image[0].isDataTexture,bt=[];for(let pt=0;pt<6;pt++)!Gt&&!rt?bt[pt]=_(C.image[pt],!0,o.maxCubemapSize):bt[pt]=rt?C.image[pt].image:C.image[pt],bt[pt]=gt(C,bt[pt]);const It=bt[0],Ut=r.convert(C.format,C.colorSpace),wt=r.convert(C.type),qt=b(C.internalFormat,Ut,wt,C.colorSpace),Wt=C.isVideoTexture!==!0,se=lt.__version===void 0||ot===!0,W=dt.dataReady;let At=w(C,It);J(n.TEXTURE_CUBE_MAP,C);let st;if(Gt){Wt&&se&&e.texStorage2D(n.TEXTURE_CUBE_MAP,At,qt,It.width,It.height);for(let pt=0;pt<6;pt++){st=bt[pt].mipmaps;for(let Dt=0;Dt<st.length;Dt++){const Tt=st[Dt];C.format!==Mn?Ut!==null?Wt?W&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt,0,0,Tt.width,Tt.height,Ut,Tt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt,qt,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?W&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt,0,0,Tt.width,Tt.height,Ut,wt,Tt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt,qt,Tt.width,Tt.height,0,Ut,wt,Tt.data)}}}else{if(st=C.mipmaps,Wt&&se){st.length>0&&At++;const pt=ht(bt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,At,qt,pt.width,pt.height)}for(let pt=0;pt<6;pt++)if(rt){Wt?W&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,0,0,bt[pt].width,bt[pt].height,Ut,wt,bt[pt].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,qt,bt[pt].width,bt[pt].height,0,Ut,wt,bt[pt].data);for(let Dt=0;Dt<st.length;Dt++){const $t=st[Dt].image[pt].image;Wt?W&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt+1,0,0,$t.width,$t.height,Ut,wt,$t.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt+1,qt,$t.width,$t.height,0,Ut,wt,$t.data)}}else{Wt?W&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,0,0,Ut,wt,bt[pt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,0,qt,Ut,wt,bt[pt]);for(let Dt=0;Dt<st.length;Dt++){const Tt=st[Dt];Wt?W&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt+1,0,0,Ut,wt,Tt.image[pt]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pt,Dt+1,qt,Ut,wt,Tt.image[pt])}}}g(C)&&m(n.TEXTURE_CUBE_MAP),lt.__version=dt.version,C.onUpdate&&C.onUpdate(C)}L.__version=C.version}function Z(L,C,j,ot,dt,lt){const Pt=r.convert(j.format,j.colorSpace),_t=r.convert(j.type),yt=b(j.internalFormat,Pt,_t,j.colorSpace),Gt=i.get(C),rt=i.get(j);if(rt.__renderTarget=C,!Gt.__hasExternalTextures){const bt=Math.max(1,C.width>>lt),It=Math.max(1,C.height>>lt);dt===n.TEXTURE_3D||dt===n.TEXTURE_2D_ARRAY?e.texImage3D(dt,lt,yt,bt,It,C.depth,0,Pt,_t,null):e.texImage2D(dt,lt,yt,bt,It,0,Pt,_t,null)}e.bindFramebuffer(n.FRAMEBUFFER,L),ft(C)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ot,dt,rt.__webglTexture,0,et(C)):(dt===n.TEXTURE_2D||dt>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&dt<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ot,dt,rt.__webglTexture,lt),e.bindFramebuffer(n.FRAMEBUFFER,null)}function H(L,C,j){if(n.bindRenderbuffer(n.RENDERBUFFER,L),C.depthBuffer){const ot=C.depthTexture,dt=ot&&ot.isDepthTexture?ot.type:null,lt=v(C.stencilBuffer,dt),Pt=C.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,_t=et(C);ft(C)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,_t,lt,C.width,C.height):j?n.renderbufferStorageMultisample(n.RENDERBUFFER,_t,lt,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,lt,C.width,C.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,Pt,n.RENDERBUFFER,L)}else{const ot=C.textures;for(let dt=0;dt<ot.length;dt++){const lt=ot[dt],Pt=r.convert(lt.format,lt.colorSpace),_t=r.convert(lt.type),yt=b(lt.internalFormat,Pt,_t,lt.colorSpace),Gt=et(C);j&&ft(C)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,Gt,yt,C.width,C.height):ft(C)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Gt,yt,C.width,C.height):n.renderbufferStorage(n.RENDERBUFFER,yt,C.width,C.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function nt(L,C){if(C&&C.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,L),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const ot=i.get(C.depthTexture);ot.__renderTarget=C,(!ot.__webglTexture||C.depthTexture.image.width!==C.width||C.depthTexture.image.height!==C.height)&&(C.depthTexture.image.width=C.width,C.depthTexture.image.height=C.height,C.depthTexture.needsUpdate=!0),U(C.depthTexture,0);const dt=ot.__webglTexture,lt=et(C);if(C.depthTexture.format===Oo)ft(C)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,dt,0,lt):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,dt,0);else if(C.depthTexture.format===jo)ft(C)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,dt,0,lt):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,dt,0);else throw new Error("Unknown depthTexture format")}function ct(L){const C=i.get(L),j=L.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==L.depthTexture){const ot=L.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),ot){const dt=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,ot.removeEventListener("dispose",dt)};ot.addEventListener("dispose",dt),C.__depthDisposeCallback=dt}C.__boundDepthTexture=ot}if(L.depthTexture&&!C.__autoAllocateDepthBuffer){if(j)throw new Error("target.depthTexture not supported in Cube render targets");nt(C.__webglFramebuffer,L)}else if(j){C.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer[ot]),C.__webglDepthbuffer[ot]===void 0)C.__webglDepthbuffer[ot]=n.createRenderbuffer(),H(C.__webglDepthbuffer[ot],L,!1);else{const dt=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,lt=C.__webglDepthbuffer[ot];n.bindRenderbuffer(n.RENDERBUFFER,lt),n.framebufferRenderbuffer(n.FRAMEBUFFER,dt,n.RENDERBUFFER,lt)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=n.createRenderbuffer(),H(C.__webglDepthbuffer,L,!1);else{const ot=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,dt=C.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,dt),n.framebufferRenderbuffer(n.FRAMEBUFFER,ot,n.RENDERBUFFER,dt)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function vt(L,C,j){const ot=i.get(L);C!==void 0&&Z(ot.__webglFramebuffer,L,L.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),j!==void 0&&ct(L)}function Ot(L){const C=L.texture,j=i.get(L),ot=i.get(C);L.addEventListener("dispose",A);const dt=L.textures,lt=L.isWebGLCubeRenderTarget===!0,Pt=dt.length>1;if(Pt||(ot.__webglTexture===void 0&&(ot.__webglTexture=n.createTexture()),ot.__version=C.version,s.memory.textures++),lt){j.__webglFramebuffer=[];for(let _t=0;_t<6;_t++)if(C.mipmaps&&C.mipmaps.length>0){j.__webglFramebuffer[_t]=[];for(let yt=0;yt<C.mipmaps.length;yt++)j.__webglFramebuffer[_t][yt]=n.createFramebuffer()}else j.__webglFramebuffer[_t]=n.createFramebuffer()}else{if(C.mipmaps&&C.mipmaps.length>0){j.__webglFramebuffer=[];for(let _t=0;_t<C.mipmaps.length;_t++)j.__webglFramebuffer[_t]=n.createFramebuffer()}else j.__webglFramebuffer=n.createFramebuffer();if(Pt)for(let _t=0,yt=dt.length;_t<yt;_t++){const Gt=i.get(dt[_t]);Gt.__webglTexture===void 0&&(Gt.__webglTexture=n.createTexture(),s.memory.textures++)}if(L.samples>0&&ft(L)===!1){j.__webglMultisampledFramebuffer=n.createFramebuffer(),j.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,j.__webglMultisampledFramebuffer);for(let _t=0;_t<dt.length;_t++){const yt=dt[_t];j.__webglColorRenderbuffer[_t]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,j.__webglColorRenderbuffer[_t]);const Gt=r.convert(yt.format,yt.colorSpace),rt=r.convert(yt.type),bt=b(yt.internalFormat,Gt,rt,yt.colorSpace,L.isXRRenderTarget===!0),It=et(L);n.renderbufferStorageMultisample(n.RENDERBUFFER,It,bt,L.width,L.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+_t,n.RENDERBUFFER,j.__webglColorRenderbuffer[_t])}n.bindRenderbuffer(n.RENDERBUFFER,null),L.depthBuffer&&(j.__webglDepthRenderbuffer=n.createRenderbuffer(),H(j.__webglDepthRenderbuffer,L,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(lt){e.bindTexture(n.TEXTURE_CUBE_MAP,ot.__webglTexture),J(n.TEXTURE_CUBE_MAP,C);for(let _t=0;_t<6;_t++)if(C.mipmaps&&C.mipmaps.length>0)for(let yt=0;yt<C.mipmaps.length;yt++)Z(j.__webglFramebuffer[_t][yt],L,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+_t,yt);else Z(j.__webglFramebuffer[_t],L,C,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0);g(C)&&m(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Pt){for(let _t=0,yt=dt.length;_t<yt;_t++){const Gt=dt[_t],rt=i.get(Gt);e.bindTexture(n.TEXTURE_2D,rt.__webglTexture),J(n.TEXTURE_2D,Gt),Z(j.__webglFramebuffer,L,Gt,n.COLOR_ATTACHMENT0+_t,n.TEXTURE_2D,0),g(Gt)&&m(n.TEXTURE_2D)}e.unbindTexture()}else{let _t=n.TEXTURE_2D;if((L.isWebGL3DRenderTarget||L.isWebGLArrayRenderTarget)&&(_t=L.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(_t,ot.__webglTexture),J(_t,C),C.mipmaps&&C.mipmaps.length>0)for(let yt=0;yt<C.mipmaps.length;yt++)Z(j.__webglFramebuffer[yt],L,C,n.COLOR_ATTACHMENT0,_t,yt);else Z(j.__webglFramebuffer,L,C,n.COLOR_ATTACHMENT0,_t,0);g(C)&&m(_t),e.unbindTexture()}L.depthBuffer&&ct(L)}function xt(L){const C=L.textures;for(let j=0,ot=C.length;j<ot;j++){const dt=C[j];if(g(dt)){const lt=x(L),Pt=i.get(dt).__webglTexture;e.bindTexture(lt,Pt),m(lt),e.unbindTexture()}}}const Nt=[],B=[];function Zt(L){if(L.samples>0){if(ft(L)===!1){const C=L.textures,j=L.width,ot=L.height;let dt=n.COLOR_BUFFER_BIT;const lt=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,Pt=i.get(L),_t=C.length>1;if(_t)for(let yt=0;yt<C.length;yt++)e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let yt=0;yt<C.length;yt++){if(L.resolveDepthBuffer&&(L.depthBuffer&&(dt|=n.DEPTH_BUFFER_BIT),L.stencilBuffer&&L.resolveStencilBuffer&&(dt|=n.STENCIL_BUFFER_BIT)),_t){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,Pt.__webglColorRenderbuffer[yt]);const Gt=i.get(C[yt]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Gt,0)}n.blitFramebuffer(0,0,j,ot,0,0,j,ot,dt,n.NEAREST),c===!0&&(Nt.length=0,B.length=0,Nt.push(n.COLOR_ATTACHMENT0+yt),L.depthBuffer&&L.resolveDepthBuffer===!1&&(Nt.push(lt),B.push(lt),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,B)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Nt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),_t)for(let yt=0;yt<C.length;yt++){e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.RENDERBUFFER,Pt.__webglColorRenderbuffer[yt]);const Gt=i.get(C[yt]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,Pt.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+yt,n.TEXTURE_2D,Gt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,Pt.__webglMultisampledFramebuffer)}else if(L.depthBuffer&&L.resolveDepthBuffer===!1&&c){const C=L.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[C])}}}function et(L){return Math.min(o.maxSamples,L.samples)}function ft(L){const C=i.get(L);return L.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function ut(L){const C=s.render.frame;f.get(L)!==C&&(f.set(L,C),L.update())}function gt(L,C){const j=L.colorSpace,ot=L.format,dt=L.type;return L.isCompressedTexture===!0||L.isVideoTexture===!0||j!==Zo&&j!==bi&&(re.getTransfer(j)===de?(ot!==Mn||dt!==Un)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",j)),C}function ht(L){return typeof HTMLImageElement<"u"&&L instanceof HTMLImageElement?(l.width=L.naturalWidth||L.width,l.height=L.naturalHeight||L.height):typeof VideoFrame<"u"&&L instanceof VideoFrame?(l.width=L.displayWidth,l.height=L.displayHeight):(l.width=L.width,l.height=L.height),l}this.allocateTextureUnit=I,this.resetTextureUnits=R,this.setTexture2D=U,this.setTexture2DArray=k,this.setTexture3D=G,this.setTextureCube=N,this.rebindTextures=vt,this.setupRenderTarget=Ot,this.updateRenderTargetMipmap=xt,this.updateMultisampleRenderTarget=Zt,this.setupDepthRenderbuffer=ct,this.setupFrameBufferTexture=Z,this.useMultisampledRTT=ft}function rS(n,t){function e(i,o=bi){let r;const s=re.getTransfer(o);if(i===Un)return n.UNSIGNED_BYTE;if(i===tu)return n.UNSIGNED_SHORT_4_4_4_4;if(i===eu)return n.UNSIGNED_SHORT_5_5_5_1;if(i===qf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Xf)return n.BYTE;if(i===jf)return n.SHORT;if(i===Lr)return n.UNSIGNED_SHORT;if(i===Qc)return n.INT;if(i===no)return n.UNSIGNED_INT;if(i===In)return n.FLOAT;if(i===Fr)return n.HALF_FLOAT;if(i===$f)return n.ALPHA;if(i===Yf)return n.RGB;if(i===Mn)return n.RGBA;if(i===Kf)return n.LUMINANCE;if(i===Zf)return n.LUMINANCE_ALPHA;if(i===Oo)return n.DEPTH_COMPONENT;if(i===jo)return n.DEPTH_STENCIL;if(i===nu)return n.RED;if(i===iu)return n.RED_INTEGER;if(i===Jf)return n.RG;if(i===ou)return n.RG_INTEGER;if(i===ru)return n.RGBA_INTEGER;if(i===ks||i===Bs||i===zs||i===Hs)if(s===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===ks)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Bs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===zs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Hs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===ks)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Bs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===zs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Hs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Xl||i===jl||i===ql||i===$l)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Xl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===jl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===ql)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===$l)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Yl||i===Kl||i===Zl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Yl||i===Kl)return s===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Zl)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Jl||i===Ql||i===tc||i===ec||i===nc||i===ic||i===oc||i===rc||i===sc||i===ac||i===lc||i===cc||i===uc||i===hc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Jl)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ql)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===tc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===ec)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===nc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===ic)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===oc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===rc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===sc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===ac)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===lc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===cc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===uc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===hc)return s===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Gs||i===dc||i===fc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===Gs)return s===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===dc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===fc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Qf||i===pc||i===mc||i===gc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===Gs)return r.COMPRESSED_RED_RGTC1_EXT;if(i===pc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===mc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===gc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Xo?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}class sS extends gn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class nn extends De{constructor(){super(),this.isGroup=!0,this.type="Group"}}const aS={type:"move"};class cl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new nn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new nn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new nn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let o=null,r=null,s=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){s=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,i),m=this._getHandJoint(l,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const f=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=f.position.distanceTo(h.position),p=.02,d=.005;l.inputState.pinching&&u>p+d?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=p-d&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(o=e.getPose(t.targetRaySpace,i),o===null&&r!==null&&(o=r),o!==null&&(a.matrix.fromArray(o.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,o.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(o.linearVelocity)):a.hasLinearVelocity=!1,o.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(o.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(aS)))}return a!==null&&(a.visible=o!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=s!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new nn;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const lS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,cS=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class uS{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const o=new Ze,r=t.properties.get(o);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=o}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new Fn({vertexShader:lS,fragmentShader:cS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Te(new xa(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class hS extends ao{constructor(t,e){super();const i=this;let o=null,r=1,s=null,a="local-floor",c=1,l=null,f=null,h=null,u=null,p=null,d=null;const _=new uS,g=e.getContextAttributes();let m=null,x=null;const b=[],v=[],w=new Xt;let T=null;const A=new gn;A.viewport=new Ce;const E=new gn;E.viewport=new Ce;const y=[A,E],M=new sS;let S=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(z){let q=b[z];return q===void 0&&(q=new cl,b[z]=q),q.getTargetRaySpace()},this.getControllerGrip=function(z){let q=b[z];return q===void 0&&(q=new cl,b[z]=q),q.getGripSpace()},this.getHand=function(z){let q=b[z];return q===void 0&&(q=new cl,b[z]=q),q.getHandSpace()};function I(z){const q=v.indexOf(z.inputSource);if(q===-1)return;const Z=b[q];Z!==void 0&&(Z.update(z.inputSource,z.frame,l||s),Z.dispatchEvent({type:z.type,data:z.inputSource}))}function F(){o.removeEventListener("select",I),o.removeEventListener("selectstart",I),o.removeEventListener("selectend",I),o.removeEventListener("squeeze",I),o.removeEventListener("squeezestart",I),o.removeEventListener("squeezeend",I),o.removeEventListener("end",F),o.removeEventListener("inputsourceschange",U);for(let z=0;z<b.length;z++){const q=v[z];q!==null&&(v[z]=null,b[z].disconnect(q))}S=null,R=null,_.reset(),t.setRenderTarget(m),p=null,u=null,h=null,o=null,x=null,at.stop(),i.isPresenting=!1,t.setPixelRatio(T),t.setSize(w.width,w.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(z){r=z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(z){a=z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||s},this.setReferenceSpace=function(z){l=z},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return d},this.getSession=function(){return o},this.setSession=async function(z){if(o=z,o!==null){if(m=t.getRenderTarget(),o.addEventListener("select",I),o.addEventListener("selectstart",I),o.addEventListener("selectend",I),o.addEventListener("squeeze",I),o.addEventListener("squeezestart",I),o.addEventListener("squeezeend",I),o.addEventListener("end",F),o.addEventListener("inputsourceschange",U),g.xrCompatible!==!0&&await e.makeXRCompatible(),T=t.getPixelRatio(),t.getSize(w),o.renderState.layers===void 0){const q={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(o,e,q),o.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new io(p.framebufferWidth,p.framebufferHeight,{format:Mn,type:Un,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let q=null,Z=null,H=null;g.depth&&(H=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,q=g.stencil?jo:Oo,Z=g.stencil?Xo:no);const nt={colorFormat:e.RGBA8,depthFormat:H,scaleFactor:r};h=new XRWebGLBinding(o,e),u=h.createProjectionLayer(nt),o.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),x=new io(u.textureWidth,u.textureHeight,{format:Mn,type:Un,depthTexture:new dp(u.textureWidth,u.textureHeight,Z,void 0,void 0,void 0,void 0,void 0,void 0,q),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,s=await o.requestReferenceSpace(a),at.setContext(o),at.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(o!==null)return o.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function U(z){for(let q=0;q<z.removed.length;q++){const Z=z.removed[q],H=v.indexOf(Z);H>=0&&(v[H]=null,b[H].disconnect(Z))}for(let q=0;q<z.added.length;q++){const Z=z.added[q];let H=v.indexOf(Z);if(H===-1){for(let ct=0;ct<b.length;ct++)if(ct>=v.length){v.push(Z),H=ct;break}else if(v[ct]===null){v[ct]=Z,H=ct;break}if(H===-1)break}const nt=b[H];nt&&nt.connect(Z)}}const k=new X,G=new X;function N(z,q,Z){k.setFromMatrixPosition(q.matrixWorld),G.setFromMatrixPosition(Z.matrixWorld);const H=k.distanceTo(G),nt=q.projectionMatrix.elements,ct=Z.projectionMatrix.elements,vt=nt[14]/(nt[10]-1),Ot=nt[14]/(nt[10]+1),xt=(nt[9]+1)/nt[5],Nt=(nt[9]-1)/nt[5],B=(nt[8]-1)/nt[0],Zt=(ct[8]+1)/ct[0],et=vt*B,ft=vt*Zt,ut=H/(-B+Zt),gt=ut*-B;if(q.matrixWorld.decompose(z.position,z.quaternion,z.scale),z.translateX(gt),z.translateZ(ut),z.matrixWorld.compose(z.position,z.quaternion,z.scale),z.matrixWorldInverse.copy(z.matrixWorld).invert(),nt[10]===-1)z.projectionMatrix.copy(q.projectionMatrix),z.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{const ht=vt+ut,L=Ot+ut,C=et-gt,j=ft+(H-gt),ot=xt*Ot/L*ht,dt=Nt*Ot/L*ht;z.projectionMatrix.makePerspective(C,j,ot,dt,ht,L),z.projectionMatrixInverse.copy(z.projectionMatrix).invert()}}function O(z,q){q===null?z.matrixWorld.copy(z.matrix):z.matrixWorld.multiplyMatrices(q.matrixWorld,z.matrix),z.matrixWorldInverse.copy(z.matrixWorld).invert()}this.updateCamera=function(z){if(o===null)return;let q=z.near,Z=z.far;_.texture!==null&&(_.depthNear>0&&(q=_.depthNear),_.depthFar>0&&(Z=_.depthFar)),M.near=E.near=A.near=q,M.far=E.far=A.far=Z,(S!==M.near||R!==M.far)&&(o.updateRenderState({depthNear:M.near,depthFar:M.far}),S=M.near,R=M.far),A.layers.mask=z.layers.mask|2,E.layers.mask=z.layers.mask|4,M.layers.mask=A.layers.mask|E.layers.mask;const H=z.parent,nt=M.cameras;O(M,H);for(let ct=0;ct<nt.length;ct++)O(nt[ct],H);nt.length===2?N(M,A,E):M.projectionMatrix.copy(A.projectionMatrix),K(z,M,H)};function K(z,q,Z){Z===null?z.matrix.copy(q.matrixWorld):(z.matrix.copy(Z.matrixWorld),z.matrix.invert(),z.matrix.multiply(q.matrixWorld)),z.matrix.decompose(z.position,z.quaternion,z.scale),z.updateMatrixWorld(!0),z.projectionMatrix.copy(q.projectionMatrix),z.projectionMatrixInverse.copy(q.projectionMatrixInverse),z.isPerspectiveCamera&&(z.fov=_c*2*Math.atan(1/z.projectionMatrix.elements[5]),z.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(u===null&&p===null))return c},this.setFoveation=function(z){c=z,u!==null&&(u.fixedFoveation=z),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=z)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let it=null;function J(z,q){if(f=q.getViewerPose(l||s),d=q,f!==null){const Z=f.views;p!==null&&(t.setRenderTargetFramebuffer(x,p.framebuffer),t.setRenderTarget(x));let H=!1;Z.length!==M.cameras.length&&(M.cameras.length=0,H=!0);for(let ct=0;ct<Z.length;ct++){const vt=Z[ct];let Ot=null;if(p!==null)Ot=p.getViewport(vt);else{const Nt=h.getViewSubImage(u,vt);Ot=Nt.viewport,ct===0&&(t.setRenderTargetTextures(x,Nt.colorTexture,u.ignoreDepthValues?void 0:Nt.depthStencilTexture),t.setRenderTarget(x))}let xt=y[ct];xt===void 0&&(xt=new gn,xt.layers.enable(ct),xt.viewport=new Ce,y[ct]=xt),xt.matrix.fromArray(vt.transform.matrix),xt.matrix.decompose(xt.position,xt.quaternion,xt.scale),xt.projectionMatrix.fromArray(vt.projectionMatrix),xt.projectionMatrixInverse.copy(xt.projectionMatrix).invert(),xt.viewport.set(Ot.x,Ot.y,Ot.width,Ot.height),ct===0&&(M.matrix.copy(xt.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),H===!0&&M.cameras.push(xt)}const nt=o.enabledFeatures;if(nt&&nt.includes("depth-sensing")){const ct=h.getDepthInformation(Z[0]);ct&&ct.isValid&&ct.texture&&_.init(t,ct,o.renderState)}}for(let Z=0;Z<b.length;Z++){const H=v[Z],nt=b[Z];H!==null&&nt!==void 0&&nt.update(H,q,l||s)}it&&it(z,q),q.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:q}),d=null}const at=new up;at.setAnimationLoop(J),this.setAnimationLoop=function(z){it=z},this.dispose=function(){}}}const Bi=new Cn,dS=new me;function fS(n,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,ap(n)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function o(g,m,x,b,v){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),f(g,m)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&p(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),d(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(s(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?c(g,m,x,b):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ke&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ke&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const x=t.get(m),b=x.envMap,v=x.envMapRotation;b&&(g.envMap.value=b,Bi.copy(v),Bi.x*=-1,Bi.y*=-1,Bi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Bi.y*=-1,Bi.z*=-1),g.envMapRotation.value.setFromMatrix4(dS.makeRotationFromEuler(Bi)),g.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function s(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,x,b){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=b*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function f(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function p(g,m,x){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ke&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function d(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){const x=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:o}}function pS(n,t,e,i){let o={},r={},s=[];const a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,b){const v=b.program;i.uniformBlockBinding(x,v)}function l(x,b){let v=o[x.id];v===void 0&&(d(x),v=f(x),o[x.id]=v,x.addEventListener("dispose",g));const w=b.program;i.updateUBOMapping(x,w);const T=t.render.frame;r[x.id]!==T&&(u(x),r[x.id]=T)}function f(x){const b=h();x.__bindingPointIndex=b;const v=n.createBuffer(),w=x.__size,T=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,w,T),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,v),v}function h(){for(let x=0;x<a;x++)if(s.indexOf(x)===-1)return s.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){const b=o[x.id],v=x.uniforms,w=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let T=0,A=v.length;T<A;T++){const E=Array.isArray(v[T])?v[T]:[v[T]];for(let y=0,M=E.length;y<M;y++){const S=E[y];if(p(S,T,y,w)===!0){const R=S.__offset,I=Array.isArray(S.value)?S.value:[S.value];let F=0;for(let U=0;U<I.length;U++){const k=I[U],G=_(k);typeof k=="number"||typeof k=="boolean"?(S.__data[0]=k,n.bufferSubData(n.UNIFORM_BUFFER,R+F,S.__data)):k.isMatrix3?(S.__data[0]=k.elements[0],S.__data[1]=k.elements[1],S.__data[2]=k.elements[2],S.__data[3]=0,S.__data[4]=k.elements[3],S.__data[5]=k.elements[4],S.__data[6]=k.elements[5],S.__data[7]=0,S.__data[8]=k.elements[6],S.__data[9]=k.elements[7],S.__data[10]=k.elements[8],S.__data[11]=0):(k.toArray(S.__data,F),F+=G.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,R,S.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(x,b,v,w){const T=x.value,A=b+"_"+v;if(w[A]===void 0)return typeof T=="number"||typeof T=="boolean"?w[A]=T:w[A]=T.clone(),!0;{const E=w[A];if(typeof T=="number"||typeof T=="boolean"){if(E!==T)return w[A]=T,!0}else if(E.equals(T)===!1)return E.copy(T),!0}return!1}function d(x){const b=x.uniforms;let v=0;const w=16;for(let A=0,E=b.length;A<E;A++){const y=Array.isArray(b[A])?b[A]:[b[A]];for(let M=0,S=y.length;M<S;M++){const R=y[M],I=Array.isArray(R.value)?R.value:[R.value];for(let F=0,U=I.length;F<U;F++){const k=I[F],G=_(k),N=v%w,O=N%G.boundary,K=N+O;v+=O,K!==0&&w-K<G.storage&&(v+=w-K),R.__data=new Float32Array(G.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=v,v+=G.storage}}}const T=v%w;return T>0&&(v+=w-T),x.__size=v,x.__cache={},this}function _(x){const b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=48,b.storage=48):x.isMatrix4?(b.boundary=64,b.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),b}function g(x){const b=x.target;b.removeEventListener("dispose",g);const v=s.indexOf(b.__bindingPointIndex);s.splice(v,1),n.deleteBuffer(o[b.id]),delete o[b.id],delete r[b.id]}function m(){for(const x in o)n.deleteBuffer(o[x]);s=[],o={},r={}}return{bind:c,update:l,dispose:m}}class mS{constructor(t={}){const{canvas:e=iv(),context:i=null,depth:o=!0,stencil:r=!1,alpha:s=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=s;const d=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const x=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ln,this.toneMapping=Ai,this.toneMappingExposure=1;const v=this;let w=!1,T=0,A=0,E=null,y=-1,M=null;const S=new Ce,R=new Ce;let I=null;const F=new St(0);let U=0,k=e.width,G=e.height,N=1,O=null,K=null;const it=new Ce(0,0,k,G),J=new Ce(0,0,k,G);let at=!1;const z=new lu;let q=!1,Z=!1;const H=new me,nt=new me,ct=new X,vt=new Ce,Ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let xt=!1;function Nt(){return E===null?N:1}let B=i;function Zt(D,$){return e.getContext(D,$)}try{const D={alpha:!0,depth:o,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:f,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Zc}`),e.addEventListener("webglcontextlost",pt,!1),e.addEventListener("webglcontextrestored",Dt,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),B===null){const $="webgl2";if(B=Zt($,D),B===null)throw Zt($)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(D){throw console.error("THREE.WebGLRenderer: "+D.message),D}let et,ft,ut,gt,ht,L,C,j,ot,dt,lt,Pt,_t,yt,Gt,rt,bt,It,Ut,wt,qt,Wt,se,W;function At(){et=new xy(B),et.init(),Wt=new rS(B,et),ft=new py(B,et,t,Wt),ut=new nS(B,et),ft.reverseDepthBuffer&&u&&ut.buffers.depth.setReversed(!0),gt=new Sy(B),ht=new Hb,L=new oS(B,et,ut,ht,ft,Wt,gt),C=new gy(v),j=new My(v),ot=new Pv(B),se=new dy(B,ot),dt=new yy(B,ot,gt,se),lt=new Ey(B,dt,ot,gt),Ut=new wy(B,ft,L),rt=new my(ht),Pt=new zb(v,C,j,et,ft,se,rt),_t=new fS(v,ht),yt=new Vb,Gt=new Yb(et),It=new hy(v,C,j,ut,lt,p,c),bt=new tS(v,lt,ft),W=new pS(B,gt,ft,ut),wt=new fy(B,et,gt),qt=new by(B,et,gt),gt.programs=Pt.programs,v.capabilities=ft,v.extensions=et,v.properties=ht,v.renderLists=yt,v.shadowMap=bt,v.state=ut,v.info=gt}At();const st=new hS(v,B);this.xr=st,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){const D=et.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){const D=et.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(D){D!==void 0&&(N=D,this.setSize(k,G,!1))},this.getSize=function(D){return D.set(k,G)},this.setSize=function(D,$,Q=!0){if(st.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}k=D,G=$,e.width=Math.floor(D*N),e.height=Math.floor($*N),Q===!0&&(e.style.width=D+"px",e.style.height=$+"px"),this.setViewport(0,0,D,$)},this.getDrawingBufferSize=function(D){return D.set(k*N,G*N).floor()},this.setDrawingBufferSize=function(D,$,Q){k=D,G=$,N=Q,e.width=Math.floor(D*Q),e.height=Math.floor($*Q),this.setViewport(0,0,D,$)},this.getCurrentViewport=function(D){return D.copy(S)},this.getViewport=function(D){return D.copy(it)},this.setViewport=function(D,$,Q,tt){D.isVector4?it.set(D.x,D.y,D.z,D.w):it.set(D,$,Q,tt),ut.viewport(S.copy(it).multiplyScalar(N).round())},this.getScissor=function(D){return D.copy(J)},this.setScissor=function(D,$,Q,tt){D.isVector4?J.set(D.x,D.y,D.z,D.w):J.set(D,$,Q,tt),ut.scissor(R.copy(J).multiplyScalar(N).round())},this.getScissorTest=function(){return at},this.setScissorTest=function(D){ut.setScissorTest(at=D)},this.setOpaqueSort=function(D){O=D},this.setTransparentSort=function(D){K=D},this.getClearColor=function(D){return D.copy(It.getClearColor())},this.setClearColor=function(){It.setClearColor.apply(It,arguments)},this.getClearAlpha=function(){return It.getClearAlpha()},this.setClearAlpha=function(){It.setClearAlpha.apply(It,arguments)},this.clear=function(D=!0,$=!0,Q=!0){let tt=0;if(D){let Y=!1;if(E!==null){const Mt=E.texture.format;Y=Mt===ru||Mt===ou||Mt===iu}if(Y){const Mt=E.texture.type,Ct=Mt===Un||Mt===no||Mt===Lr||Mt===Xo||Mt===tu||Mt===eu,kt=It.getClearColor(),Bt=It.getClearAlpha(),jt=kt.r,Yt=kt.g,zt=kt.b;Ct?(d[0]=jt,d[1]=Yt,d[2]=zt,d[3]=Bt,B.clearBufferuiv(B.COLOR,0,d)):(_[0]=jt,_[1]=Yt,_[2]=zt,_[3]=Bt,B.clearBufferiv(B.COLOR,0,_))}else tt|=B.COLOR_BUFFER_BIT}$&&(tt|=B.DEPTH_BUFFER_BIT),Q&&(tt|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(tt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",pt,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),yt.dispose(),Gt.dispose(),ht.dispose(),C.dispose(),j.dispose(),lt.dispose(),se.dispose(),W.dispose(),Pt.dispose(),st.dispose(),st.removeEventListener("sessionstart",mu),st.removeEventListener("sessionend",gu),Di.stop()};function pt(D){D.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function Dt(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const D=gt.autoReset,$=bt.enabled,Q=bt.autoUpdate,tt=bt.needsUpdate,Y=bt.type;At(),gt.autoReset=D,bt.enabled=$,bt.autoUpdate=Q,bt.needsUpdate=tt,bt.type=Y}function Tt(D){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function $t(D){const $=D.target;$.removeEventListener("dispose",$t),Ae($)}function Ae(D){ze(D),ht.remove(D)}function ze(D){const $=ht.get(D).programs;$!==void 0&&($.forEach(function(Q){Pt.releaseProgram(Q)}),D.isShaderMaterial&&Pt.releaseShaderCache(D))}this.renderBufferDirect=function(D,$,Q,tt,Y,Mt){$===null&&($=Ot);const Ct=Y.isMesh&&Y.matrixWorld.determinant()<0,kt=qp(D,$,Q,tt,Y);ut.setMaterial(tt,Ct);let Bt=Q.index,jt=1;if(tt.wireframe===!0){if(Bt=dt.getWireframeAttribute(Q),Bt===void 0)return;jt=2}const Yt=Q.drawRange,zt=Q.attributes.position;let ae=Yt.start*jt,_e=(Yt.start+Yt.count)*jt;Mt!==null&&(ae=Math.max(ae,Mt.start*jt),_e=Math.min(_e,(Mt.start+Mt.count)*jt)),Bt!==null?(ae=Math.max(ae,0),_e=Math.min(_e,Bt.count)):zt!=null&&(ae=Math.max(ae,0),_e=Math.min(_e,zt.count));const Me=_e-ae;if(Me<0||Me===1/0)return;se.setup(Y,tt,kt,Q,Bt);let Je,le=wt;if(Bt!==null&&(Je=ot.get(Bt),le=qt,le.setIndex(Je)),Y.isMesh)tt.wireframe===!0?(ut.setLineWidth(tt.wireframeLinewidth*Nt()),le.setMode(B.LINES)):le.setMode(B.TRIANGLES);else if(Y.isLine){let Ht=tt.linewidth;Ht===void 0&&(Ht=1),ut.setLineWidth(Ht*Nt()),Y.isLineSegments?le.setMode(B.LINES):Y.isLineLoop?le.setMode(B.LINE_LOOP):le.setMode(B.LINE_STRIP)}else Y.isPoints?le.setMode(B.POINTS):Y.isSprite&&le.setMode(B.TRIANGLES);if(Y.isBatchedMesh)if(Y._multiDrawInstances!==null)le.renderMultiDrawInstances(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount,Y._multiDrawInstances);else if(et.get("WEBGL_multi_draw"))le.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{const Ht=Y._multiDrawStarts,Bn=Y._multiDrawCounts,ce=Y._multiDrawCount,yn=Bt?ot.get(Bt).bytesPerElement:1,uo=ht.get(tt).currentProgram.getUniforms();for(let on=0;on<ce;on++)uo.setValue(B,"_gl_DrawID",on),le.render(Ht[on]/yn,Bn[on])}else if(Y.isInstancedMesh)le.renderInstances(ae,Me,Y.count);else if(Q.isInstancedBufferGeometry){const Ht=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Bn=Math.min(Q.instanceCount,Ht);le.renderInstances(ae,Me,Bn)}else le.render(ae,Me)};function ue(D,$,Q){D.transparent===!0&&D.side===_n&&D.forceSinglePass===!1?(D.side=Ke,D.needsUpdate=!0,Hr(D,$,Q),D.side=Pi,D.needsUpdate=!0,Hr(D,$,Q),D.side=_n):Hr(D,$,Q)}this.compile=function(D,$,Q=null){Q===null&&(Q=D),m=Gt.get(Q),m.init($),b.push(m),Q.traverseVisible(function(Y){Y.isLight&&Y.layers.test($.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),D!==Q&&D.traverseVisible(function(Y){Y.isLight&&Y.layers.test($.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),m.setupLights();const tt=new Set;return D.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;const Mt=Y.material;if(Mt)if(Array.isArray(Mt))for(let Ct=0;Ct<Mt.length;Ct++){const kt=Mt[Ct];ue(kt,Q,Y),tt.add(kt)}else ue(Mt,Q,Y),tt.add(Mt)}),b.pop(),m=null,tt},this.compileAsync=function(D,$,Q=null){const tt=this.compile(D,$,Q);return new Promise(Y=>{function Mt(){if(tt.forEach(function(Ct){ht.get(Ct).currentProgram.isReady()&&tt.delete(Ct)}),tt.size===0){Y(D);return}setTimeout(Mt,10)}et.get("KHR_parallel_shader_compile")!==null?Mt():setTimeout(Mt,10)})};let xn=null;function kn(D){xn&&xn(D)}function mu(){Di.stop()}function gu(){Di.start()}const Di=new up;Di.setAnimationLoop(kn),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(D){xn=D,st.setAnimationLoop(D),D===null?Di.stop():Di.start()},st.addEventListener("sessionstart",mu),st.addEventListener("sessionend",gu),this.render=function(D,$){if($!==void 0&&$.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),$.parent===null&&$.matrixWorldAutoUpdate===!0&&$.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(st.cameraAutoUpdate===!0&&st.updateCamera($),$=st.getCamera()),D.isScene===!0&&D.onBeforeRender(v,D,$,E),m=Gt.get(D,b.length),m.init($),b.push(m),nt.multiplyMatrices($.projectionMatrix,$.matrixWorldInverse),z.setFromProjectionMatrix(nt),Z=this.localClippingEnabled,q=rt.init(this.clippingPlanes,Z),g=yt.get(D,x.length),g.init(),x.push(g),st.enabled===!0&&st.isPresenting===!0){const Mt=v.xr.getDepthSensingMesh();Mt!==null&&Sa(Mt,$,-1/0,v.sortObjects)}Sa(D,$,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(O,K),xt=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,xt&&It.addToRenderList(g,D),this.info.render.frame++,q===!0&&rt.beginShadows();const Q=m.state.shadowsArray;bt.render(Q,D,$),q===!0&&rt.endShadows(),this.info.autoReset===!0&&this.info.reset();const tt=g.opaque,Y=g.transmissive;if(m.setupLights(),$.isArrayCamera){const Mt=$.cameras;if(Y.length>0)for(let Ct=0,kt=Mt.length;Ct<kt;Ct++){const Bt=Mt[Ct];vu(tt,Y,D,Bt)}xt&&It.render(D);for(let Ct=0,kt=Mt.length;Ct<kt;Ct++){const Bt=Mt[Ct];_u(g,D,Bt,Bt.viewport)}}else Y.length>0&&vu(tt,Y,D,$),xt&&It.render(D),_u(g,D,$);E!==null&&(L.updateMultisampleRenderTarget(E),L.updateRenderTargetMipmap(E)),D.isScene===!0&&D.onAfterRender(v,D,$),se.resetDefaultState(),y=-1,M=null,b.pop(),b.length>0?(m=b[b.length-1],q===!0&&rt.setGlobalState(v.clippingPlanes,m.state.camera)):m=null,x.pop(),x.length>0?g=x[x.length-1]:g=null};function Sa(D,$,Q,tt){if(D.visible===!1)return;if(D.layers.test($.layers)){if(D.isGroup)Q=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update($);else if(D.isLight)m.pushLight(D),D.castShadow&&m.pushShadow(D);else if(D.isSprite){if(!D.frustumCulled||z.intersectsSprite(D)){tt&&vt.setFromMatrixPosition(D.matrixWorld).applyMatrix4(nt);const Ct=lt.update(D),kt=D.material;kt.visible&&g.push(D,Ct,kt,Q,vt.z,null)}}else if((D.isMesh||D.isLine||D.isPoints)&&(!D.frustumCulled||z.intersectsObject(D))){const Ct=lt.update(D),kt=D.material;if(tt&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),vt.copy(D.boundingSphere.center)):(Ct.boundingSphere===null&&Ct.computeBoundingSphere(),vt.copy(Ct.boundingSphere.center)),vt.applyMatrix4(D.matrixWorld).applyMatrix4(nt)),Array.isArray(kt)){const Bt=Ct.groups;for(let jt=0,Yt=Bt.length;jt<Yt;jt++){const zt=Bt[jt],ae=kt[zt.materialIndex];ae&&ae.visible&&g.push(D,Ct,ae,Q,vt.z,zt)}}else kt.visible&&g.push(D,Ct,kt,Q,vt.z,null)}}const Mt=D.children;for(let Ct=0,kt=Mt.length;Ct<kt;Ct++)Sa(Mt[Ct],$,Q,tt)}function _u(D,$,Q,tt){const Y=D.opaque,Mt=D.transmissive,Ct=D.transparent;m.setupLightsView(Q),q===!0&&rt.setGlobalState(v.clippingPlanes,Q),tt&&ut.viewport(S.copy(tt)),Y.length>0&&zr(Y,$,Q),Mt.length>0&&zr(Mt,$,Q),Ct.length>0&&zr(Ct,$,Q),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function vu(D,$,Q,tt){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[tt.id]===void 0&&(m.state.transmissionRenderTarget[tt.id]=new io(1,1,{generateMipmaps:!0,type:et.has("EXT_color_buffer_half_float")||et.has("EXT_color_buffer_float")?Fr:Un,minFilter:$i,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:re.workingColorSpace}));const Mt=m.state.transmissionRenderTarget[tt.id],Ct=tt.viewport||S;Mt.setSize(Ct.z,Ct.w);const kt=v.getRenderTarget();v.setRenderTarget(Mt),v.getClearColor(F),U=v.getClearAlpha(),U<1&&v.setClearColor(16777215,.5),v.clear(),xt&&It.render(Q);const Bt=v.toneMapping;v.toneMapping=Ai;const jt=tt.viewport;if(tt.viewport!==void 0&&(tt.viewport=void 0),m.setupLightsView(tt),q===!0&&rt.setGlobalState(v.clippingPlanes,tt),zr(D,Q,tt),L.updateMultisampleRenderTarget(Mt),L.updateRenderTargetMipmap(Mt),et.has("WEBGL_multisampled_render_to_texture")===!1){let Yt=!1;for(let zt=0,ae=$.length;zt<ae;zt++){const _e=$[zt],Me=_e.object,Je=_e.geometry,le=_e.material,Ht=_e.group;if(le.side===_n&&Me.layers.test(tt.layers)){const Bn=le.side;le.side=Ke,le.needsUpdate=!0,Mu(Me,Q,tt,Je,le,Ht),le.side=Bn,le.needsUpdate=!0,Yt=!0}}Yt===!0&&(L.updateMultisampleRenderTarget(Mt),L.updateRenderTargetMipmap(Mt))}v.setRenderTarget(kt),v.setClearColor(F,U),jt!==void 0&&(tt.viewport=jt),v.toneMapping=Bt}function zr(D,$,Q){const tt=$.isScene===!0?$.overrideMaterial:null;for(let Y=0,Mt=D.length;Y<Mt;Y++){const Ct=D[Y],kt=Ct.object,Bt=Ct.geometry,jt=tt===null?Ct.material:tt,Yt=Ct.group;kt.layers.test(Q.layers)&&Mu(kt,$,Q,Bt,jt,Yt)}}function Mu(D,$,Q,tt,Y,Mt){D.onBeforeRender(v,$,Q,tt,Y,Mt),D.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),Y.onBeforeRender(v,$,Q,tt,D,Mt),Y.transparent===!0&&Y.side===_n&&Y.forceSinglePass===!1?(Y.side=Ke,Y.needsUpdate=!0,v.renderBufferDirect(Q,$,tt,Y,D,Mt),Y.side=Pi,Y.needsUpdate=!0,v.renderBufferDirect(Q,$,tt,Y,D,Mt),Y.side=_n):v.renderBufferDirect(Q,$,tt,Y,D,Mt),D.onAfterRender(v,$,Q,tt,Y,Mt)}function Hr(D,$,Q){$.isScene!==!0&&($=Ot);const tt=ht.get(D),Y=m.state.lights,Mt=m.state.shadowsArray,Ct=Y.state.version,kt=Pt.getParameters(D,Y.state,Mt,$,Q),Bt=Pt.getProgramCacheKey(kt);let jt=tt.programs;tt.environment=D.isMeshStandardMaterial?$.environment:null,tt.fog=$.fog,tt.envMap=(D.isMeshStandardMaterial?j:C).get(D.envMap||tt.environment),tt.envMapRotation=tt.environment!==null&&D.envMap===null?$.environmentRotation:D.envMapRotation,jt===void 0&&(D.addEventListener("dispose",$t),jt=new Map,tt.programs=jt);let Yt=jt.get(Bt);if(Yt!==void 0){if(tt.currentProgram===Yt&&tt.lightsStateVersion===Ct)return yu(D,kt),Yt}else kt.uniforms=Pt.getUniforms(D),D.onBeforeCompile(kt,v),Yt=Pt.acquireProgram(kt,Bt),jt.set(Bt,Yt),tt.uniforms=kt.uniforms;const zt=tt.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(zt.clippingPlanes=rt.uniform),yu(D,kt),tt.needsLights=Yp(D),tt.lightsStateVersion=Ct,tt.needsLights&&(zt.ambientLightColor.value=Y.state.ambient,zt.lightProbe.value=Y.state.probe,zt.directionalLights.value=Y.state.directional,zt.directionalLightShadows.value=Y.state.directionalShadow,zt.spotLights.value=Y.state.spot,zt.spotLightShadows.value=Y.state.spotShadow,zt.rectAreaLights.value=Y.state.rectArea,zt.ltc_1.value=Y.state.rectAreaLTC1,zt.ltc_2.value=Y.state.rectAreaLTC2,zt.pointLights.value=Y.state.point,zt.pointLightShadows.value=Y.state.pointShadow,zt.hemisphereLights.value=Y.state.hemi,zt.directionalShadowMap.value=Y.state.directionalShadowMap,zt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,zt.spotShadowMap.value=Y.state.spotShadowMap,zt.spotLightMatrix.value=Y.state.spotLightMatrix,zt.spotLightMap.value=Y.state.spotLightMap,zt.pointShadowMap.value=Y.state.pointShadowMap,zt.pointShadowMatrix.value=Y.state.pointShadowMatrix),tt.currentProgram=Yt,tt.uniformsList=null,Yt}function xu(D){if(D.uniformsList===null){const $=D.currentProgram.getUniforms();D.uniformsList=Ws.seqWithValue($.seq,D.uniforms)}return D.uniformsList}function yu(D,$){const Q=ht.get(D);Q.outputColorSpace=$.outputColorSpace,Q.batching=$.batching,Q.batchingColor=$.batchingColor,Q.instancing=$.instancing,Q.instancingColor=$.instancingColor,Q.instancingMorph=$.instancingMorph,Q.skinning=$.skinning,Q.morphTargets=$.morphTargets,Q.morphNormals=$.morphNormals,Q.morphColors=$.morphColors,Q.morphTargetsCount=$.morphTargetsCount,Q.numClippingPlanes=$.numClippingPlanes,Q.numIntersection=$.numClipIntersection,Q.vertexAlphas=$.vertexAlphas,Q.vertexTangents=$.vertexTangents,Q.toneMapping=$.toneMapping}function qp(D,$,Q,tt,Y){$.isScene!==!0&&($=Ot),L.resetTextureUnits();const Mt=$.fog,Ct=tt.isMeshStandardMaterial?$.environment:null,kt=E===null?v.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:Zo,Bt=(tt.isMeshStandardMaterial?j:C).get(tt.envMap||Ct),jt=tt.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,Yt=!!Q.attributes.tangent&&(!!tt.normalMap||tt.anisotropy>0),zt=!!Q.morphAttributes.position,ae=!!Q.morphAttributes.normal,_e=!!Q.morphAttributes.color;let Me=Ai;tt.toneMapped&&(E===null||E.isXRRenderTarget===!0)&&(Me=v.toneMapping);const Je=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,le=Je!==void 0?Je.length:0,Ht=ht.get(tt),Bn=m.state.lights;if(q===!0&&(Z===!0||D!==M)){const hn=D===M&&tt.id===y;rt.setState(tt,D,hn)}let ce=!1;tt.version===Ht.__version?(Ht.needsLights&&Ht.lightsStateVersion!==Bn.state.version||Ht.outputColorSpace!==kt||Y.isBatchedMesh&&Ht.batching===!1||!Y.isBatchedMesh&&Ht.batching===!0||Y.isBatchedMesh&&Ht.batchingColor===!0&&Y.colorTexture===null||Y.isBatchedMesh&&Ht.batchingColor===!1&&Y.colorTexture!==null||Y.isInstancedMesh&&Ht.instancing===!1||!Y.isInstancedMesh&&Ht.instancing===!0||Y.isSkinnedMesh&&Ht.skinning===!1||!Y.isSkinnedMesh&&Ht.skinning===!0||Y.isInstancedMesh&&Ht.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ht.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ht.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ht.instancingMorph===!1&&Y.morphTexture!==null||Ht.envMap!==Bt||tt.fog===!0&&Ht.fog!==Mt||Ht.numClippingPlanes!==void 0&&(Ht.numClippingPlanes!==rt.numPlanes||Ht.numIntersection!==rt.numIntersection)||Ht.vertexAlphas!==jt||Ht.vertexTangents!==Yt||Ht.morphTargets!==zt||Ht.morphNormals!==ae||Ht.morphColors!==_e||Ht.toneMapping!==Me||Ht.morphTargetsCount!==le)&&(ce=!0):(ce=!0,Ht.__version=tt.version);let yn=Ht.currentProgram;ce===!0&&(yn=Hr(tt,$,Y));let uo=!1,on=!1,tr=!1;const xe=yn.getUniforms(),Pn=Ht.uniforms;if(ut.useProgram(yn.program)&&(uo=!0,on=!0,tr=!0),tt.id!==y&&(y=tt.id,on=!0),uo||M!==D){ut.buffers.depth.getReversed()?(H.copy(D.projectionMatrix),rv(H),sv(H),xe.setValue(B,"projectionMatrix",H)):xe.setValue(B,"projectionMatrix",D.projectionMatrix),xe.setValue(B,"viewMatrix",D.matrixWorldInverse);const oi=xe.map.cameraPosition;oi!==void 0&&oi.setValue(B,ct.setFromMatrixPosition(D.matrixWorld)),ft.logarithmicDepthBuffer&&xe.setValue(B,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(tt.isMeshPhongMaterial||tt.isMeshToonMaterial||tt.isMeshLambertMaterial||tt.isMeshBasicMaterial||tt.isMeshStandardMaterial||tt.isShaderMaterial)&&xe.setValue(B,"isOrthographic",D.isOrthographicCamera===!0),M!==D&&(M=D,on=!0,tr=!0)}if(Y.isSkinnedMesh){xe.setOptional(B,Y,"bindMatrix"),xe.setOptional(B,Y,"bindMatrixInverse");const hn=Y.skeleton;hn&&(hn.boneTexture===null&&hn.computeBoneTexture(),xe.setValue(B,"boneTexture",hn.boneTexture,L))}Y.isBatchedMesh&&(xe.setOptional(B,Y,"batchingTexture"),xe.setValue(B,"batchingTexture",Y._matricesTexture,L),xe.setOptional(B,Y,"batchingIdTexture"),xe.setValue(B,"batchingIdTexture",Y._indirectTexture,L),xe.setOptional(B,Y,"batchingColorTexture"),Y._colorsTexture!==null&&xe.setValue(B,"batchingColorTexture",Y._colorsTexture,L));const er=Q.morphAttributes;if((er.position!==void 0||er.normal!==void 0||er.color!==void 0)&&Ut.update(Y,Q,yn),(on||Ht.receiveShadow!==Y.receiveShadow)&&(Ht.receiveShadow=Y.receiveShadow,xe.setValue(B,"receiveShadow",Y.receiveShadow)),tt.isMeshGouraudMaterial&&tt.envMap!==null&&(Pn.envMap.value=Bt,Pn.flipEnvMap.value=Bt.isCubeTexture&&Bt.isRenderTargetTexture===!1?-1:1),tt.isMeshStandardMaterial&&tt.envMap===null&&$.environment!==null&&(Pn.envMapIntensity.value=$.environmentIntensity),on&&(xe.setValue(B,"toneMappingExposure",v.toneMappingExposure),Ht.needsLights&&$p(Pn,tr),Mt&&tt.fog===!0&&_t.refreshFogUniforms(Pn,Mt),_t.refreshMaterialUniforms(Pn,tt,N,G,m.state.transmissionRenderTarget[D.id]),Ws.upload(B,xu(Ht),Pn,L)),tt.isShaderMaterial&&tt.uniformsNeedUpdate===!0&&(Ws.upload(B,xu(Ht),Pn,L),tt.uniformsNeedUpdate=!1),tt.isSpriteMaterial&&xe.setValue(B,"center",Y.center),xe.setValue(B,"modelViewMatrix",Y.modelViewMatrix),xe.setValue(B,"normalMatrix",Y.normalMatrix),xe.setValue(B,"modelMatrix",Y.matrixWorld),tt.isShaderMaterial||tt.isRawShaderMaterial){const hn=tt.uniformsGroups;for(let oi=0,ri=hn.length;oi<ri;oi++){const bu=hn[oi];W.update(bu,yn),W.bind(bu,yn)}}return yn}function $p(D,$){D.ambientLightColor.needsUpdate=$,D.lightProbe.needsUpdate=$,D.directionalLights.needsUpdate=$,D.directionalLightShadows.needsUpdate=$,D.pointLights.needsUpdate=$,D.pointLightShadows.needsUpdate=$,D.spotLights.needsUpdate=$,D.spotLightShadows.needsUpdate=$,D.rectAreaLights.needsUpdate=$,D.hemisphereLights.needsUpdate=$}function Yp(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return T},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(D,$,Q){ht.get(D.texture).__webglTexture=$,ht.get(D.depthTexture).__webglTexture=Q;const tt=ht.get(D);tt.__hasExternalTextures=!0,tt.__autoAllocateDepthBuffer=Q===void 0,tt.__autoAllocateDepthBuffer||et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),tt.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(D,$){const Q=ht.get(D);Q.__webglFramebuffer=$,Q.__useDefaultFramebuffer=$===void 0},this.setRenderTarget=function(D,$=0,Q=0){E=D,T=$,A=Q;let tt=!0,Y=null,Mt=!1,Ct=!1;if(D){const Bt=ht.get(D);if(Bt.__useDefaultFramebuffer!==void 0)ut.bindFramebuffer(B.FRAMEBUFFER,null),tt=!1;else if(Bt.__webglFramebuffer===void 0)L.setupRenderTarget(D);else if(Bt.__hasExternalTextures)L.rebindTextures(D,ht.get(D.texture).__webglTexture,ht.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){const zt=D.depthTexture;if(Bt.__boundDepthTexture!==zt){if(zt!==null&&ht.has(zt)&&(D.width!==zt.image.width||D.height!==zt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");L.setupDepthRenderbuffer(D)}}const jt=D.texture;(jt.isData3DTexture||jt.isDataArrayTexture||jt.isCompressedArrayTexture)&&(Ct=!0);const Yt=ht.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(Yt[$])?Y=Yt[$][Q]:Y=Yt[$],Mt=!0):D.samples>0&&L.useMultisampledRTT(D)===!1?Y=ht.get(D).__webglMultisampledFramebuffer:Array.isArray(Yt)?Y=Yt[Q]:Y=Yt,S.copy(D.viewport),R.copy(D.scissor),I=D.scissorTest}else S.copy(it).multiplyScalar(N).floor(),R.copy(J).multiplyScalar(N).floor(),I=at;if(ut.bindFramebuffer(B.FRAMEBUFFER,Y)&&tt&&ut.drawBuffers(D,Y),ut.viewport(S),ut.scissor(R),ut.setScissorTest(I),Mt){const Bt=ht.get(D.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+$,Bt.__webglTexture,Q)}else if(Ct){const Bt=ht.get(D.texture),jt=$||0;B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,Bt.__webglTexture,Q||0,jt)}y=-1},this.readRenderTargetPixels=function(D,$,Q,tt,Y,Mt,Ct){if(!(D&&D.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let kt=ht.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ct!==void 0&&(kt=kt[Ct]),kt){ut.bindFramebuffer(B.FRAMEBUFFER,kt);try{const Bt=D.texture,jt=Bt.format,Yt=Bt.type;if(!ft.textureFormatReadable(jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ft.textureTypeReadable(Yt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}$>=0&&$<=D.width-tt&&Q>=0&&Q<=D.height-Y&&B.readPixels($,Q,tt,Y,Wt.convert(jt),Wt.convert(Yt),Mt)}finally{const Bt=E!==null?ht.get(E).__webglFramebuffer:null;ut.bindFramebuffer(B.FRAMEBUFFER,Bt)}}},this.readRenderTargetPixelsAsync=async function(D,$,Q,tt,Y,Mt,Ct){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let kt=ht.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Ct!==void 0&&(kt=kt[Ct]),kt){const Bt=D.texture,jt=Bt.format,Yt=Bt.type;if(!ft.textureFormatReadable(jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ft.textureTypeReadable(Yt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if($>=0&&$<=D.width-tt&&Q>=0&&Q<=D.height-Y){ut.bindFramebuffer(B.FRAMEBUFFER,kt);const zt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,zt),B.bufferData(B.PIXEL_PACK_BUFFER,Mt.byteLength,B.STREAM_READ),B.readPixels($,Q,tt,Y,Wt.convert(jt),Wt.convert(Yt),0);const ae=E!==null?ht.get(E).__webglFramebuffer:null;ut.bindFramebuffer(B.FRAMEBUFFER,ae);const _e=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await ov(B,_e,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,zt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,Mt),B.deleteBuffer(zt),B.deleteSync(_e),Mt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(D,$=null,Q=0){D.isTexture!==!0&&(Mr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),$=arguments[0]||null,D=arguments[1]);const tt=Math.pow(2,-Q),Y=Math.floor(D.image.width*tt),Mt=Math.floor(D.image.height*tt),Ct=$!==null?$.x:0,kt=$!==null?$.y:0;L.setTexture2D(D,0),B.copyTexSubImage2D(B.TEXTURE_2D,Q,0,0,Ct,kt,Y,Mt),ut.unbindTexture()},this.copyTextureToTexture=function(D,$,Q=null,tt=null,Y=0){D.isTexture!==!0&&(Mr("WebGLRenderer: copyTextureToTexture function signature has changed."),tt=arguments[0]||null,D=arguments[1],$=arguments[2],Y=arguments[3]||0,Q=null);let Mt,Ct,kt,Bt,jt,Yt,zt,ae,_e;const Me=D.isCompressedTexture?D.mipmaps[Y]:D.image;Q!==null?(Mt=Q.max.x-Q.min.x,Ct=Q.max.y-Q.min.y,kt=Q.isBox3?Q.max.z-Q.min.z:1,Bt=Q.min.x,jt=Q.min.y,Yt=Q.isBox3?Q.min.z:0):(Mt=Me.width,Ct=Me.height,kt=Me.depth||1,Bt=0,jt=0,Yt=0),tt!==null?(zt=tt.x,ae=tt.y,_e=tt.z):(zt=0,ae=0,_e=0);const Je=Wt.convert($.format),le=Wt.convert($.type);let Ht;$.isData3DTexture?(L.setTexture3D($,0),Ht=B.TEXTURE_3D):$.isDataArrayTexture||$.isCompressedArrayTexture?(L.setTexture2DArray($,0),Ht=B.TEXTURE_2D_ARRAY):(L.setTexture2D($,0),Ht=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,$.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,$.unpackAlignment);const Bn=B.getParameter(B.UNPACK_ROW_LENGTH),ce=B.getParameter(B.UNPACK_IMAGE_HEIGHT),yn=B.getParameter(B.UNPACK_SKIP_PIXELS),uo=B.getParameter(B.UNPACK_SKIP_ROWS),on=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,Me.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Me.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,Bt),B.pixelStorei(B.UNPACK_SKIP_ROWS,jt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Yt);const tr=D.isDataArrayTexture||D.isData3DTexture,xe=$.isDataArrayTexture||$.isData3DTexture;if(D.isRenderTargetTexture||D.isDepthTexture){const Pn=ht.get(D),er=ht.get($),hn=ht.get(Pn.__renderTarget),oi=ht.get(er.__renderTarget);ut.bindFramebuffer(B.READ_FRAMEBUFFER,hn.__webglFramebuffer),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,oi.__webglFramebuffer);for(let ri=0;ri<kt;ri++)tr&&B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ht.get(D).__webglTexture,Y,Yt+ri),D.isDepthTexture?(xe&&B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ht.get($).__webglTexture,Y,_e+ri),B.blitFramebuffer(Bt,jt,Mt,Ct,zt,ae,Mt,Ct,B.DEPTH_BUFFER_BIT,B.NEAREST)):xe?B.copyTexSubImage3D(Ht,Y,zt,ae,_e+ri,Bt,jt,Mt,Ct):B.copyTexSubImage2D(Ht,Y,zt,ae,_e+ri,Bt,jt,Mt,Ct);ut.bindFramebuffer(B.READ_FRAMEBUFFER,null),ut.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else xe?D.isDataTexture||D.isData3DTexture?B.texSubImage3D(Ht,Y,zt,ae,_e,Mt,Ct,kt,Je,le,Me.data):$.isCompressedArrayTexture?B.compressedTexSubImage3D(Ht,Y,zt,ae,_e,Mt,Ct,kt,Je,Me.data):B.texSubImage3D(Ht,Y,zt,ae,_e,Mt,Ct,kt,Je,le,Me):D.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,Y,zt,ae,Mt,Ct,Je,le,Me.data):D.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,Y,zt,ae,Me.width,Me.height,Je,Me.data):B.texSubImage2D(B.TEXTURE_2D,Y,zt,ae,Mt,Ct,Je,le,Me);B.pixelStorei(B.UNPACK_ROW_LENGTH,Bn),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,ce),B.pixelStorei(B.UNPACK_SKIP_PIXELS,yn),B.pixelStorei(B.UNPACK_SKIP_ROWS,uo),B.pixelStorei(B.UNPACK_SKIP_IMAGES,on),Y===0&&$.generateMipmaps&&B.generateMipmap(Ht),ut.unbindTexture()},this.copyTextureToTexture3D=function(D,$,Q=null,tt=null,Y=0){return D.isTexture!==!0&&(Mr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),Q=arguments[0]||null,tt=arguments[1]||null,D=arguments[2],$=arguments[3],Y=arguments[4]||0),Mr('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(D,$,Q,tt,Y)},this.initRenderTarget=function(D){ht.get(D).__webglFramebuffer===void 0&&L.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?L.setTextureCube(D,0):D.isData3DTexture?L.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?L.setTexture2DArray(D,0):L.setTexture2D(D,0),ut.unbindTexture()},this.resetState=function(){T=0,A=0,E=null,ut.reset(),se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=re._getDrawingBufferColorSpace(t),e.unpackColorSpace=re._getUnpackColorSpace()}}class uu{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new St(t),this.density=e}clone(){return new uu(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class gS extends De{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Cn,this.environmentIntensity=1,this.environmentRotation=new Cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class _p extends Ze{constructor(t=null,e=1,i=1,o,r,s,a,c,l=cn,f=cn,h,u){super(null,s,a,c,l,f,o,r,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class $h extends be{constructor(t,e,i,o=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=o}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ao=new me,Yh=new me,_s=[],Kh=new lo,_S=new me,lr=new Te,cr=new co;class vp extends Te{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new $h(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let o=0;o<i;o++)this.setMatrixAt(o,_S)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new lo),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ao),Kh.copy(t.boundingBox).applyMatrix4(Ao),this.boundingBox.union(Kh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new co),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,Ao),cr.copy(t.boundingSphere).applyMatrix4(Ao),this.boundingSphere.union(cr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,o=this.morphTexture.source.data.data,r=i.length+1,s=t*r+1;for(let a=0;a<i.length;a++)i[a]=o[s+a]}raycast(t,e){const i=this.matrixWorld,o=this.count;if(lr.geometry=this.geometry,lr.material=this.material,lr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),cr.copy(this.boundingSphere),cr.applyMatrix4(i),t.ray.intersectsSphere(cr)!==!1))for(let r=0;r<o;r++){this.getMatrixAt(r,Ao),Yh.multiplyMatrices(i,Ao),lr.matrixWorld=Yh,lr.raycast(t,_s);for(let s=0,a=_s.length;s<a;s++){const c=_s[s];c.instanceId=r,c.object=this,e.push(c)}_s.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new $h(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,o=i.length+1;this.morphTexture===null&&(this.morphTexture=new _p(new Float32Array(o*this.count),o,this.count,nu,In));const r=this.morphTexture.source.data.data;let s=0;for(let l=0;l<i.length;l++)s+=i[l];const a=this.geometry.morphTargetsRelative?1:1-s,c=o*t;r[c]=a,r.set(i,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Ji extends ii{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new St(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const oa=new X,ra=new X,Zh=new me,ur=new kr,vs=new co,ul=new X,Jh=new X;class wr extends De{constructor(t=new Se,e=new Ji){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let o=1,r=e.count;o<r;o++)oa.fromBufferAttribute(e,o-1),ra.fromBufferAttribute(e,o),i[o]=i[o-1],i[o]+=oa.distanceTo(ra);t.setAttribute("lineDistance",new we(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,o=this.matrixWorld,r=t.params.Line.threshold,s=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),vs.copy(i.boundingSphere),vs.applyMatrix4(o),vs.radius+=r,t.ray.intersectsSphere(vs)===!1)return;Zh.copy(o).invert(),ur.copy(t.ray).applyMatrix4(Zh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,f=i.index,u=i.attributes.position;if(f!==null){const p=Math.max(0,s.start),d=Math.min(f.count,s.start+s.count);for(let _=p,g=d-1;_<g;_+=l){const m=f.getX(_),x=f.getX(_+1),b=Ms(this,t,ur,c,m,x);b&&e.push(b)}if(this.isLineLoop){const _=f.getX(d-1),g=f.getX(p),m=Ms(this,t,ur,c,_,g);m&&e.push(m)}}else{const p=Math.max(0,s.start),d=Math.min(u.count,s.start+s.count);for(let _=p,g=d-1;_<g;_+=l){const m=Ms(this,t,ur,c,_,_+1);m&&e.push(m)}if(this.isLineLoop){const _=Ms(this,t,ur,c,d-1,p);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const o=e[i[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=o.length;r<s;r++){const a=o[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function Ms(n,t,e,i,o,r){const s=n.geometry.attributes.position;if(oa.fromBufferAttribute(s,o),ra.fromBufferAttribute(s,r),e.distanceSqToSegment(oa,ra,ul,Jh)>i)return;ul.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(ul);if(!(c<t.near||c>t.far))return{distance:c,point:Jh.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}const Qh=new X,td=new X;class Mp extends wr{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let o=0,r=e.count;o<r;o+=2)Qh.fromBufferAttribute(e,o),td.fromBufferAttribute(e,o+1),i[o]=o===0?0:i[o-1],i[o+1]=i[o]+Qh.distanceTo(td);t.setAttribute("lineDistance",new we(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class xp extends ii{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new St(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const ed=new me,Mc=new kr,xs=new co,ys=new X;class vS extends De{constructor(t=new Se,e=new xp){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,o=this.matrixWorld,r=t.params.Points.threshold,s=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),xs.copy(i.boundingSphere),xs.applyMatrix4(o),xs.radius+=r,t.ray.intersectsSphere(xs)===!1)return;ed.copy(o).invert(),Mc.copy(t.ray).applyMatrix4(ed);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=i.index,h=i.attributes.position;if(l!==null){const u=Math.max(0,s.start),p=Math.min(l.count,s.start+s.count);for(let d=u,_=p;d<_;d++){const g=l.getX(d);ys.fromBufferAttribute(h,g),nd(ys,g,c,o,t,e,this)}}else{const u=Math.max(0,s.start),p=Math.min(h.count,s.start+s.count);for(let d=u,_=p;d<_;d++)ys.fromBufferAttribute(h,d),nd(ys,d,c,o,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const o=e[i[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=o.length;r<s;r++){const a=o[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function nd(n,t,e,i,o,r,s){const a=Mc.distanceSqToPoint(n);if(a<e){const c=new X;Mc.closestPointToPoint(n,c),c.applyMatrix4(i);const l=o.ray.origin.distanceTo(c);if(l<o.near||l>o.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:s})}}class Qi extends Se{constructor(t=1,e=1,i=1,o=32,r=1,s=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:o,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:c};const l=this;o=Math.floor(o),r=Math.floor(r);const f=[],h=[],u=[],p=[];let d=0;const _=[],g=i/2;let m=0;x(),s===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(f),this.setAttribute("position",new we(h,3)),this.setAttribute("normal",new we(u,3)),this.setAttribute("uv",new we(p,2));function x(){const v=new X,w=new X;let T=0;const A=(e-t)/i;for(let E=0;E<=r;E++){const y=[],M=E/r,S=M*(e-t)+t;for(let R=0;R<=o;R++){const I=R/o,F=I*c+a,U=Math.sin(F),k=Math.cos(F);w.x=S*U,w.y=-M*i+g,w.z=S*k,h.push(w.x,w.y,w.z),v.set(U,A,k).normalize(),u.push(v.x,v.y,v.z),p.push(I,1-M),y.push(d++)}_.push(y)}for(let E=0;E<o;E++)for(let y=0;y<r;y++){const M=_[y][E],S=_[y+1][E],R=_[y+1][E+1],I=_[y][E+1];(t>0||y!==0)&&(f.push(M,S,I),T+=3),(e>0||y!==r-1)&&(f.push(S,R,I),T+=3)}l.addGroup(m,T,0),m+=T}function b(v){const w=d,T=new Xt,A=new X;let E=0;const y=v===!0?t:e,M=v===!0?1:-1;for(let R=1;R<=o;R++)h.push(0,g*M,0),u.push(0,M,0),p.push(.5,.5),d++;const S=d;for(let R=0;R<=o;R++){const F=R/o*c+a,U=Math.cos(F),k=Math.sin(F);A.x=y*k,A.y=g*M,A.z=y*U,h.push(A.x,A.y,A.z),u.push(0,M,0),T.x=U*.5+.5,T.y=k*.5*M+.5,p.push(T.x,T.y),d++}for(let R=0;R<o;R++){const I=w+R,F=S+R;v===!0?f.push(F,F+1,I):f.push(F+1,F,I),E+=3}l.addGroup(m,E,v===!0?1:2),m+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qi(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Bo extends Qi{constructor(t=1,e=1,i=32,o=1,r=!1,s=0,a=Math.PI*2){super(0,t,e,i,o,r,s,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:o,openEnded:r,thetaStart:s,thetaLength:a}}static fromJSON(t){return new Bo(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class hu extends Se{constructor(t=.5,e=1,i=32,o=1,r=0,s=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:o,thetaStart:r,thetaLength:s},i=Math.max(3,i),o=Math.max(1,o);const a=[],c=[],l=[],f=[];let h=t;const u=(e-t)/o,p=new X,d=new Xt;for(let _=0;_<=o;_++){for(let g=0;g<=i;g++){const m=r+g/i*s;p.x=h*Math.cos(m),p.y=h*Math.sin(m),c.push(p.x,p.y,p.z),l.push(0,0,1),d.x=(p.x/e+1)/2,d.y=(p.y/e+1)/2,f.push(d.x,d.y)}h+=u}for(let _=0;_<o;_++){const g=_*(i+1);for(let m=0;m<i;m++){const x=m+g,b=x,v=x+i+1,w=x+i+2,T=x+1;a.push(b,v,T),a.push(v,w,T)}}this.setIndex(a),this.setAttribute("position",new we(c,3)),this.setAttribute("normal",new we(l,3)),this.setAttribute("uv",new we(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hu(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class $o extends Se{constructor(t=1,e=32,i=16,o=0,r=Math.PI*2,s=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:o,phiLength:r,thetaStart:s,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(s+a,Math.PI);let l=0;const f=[],h=new X,u=new X,p=[],d=[],_=[],g=[];for(let m=0;m<=i;m++){const x=[],b=m/i;let v=0;m===0&&s===0?v=.5/e:m===i&&c===Math.PI&&(v=-.5/e);for(let w=0;w<=e;w++){const T=w/e;h.x=-t*Math.cos(o+T*r)*Math.sin(s+b*a),h.y=t*Math.cos(s+b*a),h.z=t*Math.sin(o+T*r)*Math.sin(s+b*a),d.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),g.push(T+v,1-b),x.push(l++)}f.push(x)}for(let m=0;m<i;m++)for(let x=0;x<e;x++){const b=f[m][x+1],v=f[m][x],w=f[m+1][x],T=f[m+1][x+1];(m!==0||s>0)&&p.push(b,v,T),(m!==i-1||c<Math.PI)&&p.push(v,w,T)}this.setIndex(p),this.setAttribute("position",new we(d,3)),this.setAttribute("normal",new we(_,3)),this.setAttribute("uv",new we(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new $o(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class MS extends ii{static get type(){return"ShadowMaterial"}constructor(t){super(),this.isShadowMaterial=!0,this.color=new St(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class jn extends ii{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new St(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=su,this.normalScale=new Xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class xS extends ii{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new St(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new St(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=su,this.normalScale=new Xt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Cn,this.combine=Jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class yp extends De{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new St(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class yS extends yp{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.groundColor=new St(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const hl=new me,id=new X,od=new X;class bS{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Xt(512,512),this.map=null,this.mapPass=null,this.matrix=new me,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new lu,this._frameExtents=new Xt(1,1),this._viewportCount=1,this._viewports=[new Ce(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;id.setFromMatrixPosition(t.matrixWorld),e.position.copy(id),od.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(od),e.updateMatrixWorld(),hl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(hl),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(hl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class SS extends bS{constructor(){super(new hp(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class wS extends yp{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.shadow=new SS}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const rd=new me;class ES{constructor(t,e,i=0,o=1/0){this.ray=new kr(t,e),this.near=i,this.far=o,this.camera=null,this.layers=new au,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return rd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(rd),this}intersectObject(t,e=!0,i=[]){return xc(t,this,i,e),i.sort(sd),i}intersectObjects(t,e=!0,i=[]){for(let o=0,r=t.length;o<r;o++)xc(t[o],this,i,e);return i.sort(sd),i}}function sd(n,t){return n.distance-t.distance}function xc(n,t,e,i){let o=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(o=!1),o===!0&&i===!0){const r=n.children;for(let s=0,a=r.length;s<a;s++)xc(r[s],t,e,!0)}}class ad{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Ye(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class AS extends ao{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Zc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Zc);const ld={type:"change"},du={type:"start"},bp={type:"end"},bs=new kr,cd=new Mi,TS=Math.cos(70*nv.DEG2RAD),Ue=new X,en=2*Math.PI,pe={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},dl=1e-6;class CS extends AS{constructor(t,e=null){super(t,e),this.state=pe.NONE,this.enabled=!0,this.target=new X,this.cursor=new X,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ei.ROTATE,MIDDLE:ei.DOLLY,RIGHT:ei.PAN},this.touches={ONE:Si.ROTATE,TWO:Si.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new X,this._lastQuaternion=new oo,this._lastTargetPosition=new X,this._quat=new oo().setFromUnitVectors(t.up,new X(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ad,this._sphericalDelta=new ad,this._scale=1,this._panOffset=new X,this._rotateStart=new Xt,this._rotateEnd=new Xt,this._rotateDelta=new Xt,this._panStart=new Xt,this._panEnd=new Xt,this._panDelta=new Xt,this._dollyStart=new Xt,this._dollyEnd=new Xt,this._dollyDelta=new Xt,this._dollyDirection=new X,this._mouse=new Xt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=PS.bind(this),this._onPointerDown=RS.bind(this),this._onPointerUp=DS.bind(this),this._onContextMenu=kS.bind(this),this._onMouseWheel=NS.bind(this),this._onKeyDown=US.bind(this),this._onTouchStart=FS.bind(this),this._onTouchMove=OS.bind(this),this._onMouseDown=LS.bind(this),this._onMouseMove=IS.bind(this),this._interceptControlDown=BS.bind(this),this._interceptControlUp=zS.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ld),this.update(),this.state=pe.NONE}update(t=null){const e=this.object.position;Ue.copy(e).sub(this.target),Ue.applyQuaternion(this._quat),this._spherical.setFromVector3(Ue),this.autoRotate&&this.state===pe.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,o=this.maxAzimuthAngle;isFinite(i)&&isFinite(o)&&(i<-Math.PI?i+=en:i>Math.PI&&(i-=en),o<-Math.PI?o+=en:o>Math.PI&&(o-=en),i<=o?this._spherical.theta=Math.max(i,Math.min(o,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+o)/2?Math.max(i,this._spherical.theta):Math.min(o,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const s=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=s!=this._spherical.radius}if(Ue.setFromSpherical(this._spherical),Ue.applyQuaternion(this._quatInverse),e.copy(this.target).add(Ue),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let s=null;if(this.object.isPerspectiveCamera){const a=Ue.length();s=this._clampDistance(a*this._scale);const c=a-s;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){const a=new X(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;const l=new X(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),s=Ue.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;s!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position):(bs.origin.copy(this.object.position),bs.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(bs.direction))<TS?this.object.lookAt(this.target):(cd.setFromNormalAndCoplanarPoint(this.object.up,this.target),bs.intersectPlane(cd,this.target))))}else if(this.object.isOrthographicCamera){const s=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),s!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>dl||8*(1-this._lastQuaternion.dot(this.object.quaternion))>dl||this._lastTargetPosition.distanceToSquared(this.target)>dl?(this.dispatchEvent(ld),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?en/60*this.autoRotateSpeed*t:en/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Ue.setFromMatrixColumn(e,0),Ue.multiplyScalar(-t),this._panOffset.add(Ue)}_panUp(t,e){this.screenSpacePanning===!0?Ue.setFromMatrixColumn(e,1):(Ue.setFromMatrixColumn(e,0),Ue.crossVectors(this.object.up,Ue)),Ue.multiplyScalar(t),this._panOffset.add(Ue)}_pan(t,e){const i=this.domElement;if(this.object.isPerspectiveCamera){const o=this.object.position;Ue.copy(o).sub(this.target);let r=Ue.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const i=this.domElement.getBoundingClientRect(),o=t-i.left,r=e-i.top,s=i.width,a=i.height;this._mouse.x=o/s*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(en*this._rotateDelta.x/e.clientHeight),this._rotateUp(en*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(en*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-en*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(en*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-en*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),o=.5*(t.pageY+e.y);this._rotateStart.set(i,o)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),o=.5*(t.pageY+e.y);this._panStart.set(i,o)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,o=t.pageY-e.y,r=Math.sqrt(i*i+o*o);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const i=this._getSecondPointerPosition(t),o=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(o,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(en*this._rotateDelta.x/e.clientHeight),this._rotateUp(en*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),o=.5*(t.pageY+e.y);this._panEnd.set(i,o)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,o=t.pageY-e.y,r=Math.sqrt(i*i+o*o);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const s=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(s,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new Xt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}}function RS(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n)))}function PS(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function DS(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(bp),this.state=pe.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function LS(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ei.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=pe.DOLLY;break;case ei.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=pe.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=pe.ROTATE}break;case ei.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=pe.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=pe.PAN}break;default:this.state=pe.NONE}this.state!==pe.NONE&&this.dispatchEvent(du)}function IS(n){switch(this.state){case pe.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case pe.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case pe.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function NS(n){this.enabled===!1||this.enableZoom===!1||this.state!==pe.NONE||(n.preventDefault(),this.dispatchEvent(du),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(bp))}function US(n){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(n)}function FS(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case Si.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=pe.TOUCH_ROTATE;break;case Si.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=pe.TOUCH_PAN;break;default:this.state=pe.NONE}break;case 2:switch(this.touches.TWO){case Si.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=pe.TOUCH_DOLLY_PAN;break;case Si.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=pe.TOUCH_DOLLY_ROTATE;break;default:this.state=pe.NONE}break;default:this.state=pe.NONE}this.state!==pe.NONE&&this.dispatchEvent(du)}function OS(n){switch(this._trackPointer(n),this.state){case pe.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case pe.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case pe.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case pe.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=pe.NONE}}function kS(n){this.enabled!==!1&&n.preventDefault()}function BS(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function zS(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const HS=`
attribute float aVeg;
attribute float aMoist;
attribute float aHazard;
attribute float aInt;
attribute float aDitch;
attribute float aAccum;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vVeg;
varying float vMoist;
varying float vHazard;
varying float vInt;
varying float vDitch;
varying float vAccum;
varying float vIsSkirt;
void main() {
  vUv = uv;
  vVeg = aVeg; vMoist = aMoist; vHazard = aHazard;
  vInt = aInt; vDitch = aDitch; vAccum = aAccum;
  vIsSkirt = step(aVeg, -0.5);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,GS=`
uniform sampler2D uOverlay;
uniform float uLayer;
uniform float uStorm;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uFogColor;
uniform float uFogDensity;
uniform float uOpacity;
uniform float uColorblind;
uniform float uContour;
uniform float uContourSpacing;
varying vec2 vUv;
varying vec3 vWorld;
varying vec3 vNormal;
varying float vVeg;
varying float vMoist;
varying float vHazard;
varying float vInt;
varying float vDitch;
varying float vAccum;
varying float vIsSkirt;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float slope = 1.0 - clamp(vNormal.y, 0.0, 1.0);
  float n = vnoise(vWorld.xz * 26.0) * 0.6 + vnoise(vWorld.xz * 90.0) * 0.4;
  vec3 col;
  if (vIsSkirt > 0.5) {
    float d = -vWorld.y;
    float lam = vnoise(vec2(vWorld.x + vWorld.z, d * 180.0));
    vec3 soil = vec3(0.44, 0.34, 0.23);
    vec3 sed = mix(vec3(0.58, 0.49, 0.36), vec3(0.45, 0.38, 0.28), lam);
    vec3 rock = mix(vec3(0.36, 0.37, 0.39), vec3(0.27, 0.28, 0.31), lam);
    col = d < 0.026 ? soil : (d < 0.082 ? sed : rock);
    float joint = smoothstep(0.46, 0.5, abs(fract(d * 60.0 + n * 0.4) - 0.5));
    col *= 1.0 - joint * 0.18;
  } else {
    vec3 soilC = mix(vec3(0.57, 0.48, 0.35), vec3(0.43, 0.36, 0.26), vMoist);
    vec3 rockC = mix(vec3(0.60, 0.57, 0.52), vec3(0.41, 0.40, 0.39), n);
    float rockMask = smoothstep(0.16, 0.40, slope);
    col = mix(soilC, rockC, rockMask);
    vec3 grass = mix(vec3(0.44, 0.53, 0.31), vec3(0.21, 0.39, 0.20), vVeg);
    col = mix(col, grass, smoothstep(0.10, 0.55, vVeg) * (1.0 - rockMask * 0.55));
    col *= mix(1.0, 0.84, vMoist);
    col *= 0.94 + n * 0.12;
    col = mix(col, vec3(0.80, 0.78, 0.72), step(0.5, vDitch));
    col = mix(col, vec3(0.33, 0.42, 0.24), smoothstep(0.3, 0.7, vInt) * 0.55);
    col = mix(col, vec3(0.45, 0.33, 0.22), smoothstep(0.04, 0.5, vHazard));
    col *= mix(1.0, 0.80, uStorm);
  }
  if (uLayer > 0.5 && vIsSkirt < 0.5) {
    float ov = texture2D(uOverlay, vUv).r;
    vec3 lc;
    if (uLayer < 1.5) {
      lc = mix(vec3(0.78, 0.15, 0.12), vec3(0.94, 0.79, 0.26), smoothstep(0.30, 0.36, ov));
      lc = mix(lc, vec3(0.20, 0.61, 0.36), smoothstep(0.40, 0.46, ov));
    } else if (uLayer < 2.5) {
      lc = mix(vec3(0.30, 0.62, 0.36), vec3(0.94, 0.85, 0.30), smoothstep(0.15, 0.5, ov));
      lc = mix(lc, vec3(0.80, 0.18, 0.12), smoothstep(0.5, 0.9, ov));
    } else if (uLayer < 3.5) {
      float a = ov * 6.2831853;
      lc = vec3(0.5 + 0.45 * cos(a), 0.5 + 0.45 * cos(a - 2.094), 0.5 + 0.45 * cos(a + 2.094));
    } else if (uLayer < 4.5) {
      lc = mix(vec3(0.55, 0.60, 0.55), vec3(0.16, 0.46, 0.73), smoothstep(0.05, 0.72, ov));
      lc = mix(lc, vec3(0.05, 0.20, 0.55), smoothstep(0.74, 0.98, ov));
    } else if (uLayer < 5.5) {
      lc = mix(vec3(0.28, 0.55, 0.36), vec3(0.79, 0.71, 0.43), smoothstep(0.0, 0.45, ov));
      lc = mix(lc, vec3(0.56, 0.43, 0.34), smoothstep(0.45, 0.8, ov));
      lc = mix(lc, vec3(0.93, 0.93, 0.91), smoothstep(0.85, 1.0, ov));
    } else if (uLayer < 6.5) {
      lc = mix(vec3(0.17, 0.37, 0.78), vec3(0.90, 0.90, 0.82), smoothstep(0.0, 0.5, ov));
      lc = mix(lc, vec3(0.82, 0.22, 0.14), smoothstep(0.5, 1.0, ov));
    } else {
      lc = mix(vec3(0.78, 0.86, 0.78), vec3(0.12, 0.42, 0.62), smoothstep(0.0, 0.7, ov));
      lc = mix(lc, vec3(0.05, 0.18, 0.45), smoothstep(0.7, 1.0, ov));
    }
    if (uColorblind > 0.5) {
      float h1 = step(0.5, fract((vWorld.x + vWorld.z) * 90.0));
      float h2 = step(0.5, fract((vWorld.x - vWorld.z) * 90.0));
      float pat = uLayer < 1.5 ? mix(h1, h2, step(0.44, ov)) : h1;
      lc *= mix(1.0, 0.72 + 0.28 * pat, 0.8);
    }
    col = lc * (0.82 + 0.18 * n);
  }
  if (uContour > 0.5 && vIsSkirt < 0.5 && uContourSpacing > 0.00002) {
    float f = vWorld.y / uContourSpacing;
    float w = max(fwidth(f), 0.001);
    float dMinor = abs(fract(f + 0.5) - 0.5);
    float minor = 1.0 - smoothstep(0.0, w * 1.1 + 0.01, dMinor);
    float fm = f / 5.0;
    float wm = max(fwidth(fm), 0.0002);
    float major = 1.0 - smoothstep(0.0, wm * 1.1 + 0.004, abs(fract(fm + 0.5) - 0.5));
    col = mix(col, vec3(0.24, 0.16, 0.09), max(minor * 0.42, major * 0.88));
  }
  vec3 N = normalize(vNormal);
  vec3 L = normalize(uSunDir);
  float ndl = max(dot(N, L), 0.0);
  float hemi = 0.55 + 0.25 * clamp(N.y, 0.0, 1.0);
  vec3 lit = col * (hemi + ndl * 0.62);
  float dist = length(vWorld - cameraPosition);
  float fog = 1.0 - exp(-uFogDensity * dist);
  lit = mix(lit, uFogColor, clamp(fog, 0.0, 1.0));
  gl_FragColor = vec4(lit, uOpacity);
}`;function VS(n){const e=new Uint8Array(16),i=new _p(e,2,2,Mn,Un);i.minFilter=vn,i.magFilter=vn,i.wrapS=Zn,i.wrapT=Zn,i.needsUpdate=!0;const o=new Fn({uniforms:{uOverlay:{value:i},uLayer:{value:0},uStorm:{value:0},uTime:{value:0},uSunDir:{value:new X(.45,.8,.35).normalize()},uFogColor:{value:new St("#dfe8ee")},uFogDensity:{value:.07},uOpacity:{value:1},uColorblind:{value:0},uContour:{value:0},uContourSpacing:{value:.05}},vertexShader:HS,fragmentShader:GS,transparent:!1,depthWrite:!0,side:_n});return o.userData.overlayTexture=i,o}function WS(n,t){const e=n.userData.overlayTexture;if(!e||e.image.width===t)return e;const i=new Uint8Array(t*t*4);return e.image.data=i,e.image.width=t,e.image.height=t,e.needsUpdate=!0,e}const XS=2.5/2e3,di=1,jS=-.14;function he(n,t,e=1){return Math.max(0,(n-t)*XS*e)}function fi(n,t,e){return n<t?t:n>e?e:n}function hr(n,t,e,i,o){const r=.5*(2*t+(-n+e)*o+(2*n-5*t+4*e-i)*o*o+(-n+3*t-3*e+i)*o*o*o),s=Math.min(n,t,e,i),a=Math.max(n,t,e,i);return r<s?s:r>a?a:r}function ud(n,t,e,i){const o=Math.floor(e),r=Math.floor(i),s=e-o,a=i-r;if(s<1e-6&&a<1e-6)return n[r*t+o];const c=fi(o-1,0,t-1),l=fi(o,0,t-1),f=fi(o+1,0,t-1),h=fi(o+2,0,t-1),u=fi(r-1,0,t-1),p=fi(r,0,t-1),d=fi(r+1,0,t-1),_=fi(r+2,0,t-1),g=hr(n[u*t+c],n[u*t+l],n[u*t+f],n[u*t+h],s),m=hr(n[p*t+c],n[p*t+l],n[p*t+f],n[p*t+h],s),x=hr(n[d*t+c],n[d*t+l],n[d*t+f],n[d*t+h],s),b=hr(n[_*t+c],n[_*t+l],n[_*t+f],n[_*t+h],s);return hr(g,m,x,b,a)}function qS(n,t,e=1){const i=n.N,o=i<=129?2*i-1:i,r=o*o,s=8*o,a=r+s,c=new Float32Array(a*3),l=new Float32Array(a*3),f=new Float32Array(a),h=new Float32Array(a),u=new Float32Array(a),p=new Float32Array(a),d=new Float32Array(a);u.fill(-1,r);const _=6*(o-1)*(o-1),g=new Uint32Array(_+24*(o-1)),m=n.min;let x=e;const b=new Int32Array(s).fill(-1);let v=0;const w=2/(o-1),T=(i-1)/(o-1),A=new Float32Array(i*i),E=new Float32Array(i*i);function y(et,ft){let ut=et;for(let gt=0;gt<8;gt++){for(let ht=0;ht<i;ht++){const L=ht*i;for(let C=0;C<i;C++){const j=C>0?C-1:0,ot=C<i-1?C+1:i-1;E[L+C]=(ut[L+j]+2*ut[L+C]+ut[L+ot])*.25}}for(let ht=0;ht<i;ht++){const L=ht>0?ht-1:0,C=ht<i-1?ht+1:i-1;for(let j=0;j<i;j++)A[ht*i+j]=(E[L*i+j]+2*E[ht*i+j]+E[C*i+j])*.25}ut=A}if(ft&&ft.ditch&&ft.ditchSide)for(let gt=0;gt<i*i;gt++)(ft.ditch[gt]||ft.ditchSide[gt])&&(A[gt]=et[gt])}y(n.data);for(let et=0;et<o;et++){const ft=et*T,ut=-(-di+et*w);for(let gt=0;gt<o;gt++){const ht=et*o+gt,L=o===i?A[et*i+gt]:ud(A,i,gt*T,ft);c[ht*3]=-di+gt*w,c[ht*3+1]=he(L,m,x),c[ht*3+2]=ut}}for(let et=0;et<o-1;et++)for(let ft=0;ft<o-1;ft++){const ut=et*o+ft,gt=ut+1,ht=ut+o,L=ht+1;g[v++]=ut,g[v++]=gt,g[v++]=ht,g[v++]=gt,g[v++]=L,g[v++]=ht}const M=[{edge:et=>et,n:[0,0,1]},{edge:et=>(o-1)*o+et,n:[0,0,-1]},{edge:et=>et*o,n:[-1,0,0]},{edge:et=>et*o+o-1,n:[1,0,0]}];let S=r;for(const et of M){const ft=S;for(let ut=0;ut<o;ut++){const gt=et.edge(ut),ht=c[gt*3],L=c[gt*3+1],C=c[gt*3+2];for(let j=0;j<2;j++){const ot=ft+ut*2+j;c[ot*3]=ht,c[ot*3+1]=j===0?L:jS,c[ot*3+2]=C,l[ot*3]=et.n[0],l[ot*3+1]=et.n[1],l[ot*3+2]=et.n[2],b[ot-r]=j===0?gt:-1}}for(let ut=0;ut<o-1;ut++){const gt=ft+ut*2,ht=gt+1,L=gt+2,C=gt+3;g[v++]=gt,g[v++]=ht,g[v++]=L,g[v++]=L,g[v++]=ht,g[v++]=C}S+=o*2}const R=new Se;R.setAttribute("position",new be(c,3)),R.setAttribute("normal",new be(l,3)),R.setAttribute("aMoisture",new be(f,1)),R.setAttribute("aHazard",new be(h,1)),R.setAttribute("aVeg",new be(u,1)),R.setAttribute("aOverlay",new be(p,1)),R.setAttribute("aDitch",new be(d,1)),R.setIndex(new be(g,1));const I=new Te(R,t);I.frustumCulled=!1;const F=new MS({opacity:.26,side:_n});F.polygonOffset=!0,F.polygonOffsetFactor=-1;const U=new Te(R,F);U.receiveShadow=!0,U.renderOrder=1,U.frustumCulled=!1,I.add(U);const k=new Float32Array(i*i*3),G=new Uint32Array(6*(i-1)*(i-1));let N=0;for(let et=0;et<i-1;et++)for(let ft=0;ft<i-1;ft++){const ut=et*i+ft,gt=ut+1,ht=ut+i,L=ht+1;G[N++]=ut,G[N++]=ht,G[N++]=gt,G[N++]=gt,G[N++]=ht,G[N++]=L}const O=new Se;O.setAttribute("position",new be(k,3)),O.setIndex(new be(G,1));const K=new mn({color:1778475,wireframe:!0,transparent:!0,opacity:.32,depthWrite:!1}),it=new Te(O,K);it.frustumCulled=!1,it.visible=!1,it.renderOrder=2,I.add(it);function J(){for(let et=0;et<i;et++)for(let ft=0;ft<i;ft++){const ut=et*i+ft,gt=ut*3;k[gt]=-di+ft*(2/(i-1)),k[gt+1]=he(A[ut],m,x),k[gt+2]=-(-di+et*(2/(i-1)))}O.attributes.position.needsUpdate=!0}function at(){for(let et=0;et<o;et++){const ft=et>0?et-1:0,ut=et<o-1?et+1:o-1;for(let gt=0;gt<o;gt++){const ht=gt>0?gt-1:0,L=gt<o-1?gt+1:o-1,C=et*o+gt,j=(c[(et*o+L)*3+1]-c[(et*o+ht)*3+1])/((L-ht)*w),ot=(c[(ut*o+gt)*3+1]-c[(ft*o+gt)*3+1])/((ut-ft)*w),dt=Math.hypot(j,1,ot)||1;l[C*3]=-j/dt,l[C*3+1]=1/dt,l[C*3+2]=ot/dt}}R.attributes.normal.needsUpdate=!0}function z(){for(let et=0;et<o;et++)if(o===i)for(let ft=0;ft<o;ft++)c[(et*o+ft)*3+1]=he(A[et*i+ft],m,x);else{const ft=et*T;for(let ut=0;ut<o;ut++){const gt=ud(A,i,ut*T,ft);c[(et*o+ut)*3+1]=he(gt,m,x)}}}function q(){for(let et=0;et<s;et++){const ft=b[et];ft>=0&&(c[(r+et)*3+1]=c[ft*3+1])}}function Z(et,ft,ut){ft!=null&&(x=ft),y(et,ut),z(),q(),R.attributes.position.needsUpdate=!0,at(),J()}function H(et,ft){if(o===i){ft.set(et.subarray?et.subarray(0,r):et);return}for(let ut=0;ut<o;ut++){const gt=ut*T,ht=Math.min(i-2,Math.floor(gt)),L=gt-ht,C=ht*i,j=C+i,ot=ut*o;for(let dt=0;dt<o;dt++){const lt=dt*T,Pt=Math.min(i-2,Math.floor(lt)),_t=lt-Pt,yt=et[C+Pt]+(et[C+Pt+1]-et[C+Pt])*_t,Gt=et[j+Pt]+(et[j+Pt+1]-et[j+Pt])*_t;ft[ot+dt]=yt+(Gt-yt)*L}}}function nt(et,ft,ut){Z(et,ft,ut)}function ct(et){const{moisture:ft,hazard:ut,veg:gt,overlay:ht,ditch:L}=et;ft&&H(ft,f),ut&&H(ut,h),gt&&H(gt,u),ht&&H(ht,p),L&&H(L,d);for(const C of["aMoisture","aHazard","aVeg","aOverlay","aDitch"])R.attributes[C].needsUpdate=!0}function vt(et){it.visible=!!et}function Ot(et){R.setDrawRange(0,et?1/0:_)}function xt(et,ft){const ut=Math.min(o-1,Math.round(et%i/T)),ht=(Math.min(o-1,Math.round((et/i|0)/T))*o+ut)*3;ft[0]=l[ht],ft[1]=l[ht+1],ft[2]=l[ht+2]}function Nt(et){const ft=Math.min(o-1,Math.round(et%i/T)),ut=Math.min(o-1,Math.round((et/i|0)/T));return c[(ut*o+ft)*3+1]}function B(et){const ft=Math.round((et.x+di)/(2*di)*(i-1)),ut=-et.z,gt=Math.round((ut+di)/(2*di)*(i-1)),ht=Math.max(0,Math.min(i-1,ft)),L=Math.max(0,Math.min(i-1,gt));return{k:L*i+ht,i:ht,j:L}}function Zt(){F.dispose(),O.dispose(),K.dispose(),R.dispose()}return Z(n.data,x),{mesh:I,geometry:R,N:i,R:o,datum:m,updateHeights:nt,updateAttributes:ct,setWireframe:vt,setSkirtVisible:Ot,normalAt:xt,heightAtCell:Nt,cellOfPoint:B,dispose:Zt}}const hd=.032,$S=4;let dd="",fl=null;function sa(n,t){const e=n.N,i=`${e}|${t.join(",")}`;if(i===dd&&fl)return fl;const o=t.map(l=>{const f=l%e,h=l/e|0,[u,p]=n.toWorld(f,h);return{x:u,y:p,i:f,j:h,k:l,vx:u,vy:p,vk:l}}),r=o.length,s=new Array(r).fill(-1);let a=0;for(let l=0;l<r;l++){if(s[l]>=0)continue;const f=[l];for(s[l]=a;f.length;){const h=f.pop();for(let u=0;u<r;u++)s[u]>=0||Math.hypot(o[h].i-o[u].i,o[h].j-o[u].j)<=$S&&(s[u]=a,f.push(u))}a++}const c=Array.from({length:a},()=>[]);for(let l=0;l<r;l++)c[s[l]].push(l);for(const l of c){if(l.length<2)continue;const f=Math.ceil(Math.sqrt(l.length)),h=Math.ceil(l.length/f);let u=0,p=0;for(const d of l)u+=o[d].x,p+=o[d].y;u/=l.length,p/=l.length,l.forEach((d,_)=>{const g=Math.floor(_/f),m=_%f,x=Math.max(-.97,Math.min(.97,u+(m-(f-1)/2)*hd)),b=Math.max(-.97,Math.min(.97,p+((h-1)/2-g)*hd)),v=Math.max(0,Math.min(e-1,Math.round((x+1)/2*(e-1)))),w=Math.max(0,Math.min(e-1,Math.round((b+1)/2*(e-1))));o[d].vx=x,o[d].vy=b,o[d].vk=w*e+v})}return dd=i,fl=o,o}const yc=180/Math.PI;let pl={grid:null,acc:null},fd={grid:null,data:null};function Sp(n,t,e){const i=n.N,o=t>0?t-1:0,r=t<i-1?t+1:i-1,s=e>0?e-1:0,a=e<i-1?e+1:i-1,c=e*i,l=(n.data[c+r]-n.data[c+o])/((r-o)*n.cellM),f=(n.data[a*i+t]-n.data[s*i+t])/((a-s)*n.cellM),h=Math.atan(Math.hypot(l,f))*yc;let u=Math.atan2(-l,-f)*yc;return u<0&&(u+=360),{slope:h,aspect:u}}const ml=[5,10,20,50,100,200];function ba(n){const t=n.max-n.min;for(const e of ml)if(t/e<=18)return e;return ml[ml.length-1]}function wp(n){return pl.grid!==n&&(pl={grid:n,acc:ha(n).acc}),pl.acc}function YS(n,t){return wp(n)[t]*n.cellM*n.cellM}function Ep(n,t,e){const i=Tr(n,t,e,96);let o=0;for(let c=1;c<i.n;c++){const l=i.dist[c]-i.dist[c-1],f=i.h[c]-i.h[c-1];o+=Math.hypot(l,f)}const r=Math.hypot(e[0]-t[0],e[1]-t[1])*(n.metersPerUnit||2e3),s=i.h[i.n-1]-i.h[0],a=r>0?Math.atan(s/r)*yc:0;return{horizontal:r,surface:Math.max(o,r),dz:s,slopeDeg:a,slopePct:r>0?s/r*100:0}}function KS(n,t,e){const i=n.workGrid||n.grid,o=i.N,r=e*o+t,{slope:s,aspect:a}=Sp(i,t,e),c=Hc(n),l=Cr(n.rain),f=n.soilZ;return{k:r,i:t,j:e,x:i.toWorld(t,e)[0],y:i.toWorld(t,e)[1],elev:i.data[r],slope:s,aspect:a,catchmentM2:YS(i,r),phiDeg:Ur(n.soil),cohesion:5+Zs(n.baseVeg),rootCohesion:Zs(n.baseVeg),fos:n.physics.fos[r],temp:c.temp[r],precip:c.precip[r],rain:n.rain,poreRatio:l,soilZ:f,waterDepthM:Math.max(0,f*(1-l))}}function ZS(n){const t=n.workGrid||n.grid,e=t.N,i=e*e;let o=0,r=0;for(let c=0;c<i;c++){const l=n.physics.fos[c];l<1?o++:l<ef&&r++}const s=t.cellM*t.cellM*i,a={fos:{slidePct:o*t.cellM*t.cellM/s*100,warnPct:r*t.cellM*t.cellM/s*100,meanFos:n.physics.meanFos,poreRatio:Cr(n.rain),rootMin:0,rootMax:Zs(n.baseVeg)},debris:{applicable:!!n.scenario.debris},houses:n.houses.map((c,l)=>({n:l+1,i:c.i,j:c.j,relocated:!!c.relocated,damaged:!!c.damaged,cause:c.damageCause||"none",metric:c.damageMetric||0,deposit:c.deposit||0,minFos:Number.isFinite(c.minFos)?c.minFos:n.physics.fos[c.k]}))};if(n.scenario.debris){const c=Dc(t),l=ma(t),f=No(n,c,n.rain),h=pf(n,c,An.sourceThreshold,An.rainMax),u=Lc(l,{rain:n.rain,dM:.05,C:.5,W:31.25,sourceOK:f>=An.sourceThreshold,sourceRain:h});let p=0,d=Tl(.05),_=0;for(let g=0;g<i;g++){if(!l.channel[g]||!(l.S[g]>0))continue;const m=Rr(n.rain,l.A[g],.5),x=Al(m,l.S[g],31.25),b=rf(x,l.S[g]);m>_&&(_=m),b>p&&(p=b,d=Tl(.05))}a.debris={applicable:!0,sourceAmount:f,sourceThreshold:An.sourceThreshold,rainNow:n.rain,rainCrit:Number.isFinite(h)?h:null,tau:p,tauC:d,peakQ:_,startCount:u.counts.start,channelCount:u.counts.channel,status:u.counts.start>0?"start":"idle"}}return a}function JS(n){const t=n.workGrid||n.grid,e=Hc(n);return{...X0(t,e),summitTemp:j0(t,n.weather.t0),t0:n.weather.t0,windDirDeg:n.weather.windDirDeg,windSpeed:n.weather.windSpeed}}function Ap(n){const t=fd;if(t.grid===n.grid&&t.landformId===n.landformId&&t.seed===n.seed)return t.data;let e=[];try{e=t0(n.landformId,n.grid,n.built)||[]}catch{e=[]}return fd={grid:n.grid,landformId:n.landformId,seed:n.seed,data:e},e}function QS(n,t){let e=null,i="",o=0,r=-1,s=-1,a=-1,c="",l=null,f="";const h={dune:.12,volcano:.34,alpine:.62,karst:.86,coast:.7,plain:1,terrace:1},u={dune:.12,volcano:.4,alpine:.62,coast:.85,karst:.8,plain:.95,terrace:.9};function p(b,v){const w=b.grid.N,T=w*w,A=`${b.version}|${b.baseVeg}|${b.rain}|${b.soil}|${w}|${b.landformId}`;if(A===f)return;f=A;const E=b.grid,y=E.max-E.min||1,M=h[b.landformId]==null?.7:h[b.landformId],S=u[b.landformId]==null?.75:u[b.landformId],R=new Float32Array(T),I=new Float32Array(T),F=new Float32Array(T),U=new Float32Array(T),k=Math.max(0,Math.min(1,b.rain/100));for(let G=0;G<w;G++)for(let N=0;N<w;N++){const O=G*w+N,K=(E.data[O]-E.min)/y,it=E.slopeDeg(N,G);R[O]=Math.max(0,Math.min(1,S*(.35+.35*(1-K)+.3*k)));const J=b.physics.fos[O]||0;I[O]=Math.max(0,Math.min(1,(1.5-J)/.8)),F[O]=Math.max(0,Math.min(1,b.baseVeg*M*(1-Math.min(.85,it/55))+(b.int.treeCenter[O]?.45:0))),U[O]=b.int.ditch[O]?1:0}v.updateAttributes({moisture:R,hazard:I,veg:F,ditch:U})}function d(){e&&(n.remove(e.mesh),e.dispose(),e=null)}function _(b,v){const w=b.grid.N,T=w*w,A=WS(t,w);(!l||l.length!==T*4)&&(l=new Uint8Array(T*4));const E=b.grid,y=v===6||v===7?Hc(b):null;let M=0,S=1,R=0,I=1;if(y){M=1/0,S=-1/0,R=1/0,I=-1/0;for(let N=0;N<T;N++){const O=y.temp[N],K=y.precip[N];O<M&&(M=O),O>S&&(S=O),K<R&&(R=K),K>I&&(I=K)}S-M<1e-6&&(S=M+1),I-R<1e-6&&(I=R+1)}const F=v===4?wp(E):null;let U=1;if(F)for(let N=0;N<T;N++)F[N]>U&&(U=F[N]);const k=Math.log1p(U),G=E.max-E.min||1;for(let N=0;N<w;N++)for(let O=0;O<w;O++){const K=N*w+O;let it=0;v===1?it=Math.min(1,(b.physics.fos[K]||0)/3):v===2?it=Math.min(1,E.slopeDeg(O,N)/60):v===3?it=Sp(E,O,N).aspect/360:v===4?it=k>0?Math.log1p(F[K])/k:0:v===5?it=(E.data[K]-E.min)/G:v===6?it=(y.temp[K]-M)/(S-M):v===7&&(it=(y.precip[K]-R)/(I-R));const J=K*4;l[J]=Math.max(0,Math.min(255,Math.round(it*255))),l[J+1]=l[J],l[J+2]=l[J],l[J+3]=255}A.image.data.length!==l.length&&(A.image.data=new Uint8Array(l.length)),A.image.data.set(l),A.needsUpdate=!0,o=w}function g(b,v,w,T){const A=`${b.grid.N}|${b.landformId}|${b.seed}|${b.duneKind}|${b.forbidSidePeak}`;let E=!1;A!==i&&(d(),e=qS(b.grid,t,b.ve),n.add(e.mesh),i=A,r=-1,s=-1,f="",E=!0);const y=b.version!==r||b.ve!==a;e.updateHeights(b.grid.data,b.ve,b.int),p(b,e);const M=v.viewMode|0,S=`${b.weather.t0}|${b.rain}|${b.weather.windDirDeg}`;(M!==s||y||S!==c&&(M===6||M===7))&&(_(b,M),s=M,c=S),r=b.version,a=b.ve;const R=t.uniforms;R.uLayer.value=M,R.uStorm.value=b.running?1:b.done?.35:0,R.uTime.value=T,R.uColorblind.value=v.colorblind?1:0,R.uContour.value=v.showContours?1:0,R.uContourSpacing.value=ba(b.grid)*2.5/2e3*b.ve,e.setWireframe(v.wireMode===1||v.wireMode===2),e.setSkirtVisible(v.showBase!==!1);const I=v.wireMode===2;return t.transparent!==I&&(t.transparent=I,t.depthWrite=!I,t.needsUpdate=!0),R.uOpacity.value=I?.34:1,{rebuilt:E,terrain:e}}function m(){return e}function x(){d()}return{update:g,getTerrain:m,dispose:x,overlayN:()=>o}}function t1(n,t,e=2.4){if(!t)return null;const i=n.grid.N,o=sa(n.grid,n.houses.map(l=>l.k));let r=-1,s=e;for(let l=0;l<n.houses.length;l++){const f=n.houses[l],h=o[l],u=h.vk%i,p=h.vk/i|0,d=Math.min(Math.hypot(f.i-t.i,f.j-t.j),Math.hypot(u-t.i,p-t.j));d<s&&(s=d,r=l)}if(r<0)return null;const a=n.houses[r],c=o[r];return{n:r+1,deposit:a.deposit||0,damaged:!!a.damaged,relocated:!!a.relocated,cause:a.damageCause||"none",metric:a.damageMetric||0,x:c.vx,y:c.vy}}const Ss=28,dr=420,fr=280,ws=220,e1=new St("#b23a2a"),n1=new St("#3b2a25"),i1=new St("#2f6b2c"),o1=new St("#4f8a36"),r1=new St("#6d9a3f");function qe(n,t,e){const i=new vp(n,t,e);return i.count=0,i.frustumCulled=!1,i}function pd(n){const t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)}function s1(n){const t=new nn;n.add(t);const e=new De,i=new jn({color:"#f0eadc",roughness:.92}),o=new jn({color:"#ffffff",roughness:.78}),r=new jn({color:"#8d8579",roughness:.95}),s=new mn({color:"#5b7c99",transparent:!0,opacity:.3,depthWrite:!1}),a=new jn({color:"#ffffff",roughness:.88}),c=new jn({color:"#5a4632",roughness:.95}),l=new jn({color:"#cfc9bc",roughness:.9}),f=new jn({color:"#3f7fb5",roughness:.25,metalness:.1}),h=new jn({color:"#b79c74",roughness:.92}),u=new jn({color:"#9a835f",roughness:.9}),p=new We(.072,.044,.056);p.translate(0,.022,0);const d=new We(.088,.036,.07);d.translate(0,.062,0);const _=new We(.078,.062,.062);_.translate(0,-.016,0);const g=new We(.078,.072,.062);g.translate(0,.036,0);const m=qe(p,i,Ss),x=qe(d,o,Ss),b=qe(_,r,Ss),v=qe(g,s,Ss);t.add(m,x,b,v);const w=new Qi(.008,.012,.05,6);w.translate(0,.025,0);const T=new Bo(.05,.085,8);T.translate(0,.085,0);const A=new Bo(.038,.07,8);A.translate(0,.132,0);const E=new Bo(.026,.056,8);E.translate(0,.172,0);const y=qe(w,c,dr),M=qe(T,a,dr),S=qe(A,a,dr),R=qe(E,a,dr);t.add(y,M,S,R);const I=new We(.046,.01,.052);I.translate(0,.005,0);const F=new We(.046,.02,.008);F.translate(0,.016,.022);const U=new We(.046,.02,.008);U.translate(0,.016,-.022);const k=new We(.03,.004,.052);k.translate(0,.012,0);const G=qe(I,l,fr),N=qe(F,l,fr),O=qe(U,l,fr),K=qe(k,f,fr);t.add(G,N,O,K);const it=new We(.058,.038,.026);it.translate(0,.019,0);const J=new We(.064,.008,.032);J.translate(0,.042,0);const at=new We(.018,.032,.04);at.translate(0,.016,.026);const z=qe(it,h,ws),q=qe(J,u,ws),Z=qe(at,h,ws);t.add(z,q,Z);const H=new nn;t.add(H);let nt="",ct="";function vt(B,Zt,et){const ft=B.N,ut=Zt>0?Zt-1:Zt,gt=Zt<ft-1?Zt+1:Zt,ht=et>0?et-1:et,L=et<ft-1?et+1:et,C=B.data[et*ft+gt]-B.data[et*ft+ut],j=B.data[L*ft+Zt]-B.data[ht*ft+Zt];return Math.atan2(-C,j)}function Ot(B,Zt,et,ft,ut){const gt=[];B.houses.forEach((L,C)=>{L.relocated&&gt.push(C)});const ht=gt.map(L=>`${ut[L].vk}>${ft[L].vk}`).join(";");if(ht!==nt){for(nt=ht;H.children.length;){const L=H.children.pop();L.geometry.dispose(),L.material.dispose()}for(const L of gt){const C=ut[L].vx,j=ut[L].vy,ot=Zt(ut[L].vk)+.06,dt=Zt(ft[L].vk)+.06,lt=[];for(let yt=0;yt<=18;yt++){const Gt=yt/18,rt=C+(ft[L].vx-C)*Gt,bt=j+(ft[L].vy-j)*Gt,It=Math.sin(Math.PI*Gt)*.3,Ut=ot+(dt-ot)*Gt+It;lt.push(new X(rt,Ut,-bt))}const Pt=new Se().setFromPoints(lt),_t=new wr(Pt,new Ji({color:"#1d64d8",transparent:!0,opacity:.9}));H.add(_t)}}}function xt(B,Zt,et,ft){const ut=B.houses.map(rt=>(rt.damaged?1:0)+(rt.relocated?2:0)).join(""),gt=`${B.version}|${B.ve}|${B.grid.N}|${ut}|${Zt.showBase}`;if(gt===ct)return;ct=gt;const ht=B.grid,L=ht.N,C=rt=>ft?ft.heightAtCell(rt):he(ht.data[rt],B.datum,B.ve),j=rt=>{const bt=rt%L,It=rt/L|0;let Ut=C(rt);for(let wt=-2;wt<=2;wt++){const qt=Math.max(0,Math.min(L-1,It+wt));for(let Wt=-2;Wt<=2;Wt++){const se=Math.max(0,Math.min(L-1,bt+Wt)),W=C(qt*L+se);W>Ut&&(Ut=W)}}return Ut};let ot=0,dt=0;const lt=sa(ht,B.houses.map(rt=>rt.k)),Pt=sa(ht,B.houses.map(rt=>rt.relocated?rt.origJ*L+rt.origI:rt.k));for(const rt of B.houses){const bt=lt[ot],It=j(bt.vk);if(e.position.set(bt.vx,It,-bt.vy),e.rotation.set(0,rt.id%7*.12-.36,0),e.scale.set(1,1,1),e.updateMatrix(),m.setMatrixAt(ot,e.matrix),b.setMatrixAt(ot,e.matrix),rt.damaged&&(e.position.set(bt.vx+.006,It+.004,-bt.vy+.004),e.rotation.set(.16,e.rotation.y,.22),e.updateMatrix()),x.setMatrixAt(ot,e.matrix),x.setColorAt(ot,rt.damaged?n1:e1),ot++,rt.relocated){const Ut=Pt[ot-1],wt=j(Ut.vk);e.position.set(Ut.vx,wt,-Ut.vy),e.rotation.set(0,0,0),e.scale.set(1,1,1),e.updateMatrix(),v.setMatrixAt(dt++,e.matrix)}}m.count=ot,x.count=ot,b.count=ot,v.count=dt,m.instanceMatrix.needsUpdate=!0,x.instanceMatrix.needsUpdate=!0,b.instanceMatrix.needsUpdate=!0,v.instanceMatrix.needsUpdate=!0,x.instanceColor&&(x.instanceColor.needsUpdate=!0);let _t=0;for(let rt=0;rt<B.int.treeCenter.length&&_t<dr;rt++){if(!B.int.treeCenter[rt])continue;const bt=rt%L,It=rt/L|0,[Ut,wt]=ht.toWorld(bt,It),qt=pd(rt),Wt=pd(rt+77),se=.82+qt*.42;e.position.set(Ut+(qt-.5)*.03,C(rt),-wt+(Wt-.5)*.03),e.rotation.set(0,qt*6.28,0),e.scale.set(se,se,se),e.updateMatrix(),y.setMatrixAt(_t,e.matrix),M.setMatrixAt(_t,e.matrix),S.setMatrixAt(_t,e.matrix),R.setMatrixAt(_t,e.matrix);const W=qt<.34?i1:qt<.68?o1:r1;M.setColorAt(_t,W),S.setColorAt(_t,W),R.setColorAt(_t,W),_t++}y.count=_t,M.count=_t,S.count=_t,R.count=_t,y.instanceMatrix.needsUpdate=!0,M.instanceMatrix.needsUpdate=!0,S.instanceMatrix.needsUpdate=!0,R.instanceMatrix.needsUpdate=!0,M.instanceColor&&(M.instanceColor.needsUpdate=!0),S.instanceColor&&(S.instanceColor.needsUpdate=!0),R.instanceColor&&(R.instanceColor.needsUpdate=!0);let yt=0;for(let rt=0;rt<B.int.ditch.length&&yt<fr;rt++){if(!B.int.ditch[rt])continue;const bt=rt%L,It=rt/L|0,[Ut,wt]=ht.toWorld(bt,It);e.position.set(Ut,C(rt),-wt),e.rotation.set(0,vt(ht,bt,It),0),e.scale.set(1,1,1),e.updateMatrix(),G.setMatrixAt(yt,e.matrix),N.setMatrixAt(yt,e.matrix),O.setMatrixAt(yt,e.matrix),K.setMatrixAt(yt,e.matrix),yt++}G.count=yt,N.count=yt,O.count=yt,K.count=yt,G.instanceMatrix.needsUpdate=!0,N.instanceMatrix.needsUpdate=!0,O.instanceMatrix.needsUpdate=!0,K.instanceMatrix.needsUpdate=!0;let Gt=0;for(let rt=0;rt<B.int.wall.length&&Gt<ws;rt++){if(!B.int.wall[rt])continue;const bt=rt%L,It=rt/L|0,[Ut,wt]=ht.toWorld(bt,It);e.position.set(Ut,C(rt),-wt),e.rotation.set(0,vt(ht,bt,It),0),e.updateMatrix(),z.setMatrixAt(Gt,e.matrix),q.setMatrixAt(Gt,e.matrix),Z.setMatrixAt(Gt,e.matrix),Gt++}z.count=Gt,q.count=Gt,Z.count=Gt,z.instanceMatrix.needsUpdate=!0,q.instanceMatrix.needsUpdate=!0,Z.instanceMatrix.needsUpdate=!0,Ot(B,C,ht,lt,Pt)}function Nt(){n.remove(t);for(const B of[m,x,b,v,y,M,S,R,G,N,O,K,z,q,Z])B.geometry.dispose()}return{update:xt,dispose:Nt,group:t}}function Es(n,t,e=1){const i=new Se;return i.setAttribute("position",new we(n,3)),new Mp(i,new Ji({color:t,transparent:e<1,opacity:e}))}function a1(n){const t=new nn;n.add(t);const e=new nn,i=new nn,o=new nn,r=new nn,s=new nn;t.add(e,i,o,r,s);const a=new mn({color:"#d93829"}),c=new mn({color:"#1d64d8"}),l=new Qi(.006,.006,.2,8),f=new $o(.016,10,8),h=new Qi(.026,.026,.005,14);function u(N){const O=new nn,K=new Te(l,N);K.position.y=.1;const it=new Te(f,N);it.position.y=.2;const J=new Te(h,N);return J.position.y=.003,O.add(K,it,J),O}const p=u(a),d=u(c);t.add(p,d);const _=new wr(new Se,new Ji({vertexColors:!0}));t.add(_);const g=new wr(new Se,new Ji({color:"#e6a100"})),m=u(new mn({color:"#e6a100"})),x=u(new mn({color:"#e6a100"}));m.scale.setScalar(.7),x.scale.setScalar(.7),t.add(g,m,x);const b=u(new mn({color:"#7a2fa0"}));t.add(b);let v=null,w=-1,T=-1,A="";function E(N){for(;N.children.length;){const O=N.children.pop();O.geometry&&O.geometry.dispose(),O.material&&O.material.dispose&&O.material.dispose()}}function y(N){const O=N.grid,K=ba(O),it=[],J=[],at=[];for(let H=Math.ceil((O.min+1e-6)/K);H<=Math.floor((O.max-1e-6)/K);H++){const nt=H*K,ct=Rc(O,nt);if(!ct.length)continue;const vt=he(nt,N.datum,N.ve)+.004,Ot=H%5===0?J:it;for(let xt=0;xt<ct.length;xt+=4)Ot.push(ct[xt],vt,-ct[xt+1],ct[xt+2],vt,-ct[xt+3]);H%5===0&&at.push({level:nt,y:vt,segs:ct})}E(e),it.length&&e.add(Es(it,"#6b4a2e",.55)),J.length&&e.add(Es(J,"#3f2a18",.88)),E(i);const z=[],q=.02,Z=.022;for(const H of at)for(let nt=0;nt<H.segs.length;nt+=16){const ct=(H.segs[nt]+H.segs[nt+2])/2,vt=(H.segs[nt+1]+H.segs[nt+3])/2,Ot=(O.sample(ct+q,vt)-O.sample(ct-q,vt))/(2*q),xt=(O.sample(ct,vt+q)-O.sample(ct,vt-q))/(2*q),Nt=Math.hypot(Ot,xt);if(Nt<1e-6)continue;const B=-Ot/Nt,Zt=-xt/Nt;if(z.push(ct,H.y,-vt,ct+B*Z,H.y,-(vt+Zt*Z)),z.length>3600)break}z.length&&i.add(Es(z,"#5c3b22",.8))}function M(N){E(o);const O=N.grid,K=O.N,it=O.cellM||2e3/(K-1),J=N.built.kmStepM||1e3,at=Math.max(1,Math.round(J/it)),z=[],q=.003;for(let Z=0;Z<K;Z+=at)for(let H=0;H<K-1;H++){const nt=H*K+Z,ct=(H+1)*K+Z,[vt,Ot]=O.toWorld(Z,H),[xt,Nt]=O.toWorld(Z,H+1);z.push(vt,he(O.data[nt],N.datum,N.ve)+q,-Ot,xt,he(O.data[ct],N.datum,N.ve)+q,-Nt)}for(let Z=0;Z<K;Z+=at)for(let H=0;H<K-1;H++){const nt=Z*K+H,ct=Z*K+H+1,[vt,Ot]=O.toWorld(H,Z),[xt,Nt]=O.toWorld(H+1,Z);z.push(vt,he(O.data[nt],N.datum,N.ve)+q,-Ot,xt,he(O.data[ct],N.datum,N.ve)+q,-Nt)}z.length&&o.add(Es(z,"#2a3a46",.32))}function S(N,O){E(r);const K=N.grid,it=(N.weather.windDirDeg||0)*Math.PI/180,J=Math.sin(it),at=Math.cos(it),z=.13,q=new Bo(.016,.045,6),Z=new mn({color:"#2e6f9e"});for(let H=0;H<4;H++)for(let nt=0;nt<4;nt++){const ct=-.72+H*.48,vt=-.72+nt*.48,Ot=K.sample(ct,vt),xt=he(Ot,N.datum,N.ve)+.07,Nt=new Se;Nt.setAttribute("position",new we([ct-J*z,xt,-(vt-at*z),ct+J*z*.7,xt,-(vt+at*z*.7)],3)),r.add(new wr(Nt,new Ji({color:"#2e6f9e",transparent:!0,opacity:.85})));const B=new Te(q,Z);B.position.set(ct+J*z*.8,xt,-(vt+at*z*.8)),B.rotation.set(Math.PI/2,0,0),B.lookAt(ct+J*(z+.3),xt,-(vt+at*(z+.3))),r.add(B)}}function R(N){E(s);const O=N.grid,K=Ap(N)||[],it=new Qi(.004,.004,.09,6),J=new $o(.012,8,6),at=new mn({color:"#d97a1e"});for(const z of K){const q=z.x!=null?[z.x,z.y]:z.point||z.xy||[0,0],Z=he(O.sample(q[0],q[1]),N.datum,N.ve),H=new Te(it,at);H.position.set(q[0],Z+.045,-q[1]);const nt=new Te(J,at);nt.position.set(q[0],Z+.095,-q[1]),s.add(H,nt)}}function I(N,O,K){const it=K.grid,J=he(it.sample(O[0],O[1]),K.datum,K.ve);N.position.set(O[0],J,-O[1])}function F(N,O,K){const it=N.grid,J=Tr(it,O,K,64),at=new Float32Array(J.n*3),z=new Float32Array(J.n*3),q=new St("#d93829"),Z=new St("#1d64d8"),H=new St;for(let ct=0;ct<J.n;ct++){const[vt,Ot]=it.toWorld(J.i[ct],J.j[ct]);at[ct*3]=vt,at[ct*3+1]=he(J.h[ct],N.datum,N.ve)+.007,at[ct*3+2]=-Ot,H.copy(q).lerp(Z,ct/(J.n-1)),z[ct*3]=H.r,z[ct*3+1]=H.g,z[ct*3+2]=H.b}const nt=new Se;nt.setAttribute("position",new we(at,3)),nt.setAttribute("color",new we(z,3)),_.geometry.dispose(),_.geometry=nt}function U(N,O){const K=O.measureMode&&O.measureA&&O.measureB;if(g.visible=!!K,m.visible=!!(O.measureMode&&O.measureA),x.visible=!!K,!O.measureMode||!O.measureA||(I(m,O.measureA,N),!K))return;I(x,O.measureB,N);const it=N.grid,J=new Se;J.setAttribute("position",new we([O.measureA[0],he(it.sample(O.measureA[0],O.measureA[1]),N.datum,N.ve)+.03,-O.measureA[1],O.measureB[0],he(it.sample(O.measureB[0],O.measureB[1]),N.datum,N.ve)+.03,-O.measureB[1]],3)),g.geometry.dispose(),g.geometry=J}function k(N,O,K,it,J){const at=`${N.landformId}|${N.seed}|${N.ve}|${N.datum}|${O.viewMode}|${O.showWind}|${O.showParts}|${N.weather.windDirDeg}`;if(v!==N.grid||w!==N.ve||T!==N.datum?(v=N.grid,w=N.ve,T=N.datum,y(N),M(N),R(N),O.showWind&&S(N),A=at):at!==A&&(O.showWind&&S(N),A=at),e.visible=!!O.showContours,i.visible=!!(O.showContours&&O.showHachure&&O.contourOpt.hachure),o.visible=O.showKmGrid!==!1,r.visible=!!O.showWind,s.visible=!!O.showParts,I(p,O.profile.a,N),I(d,O.profile.b,N),F(N,O.profile.a,O.profile.b),U(N,O),O.borehole){const q=N.grid,[Z,H]=q.toWorld(O.borehole.i,O.borehole.j);b.visible=!0,b.position.set(Z,he(q.data[O.borehole.j*q.N+O.borehole.i],N.datum,N.ve),-H)}else b.visible=!1}function G(){n.remove(t),E(e),E(i),E(o),E(r),E(s),_.geometry.dispose(),g.geometry.dispose()}return{update:k,dispose:G}}const zi=1800,gl=8,As=7,pr=180,l1=1.6,c1=.018,u1=.095,h1=.012;function d1(){const n=new nn;let t=1234567;const e=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new Float32Array(zi*6),o=new Float32Array(zi),r=new Float32Array(zi),s=new Float32Array(zi),a=new Float32Array(zi);for(let S=0;S<zi;S++)o[S]=(e()*2-1)*1.08,r[S]=e()*1.8+.05,s[S]=(e()*2-1)*1.08,a[S]=.7+e()*.8;const c=new Se;c.setAttribute("position",new be(i,3));const l=new Ji({color:12180984,transparent:!0,opacity:.42,depthWrite:!1}),f=new Mp(c,l);f.frustumCulled=!1,f.visible=!1,n.add(f);const h=new $o(.036,10,8),u=new xS({color:6043682}),p=new vp(h,u,gl*As);p.instanceMatrix.setUsage(tv),p.count=0,p.frustumCulled=!1,n.add(p);const d=new Float32Array(pr*3),_=new Float32Array(pr*3),g=new Float32Array(pr),m=new Se;m.setAttribute("position",new be(d,3));const x=new xp({color:7030058,size:.018,transparent:!0,opacity:.85,depthWrite:!1}),b=new vS(m,x);b.frustumCulled=!1,b.visible=!1,n.add(b);const v=new De;let w=0;function T(S,R){const I=!!S.running;if(f.visible=I,!I)return;const F=Math.max(0,Math.min(1,S.rain/100)),U=Math.floor(zi*(.25+.75*F)),k=2.4+1.8*F;for(let G=0;G<U;G++){let N=r[G]-k*a[G]*R;N<.02&&(N=1.8+a[G]*.3),r[G]=N;const O=G*6;i[O]=o[G],i[O+1]=N,i[O+2]=s[G],i[O+3]=o[G]+c1,i[O+4]=N+u1,i[O+5]=s[G]+h1}c.setDrawRange(0,U*2),c.attributes.position.needsUpdate=!0}function A(S,R,I){let F=0;if(S.flow&&S.flow.paths){const U=S.grid.N,k=S.flow.h,G=S.datum!=null?S.datum:S.grid.min,N=S.ve||1;for(const O of S.flow.paths){if(F>=gl*As)break;const K=Math.min(O.cells.length-1,Math.floor(O.front)),it=Math.max(0,K-(As-1));for(let J=it;J<=K&&!(F>=gl*As);J++){const at=O.cells[J],z=at%U,q=at/U|0,[Z,H]=S.grid.toWorld(z,q),nt=O.cells[Math.max(0,J-1)],ct=nt%U,vt=nt/U|0,[Ot,xt]=S.grid.toWorld(ct,vt),Nt=Z-Ot,B=-(H-xt),Zt=Math.abs(Nt)+Math.abs(B)>1e-6?Math.atan2(Nt,B):0,ft=J===K?1+Math.sin(R*9+J)*.12:1,ut=he(k[at],G,N);v.position.set(Z,(I?Math.max(ut,I.heightAtCell(at)):ut)+.012,-H),v.rotation.set(0,Zt,0),v.scale.set(1.25*ft,.28*ft,1.55*ft),v.updateMatrix(),p.setMatrixAt(F,v.matrix),F++}}}p.count=F,p.instanceMatrix.needsUpdate=!0}function E(S,R,I){let F=0;for(let U=0;U<pr;U++){if(g[U]<=0)continue;g[U]-=R;const k=U*3;_[k+1]-=l1*R,d[k]+=_[k]*R,d[k+1]+=_[k+1]*R,d[k+2]+=_[k+2]*R,g[U]>0&&F++}if(S.running&&S.flow&&S.flow.paths){const U=S.grid.N,k=S.datum!=null?S.datum:S.grid.min,G=S.ve||1;for(const N of S.flow.paths){const O=Math.min(N.cells.length-1,Math.floor(N.front)),K=N.cells[O],it=K%U,J=K/U|0,[at,z]=S.grid.toWorld(it,J),q=he(S.flow.h[K],k,G),Z=(I?Math.max(q,I.heightAtCell(K)):q)+.03;for(let H=0;H<3;H++){const nt=w;w=(w+1)%pr;const ct=nt*3;d[ct]=at,d[ct+1]=Z,d[ct+2]=-z,_[ct]=(e()-.5)*.36,_[ct+1]=.22+e()*.22,_[ct+2]=(e()-.5)*.36,g[nt]=.45,F++}}}b.visible=F>0,m.attributes.position.needsUpdate=!0}function y(S,R,I,F,U){T(S,I),A(S,F||0,U),E(S,I,U)}function M(){c.dispose(),l.dispose(),h.dispose(),u.dispose(),p.dispose(),m.dispose(),x.dispose()}return{group:n,update:y,dispose:M}}const md={forest:new St(6542449),ditch:new St(6011135),wall:new St(14278114),evacuate:new St(16757575),raise:new St(16762967),lower:new St(8031912),smooth:new St(12174543),trench:new St(10185539)},gd={safe:new St(3054935),warn:new St(14722346),danger:new St(14235689)},f1=2;function p1(){const n=new hu(.84,1,44),t=new mn({color:16777215,transparent:!0,opacity:.8,side:_n,depthWrite:!1}),e=new Te(n,t);e.rotation.x=-Math.PI/2,e.visible=!1,e.renderOrder=5;function i(c,l,f){const h=c.grid.N;return l==="evacuate"?2.2:l==="forest"?Math.max(1,df(h)):l==="ditch"?1.6:Nc(l)?cf(h,f??1):1.1}function o(c,l,f,h,u,p,d){const _=c.grid.N,g=f*_+l,[m,x]=c.grid.toWorld(l,f),b=p?p.heightAtCell(g):.02,v=1+Math.sin((d||0)*5)*.06,w=h*f1/Math.max(1,_-1)*v;e.position.set(m,b+.012,-x),e.scale.set(Math.max(.01,w),Math.max(.01,w),1),t.color.copy(u),t.opacity=.78,e.visible=!0}function r(c,l,f,h,u,p,d){if(!c||l==null||l<0||!md[f]){e.visible=!1;return}const _=c.grid.N,g=l%_,m=l/_|0,x=md[f];f==="forest"&&c.budget<ti.forest.cost&&x.set(9147548),o(c,g,m,i(c,f,p),x,d,h)}function s(c,l,f,h){if(!c||!l){e.visible=!1;return}o(c,l.i,l.j,2.2,gd[l.level]||gd.warn,h,f)}function a(){e.visible=!1}return{mesh:e,setCell:r,setSite:s,hide:a}}const m1=`
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,g1=`
uniform float uStorm;
uniform vec3 uSunDir;
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uTop;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 col = mix(uLow, uMid, smoothstep(0.0, 0.5, h));
  col = mix(col, uTop, smoothstep(0.5, 1.0, h));
  float glow = pow(max(dot(d, uSunDir), 0.0), 14.0) * (1.0 - uStorm) * 0.2;
  col += vec3(1.0, 0.88, 0.7) * glow;
  col = mix(col, col * 0.62 + vec3(0.05, 0.06, 0.08), uStorm * 0.65);
  gl_FragColor = vec4(col, 1.0);
}`,_d={atlas:{fog:new St("#dfe8ee"),stormFog:new St("#9aa6ae"),density:.065,stormDensity:.12,hemiSky:new St("#ffffff"),hemiGround:new St("#b8ae98"),hemiInt:.9,sun:new St("#fff2d8"),sunInt:1.55,low:[.88,.91,.92],mid:[.8,.86,.89],top:[.62,.74,.84]},night:{fog:new St("#1b2634"),stormFog:new St("#0e141c"),density:.07,stormDensity:.13,hemiSky:new St("#8fa6c4"),hemiGround:new St("#2a3039"),hemiInt:.55,sun:new St("#cfe0ff"),sunInt:.95,low:[.12,.17,.24],mid:[.07,.11,.18],top:[.03,.05,.1]},projector:{fog:new St("#f4f4f1"),stormFog:new St("#c9cdd0"),density:.02,stormDensity:.06,hemiSky:new St("#ffffff"),hemiGround:new St("#d8d6d0"),hemiInt:1.15,sun:new St("#ffffff"),sunInt:1.9,low:[.97,.97,.96],mid:[.95,.96,.96],top:[.86,.9,.93]}};function _1(n,t){const e=new Fn({uniforms:{uStorm:{value:0},uSunDir:{value:new X(.4,.8,.3)},uLow:{value:new X(.88,.91,.92)},uMid:{value:new X(.8,.86,.89)},uTop:{value:new X(.62,.74,.84)}},vertexShader:m1,fragmentShader:g1,side:Ke,depthWrite:!1}),i=new Te(new $o(40,24,16),e);i.frustumCulled=!1,n.add(i),n.fog=new uu("#dfe8ee",.065);const o=new St("#dfe8ee"),r=new St("#dfe8ee"),s=new X(.88,.91,.92),a=new X(.8,.86,.89),c=new X(.62,.74,.84),l=new X(.4,.8,.3),f=new St;let h=0,u=.065;function p(_,g,m,x,b){const v=_d[g.theme]||_d.atlas,w=1-Math.exp(-Math.max(.001,_)*5),T=m&&m.running?1:m&&m.done?.35:0;h+=(T-h)*w,r.copy(v.fog).lerp(v.stormFog,h),o.lerp(r,w),n.fog.color.copy(o);const A=v.density+(v.stormDensity-v.density)*h;u+=(A-u)*w,n.fog.density=u,s.set(v.low[0],v.low[1],v.low[2]),a.set(v.mid[0],v.mid[1],v.mid[2]),c.set(v.top[0],v.top[1],v.top[2]),e.uniforms.uLow.value.lerp(s,w),e.uniforms.uMid.value.lerp(a,w),e.uniforms.uTop.value.lerp(c,w),e.uniforms.uStorm.value=h;const y=((g.sunHour==null?12:g.sunHour)-6)/12*Math.PI;return l.set(Math.cos(y)*.85,Math.max(.18,Math.sin(y)),.42).normalize(),e.uniforms.uSunDir.value.copy(l),x&&(x.color.lerp(v.hemiSky,w),x.groundColor.lerp(v.hemiGround,w),x.intensity+=(v.hemiInt*(1-h*.25)-x.intensity)*w),b&&(b.color.lerp(v.sun,w),b.intensity+=(v.sunInt*(1-h*.45)-b.intensity)*w,b.position.copy(l).multiplyScalar(6)),t&&(f.copy(o),t.setClearColor(f,1)),l}function d(){n.remove(i),i.geometry.dispose(),e.dispose()}return{update:p,dispose:d,sunDir:l}}const vd={persp:{pos:[2.7,2.5,3.1],target:[0,.25,0]},top:{pos:[0,4.3,.02],target:[0,0,0]},low:{pos:[3,.85,1.5],target:[0,.3,0]}};function v1(n){return n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2}function M1(n,t){let e=null;function i(c,l,f){if(c==="persp"&&l&&l.houses.length){let u=0,p=0;for(const b of l.houses)u+=b.x,p+=b.y;const d=u/l.houses.length,_=p/l.houses.length,g=-_,m=he(l.grid.sample(d,_),l.datum,l.ve),x=Math.min(1.3,Math.max(.1,m*.85));return{pos:new X(d*2.2-.9,x+2.9,g*2.2+3),target:new X(d*.28,x,g*.22)}}if(c==="village"&&l&&l.houses.length){let u=0,p=0;for(const g of l.houses)u+=g.x,p+=g.y;const d=u/l.houses.length,_=p/l.houses.length;return{pos:new X(d+.92,.68,-_+1.02),target:new X(d,.1,-_)}}if(c==="profile"&&l&&f&&f.profile){const u=f.profile.a,p=f.profile.b,d=(u[0]+p[0])/2,_=(u[1]+p[1])/2,g=p[0]-u[0],m=p[1]-u[1],x=Math.hypot(g,m)||1,b=-m/x,v=g/x;return{pos:new X(d+b*2.75,.72,-(_+v*2.75)),target:new X(d,.14,-_)}}const h=vd[c]||vd.persp;return{pos:new X(...h.pos),target:new X(...h.target)}}function o(c,l,f){const h=i(c,l,f);e={fromPos:n.position.clone(),toPos:h.pos,fromTgt:t.target.clone(),toTgt:h.target,t0:performance.now(),dur:650}}function r(){e=null}function s(c){t.autoRotate=!!c,t.autoRotateSpeed=.9}function a(){if(!e)return!1;const c=Math.min(1,(performance.now()-e.t0)/e.dur),l=v1(c);return n.position.lerpVectors(e.fromPos,e.toPos,l),t.target.lerpVectors(e.fromTgt,e.toTgt,l),c>=1&&(e=null),!0}return{flyTo:o,cancel:r,setOrbit:s,update:a,isAnimating:()=>!!e}}const wi={metersPerPx:1,azimuth:0,zoom:1,distance:4},Er={project:null,getSize:()=>({W:1,H:1})};function x1(n){const t=new mS({canvas:n,antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});t.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),t.shadowMap.enabled=!0,t.shadowMap.type=Vf,t.outputColorSpace=ln;const e=new gS,i=new gn(38,1,.05,120);i.position.set(2.7,2.5,3.1);const o=new CS(i,n);o.enableDamping=!0,o.dampingFactor=.09,o.minDistance=.8,o.maxDistance=9.5,o.maxPolarAngle=Math.PI*.485,o.target.set(0,.25,0),o.update();const r=new yS(16777215,12103320,.9);e.add(r);const s=new wS(16773848,1.55);s.position.set(2.4,4.8,2),s.castShadow=!0,s.shadow.mapSize.set(1024,1024),s.shadow.camera.left=-1.7,s.shadow.camera.right=1.7,s.shadow.camera.top=1.7,s.shadow.camera.bottom=-1.7,s.shadow.camera.near=.5,s.shadow.camera.far=14,e.add(s);const a=VS(),c=QS(e,a),l=s1(e),f=a1(e),h=d1();e.add(h.group);const u=p1();e.add(u.mesh);const p=_1(e,t),d=M1(i,o);o.addEventListener("start",()=>d.cancel());const _=new ES,g=new Xt,m=new X;let x=1,b=1,v=0,w=0,T=-1,A=!1,E=!1,y=null,M=null,S=-1,R=!1;function I(){const z=n.clientWidth||1,q=n.clientHeight||1;z===x&&q===b||(x=z,b=q,t.setSize(x,b,!1),i.aspect=x/b,i.updateProjectionMatrix())}function F(z){const q=n.getBoundingClientRect();g.x=(z.clientX-q.left)/q.width*2-1,g.y=-((z.clientY-q.top)/q.height)*2+1,_.setFromCamera(g,i);const Z=c.getTerrain();if(!Z)return null;const H=_.intersectObject(Z.mesh,!1);if(!H.length)return null;const nt=H[0].point;return{...Z.cellOfPoint(nt),point:nt}}function U(z,q){const Z=he(q.grid.sample(z[0],z[1]),q.datum,q.ve)+.2,H={x:0,y:0,visible:!1};return Er.project(z[0],Z,-z[1],H),H}function k(z){const q=o.mouseButtons;q.LEFT=z?null:ei.PAN,q.MIDDLE=ei.DOLLY,q.RIGHT=ei.ROTATE,o.touches.ONE=z?null:Si.PAN,o.touches.TWO=Si.DOLLY_ROTATE}function G(z){if(z.button!==0)return;const q=ie(),Z=Vt();if(!q)return;const H=F(z);if(!H)return;if(Z.profilePick){Lp(H.i,H.j);return}if(Z.measureMode){Np(H.i,H.j);return}if(Z.boreholePick){Up(H.i,H.j);return}const nt=n.getBoundingClientRect(),ct=z.clientX-nt.left,vt=z.clientY-nt.top,Ot=U(Z.profile.a,q),xt=U(Z.profile.b,q);if(Ot.visible&&Math.hypot(Ot.x-ct,Ot.y-vt)<=24){y={kind:"ab",which:"a"},o.enabled=!1;return}if(xt.visible&&Math.hypot(xt.x-ct,xt.y-vt)<=24){y={kind:"ab",which:"b"},o.enabled=!1;return}if(!(!Z.brush||q.running)){if(Z.brush==="evacuate"){Z.relocStage==="pick"?jc(H.k):Ho(H.k);return}Hp(),S=-1,y={kind:"brush"},Ho(H.k),S=H.k}}function N(z){const q=ie(),Z=Vt();if(!q)return;const H=F(z);if(M=H,y&&y.kind==="ab"&&H){const nt=[Math.max(-1,Math.min(1,H.point.x)),Math.max(-1,Math.min(1,-H.point.z))];y.which==="a"?Yi(nt,Z.profile.b):Yi(Z.profile.a,nt);return}if(y&&y.kind==="brush"&&H){H.k!==S&&(Ho(H.k),S=H.k);return}Z.relocStage==="pick"&&H&&Df(H),vl(H?t1(q,H):null)}function O(){y&&y.kind==="brush"&&Gp(),y=null,S=-1,o.enabled=!0}function K(){M=null,vl(null)}function it(z){if(R)return;v=requestAnimationFrame(it);const q=Math.min(.1,Math.max(.001,(z-w)/1e3||.016));w=z;const Z=ie(),H=Vt();if(!Z)return;I(),H.camSeq!==T&&(T=H.camSeq,d.flyTo(H.camPreset,Z,H)),d.setOrbit(!!H.autoOrbit),d.update();const{terrain:nt}=c.update(Z,H,q,z/1e3),ct=p.update(q,H,Z,r,s),vt=a.uniforms;if(vt.uSunDir.value.copy(ct),vt.uFogColor.value.copy(e.fog.color),vt.uFogDensity.value=e.fog.density,l.update(Z,H,z/1e3,nt),f.update(Z,H),h.update(Z,H,q,z/1e3,nt),Z.running&&!E)try{b1(n.toDataURL("image/jpeg",.72))}catch{}E=Z.running;const Ot=!!H.brush&&!Z.running;Ot!==A&&(k(Ot),A=Ot),!Z.running&&H.relocStage==="pick"&&H.relocPreview?u.setSite(Z,H.relocPreview,z/1e3,nt):!Z.running&&M&&H.brush&&!y&&H.relocStage!=="pick"?u.setCell(Z,M.k,H.brush,z/1e3,null,H.sculptRadius,nt):y||u.hide(),o.update();const xt=i.position.distanceTo(o.target),Nt=i.fov*Math.PI/180;wi.metersPerPx=Z.grid.metersPerUnit*2*xt*Math.tan(Nt/2)/Math.max(1,b),wi.zoom=1/xt,wi.distance=xt,wi.azimuth=Math.atan2(i.position.x-o.target.x,i.position.z-o.target.z)*180/Math.PI,t.render(e,i)}Er.project=(z,q,Z,H)=>(m.set(z,q,Z).project(i),H.x=(m.x*.5+.5)*x,H.y=(-m.y*.5+.5)*b,H.visible=m.z>-1&&m.z<1&&H.x>-60&&H.x<x+60&&H.y>-60&&H.y<b+60,H),Er.getSize=()=>({W:x,H:b}),n.addEventListener("pointerdown",G),n.addEventListener("pointermove",N),n.addEventListener("pointerup",O),n.addEventListener("pointercancel",O),n.addEventListener("pointerleave",K),window.addEventListener("resize",I);function J(){v||R||(w=performance.now(),v=requestAnimationFrame(it))}function at(){R=!0,v&&cancelAnimationFrame(v),v=0,n.removeEventListener("pointerdown",G),n.removeEventListener("pointermove",N),n.removeEventListener("pointerup",O),n.removeEventListener("pointercancel",O),n.removeEventListener("pointerleave",K),window.removeEventListener("resize",I),o.dispose(),c.dispose(),l.dispose(),f.dispose(),h.dispose(),p.dispose(),a.dispose(),t.dispose()}return{start:J,dispose:at,resize:I,controls:o,camera:i,renderer:t,scene:e}}let ro=null;function y1(n){ro=n}function _i(n){Vt().exportOpen=!!n,Lt()}function fu(n){const t=Vt();if(t.compareOpen=!!n,n&&ro)try{t.afterShot=ro.toDataURL("image/jpeg",.78)}catch{t.afterShot=null}Lt()}function b1(n){const t=Vt();n&&!t.beforeShot&&(t.beforeShot=n)}function Md(n){const t=Vt(),e=ie();if(!e||!t.result)return;const i=Vc(t.result,t.result.budgetLeft,t.result.budgetMax);t.plans={...t.plans,[n]:{snap:qc(e,t),metrics:Wg(e,t.result,i,t.baseline),at:Date.now()}},Ne("snap.done"),Lt()}function xd(n){const t=Vt(),e=ie(),i=t.plans[n];!e||!i||(Br(),$c(e,i.snap),i.snap.a&&(t.profile={a:i.snap.a,b:i.snap.b||t.profile.b}),t.result=null,Ee(),Lt())}function yd(n){const t=Vt();t.plans={...t.plans,[n]:null},Lt()}function Tp(){const n=ie();if(!n||!ro)return;const t=Hf(ro,{title:V("app.title"),sub:`${V("landform."+n.landformId)} · ${n.rain} mm/d · seed ${n.seed}`,metersPerPx:wi.metersPerPx,azimuth:wi.azimuth});f_(`geo-survey-${n.landformId}.png`,t)}function S1(){const n=ie();n&&Kc(`geo-contours-${n.landformId}.svg`,zf(n,Vt()),"image/svg+xml;charset=utf-8")}function Cp(){const n=ie(),t=Vt();if(!n)return;const e=t.result||{houses:[],works:{forest:0,ditch:0,wall:0},budgetLeft:n.budget,total:n.houses.length,damaged:0,relocated:0,slideVolumeM3:0},i=t.result?Vc(t.result,t.result.budgetLeft,t.result.budgetMax):{grade:"-",stars:0},o=ro?Hf(ro,{title:V("app.title"),sub:"",metersPerPx:wi.metersPerPx,azimuth:wi.azimuth}):null,r=d_({title:V("report.title"),sub:`${V("landform."+n.landformId)} · ${n.rain} mm/d`,dateStr:new Date().toISOString().slice(0,10),result:e,grade:i,badges:t.badges,baseline:t.baseline,pngDataUrl:o,contourSvg:zf(n,t),profileSvg:h_(n,t.profile),causeName:s=>V("cause."+s),badgeName:s=>V("badge."+s),questions:[V("report.q1"),V("report.q2"),V("report.q3")],footer:V("report.footer")});Kc(`geo-report-${n.landformId}.html`,r,"text/html;charset=utf-8")}function w1(){const n=ie();n&&Kc("geo-project.json",JSON.stringify(qc(n,Vt()),null,2),"application/json;charset=utf-8")}function E1(n){if(!n)return;const t=new FileReader;t.onload=()=>{try{const e=JSON.parse(String(t.result)),i=ie();if(!i||!$c(i,e))throw new Error("bad");Br(),e.a&&(Vt().profile={a:e.a,b:e.b||Vt().profile.b}),Ne("hint.imported"),Ee(),Lt()}catch{Ne("hint.importFail"),Lt()}},t.readAsText(n)}function A1(){const n=ie();if(!n)return;const t=Hg(qc(n,Vt())),e=`${location.origin}${location.pathname}#s=${t}`;try{navigator.clipboard&&navigator.clipboard.writeText&&navigator.clipboard.writeText(e).catch(()=>{})}catch{}Ne("hint.copied"),Lt()}function T1(){a_(),Lt()}const Rp=["atlas","night","projector"],Pp="geo_v5_theme",C1=new Set;function Dp(n){typeof document<"u"&&document.documentElement.setAttribute("data-theme",n)}function R1(){let n="atlas";try{const t=localStorage.getItem(Pp);Rp.includes(t)&&(n=t)}catch{}return Dp(n),n}function P1(n){if(Rp.includes(n)){try{localStorage.setItem(Pp,n)}catch{}Dp(n),Vt().theme=n;for(const t of C1)t(n);Lt()}}function D1(n){Qg(n),Vt().locale=Nf(),Lt()}function L1({getSim:n,stepSim:t,onTick:e}){let i=0,o=0,r=0;function s(){i&&typeof cancelAnimationFrame=="function"&&cancelAnimationFrame(i),i=0}function a(l){const f=n();if(!f||!f.running){i=0;return}const h=Math.min(.25,Math.max(0,(l-o)/1e3));o=l,r+=h*kc;let u=0;for(;r>=1&&u<4&&f.running;)t(f),r-=1,u++;if((u>0||f.done)&&(e(),f.done)){i=0;return}i=requestAnimationFrame(a)}function c(){i||typeof requestAnimationFrame!="function"||(o=performance.now(),r=0,i=requestAnimationFrame(a))}return{start:c,stop:s}}function I1(n){const t=ie();!t||!t.scenario.free||Qo(n)}function N1(n){const t=ie();!t||!t.scenario.free||!n||Qo(n)}function U1(n){const t=ie();!t||!t.scenario.free||Qo("dune",t.seed,{duneKind:n})}function F1(){const n=ie();!n||!n.scenario.free||Qo("volcano",n.seed,{forbidSidePeak:n.forbidSidePeak===!1})}function O1(){const n=ie();!n||!n.scenario.free||Qo(n.landformId,1+Math.floor(Math.random()*999999))}function k1(n){const t=ie();t&&(Qs(t,n),Ee(),Lt())}function B1(n){const t=ie();!t||!t.scenario.free||(zc(t,n),Ee(),Lt())}function z1(n){const t=ie();!t||!t.scenario.free||(zc(t,null,n),Ee(),Lt())}function H1(n){const t=ie();!t||!t.scenario.free||(yf(t,n),Ee(),Lt())}function _l(n){const t=ie();!t||!t.scenario.free||(bf(t,n),Ee(),Lt())}function G1(n){Vt().sunHour=Math.max(5,Math.min(20,Number(n)||12)),Lt()}function V1(n){Vt().sculptRadius=Math.max(0,Math.min(2,Number(n)|0)),Lt()}function W1(n){Vt().viewMode=n|0,Lt()}function Ts(n,t){Vt()[n]=t,Lt()}function bd(n){Vt().profileMode=n,Lt()}function Sd(n,t){const e=Vt();e.contourOpt={...e.contourOpt,[n]:t},Lt()}function Yi(n,t){const e=Vt();e.profile={a:n||e.profile.a,b:t||e.profile.b},Lt()}function X1(){const n=Vt();yi("profile"),n.profileOpen=!0,n.profilePick="a",n.brush=null,n.measureMode=!1,Lt()}function Lp(n,t){const e=ie(),i=Vt();if(!e||!i.profilePick)return;const o=e.grid.toWorld(n,t),r=i.profile;i.profilePick==="a"?(i.profile={a:o,b:r.b},i.profilePick="b"):(i.profile={a:r.a,b:o},i.profilePick=null),Lt()}function j1(){const n=Vt();n.profilePick&&(n.profilePick=null,Lt())}function Ip(){const n=Vt();n.measureMode=!n.measureMode,n.measureA=null,n.measureB=null,n.measureMode&&(n.brush=null,n.profilePick=null,n.boreholePick=!1),Lt()}function Np(n,t){const e=ie(),i=Vt();if(!e||!i.measureMode)return;const o=e.grid.toWorld(n,t);i.measureA?i.measureB?(i.measureA=o,i.measureB=null):i.measureB=o:i.measureA=o,Lt()}function wd(){const n=Vt(),t=!n.boreholePick;n.boreholePick=t,t&&(n.brush=null,n.measureMode=!1,n.profilePick=null,yi("borehole")),Lt()}function Up(n,t){const e=Vt();e.borehole={i:n,j:t},e.boreholePick=!1,Lt()}function vl(n){const t=Vt(),e=t.hoverHouse;!n&&!e||n&&e&&n.n===e.n&&Math.abs(n.deposit-e.deposit)<.005&&n.damaged===e.damaged&&n.relocated===e.relocated||(t.hoverHouse=n,Lt())}function qi(n){const t=Vt();t.camPreset=n,t.camSeq=(t.camSeq||0)+1,Lt()}function q1(){const n=Vt();n.autoOrbit=!n.autoOrbit,Lt()}function $1(){const n=Vt();n.lectureOpen=!0,n.lectureStep=0,Op(0),Lt()}function Ml(n){const t=Vt();t.lectureStep=Math.max(0,Math.min(6,n)),Op(t.lectureStep),Lt()}function Fp(){Vt().lectureOpen=!1,Lt()}function Op(n){const t=Vt(),e=ie();t.viewMode=0,t.showParts=!1,n===0?(qi("top"),e&&Qs(e,.35),yi("contour2d"),t.showContours=!0):n===1?(qi("persp"),e&&Qs(e,fa(e.landformId))):n===2?(t.viewMode=2,yi("inspector")):n===3?(t.viewMode=4,t.showHachure=!0,t.showParts=!0,yi("contour2d")):n===4?(yi("profile"),qi("profile")):n===5?(t.viewMode=1,yi("threshold"),qi("village")):n===6&&qi("persp"),Ee()}function Ed(n){Vt().modal=n,Lt()}function Ti(){Vt().modal=null,Lt()}function Y1(n){Vt().mode!=="lab"&&Xs("free_sandbox"),Qo(n),Vt().showParts=!0,Ti()}const bc=new Set,kp=20,K1=2600;let mt=null,Tn=[],Ci=null,mr=0,aa="",zo=0;const Rt={scenarioId:"zhejiang_hill",mode:"defense",theme:"atlas",landformId:"alpine",partId:"",duneKind:"barchan",singlePeak:!0,seed:0,ve:1,gridN:129,soil:"loam",soilZ:2,baseVeg:1,windDirDeg:45,windSpeed:6,seaTemp:20,sunHour:12,rain:85,budget:100,budgetMax:100,running:!1,done:!1,eroding:!1,brush:null,sculptRadius:1,viewMode:0,wireMode:0,showContours:!1,showHachure:!0,showKmGrid:!0,showBase:!0,showWind:!1,showParts:!1,colorblind:!1,profileOpen:!1,profilePick:null,profile:{a:[-.75,-.35],b:[.75,.35]},profileMode:"abs",contourOpt:{hachure:!0,stream:!0},measureMode:!1,measureA:null,measureB:null,borehole:null,boreholePick:!1,relocStage:"idle",relocHouses:[],relocPreview:null,lectureOpen:!1,lectureStep:0,modal:null,exportOpen:!1,result:null,baseline:null,diagnosis:null,badges:[],badgeCount:0,newBadges:[],hint:null,hintVars:null,progress:0,remainingSec:0,readouts:null,houses:[],houseCounts:{total:0,origSafe:0,relocated:0,damaged:0},hoverHouse:null,undoDepth:0,version:0,locale:"zh-CN",camSeq:0,compareOpen:!1,beforeShot:null,afterShot:null,plans:{A:null,B:null},camPreset:"persp",autoOrbit:!1};function Lt(){for(const n of bc)n(Rt)}function Z1(n){return bc.add(n),()=>bc.delete(n)}function Vt(){return Rt}function ie(){return mt}function Ne(n,t){mr&&(clearTimeout(mr),mr=0),Rt.hint=n,Rt.hintVars=t||null,n&&typeof setTimeout=="function"&&(mr=setTimeout(()=>{mr=0,Rt.hint=null,Rt.hintVars=null,Lt()},K1))}function Ee(){if(!mt)return;const n=mt.houses.map(e=>({k:e.k,i:e.i,j:e.j,x:e.x,y:e.y,relocated:!!e.relocated,damaged:!!e.damaged,damageCause:e.damageCause||"none",damageMetric:e.damageMetric||0,deposit:e.deposit||0}));Object.assign(Rt,{scenarioId:mt.scenario.id,mode:mt.scenario.free?"lab":"defense",landformId:mt.landformId,partId:p0(mt.landformId)?mt.landformId:"",duneKind:mt.duneKind||"barchan",singlePeak:mt.forbidSidePeak!==!1,seed:mt.seed,ve:mt.ve,gridN:mt.grid.N,soil:mt.soil,soilZ:mt.soilZ,baseVeg:mt.baseVeg,windDirDeg:mt.weather.windDirDeg,windSpeed:mt.weather.windSpeed,seaTemp:mt.weather.t0,rain:mt.rain,budget:mt.budget,budgetMax:mt.scenario.budget,running:mt.running,done:mt.done,version:mt.version,progress:mt.totalSteps?Math.min(1,mt.steps/mt.totalSteps):0,remainingSec:Math.max(0,Math.ceil((mt.totalSteps-mt.steps)/kc)),readouts:Dg(mt),houses:n,houseCounts:vg(mt.houses),undoDepth:Tn.length,diagnosis:mt.scenario.debris?Lg(mt):{applicable:!1},badges:$u()}),Rt.badgeCount=Rt.badges.length;const t=Dr(mt);Rt.baseline=Ig(mt),t!==aa&&(aa=t,Ng(mt,e=>{mt&&Dr(mt)===t&&(Rt.baseline=e,Lt())})),mt.done&&!Rt.result&&(Rt.result=mt.lastResult,Rt.newBadges=Fg(mt.lastResult,mt.budget,mt.scenario.budget,Rt.baseline),Rt.badges=$u(),Rt.badgeCount=Rt.badges.length)}const Bp=L1({getSim:()=>mt,stepSim:Ef,onTick:()=>{Ee(),mt.done&&(Rt.result=mt.lastResult,ea(0)),Lt()}});function zp(){if(mt)return Rt;mt=Bc(pa("zhejiang_hill")),Rt.locale=Nf(),Rt.theme=R1();const n=typeof location<"u"?Vg(location.hash):null;return n&&$c(mt,n)&&n.a&&(Rt.profile={a:n.a,b:n.b||Rt.profile.b}),Xc(mt.landformId),Ee(),Rt}function Br(){Bp.stop(),Wp(),Ci=null,Tn=[],Rt.result=null,Rt.newBadges=[],Rt.relocStage="idle",Rt.relocHouses=[],Rt.relocPreview=null,Rt.eroding=!1,Rt.beforeShot=null,Rt.afterShot=null,Ne(null),ea(0)}function Xs(n){Br(),mt=Bc(pa(n)),Xc(mt.landformId),Object.assign(Rt,{brush:null,viewMode:0,hoverHouse:null,measureA:null,measureB:null,borehole:null}),Xp(),aa="",Ee(),Lt()}function Ad(n){!mt||mt.running||(xf(mt,Math.max(Wu,Math.min(d0,Number(n)||Wu))),Ne(null),Ee(),Lt())}function Sc(n){const t=Rt.brush===n?null:n;Rt.brush=t,t&&(Rt.profilePick=null,Rt.measureMode=!1),t==="evacuate"?(Rt.relocStage="select",Rt.relocHouses=[],Ne("hint.selectHouse")):(Rt.relocStage="idle",Rt.relocHouses=[]),Rt.relocPreview=null,Lt()}function Hp(){!mt||mt.running||!Rt.brush||(Ci=Nc(Rt.brush)?{kind:"sculpt",delta:mt.sculptDelta.slice(),erosion:mt.erosion.shown.slice(),changed:!1}:{kind:"sim",snap:ga(mt),changed:!1})}function Gp(){if(!Ci)return;const n=Ci;Ci=null,n.changed&&(Tn.push(n.kind==="sculpt"?{kind:"sculpt",delta:n.delta,erosion:n.erosion}:{kind:"sim",snap:n.snap}),Tn.length>kp&&Tn.shift(),Ee(),Lt())}function Ho(n){if(!mt||mt.running||!Rt.brush)return null;if(Rt.brush==="evacuate"){if(Rt.relocStage==="pick")return jc(n);const o=mt.grid.N,r=n%o,s=n/o|0;let a=-1,c=3;return mt.houses.forEach((l,f)=>{if(l.relocated)return;const h=Math.hypot(l.i-r,l.j-s);h<c&&(c=h,a=f)}),a<0?(Ne("hint.noHouse"),Lt(),{ok:!1,reason:"none"}):(Rt.relocHouses=[a],Rt.relocStage="pick",Ne("hint.pickSite"),Lt(),{ok:!0,count:1})}const t=Nc(Rt.brush),e=Ci?null:t?{kind:"sculpt",delta:mt.sculptDelta.slice(),erosion:mt.erosion.shown.slice()}:{kind:"sim",snap:ga(mt)},i=t?wg(mt,Rt.brush,n,Rt.sculptRadius):Tg(mt,Rt.brush,n);return i.ok?(Ci?Ci.changed=!0:pu(e),t||Ne(null),Ee(),Lt(),i):(i.reason==="budget"&&Ne("hint.budgetEmpty"),Lt(),i)}function pu(n){Tn.push(n),Tn.length>kp&&Tn.shift()}function J1(){if(!mt||mt.running||!Tn.length)return;const n=Tn.pop();n.kind==="sculpt"?(mt.sculptDelta.set(n.delta),n.erosion&&mt.erosion.shown.set(n.erosion),Gc(mt)):Cg(mt,n.snap),Ne(null),Rt.result=null,Ee(),Lt()}function Q1(){if(mt){if(mt.running){Pg(mt),ea(0),Ee(),Lt();return}mt.done&&(vf(mt),Tn=[],Rt.result=null,Rt.newBadges=[]),Rt.beforeShot=null,Sf(mt),Rt.result=null,Rt.brush=null,Rt.relocStage="idle",Ne(null),ea(mt.rain),Ee(),Lt(),Bp.start()}}function Vp(){mt&&(Br(),vf(mt),Rt.brush=null,Rt.hoverHouse=null,aa="",Ee(),Lt())}function Ro(){Rt.result=null,Lt()}function Wp(){zo&&typeof cancelAnimationFrame=="function"&&cancelAnimationFrame(zo),zo=0}function tw(){if(!mt||mt.running||!mt.scenario.free)return;const n=ga(mt),t=Eg(mt);if(!t.ok){Ne(t.reason==="noop"?"hint.erosionNone":"hint.budgetEmpty"),Lt();return}pu({kind:"sim",snap:n}),Ne("hint.erosionDone",{v:t.stepMax.toFixed(2)}),Rt.eroding=!0,Ee(),Lt(),Wp();let e=performance.now();const i=o=>{if(!mt||!mt.erosion.animating){Rt.eroding=!1,Ee(),Lt(),zo=0;return}const r=Math.min(80,Math.max(8,o-e));e=o,Ag(mt,r),Ee(),Lt(),zo=requestAnimationFrame(i)};zo=requestAnimationFrame(i)}function Qo(n,t,e){!mt||!mt.scenario.free||(Br(),Mf(mt,n,t,e),Xc(mt.landformId),Object.assign(Rt,{brush:null,result:null,measureA:null,measureB:null}),Xp(),Ee(),Lt())}function Xp(){Rt.camPreset="persp",Rt.camSeq=(Rt.camSeq||0)+1}function un(){const[,n]=Ir(0);return On(()=>Z1(()=>n(t=>(t+1)%1e5)),[]),Vt()}function jp(){Ko();const[,n]=Ir(0);return On(()=>i_(()=>n(t=>(t+1)%1e5)),[]),n_()}function ew(){const[,n]=Ir(0);On(()=>{const t=()=>n(e=>(e+1)%1e5);return window.addEventListener("geo-locale",t),()=>window.removeEventListener("geo-locale",t)},[])}const nw=[["contour2d","top.winContour"],["profile","top.winProfile"],["threshold","top.winThreshold"],["borehole","top.winBorehole"],["inspector","top.winInspector"],["compare","top.winCompare"]],iw=[["persp","camera.persp"],["top","camera.top"],["low","camera.low"],["village","camera.village"],["profile","camera.profile"]],ow=[["atlas","theme.atlas"],["night","theme.night"],["projector","theme.projector"]],rw=[["zh-CN","简"],["zh-TW","繁"],["en","EN"]];function Ve({on:n,onClick:t,children:e,disabled:i,title:o,cls:r=""}){return P("button",{type:"button",class:`hud-btn${n?" is-on":""} ${r}`,"aria-pressed":n==null?void 0:!!n,disabled:i,title:o,onClick:t,children:e})}function sw(){const n=un(),t=jp(),e=Qn(null),i=pa(n.scenarioId),o=n.mode==="lab",r=n.eroding?"status.eroding":n.running?"status.running":n.done?"status.done":"status.ready";return P("header",{class:"top-hud",children:[P("div",{class:"hud-row hud-main",children:[P("div",{class:"brand",children:[P("span",{class:"brand-mark","aria-hidden":"true",children:"◈"}),P("div",{children:[P("strong",{children:V("app.title")}),P("small",{children:[V(i.i18nKey)," · ",n.gridN,"×",n.gridN]})]}),P("span",{class:`status-pill${n.running?" is-live":n.done?" is-done":""}`,children:V(r)})]}),P("div",{class:"hud-modes",role:"group","aria-label":"mode",children:[P(Ve,{on:!o,onClick:()=>Xs(n.scenarioId==="free_sandbox"?"zhejiang_hill":n.scenarioId),children:V("mode.defense")}),P(Ve,{on:o,onClick:()=>Xs("free_sandbox"),children:V("mode.lab")})]}),P("div",{class:"hud-spacer"}),P("div",{class:"hud-group",children:[nw.map(([s,a])=>P(Ve,{on:t[s]&&t[s].open,onClick:()=>o_(s),children:V(a)},s)),P(Ve,{on:n.measureMode,onClick:Ip,children:V("top.measure")})]}),P("div",{class:"hud-group",children:[P(Ve,{on:n.lectureOpen,onClick:$1,children:V("top.lecture")}),P(Ve,{onClick:()=>Ed("misconceptions"),children:V("top.misconceptions")}),P(Ve,{onClick:()=>Ed("citations"),children:V("top.citations")}),P("div",{class:"export-wrap",children:[P(Ve,{on:n.exportOpen,onClick:()=>_i(!n.exportOpen),children:[V("top.export")," ▾"]}),n.exportOpen&&P("div",{class:"export-menu",role:"menu",children:[P("button",{type:"button",onClick:()=>{Tp(),_i(!1)},children:V("export.png")}),P("button",{type:"button",onClick:()=>{S1(),_i(!1)},children:V("export.svg")}),P("button",{type:"button",onClick:()=>{Cp(),_i(!1)},children:V("export.html")}),P("button",{type:"button",onClick:()=>{A1(),_i(!1)},children:V("export.link")}),P("button",{type:"button",onClick:()=>{w1(),_i(!1)},children:V("export.json")}),P("button",{type:"button",onClick:()=>e.current&&e.current.click(),children:V("export.import")}),P("button",{type:"button",onClick:()=>{T1(),_i(!1)},children:V("export.resetLayout")})]}),P("input",{ref:e,type:"file",accept:"application/json,.json",class:"visually-hidden",onChange:s=>{const a=s.target.files&&s.target.files[0];a&&E1(a),s.target.value=""}})]})]}),P("div",{class:"hud-group",children:rw.map(([s,a])=>P(Ve,{on:n.locale===s,onClick:()=>D1(s),cls:"btn-locale",children:a},s))}),P("div",{class:"hud-group",children:ow.map(([s,a])=>P(Ve,{on:n.theme===s,onClick:()=>P1(s),children:V(a)},s))})]}),P("div",{class:"hud-row hud-sub",children:[o?P(to,{children:[P("div",{class:"hud-group",children:Qd.map(s=>P(Ve,{on:n.landformId===s.id,onClick:()=>I1(s.id),children:V(s.key)},s.id))}),P("label",{class:"hud-select",children:[P("span",{children:V("lab.partPreset")}),P("select",{value:n.partId||"",onChange:s=>{s.target.value&&N1(s.target.value)},children:[P("option",{value:"",children:"—"}),da.map(s=>P("option",{value:s.id,children:V(s.key)},s.id))]})]}),n.landformId==="dune"&&P("div",{class:"hud-group",children:h0.map(s=>P(Ve,{on:n.duneKind===s.id,onClick:()=>U1(s.id),children:V(s.key)},s.id))}),n.landformId==="volcano"&&P("label",{class:"chk hud-chk",children:[P("input",{type:"checkbox",checked:!!n.singlePeak,onChange:F1}),V("lab.singlePeak")]}),P("span",{class:"hud-seed",children:V("lab.seed",{n:n.seed})}),P(Ve,{onClick:O1,children:V("lab.randomSeed")})]}):P(to,{children:[El.filter(s=>!s.free).map(s=>P(Ve,{on:n.scenarioId===s.id,onClick:()=>Xs(s.id),children:V(s.i18nKey)},s.id)),P("span",{class:"hud-goal",children:V("hud.goal",{p:i.goalDamageMaxPct})}),P("span",{class:"hud-goal",children:V("hud.badges",{n:n.badgeCount||0})})]}),P("div",{class:"hud-spacer"}),P("div",{class:"hud-group",children:[iw.map(([s,a])=>P(Ve,{on:n.camPreset===s,onClick:()=>qi(s),children:V(a)},s)),P(Ve,{on:n.autoOrbit,onClick:q1,children:V("camera.orbit")})]})]})]})}const aw=["forest","ditch","wall","evacuate"],lw=["raise","lower","smooth","trench"],cw=[[25,"rain.mod"],[50,"rain.heavy"],[85,"rain.storm"],[100,"rain.extreme"]];function uw(){const n=un(),t=n.mode==="lab",e=n.houseCounts||{total:0,origSafe:0,relocated:0,damaged:0},i=!Number.isFinite(n.budgetMax),o=i?100:Math.max(0,Math.min(100,n.budget/n.budgetMax*100)),r=n.brush==="evacuate"&&n.relocStage!=="idle",s=n.running?V("action.pause"):V("action.start");return P("footer",{class:"bottom-dock",children:[n.hint&&P("div",{class:"hint-toast",role:"status",children:V(n.hint,n.hintVars||{})}),P("div",{class:"dock-row dock-status",children:[P("span",{class:"house-tag",children:V("dock.houses",{n:e.total})}),P("span",{class:"state-chip is-orig",children:V("dock.origSafe",{n:e.origSafe})}),P("span",{class:"state-chip is-new",children:V("dock.relocated",{n:e.relocated})}),P("span",{class:"state-chip is-bad",children:V("dock.damaged",{n:e.damaged})}),P("div",{class:"budget",children:[P("div",{class:"budget-bar",children:P("span",{style:{width:`${o}%`}})}),P("em",{children:i?V("dock.budgetFree"):V("dock.budget",{left:n.budget,max:n.budgetMax})})]}),P("span",{class:"muted dock-note",children:t?"":V("dock.budgetHint")})]}),t&&P("div",{class:"dock-row dock-sculpt",children:[P("span",{class:"dock-label",children:"⛏"}),lw.map(a=>P("button",{type:"button",class:`tool-btn${n.brush===a?" is-on":""}`,"aria-pressed":n.brush===a,disabled:n.running,onClick:()=>Sc(a),children:V(Ic[a].key)},a)),P("div",{class:"seg-row",children:Pl.map((a,c)=>P("button",{type:"button",class:`seg${n.sculptRadius===c?" is-on":""}`,onClick:()=>V1(c),children:V("brush.radius",{n:a})},a))}),P("span",{class:"muted",children:V("brush.free")}),P("button",{type:"button",class:"btn btn-mini",disabled:n.running||n.eroding,onClick:tw,children:V("dock.erosion")})]}),P("div",{class:"dock-row dock-main",children:[P("div",{class:"brush-group",children:aw.map(a=>P("button",{type:"button",class:`brush-btn${n.brush===a?" is-on":""}`,"aria-pressed":n.brush===a,disabled:n.running,onClick:()=>Sc(a),children:[P("strong",{children:V("brush."+a)}),P("small",{children:V("brush.mech."+a)}),P("em",{children:a==="evacuate"?V("brush.costHouse",{n:ti[a].cost}):V("brush.costGrid",{n:ti[a].cost})})]},a))}),P("div",{class:"rain-group",children:[P("label",{class:"rain-slider",children:[P("span",{children:[V("rain.label")," ",P("b",{children:[n.rain," mm/d"]})]}),P("input",{type:"range",min:"10",max:"100",step:"5",value:n.rain,disabled:n.running,"aria-label":V("rain.label"),onInput:a=>Ad(Number(a.target.value))})]}),P("div",{class:"rain-presets",children:cw.map(([a,c])=>P("button",{type:"button",class:`seg${n.rain===a?" is-on":""}`,disabled:n.running,onClick:()=>Ad(a),children:V(c)},a))})]}),P("div",{class:"action-group",children:[P("button",{type:"button",class:"btn",disabled:n.running||!n.undoDepth,onClick:J1,children:n.undoDepth?V("action.undoN",{n:n.undoDepth}):V("action.undo")}),P("button",{type:"button",class:`btn btn-primary${n.running?" is-running":""}`,onClick:Q1,children:s}),P("button",{type:"button",class:"btn",disabled:n.running,onClick:Vp,children:V("action.reset")})]})]}),r&&P("div",{class:"dock-row dock-reloc",role:"status",children:[P("span",{children:V("dock.relocateStep")}),P("button",{type:"button",class:"btn btn-mini",onClick:Og,children:V("dock.relocateAll")}),P("button",{type:"button",class:"btn btn-mini",onClick:Lf,children:V("dock.cancelPick")})]})]})}function To({id:n,children:t}){ew();const i=jp()[n],o=Qn(null);if(!i||!i.open)return null;const r=Zi[n],s=l=>{if(!l.target.closest("button")){kf(n),o.current={sx:l.clientX,sy:l.clientY,ox:i.x,oy:i.y};try{l.currentTarget.setPointerCapture(l.pointerId)}catch{}}},a=l=>{const f=o.current;f&&s_(n,f.ox+(l.clientX-f.sx),f.oy+(l.clientY-f.sy))},c=l=>{o.current=null;try{l.currentTarget.releasePointerCapture(l.pointerId)}catch{}};return P("section",{class:`float-win${i.collapsed?" is-collapsed":""}`,"data-win":n,style:{left:`${i.x}px`,top:`${i.y}px`,width:`${r.w}px`,zIndex:i.z},role:"dialog","aria-label":V(r.key),children:[P("header",{class:"float-head",onPointerDown:s,onPointerMove:a,onPointerUp:c,onPointerCancel:c,children:[P("h3",{children:V(r.key)}),P("div",{class:"float-actions",children:[P("button",{type:"button",class:"icon-btn",title:V("win.collapse"),"aria-label":V("win.collapse"),"aria-expanded":!i.collapsed,onClick:()=>r_(n),children:i.collapsed?"▢":"—"}),P("button",{type:"button",class:"icon-btn",title:V("win.close"),"aria-label":V("win.close"),onClick:()=>Bf(n),children:"×"})]})]}),!i.collapsed&&P("div",{class:"float-body",style:{maxHeight:`${Math.max(120,r.h-34)}px`},children:t})]})}const Re=640,ye=26;let Cs={grid:null,step:0,minor:null,major:null,labels:[],streams:[],majorLevels:[]};function hw(n){if(Cs.grid===n)return Cs;const t=ba(n),e=new Path2D,i=new Path2D,o=[],r=[];for(let h=Math.ceil((n.min+1e-6)/t);h<=Math.floor((n.max-1e-6)/t);h++){const u=h*t,p=Rc(n,u);if(!p.length)continue;const d=h%5===0,_=d?i:e;for(let g=0;g<p.length;g+=4)_.moveTo(p[g],p[g+1]),_.lineTo(p[g+2],p[g+3]);if(d){const g=Math.floor(p.length/8)*4;o.push({x:(p[g]+p[g+2])/2,y:(p[g+1]+p[g+3])/2,text:String(Math.round(u))}),r.push({y:u,segs:p})}}const s=ha(n),a=n.N,c=[];let l=1;for(let h=0;h<s.acc.length;h++)s.acc[h]>l&&(l=s.acc[h]);const f=Math.max(40,l*.012);for(let h=0;h<a*a;h++){if(s.acc[h]<f||s.dir[h]<0)continue;const u=h%a,p=h/a|0,d=u+Nn.dx[s.dir[h]],_=p+Nn.dy[s.dir[h]];d<0||_<0||d>=a||_>=a||c.push({x1:n.toWorld(u,p)[0],y1:n.toWorld(u,p)[1],x2:n.toWorld(d,_)[0],y2:n.toWorld(d,_)[1],w:s.acc[h]>l*.08?2.4:1.3})}return Cs={grid:n,step:t,minor:e,major:i,labels:o,streams:c,majorLevels:r},Cs}function dw(){const n=un(),t=Qn(null),e=Qn(null),i=Qn(null),o=ie();On(()=>{const h=t.current;if(!h||!o)return;const u=Math.min(2,window.devicePixelRatio||1),p=h.clientWidth||300;h.width!==Math.round(p*u)&&(h.width=Math.round(p*u),h.height=Math.round(p*u));const d=h.getContext("2d"),_=o.grid,g=hw(_),m=(Re-ye*2)/2*(p*u/Re),x=(ye+(Re-ye*2)/2)*(p*u/Re),b=p*u/Re;d.setTransform(1,0,0,1,0,0),d.fillStyle=n.theme==="night"?"#141c26":"#fcfbf8",d.fillRect(0,0,h.width,h.height),d.setTransform(m,0,0,-m,x,x);const v=1/(m/b);if(d.lineCap="round",d.strokeStyle=n.theme==="night"?"#8a6b4a":"#8c5a32",d.globalAlpha=.72,d.lineWidth=v*.8,d.stroke(g.minor),d.globalAlpha=1,d.strokeStyle=n.theme==="night"?"#c9a97e":"#5c3b22",d.lineWidth=v*1.7,d.stroke(g.major),n.contourOpt.hachure){d.strokeStyle=n.theme==="night"?"#b8966c":"#5c3b22",d.lineWidth=v*.9;const R=.02,I=.024;d.beginPath();let F=0;for(const U of g.majorLevels)for(let k=0;k<U.segs.length&&!(F++>260);k+=16){const G=(U.segs[k]+U.segs[k+2])/2,N=(U.segs[k+1]+U.segs[k+3])/2,O=(_.sample(G+R,N)-_.sample(G-R,N))/(2*R),K=(_.sample(G,N+R)-_.sample(G,N-R))/(2*R),it=Math.hypot(O,K);it<1e-6||(d.moveTo(G,N),d.lineTo(G-O/it*I,N-K/it*I))}d.stroke()}if(n.contourOpt.stream&&g.streams.length){d.strokeStyle="#2e6fa8";for(const R of g.streams)d.lineWidth=v*R.w,d.beginPath(),d.moveTo(R.x1,R.y1),d.lineTo(R.x2,R.y2),d.stroke()}const w=_.N,T=w*w;for(let R=0;R<T;R++){const I=o.dyn?o.dyn.h[R]-o.dyn.h0[R]:0,F=o.flow?o.flow.h[R]-o.flow.h0[R]:0;if(I<.06&&F<.04)continue;const U=R%w,k=R/w|0,[G,N]=_.toWorld(U,k),O=2/(w-1);d.fillStyle=F>=.04?"rgba(150,92,52,0.55)":"rgba(140,104,66,0.45)",d.fillRect(G-O/2,N-O/2,O*1.05,O*1.05)}const A=o.int;d.fillStyle="#2f8f43";for(let R=0;R<T;R++){if(!A.treeCenter[R])continue;const[I,F]=_.toWorld(R%w,R/w|0);d.beginPath(),d.arc(I,F,.016,0,Math.PI*2),d.fill()}d.strokeStyle="#2b7fc4",d.lineWidth=v*1.6;for(let R=0;R<T;R++){if(!A.ditch[R])continue;const I=R%w,F=R/w|0,[U,k]=_.toWorld(I,F);d.strokeRect(U-.012,k-.012,.024,.024)}d.strokeStyle="#7a5a2e",d.lineWidth=v*2.2;for(let R=0;R<T;R++){if(!A.wall[R])continue;const[I,F]=_.toWorld(R%w,R/w|0);d.beginPath(),d.moveTo(I-.014,F-.014),d.lineTo(I+.014,F+.014),d.stroke()}const E=sa(_,o.houses.map(R=>R.k));o.houses.forEach((R,I)=>{const F=E[I],U=.022;d.fillStyle=R.damaged?"#c22e24":R.relocated?"#1d64d8":"#ffffff",d.strokeStyle="#1a2228",d.lineWidth=v*1.1,d.beginPath(),d.rect(F.vx-U,F.vy-U,U*2,U*2),d.fill(),d.stroke()});const y=n.profile.a,M=n.profile.b;d.strokeStyle="#d93829",d.lineWidth=v*2,d.setLineDash([.045,.028]),d.beginPath(),d.moveTo(y[0],y[1]),d.lineTo(M[0],M[1]),d.stroke(),d.setLineDash([]);const S=(R,I,F)=>{d.fillStyle=I,d.beginPath(),d.arc(R[0],R[1],.042,0,Math.PI*2),d.fill(),d.fillStyle="#ffffff",d.font=`700 ${v*11}px sans-serif`,d.save(),d.translate(R[0],R[1]),d.scale(1,-1),d.textAlign="center",d.textBaseline="middle",d.fillText(F,0,0),d.restore()};if(S(y,"#d93829","A"),S(M,"#1d64d8","B"),n.relocStage==="pick"&&n.relocPreview){const R=n.relocPreview,[I,F]=_.toWorld(R.i,R.j);d.strokeStyle=R.level==="safe"?"#2e9d57":R.level==="warn"?"#e0a52a":"#d93829",d.lineWidth=v*2.4,d.beginPath(),d.arc(I,F,.055,0,Math.PI*2),d.stroke()}if(n.measureMode&&n.measureA&&n.measureB&&(d.strokeStyle="#e6a100",d.lineWidth=v*2,d.beginPath(),d.moveTo(n.measureA[0],n.measureA[1]),d.lineTo(n.measureB[0],n.measureB[1]),d.stroke()),n.borehole){const[R,I]=_.toWorld(n.borehole.i,n.borehole.j);d.fillStyle="#7a2fa0",d.beginPath(),d.arc(R,I,.03,0,Math.PI*2),d.fill()}d.setTransform(b,0,0,b,0,0),d.fillStyle=n.theme==="night"?"#d7c4a6":"#3b2010",d.font="600 10px ui-monospace, monospace",d.textAlign="left",d.textBaseline="middle";for(const R of g.labels){const I=ye+(R.x+1)/2*(Re-ye*2),F=ye+(1-(R.y+1)/2)*(Re-ye*2);d.fillText(R.text,I+3,F-3)}if(i.current){const R=ye+(i.current.x+1)/2*(Re-ye*2),I=ye+(1-(i.current.y+1)/2)*(Re-ye*2);d.strokeStyle=n.theme==="night"?"#9fb3c8":"#57606a",d.lineWidth=1,d.beginPath(),d.moveTo(R-8,I),d.lineTo(R+8,I),d.moveTo(R,I-8),d.lineTo(R,I+8),d.stroke(),d.fillStyle=n.theme==="night"?"#e8eef4":"#182026",d.font="600 10px ui-monospace, monospace",d.fillText(`${Math.round(i.current.h)} m`,R+10,I-8)}d.strokeStyle=n.theme==="night"?"#3a4757":"#b9b1a0",d.lineWidth=1,d.strokeRect(ye,ye,Re-ye*2,Re-ye*2)});function r(h){const p=t.current.getBoundingClientRect(),d=(h.clientX-p.left)/p.width*Re,_=(h.clientY-p.top)/p.height*Re,g=(d-ye)/(Re-ye*2)*2-1,m=1-(_-ye)/(Re-ye*2)*2;return[Math.max(-1,Math.min(1,g)),Math.max(-1,Math.min(1,m))]}function s(h){const[u,p]=r(h),d=o.grid,_=Math.round((u+1)/2*(d.N-1)),g=Math.round((p+1)/2*(d.N-1));return{i:_,j:g,k:g*d.N+_,x:u,y:p}}function a(h){if(!o)return;const[u]=r(h),d=t.current.getBoundingClientRect(),_=(h.clientX-d.left)/d.width*Re,g=(h.clientY-d.top)/d.height*Re,m=w=>[ye+(w[0]+1)/2*(Re-ye*2),ye+(1-(w[1]+1)/2)*(Re-ye*2)],x=m(n.profile.a),b=m(n.profile.b);if(Math.hypot(x[0]-_,x[1]-g)<=18){e.current={kind:"ab",which:"a"};return}if(Math.hypot(b[0]-_,b[1]-g)<=18){e.current={kind:"ab",which:"b"};return}const v=s(h);if(n.relocStage==="pick"){jc(v.k);return}if(n.profilePick){Lp(v.i,v.j);return}if(n.measureMode){Np(v.i,v.j);return}if(n.boreholePick){Up(v.i,v.j);return}if(n.brush&&!o.running){if(n.brush==="evacuate"){Ho(v.k);return}e.current={kind:"brush",lastK:v.k},Hp(),Ho(v.k)}u!=null&&(i.current=null)}function c(h){if(!o)return;const u=s(h);i.current={x:u.x,y:u.y,h:o.grid.sample(u.x,u.y)};const p=e.current;if(p&&p.kind==="ab"){const d=[u.x,u.y];p.which==="a"?Yi(d,n.profile.b):Yi(n.profile.a,d)}else p&&p.kind==="brush"?u.k!==p.lastK&&(Ho(u.k),p.lastK=u.k):n.relocStage==="pick"&&Df(u)}function l(){e.current&&e.current.kind==="brush"&&Gp(),e.current=null}function f(h){if(!o)return;const u={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[h.key];if(!u)return;h.preventDefault();const p=o.grid,d=h.altKey?"b":"a",_=n.profile[d],g=v=>Math.max(0,Math.min(p.N-1,v)),m=g(Math.round((_[0]+1)/2*(p.N-1))+u[0]),x=g(Math.round((_[1]+1)/2*(p.N-1))-u[1]),b=p.toWorld(m,x);d==="a"?Yi(b,n.profile.b):Yi(n.profile.a,b)}return o?P("div",{class:"contour-wrap",children:[P("canvas",{ref:t,class:"contour-canvas",width:Re,height:Re,tabIndex:0,"aria-label":V("win.contour"),onPointerDown:a,onPointerMove:c,onPointerUp:l,onPointerLeave:l,onKeyDown:f}),P("div",{class:"contour-foot",children:[P("label",{class:"chk",children:[P("input",{type:"checkbox",checked:n.contourOpt.hachure,onChange:h=>Sd("hachure",h.target.checked)}),V("contour.hachure")]}),P("label",{class:"chk",children:[P("input",{type:"checkbox",checked:n.contourOpt.stream,onChange:h=>Sd("stream",h.target.checked)}),V("contour.stream")]}),P("span",{class:"muted",children:V("geo.contourStep",{v:ba(o.grid)})})]}),P("p",{class:"win-hint",children:V("contour.hint")})]}):null}const Dn=640,fn=300,pi=46,gr=14,Rs=16,mi=34;function fw(){const n=un(),t=Qn(null),[e,i]=Ir(-1),o=ie();if(On(()=>{const h=t.current;if(!h||!o)return;const u=Math.min(2,window.devicePixelRatio||1),p=h.clientWidth||320,d=Math.round(p*fn/Dn);(h.width!==Math.round(p*u)||h.height!==Math.round(d*u))&&(h.width=Math.round(p*u),h.height=Math.round(d*u));const _=h.getContext("2d"),g=h.width/Dn,m=h.height/fn;_.setTransform(g,0,0,m,0,0),_.clearRect(0,0,Dn,fn);const x=n.theme==="night";_.fillStyle=x?"#141c26":"#fcfbf8",_.fillRect(0,0,Dn,fn);const b=o.grid,v=Tr(b,n.profile.a,n.profile.b,128);let w=1/0,T=-1/0;for(let U=0;U<v.n;U++)v.h[U]<w&&(w=v.h[U]),v.h[U]>T&&(T=v.h[U]);const A=n.profileMode==="abs"?0:w,E=Math.max(1,T-w),y=n.profileMode==="abs"?w-E*.08:0,M=n.profileMode==="abs"?T+E*.08:E*1.08,S=U=>pi+(Dn-pi-gr)*U/(v.n-1),R=U=>fn-mi-(U-A-y)/(M-y)*(fn-Rs-mi);_.strokeStyle=x?"#2c3948":"#d8d2c4",_.fillStyle=x?"#93a3b5":"#5d6974",_.font="11px ui-monospace, monospace",_.lineWidth=1;for(let U=0;U<=4;U++){const k=y+(M-y)*U/4,G=R(k+A);_.beginPath(),_.moveTo(pi,G),_.lineTo(Dn-gr,G),_.stroke(),_.textAlign="right",_.textBaseline="middle",_.fillText(`${Math.round(k+A)}`,pi-5,G)}_.beginPath(),_.moveTo(S(0),fn-mi);for(let U=0;U<v.n;U++)_.lineTo(S(U),R(v.h[U]));_.lineTo(S(v.n-1),fn-mi),_.closePath(),_.fillStyle=x?"rgba(72,120,156,0.32)":"rgba(64,124,164,0.18)",_.fill(),_.beginPath();for(let U=0;U<v.n;U++){const k=S(U),G=R(v.h[U]);U===0?_.moveTo(k,G):_.lineTo(k,G)}_.strokeStyle="#0e5a78",_.lineWidth=2.2,_.stroke();const I=b.N,F=fn-mi+8;for(let U=0;U<v.n-1;U++){const k=v.j[U]*I+v.i[U],G=o.physics&&o.physics.fos?o.physics.fos[k]:99;_.fillStyle=G<1?"#c22e24":G<1.3?"#d99a1e":"#2e8b57",_.fillRect(S(U),F,S(U+1)-S(U)+.6,7)}if(_.fillStyle=x?"#93a3b5":"#5d6974",_.textAlign="left",_.textBaseline="top",_.font="700 12px sans-serif",_.fillStyle="#d93829",_.fillText("A",pi-4,fn-mi+18),_.fillStyle="#1d64d8",_.textAlign="right",_.fillText("B",Dn-gr+2,fn-mi+18),e>=0&&e<v.n){const U=S(e);_.strokeStyle=x?"#c9d6e4":"#182026",_.lineWidth=1,_.beginPath(),_.moveTo(U,Rs),_.lineTo(U,fn-mi),_.stroke();const k=`${Math.round(v.h[e])} m · ${Math.round(v.dist[e])} m`;_.font="600 11px ui-monospace, monospace";const G=_.measureText(k).width+10,N=Math.max(pi,Math.min(Dn-gr-G,U+6));_.fillStyle=x?"#e8eef4":"#182026",_.fillRect(N,Rs,G,18),_.fillStyle=x?"#141c26":"#fcfbf8",_.textAlign="left",_.textBaseline="middle",_.fillText(k,N+5,Rs+9)}}),!o)return null;const r=Tr(o.grid,n.profile.a,n.profile.b,128),s=Ep(o.grid,n.profile.a,n.profile.b);let a=0,c=1/0,l=-1/0;for(let h=0;h<r.n;h++)r.h[h]<c&&(c=r.h[h]),r.h[h]>l&&(l=r.h[h]);return a=l-c,P("div",{class:"profile-wrap",children:[P("canvas",{ref:t,class:"profile-canvas",onPointerMove:h=>{const u=t.current.getBoundingClientRect(),p=(h.clientX-u.left)/u.width*Dn,d=Math.round((p-pi)/(Dn-pi-gr)*(r.n-1));i(d>=0&&d<r.n?d:-1)},onPointerLeave:()=>i(-1),"aria-label":V("win.profile")}),P("div",{class:"stat-row",children:[P("span",{children:V("profile.dist",{v:Math.round(s.horizontal)})}),P("span",{children:V("profile.delta",{v:Math.round(a)})}),P("span",{children:V("profile.slope",{v:s.slopeDeg.toFixed(1)})}),P("span",{children:V("profile.ve",{v:o.ve.toFixed(2)})})]}),P("div",{class:"seg-row",children:[P("button",{type:"button",class:`seg${n.profileMode==="abs"?" is-on":""}`,onClick:()=>bd("abs"),children:V("profile.abs")}),P("button",{type:"button",class:`seg${n.profileMode==="rel"?" is-on":""}`,onClick:()=>bd("rel"),children:V("profile.rel")})]}),P("div",{class:"btn-row",children:[P("button",{type:"button",class:"btn btn-mini",onClick:X1,children:V("profile.pickA")}),P("button",{type:"button",class:"btn btn-mini",onClick:()=>Yi([-.75,-.35],[.75,.35]),children:V("profile.reset")})]}),n.profilePick&&P("p",{class:"win-hint",children:n.profilePick==="a"?V("profile.pickA"):V("profile.pickB")})]})}let xl={key:"",data:null};function pw(n){const t=`${n.version}|${n.rain}|${n.steps}|${n.houses.filter(e=>e.damaged).length}`;return xl.key!==t&&(xl={key:t,data:ZS(n)}),xl.data}function Ps({pct:n,tone:t}){return P("div",{class:"meter",children:P("span",{class:`meter-fill tone-${t}`,style:{width:`${Math.max(0,Math.min(100,n))}%`}})})}function mw(){un();const n=ie();if(!n)return null;const t=pw(n),e=t.fos,i=t.debris;return P("div",{class:"threshold",children:[P("section",{children:[P("h4",{children:V("threshold.fos")}),P("p",{class:"win-hint",children:V("threshold.fosRule")}),P("div",{class:"kv",children:[P("span",{children:V("threshold.slideArea",{v:e.slidePct.toFixed(1)})}),P("span",{children:["FoS ",e.meanFos.toFixed(2)]})]}),P(Ps,{pct:e.slidePct+e.warnPct,tone:"warn"}),P(Ps,{pct:e.slidePct,tone:"bad"}),P("div",{class:"kv",children:P("span",{children:V("threshold.pore",{v:e.poreRatio.toFixed(2)})})}),P("div",{class:"kv",children:P("span",{children:V("threshold.root",{lo:e.rootMin,hi:e.rootMax.toFixed(0)})})})]}),P("section",{children:[P("h4",{children:V("threshold.debris")}),i.applicable?P(to,{children:[P("div",{class:"kv",children:[P("span",{children:V("threshold.rainNow",{v:i.rainNow})}),P("span",{children:i.rainCrit!=null?V("threshold.rainCrit",{v:Math.round(i.rainCrit)}):"—"})]}),P(Ps,{pct:i.rainCrit?i.rainNow/i.rainCrit*100:0,tone:i.rainCrit&&i.rainNow>=i.rainCrit?"bad":"ok"}),P("div",{class:"kv",children:[P("span",{children:V("threshold.supply",{v:(i.sourceAmount/i.sourceThreshold*100).toFixed(0)})}),P("span",{children:V("threshold.start",{n:i.startCount})})]}),P("div",{class:"kv",children:P("span",{children:V("threshold.shear",{a:i.tau.toFixed(1),b:i.tauC.toFixed(1)})})}),P(Ps,{pct:i.tauC>0?i.tau/i.tauC*100:0,tone:i.tau>=i.tauC?"bad":"ok"})]}):P("p",{class:"win-hint",children:V("threshold.noDebris")})]}),P("section",{children:[P("h4",{children:V("threshold.damage")}),P("p",{class:"win-hint",children:V("threshold.damageRule")}),P("ul",{class:"house-list",children:t.houses.map(o=>P("li",{class:o.damaged?"is-bad":o.relocated?"is-moved":"",children:V("threshold.houseLine",{n:o.n,pos:o.relocated?V("pos.new"):V("pos.orig"),cause:V("cause."+o.cause),metric:Number(o.damaged?o.metric:o.deposit||0).toFixed(2)})},o.n))})]})]})}function gw(){const n=un(),t=ie();if(!t)return null;if(!n.borehole)return P("div",{class:"borehole-empty",children:[P("p",{class:"win-hint",children:V("borehole.noPick")}),P("button",{type:"button",class:"btn btn-mini",onClick:wd,children:V("top.winBorehole")})]});const e=KS(t,n.borehole.i,n.borehole.j),i=Math.max(.5,e.soilZ),o=i+1.6,r=22,s=200,a=h=>r+h/o*s,c=Math.min(.35,i*.3),l=Math.min(i,e.waterDepthM),f=[["borehole.elev",`${e.elev.toFixed(0)} m`],["borehole.slope",`${e.slope.toFixed(1)}°`],["borehole.aspect",`${e.aspect.toFixed(0)}°`],["borehole.catchment",`${Math.round(e.catchmentM2).toLocaleString()} m²`],["borehole.phi",`${e.phiDeg.toFixed(0)}°`],["borehole.cohesion",`${e.cohesion.toFixed(1)} kPa`],["borehole.fos",e.fos.toFixed(2)],["borehole.temp",`${e.temp.toFixed(1)} ℃`],["borehole.precip",`${e.precip.toFixed(0)} mm/d`],["borehole.depth",`${i.toFixed(1)} m`]];return P("div",{class:"borehole",children:[P("svg",{viewBox:"0 0 320 244",class:"borehole-svg",role:"img","aria-label":V("win.borehole"),children:[P("rect",{x:"22",y:r,width:"54",height:s,fill:"#d9d0bd",stroke:"#3b3a36",strokeWidth:"1.2"}),P("rect",{x:"22",y:r,width:"54",height:a(c)-r,fill:"#5d7f3c",stroke:"#3b3a36",strokeWidth:"0.8"}),P("rect",{x:"22",y:a(c),width:"54",height:a(i)-a(c),fill:"#b08b5f",stroke:"#3b3a36",strokeWidth:"0.8"}),P("rect",{x:"22",y:a(i),width:"54",height:s-(a(i)-r),fill:"#7c7f86",stroke:"#3b3a36",strokeWidth:"0.8"}),P("line",{x1:"12",y1:a(l),x2:"86",y2:a(l),stroke:"#1d64d8",strokeWidth:"1.6",strokeDasharray:"5 3"}),P("text",{x:"90",y:a(l)+4,fontSize:"10",fill:"#1d64d8",fontFamily:"sans-serif",children:V("borehole.water")}),P("text",{x:"28",y:r+14,fontSize:"10",fill:"#f4f4ee",fontFamily:"sans-serif",children:V("borehole.veg")}),P("text",{x:"28",y:a(c)+14,fontSize:"10",fill:"#2b2012",fontFamily:"sans-serif",children:V("borehole.weathered")}),P("text",{x:"28",y:a(i)+14,fontSize:"10",fill:"#f2f2f2",fontFamily:"sans-serif",children:V("borehole.bedrock")}),P("text",{x:"10",y:r-6,fontSize:"9",fill:"currentColor",fontFamily:"monospace",children:"0 m"}),P("text",{x:"10",y:r+s+10,fontSize:"9",fill:"currentColor",fontFamily:"monospace",children:["-",o.toFixed(1)," m"]})]}),P("dl",{class:"bore-list",children:f.map(([h,u])=>P("div",{children:[P("dt",{children:V(h,{v:""}).replace(/\s*$/,"").split(" ")[0]}),P("dd",{children:u})]},h))}),P("button",{type:"button",class:"btn btn-mini",onClick:wd,children:V("borehole.noPick")})]})}const _w=["real","fos","slope","aspect","flow","elev","temp","precip"],vw=[["showContours","view.contours"],["showHachure","view.hachure"],["showKmGrid","view.kmGrid"],["showBase","view.base"],["showWind","view.windArrows"],["showParts","view.parts"],["colorblind","view.colorblind"]],Mw=[["sand","soil.sand"],["loam","soil.loam"],["clay","soil.clay"]];function Hi({label:n,value:t,min:e,max:i,step:o,onChange:r,unit:s}){return P("label",{class:"slider-row",children:[P("span",{children:n}),P("input",{type:"range",min:e,max:i,step:o,value:t,onInput:a=>r(Number(a.target.value))}),P("em",{children:[t,s||""]})]})}function xw(){const n=un(),t=ie();if(!t)return null;const e=!!t.scenario.free,i=JS(t);return P("div",{class:"inspector",children:[P("section",{children:[P("h4",{children:V("inspector.layers")}),P("div",{class:"chip-grid",children:_w.map((o,r)=>P("button",{type:"button",class:`chip${n.viewMode===r?" is-on":""}`,"aria-pressed":n.viewMode===r,onClick:()=>W1(r),children:V("view."+o)},o))})]}),P("section",{children:[P("h4",{children:V("inspector.display")}),P("div",{class:"chk-grid",children:vw.map(([o,r])=>P("label",{class:"chk",children:[P("input",{type:"checkbox",checked:!!n[o],onChange:s=>Ts(o,s.target.checked)}),V(r)]},o))}),P("div",{class:"seg-row",children:[P("button",{type:"button",class:`seg${n.wireMode===0?" is-on":""}`,onClick:()=>Ts("wireMode",0),children:V("view.base")}),P("button",{type:"button",class:`seg${n.wireMode===1?" is-on":""}`,onClick:()=>Ts("wireMode",1),children:V("view.wire")}),P("button",{type:"button",class:`seg${n.wireMode===2?" is-on":""}`,onClick:()=>Ts("wireMode",2),children:V("view.xray")})]})]}),P("section",{children:[P("h4",{children:V("inspector.weather")}),P(Hi,{label:V("weather.windDir",{n:""}),value:Math.round(n.windDirDeg),min:0,max:360,step:5,unit:"°",onChange:o=>e&&_l({windDirDeg:o})}),P(Hi,{label:V("weather.windSpeed",{n:""}),value:Math.round(n.windSpeed),min:0,max:20,step:1,unit:" m/s",onChange:o=>e&&_l({windSpeed:o})}),P(Hi,{label:V("weather.t0",{n:""}),value:Math.round(n.seaTemp),min:0,max:38,step:1,unit:" ℃",onChange:o=>e&&_l({t0:o})}),P(Hi,{label:"☀",value:Math.round(n.sunHour),min:5,max:20,step:1,unit:" h",onChange:G1}),P("div",{class:"kv",children:P("span",{children:V("weather.summitTemp",{v:i.summitTemp.toFixed(1)})})}),P("div",{class:"kv",children:P("span",{children:V("weather.windward",{v:i.meanPrecipWindward.toFixed(0)})})}),P("div",{class:"kv",children:P("span",{children:V("weather.leeward",{v:i.meanPrecipLeeward.toFixed(0)})})}),P("div",{class:"kv",children:P("span",{children:V("weather.foehn",{v:i.maxDelta.toFixed(1)})})})]}),P("section",{children:[P("h4",{children:[V("inspector.geo")," ",e?"":`· ${V("geo.labOnly")}`]}),P("div",{class:"seg-row",children:Mw.map(([o,r])=>P("button",{type:"button",class:`seg${n.soil===o?" is-on":""}`,disabled:!e,onClick:()=>B1(o),children:V(r)},o))}),P(Hi,{label:V("geo.soilZ",{n:""}),value:n.soilZ,min:.5,max:5,step:.1,unit:" m",onChange:o=>e&&z1(o)}),P(Hi,{label:V("geo.veg",{n:""}),value:Math.round(n.baseVeg*100),min:0,max:100,step:5,unit:"%",onChange:o=>e&&H1(o/100)}),P(Hi,{label:V("geo.ve",{n:""}),value:n.ve.toFixed(2),min:.5,max:5,step:.05,unit:"×",onChange:o=>k1(o)})]})]})}function yw(n){if(!n)return"—";const t=n.works||{forest:0,ditch:0,wall:0};return`${t.forest} / ${t.ditch} / ${t.wall}`}function bw(n,t,e){return n==null||t==null||n===t?"":(e?n<t:n>t)?"is-better":"is-worse"}function Sw(){const n=un(),t=n.plans.A,e=n.plans.B,i=!!n.result,o=[["compare.budget",s=>s?String(s.budgetLeft):"—",!0],["compare.works",s=>yw(s),null],["compare.damaged",s=>s?String(s.damaged):"—",!0],["compare.stars",s=>s?"★".repeat(s.stars)||"0":"—",!1],["compare.volume",s=>s?`${Math.round(s.slideVolumeM3||0)} m³`:"—",!0]],r=(s,a)=>s?a===0?s.budgetLeft:a===2?s.damaged:a===3?s.stars:a===4?s.slideVolumeM3:null:null;return P("div",{class:"plans",children:[P("div",{class:"btn-row",children:[P("button",{type:"button",class:"btn btn-mini",disabled:!i,onClick:()=>Md("A"),children:V("compare.saveA")}),P("button",{type:"button",class:"btn btn-mini",disabled:!i,onClick:()=>Md("B"),children:V("compare.saveB")})]}),!t&&!e?P("p",{class:"win-hint",children:V("compare.empty")}):P("table",{class:"plan-table",children:[P("thead",{children:P("tr",{children:[P("th",{}),P("th",{children:V("compare.planA")}),P("th",{children:V("compare.planB")})]})}),P("tbody",{children:o.map(([s,a,c],l)=>{const f=r(t&&t.metrics,l),h=r(e&&e.metrics,l),u=c==null?"":bw(f,h,c);return P("tr",{children:[P("td",{children:V(s)}),P("td",{class:u,children:a(t&&t.metrics)}),P("td",{class:u,children:a(e&&e.metrics)})]},s)})})]}),P("div",{class:"btn-row",children:[t&&P("button",{type:"button",class:"btn btn-mini",onClick:()=>xd("A"),children:[V("compare.planA")," ↺"]}),t&&P("button",{type:"button",class:"btn btn-mini",onClick:()=>yd("A"),children:["× ",V("compare.planA")]}),e&&P("button",{type:"button",class:"btn btn-mini",onClick:()=>xd("B"),children:[V("compare.planB")," ↺"]}),e&&P("button",{type:"button",class:"btn btn-mini",onClick:()=>yd("B"),children:["× ",V("compare.planB")]})]})]})}function ww(){const n=Qn(null);return On(()=>{const t=n.current;if(!t)return;const e=new Map;let i=0;const o=(l,f)=>{let h=e.get(l);return h||(h=document.createElement("div"),h.className=f,t.appendChild(h),e.set(l,h)),h},r=new Set,s={x:0,y:0,visible:!1},a=(l,f,h,u,p,d,_=0)=>{const g=o(l,f);if(Er.project(u,p,d,s),!s.visible){g.style.display="none";return}g.style.display="",g.textContent!==h&&(g.textContent=h),g.style.transform=`translate(${Math.round(s.x)}px, ${Math.round(s.y-_)}px)`,r.add(l)},c=()=>{i=requestAnimationFrame(c);const l=ie(),f=Vt();if(!l||!Er.project)return;r.clear();const h=l.grid,u=f,p=h.sample(u.profile.a[0],u.profile.a[1]),d=h.sample(u.profile.b[0],u.profile.b[1]);a("ab-a","scene-tag tag-a",`A · ${Math.round(p)} m`,u.profile.a[0],he(p,l.datum,l.ve)+.21,-u.profile.a[1],6),a("ab-b","scene-tag tag-b",`B · ${Math.round(d)} m`,u.profile.b[0],he(d,l.datum,l.ve)+.21,-u.profile.b[1],6);let _=0,g=0,m=0,x=0,b=0,v=0;for(const w of l.houses)w.relocated?(x+=w.x,b+=w.y,v++):(_+=w.x,g+=w.y,m++);if(m>0){const w=_/m,T=g/m,A=he(h.sample(w,T),l.datum,l.ve)+.24;a("village","scene-tag tag-village",V("label.village",{n:m}),w,A,-T,4)}if(v>0){const w=x/v,T=b/v,A=he(h.sample(w,T),l.datum,l.ve)+.24;a("village-new","scene-tag tag-new",V("label.villageNew",{n:v}),w,A,-T,4)}if(u.showParts){const w=Ap(l)||[];for(let T=0;T<w.length;T++){const A=w[T],E=he(h.sample(A.x,A.y),l.datum,l.ve)+.11;a(`part-${T}`,"scene-tag tag-part",A.text||A.kind,A.x,E,-A.y,4)}}if(u.measureMode&&u.measureA&&u.measureB){const w=Ep(h,u.measureA,u.measureB),T=(u.measureA[0]+u.measureB[0])/2,A=(u.measureA[1]+u.measureB[1])/2,E=he(h.sample(T,A),l.datum,l.ve)+.08;a("measure","scene-tag tag-measure",V("label.dist",{dh:Math.round(w.horizontal),ds:Math.round(w.surface),dz:Math.round(w.dz)}),T,E,-A,4)}else u.measureMode&&u.measureA&&a("measure","scene-tag tag-measure",V("measure.hint"),u.measureA[0],he(h.sample(u.measureA[0],u.measureA[1]),l.datum,l.ve)+.16,-u.measureA[1],4);if(u.hoverHouse){const w=u.hoverHouse,T=he(h.sample(w.x,w.y),l.datum,l.ve)+.12,A=V("hover.house",{n:w.n,d:(w.deposit||0).toFixed(2),op:w.damaged?"≥":"<",t:"0.30"});a("hover","scene-tag tag-hover",A,w.x,T,-w.y,4)}for(const[w,T]of e)r.has(w)||(T.style.display="none")};return i=requestAnimationFrame(c),()=>{cancelAnimationFrame(i);for(const l of e.values())l.remove();e.clear()}},[]),P("div",{class:"label-layer",ref:n,"aria-hidden":"true"})}function Ew(){const n=un();if(!n.lectureOpen)return null;const t=Uf().steps||[],e=Math.max(0,Math.min(t.length-1,n.lectureStep)),i=t[e];return i?P("aside",{class:"lecture-bar",role:"region","aria-label":V("lecture.title"),children:[P("div",{class:"lecture-top",children:[P("span",{class:"lecture-tag",children:[V("lecture.title")," · ",V("lecture.step",{n:e+1})]}),P("button",{type:"button",class:"ghost-btn",onClick:Fp,children:V("lecture.exit")})]}),P("h3",{children:i.title}),P("p",{children:i.body}),P("div",{class:"lecture-actions",children:[P("button",{type:"button",class:"btn",disabled:e===0,onClick:()=>Ml(e-1),children:V("lecture.prev")}),P("div",{class:"lecture-dots",role:"tablist","aria-label":V("lecture.title"),children:t.map((o,r)=>P("button",{type:"button",class:`dot${r===e?" is-on":""}`,"aria-label":`${r+1}`,"aria-current":r===e?"step":void 0,onClick:()=>Ml(r)},o.id))}),P("button",{type:"button",class:"btn btn-primary",disabled:e===t.length-1,onClick:()=>Ml(e+1),children:V("lecture.next")})]})]}):null}function Aw(){const n=un();if(On(()=>{if(n.modal!=="misconceptions")return;const e=i=>{i.key==="Escape"&&Ti()};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[n.modal]),n.modal!=="misconceptions")return null;const t=Uf().cards||[];return P("div",{class:"modal-mask",role:"dialog","aria-modal":"true","aria-label":V("misc.title"),onClick:e=>{e.target===e.currentTarget&&Ti()},children:P("div",{class:"modal-card modal-wide",children:[P("header",{class:"modal-head",children:[P("h2",{children:V("misc.title")}),P("button",{type:"button",class:"icon-btn","aria-label":V("win.close"),onClick:Ti,children:"×"})]}),P("div",{class:"misc-grid",children:t.map((e,i)=>P("article",{class:"misc-card",children:[P("div",{class:"misc-idx",children:String(i+1).padStart(2,"0")}),P("h4",{children:e.title}),P("p",{children:e.body}),P("button",{type:"button",class:"btn btn-mini",onClick:()=>Y1(e.demo),children:V("misc.demo")})]},e.id))})]})})}const la={yu2025:{authors:"Yu Bin, Peng Qiujian, Chen Long, Yang Zhiyi",year:2025,journal:"地球科学",title:"底床失稳形成泥石流的起动临界条件实验",url:"https://doi.org/10.3799/dqkx.2025.139"},yu2016:{authors:"余斌等",year:2016,journal:"水科学进展",title:"浅层滑坡诱发沟谷泥石流的地形和降雨条件",url:"https://doi.org/10.14042/j.cnki.32.1309.2016.04.008"},du2021:{authors:"Du Jun, Fan Zhongjie, Xu Wentao, Dong Linyao",year:2021,journal:"Frontiers in Earth Science",title:"Research Progress of Initial Mechanism on Debris Flow and Related Discrimination Methods: A Review",url:"https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2021.629567/full"},chow1959:{authors:"Chow V.T.",year:1959,journal:"Open-Channel Hydraulics, McGraw-Hill",title:"Open-Channel Hydraulics",url:"https://swatplus.gitbook.io/io-docs/introduction-1/channels/hyd-sed-lte.cha/mann"},wittler1993:{authors:"Wittler R.J. & Abt S.R.",year:1993,journal:"International Riprap Workshop, USBR PAP-638",title:"Shields Parameter in Low Submergence or Steep Flows",url:"https://usbr.gov/tsc/techreferences/hydraulics_lab/pubs/PAP/PAP-0638.pdf"},ocallaghan1984:{authors:"O'Callaghan J.F. & Mark D.M.",year:1984,journal:"Computer Vision, Graphics, and Image Processing",title:"The extraction of drainage networks from digital elevation data",url:"https://saga-gis.sourceforge.io/saga_tool_doc/9.8.1/ta_hydrology_1.html"},skempton1957:{authors:"Skempton A.W. & De Lory F.A.",year:1957,journal:"Proceedings of the 4th International Conference on Soil Mechanics and Foundation Engineering",title:"Stability of natural slopes in London clay",url:"http://www.cv.ic.ac.uk/intranet/Skempton/HDMS/Civils/Skempton/Web/SKEMS014.htm"},jin2003:{authors:"靳德武, 牛富俊, 陈志新, 倪万魁",year:2003,journal:"地质灾害与环境保护",title:"不同渗流条件下无限斜坡稳定性分析方法探讨",url:"https://dzhb.cdut.edu.cn/cn/article/pdf/preview/3d950369-a1ac-4f59-89af-2987d0d73863.pdf"},liu2024:{authors:"刘谢攀, 殷坤龙, 肖常贵, 陈丽霞, 曾韬睿 等",year:2024,journal:"地球科学",title:"基于 I-D-R 阈值模型的滑坡气象预警",url:"https://doi.org/10.3799/dqkx.2022.233"},huang2022:{authors:"Huang Faming, Chen Jiawu, Fan Xuanmei, Huang Jinsong, Zhou Chuangbing",year:2022,journal:"地球科学",title:"降雨型滑坡时间概率的逻辑回归拟合及连续概率滑坡危险性建模",url:"https://doi.org/10.3799/dqkx.2021.164"},koenker2001:{authors:"Koenker R. & Hallock K.F.",year:2001,journal:"Journal of Economic Perspectives",title:"Quantile Regression",url:"https://www.aeaweb.org/articles?id=10.1257/jep.15.4.143"},whipple1999:{authors:"Whipple & Tucker",year:1999,journal:"Journal of Geophysical Research",title:"Dynamics of the stream-power river incision model: Implications for height limits of mountain ranges, landscape response timescales, and research needs",url:"https://www.public.asu.edu/~kwhipple/papers/Whipple_Tucker_1999_JGR.pdf"},cao2017:{authors:"曹畅, 李旭辉, 张弥, 刘寿东, 徐家平",year:2017,journal:"环境科学",title:"中国城市热岛时空特征及其影响因子的分析",url:"https://www.hjkx.ac.cn/hjkx/ch/html/20171001.htm"}};function Tw(n){const t=la[n];if(!t)throw new Error(`citations.js 里没有登记的出处：${n}`);return`${t.authors}（${t.year}）${t.journal}`}Object.keys(la).map(n=>Tw(n));const Cw=[["citations.group.debris",["yu2025","yu2016","du2021","chow1959"]],["citations.group.slope",["wittler1993","ocallaghan1984","skempton1957","jin2003"]],["citations.group.erosion",["liu2024","huang2022","koenker2001","whipple1999","cao2017"]]];function Rw(){const n=un();if(On(()=>{if(n.modal!=="citations")return;const o=r=>{r.key==="Escape"&&Ti()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n.modal]),n.modal!=="citations")return null;const t=new Set,e=Cw.map(([o,r])=>({key:o,items:r.map(s=>la[s]).filter(Boolean).map(s=>(t.add(s.url),s))})),i=Object.values(la).filter(o=>!t.has(o.url));return i.length&&e.push({key:"citations.group.erosion",items:i}),P("div",{class:"modal-mask",role:"dialog","aria-modal":"true","aria-label":V("citations.title"),onClick:o=>{o.target===o.currentTarget&&Ti()},children:P("div",{class:"modal-card modal-narrow",children:[P("header",{class:"modal-head",children:[P("h2",{children:V("citations.title")}),P("button",{type:"button",class:"icon-btn","aria-label":V("win.close"),onClick:Ti,children:"×"})]}),P("p",{class:"modal-note",children:V("citations.note")}),P("div",{class:"citations",children:e.map(o=>P("section",{children:[P("h3",{children:V(o.key)}),P("ul",{children:o.items.map(r=>P("li",{children:[P("strong",{children:[r.authors,"（",r.year,"）",r.journal]}),P("a",{href:r.url,target:"_blank",rel:"noreferrer",children:r.title})]},r.url))})]},o.key))})]})})}function Pw(){const n=un(),[t,e]=Ir(50);if(!n.compareOpen)return null;const i=n.beforeShot,o=n.afterShot,r=t<=0?1e4:1e4/t;return P("div",{class:"compare-overlay",role:"dialog","aria-label":V("result.compare"),children:[i&&o?P("div",{class:"compare-stage",children:[P("img",{class:"compare-img",src:o,alt:V("compare.after")}),P("div",{class:"compare-before",style:{width:`${t}%`},children:P("img",{class:"compare-img",src:i,alt:V("compare.before"),style:{width:`${r}%`}})}),P("div",{class:"compare-handle",style:{left:`${t}%`},"aria-hidden":"true"}),P("span",{class:"compare-tag is-left",children:V("compare.before")}),P("span",{class:"compare-tag is-right",children:V("compare.after")})]}):P("p",{class:"compare-empty",children:V("compare.empty")}),P("div",{class:"compare-bar",children:[P("label",{children:[V("result.compare"),P("input",{type:"range",min:"0",max:"100",value:t,"aria-label":V("result.compare"),onInput:s=>e(Number(s.target.value))})]}),P("button",{type:"button",class:"btn",onClick:()=>fu(!1),children:V("win.close")})]})]})}function Dw(){const n=un();On(()=>{if(!n.result)return;const s=a=>{a.key==="Escape"&&Ro()};return window.addEventListener("keydown",s),()=>window.removeEventListener("keydown",s)},[!!n.result]);const t=n.result;if(!t)return null;const e=pa(n.scenarioId),i=Vc(t,t.budgetLeft,t.budgetMax),o=t.works||{forest:0,ditch:0,wall:0},r=(t.houses||[]).filter(s=>s.damaged||s.relocated);return P("div",{class:"modal-mask",role:"dialog","aria-modal":"true","aria-label":V("result.title"),onClick:s=>{s.target===s.currentTarget&&Ro()},children:P("div",{class:"modal-card modal-result",children:[P("header",{class:"modal-head",children:[P("h2",{children:[V("result.title")," · ",V(e.i18nKey)]}),P("button",{type:"button",class:"icon-btn","aria-label":V("win.close"),onClick:Ro,children:"×"})]}),P("div",{class:"result-hero",children:[P("div",{class:`grade grade-${i.grade}`,children:[P("strong",{children:i.grade}),P("span",{children:V("result.grade."+i.grade)}),P("em",{children:["★".repeat(i.stars),"☆".repeat(3-i.stars)]})]}),P("div",{class:"result-kpis",children:[P("div",{children:[P("b",{children:t.damaged})," / ",t.total,P("span",{children:V("dock.damaged",{n:""})})]}),P("div",{children:[P("b",{children:t.relocated||0}),P("span",{children:V("dock.relocated",{n:""})})]}),P("div",{children:[P("b",{children:Math.round(t.slideVolumeM3||0)})," m³",P("span",{children:V("compare.volume")})]}),P("div",{children:[P("b",{children:o.forest})," / ",o.ditch," / ",o.wall,P("span",{children:V("compare.works")})]})]})]}),P("p",{class:"result-goal",children:t.goalPass===!0?V("result.goalPass",{p:e.goalDamageMaxPct}):t.goalPass===!1?V("result.goalFail",{p:e.goalDamageMaxPct}):""}),P("p",{class:"result-base",children:n.baseline?V("result.baseline",{d:n.baseline.damaged,v:Math.round(n.baseline.slideVolumeM3||0)}):V("result.baselinePending")}),P("p",{class:"result-conclusion",children:V(e.conclusionKey)}),r.length>0&&P("div",{class:"result-houses",children:[P("h3",{children:V("result.houses")}),P("ul",{children:r.map(s=>P("li",{children:["#",s.n," ",s.relocated?V("pos.new"):V("pos.orig")," · ",V("cause."+s.damageCause),s.damaged?` · ${Number(s.damageMetric||0).toFixed(2)} m`:""]},s.n))})]}),P("div",{class:"result-badges",children:[P("h3",{children:V("result.badges")}),P("div",{class:"badge-row",children:[(n.badges||[]).map(s=>P("span",{class:"badge",children:V("badge."+s)},s)),(n.badges||[]).length===0&&P("span",{class:"muted",children:"—"})]}),(n.newBadges||[]).length>0&&P("p",{class:"result-new",children:V("result.newBadges",{list:n.newBadges.map(s=>V("badge."+s)).join(" / ")})})]}),P("footer",{class:"modal-actions",children:[P("button",{type:"button",class:"btn",onClick:()=>{Ro(),fu(!0)},children:V("result.compare")}),P("button",{type:"button",class:"btn",onClick:()=>Tp(),children:V("result.exportPng")}),P("button",{type:"button",class:"btn",onClick:()=>Cp(),children:V("result.exportHtml")}),P("button",{type:"button",class:"btn btn-primary",onClick:()=>{Ro(),Vp()},children:V("result.again")})]})]})})}function Lw(n){const t=n.target&&n.target.tagName;return t==="INPUT"||t==="SELECT"||t==="TEXTAREA"||n.target&&n.target.isContentEditable}function Iw(){const n=Qn(null),t=Qn(null);return On(()=>{zp(),Ko();const e=n.current;if(!e)return;y1(e);const i=x1(e);t.current=i,i.start();const o=()=>{i.resize(),l_()};window.addEventListener("resize",o);const r=s=>{if(Lw(s))return;const a=Vt();if(s.key==="Escape"){if(a.modal){Ti();return}if(a.compareOpen){fu(!1);return}if(a.lectureOpen){Fp();return}if(a.exportOpen){_i(!1);return}if(a.relocStage!=="idle"){Lf();return}if(a.brush){Sc(null);return}if(a.measureMode){Ip();return}if(a.profilePick){j1();return}if(a.result){Ro();return}return}if(!ie())return;const l=i.controls,f=i.camera,h=.08;if(s.key==="0"){qi("persp");return}if(s.key==="+"||s.key==="="||s.key==="-"||s.key==="_"){const d=s.key==="+"||s.key==="="?.9:1.1,_=f.position.clone().sub(l.target).multiplyScalar(d),g=_.length();g>=l.minDistance&&g<=l.maxDistance&&(f.position.copy(l.target).add(_),l.update()),s.preventDefault();return}const p={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[s.key];if(p&&!(s.target&&s.target.classList&&s.target.classList.contains("contour-canvas")))if(s.preventDefault(),s.shiftKey){const d=f.position.clone().sub(l.target),_=p[0]*.09,g=p[1]*.06,m=Math.hypot(d.x,d.z),x=Math.atan2(d.x,d.z)+_;let b=Math.max(.12,d.y-g*m);d.set(Math.sin(x)*m,b,Math.cos(x)*m),f.position.copy(l.target).add(d),l.update()}else{const d=l.target.clone().sub(f.position);d.y=0,d.normalize();const _={x:-d.z,z:d.x},g=(_.x*p[0]+d.x*-p[1])*h,m=(_.z*p[0]+d.z*-p[1])*h;l.target.x+=g,l.target.z+=m,f.position.x+=g,f.position.z+=m,l.update()}};return window.addEventListener("keydown",r),()=>{window.removeEventListener("resize",o),window.removeEventListener("keydown",r),i.dispose(),t.current=null}},[]),P("div",{class:"app-shell",children:[P("div",{class:"stage",children:[P("canvas",{ref:n,class:"scene-canvas","aria-label":"3D 地形沙盘"}),P(ww,{}),P(Pw,{}),P(Ew,{})]}),P(sw,{}),P(uw,{}),P(To,{id:"contour2d",children:P(dw,{})}),P(To,{id:"profile",children:P(fw,{})}),P(To,{id:"threshold",children:P(mw,{})}),P(To,{id:"borehole",children:P(gw,{})}),P(To,{id:"inspector",children:P(xw,{})}),P(To,{id:"compare",children:P(Sw,{})}),P(Aw,{}),P(Rw,{}),P(Dw,{})]})}zp();Ko();im(P(Iw,{}),document.getElementById("app"));
