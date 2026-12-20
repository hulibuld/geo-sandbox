(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))i(o);new MutationObserver(o=>{for(const r of o)if(r.type==="childList")for(const s of r.addedNodes)s.tagName==="LINK"&&s.rel==="modulepreload"&&i(s)}).observe(document,{childList:!0,subtree:!0});function e(o){const r={};return o.integrity&&(r.integrity=o.integrity),o.referrerPolicy&&(r.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?r.credentials="include":o.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(o){if(o.ep)return;o.ep=!0;const r=e(o);fetch(o.href,r)}})();var sa,pe,Td,gi,Su,Cd,Rd,Ma,Ts,xr,Pd,Sc,xl,Ml,Gs={},Vs=[],$p=/acit|ex(?:s|g|n|p|$)|rph|grid|ows|mnc|ntw|ine[ch]|zoo|^ord|itera/i,aa=Array.isArray;function Kn(n,t){for(var e in t)n[e]=t[e];return n}function wc(n){n&&n.parentNode&&n.parentNode.removeChild(n)}function Yp(n,t,e){var i,o,r,s={};for(r in t)r=="key"?i=t[r]:r=="ref"?o=t[r]:s[r]=t[r];if(arguments.length>2&&(s.children=arguments.length>3?sa.call(arguments,2):e),typeof n=="function"&&n.defaultProps!=null)for(r in n.defaultProps)s[r]===void 0&&(s[r]=n.defaultProps[r]);return Cs(n,s,i,o,null)}function Cs(n,t,e,i,o){var r={type:n,props:t,key:e,ref:i,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:o??++Td,__i:-1,__u:0};return o==null&&pe.vnode!=null&&pe.vnode(r),r}function Ji(n){return n.children}function Rs(n,t){this.props=n,this.context=t}function Qi(n,t){if(t==null)return n.__?Qi(n.__,n.__i+1):null;for(var e;t<n.__k.length;t++)if((e=n.__k[t])!=null&&e.__e!=null)return e.__e;return typeof n.type=="function"?Qi(n):null}function Kp(n){if(n.__P&&n.__d){var t=n.__v,e=t.__e,i=[],o=[],r=Kn({},t);r.__v=t.__v+1,pe.vnode&&pe.vnode(r),Ec(n.__P,r,t,n.__n,n.__P.namespaceURI,32&t.__u?[e]:null,i,e??Qi(t),!!(32&t.__u),o),r.__v=t.__v,r.__.__k[r.__i]=r,Ud(i,r,o),t.__e=t.__=null,r.__e!=e&&Dd(r)}}function Dd(n){if((n=n.__)!=null&&n.__c!=null)return n.__e=n.__c.base=null,n.__k.some(function(t){if(t!=null&&t.__e!=null)return n.__e=n.__c.base=t.__e}),Dd(n)}function wu(n){(!n.__d&&(n.__d=!0)&&gi.push(n)&&!Ws.__r++||Su!=pe.debounceRendering)&&((Su=pe.debounceRendering)||Cd)(Ws)}function Ws(){try{for(var n,t=1;gi.length;)gi.length>t&&gi.sort(Rd),n=gi.shift(),t=gi.length,Kp(n)}finally{gi.length=Ws.__r=0}}function Ld(n,t,e,i,o,r,s,a,c,l,d){var h,u,p,f,_,g,m=i&&i.__k||Vs,x=t.length;for(c=Zp(e,t,m,c,x),h=0;h<x;h++)(p=e.__k[h])!=null&&(u=p.__i!=-1&&m[p.__i]||Gs,p.__i=h,g=Ec(n,p,u,o,r,s,a,c,l,d),f=p.__e,p.ref&&u.ref!=p.ref&&(u.ref&&Ac(u.ref,null,p),d.push(p.ref,p.__c||f,p)),_==null&&f!=null&&(_=f),4&p.__u?(c=Id(p,c,n),u.__e&&(u.__e=null)):typeof p.type=="function"&&g!==void 0?c=g:f&&(c=f.nextSibling),p.__u&=-7);return e.__e=_,c}function Zp(n,t,e,i,o){var r,s,a,c,l,d=e.length,h=d,u=0;for(n.__k=new Array(o),r=0;r<o;r++)(s=t[r])!=null&&typeof s!="boolean"&&typeof s!="function"?(typeof s=="string"||typeof s=="number"||typeof s=="bigint"||s.constructor==String?s=n.__k[r]=Cs(null,s,null,null,null):aa(s)?s=n.__k[r]=Cs(Ji,{children:s},null,null,null):s.constructor===void 0&&s.__b>0?s=n.__k[r]=Cs(s.type,s.props,s.key,s.ref?s.ref:null,s.__v):n.__k[r]=s,c=r+u,s.__=n,s.__b=n.__b+1,a=null,(l=s.__i=Jp(s,e,c,h))!=-1&&(h--,(a=e[l])&&(a.__u|=2)),a==null||a.__v==null?(l==-1&&(o>d?u--:o<d&&u++),typeof s.type!="function"&&(s.__u|=4)):l!=c&&(l==c-1?u--:l==c+1?u++:(l>c?u--:u++,s.__u|=4))):n.__k[r]=null;if(h)for(r=0;r<d;r++)(a=e[r])!=null&&(2&a.__u)==0&&(a.__e==i&&(i=Qi(a)),Od(a,a));return i}function Id(n,t,e){var i,o;if(typeof n.type=="function"){for(i=n.__k,o=0;i&&o<i.length;o++)i[o]&&(i[o].__=n,t=Id(i[o],t,e));return t}n.__e!=t&&(t&&n.type&&!t.parentNode&&(t=Qi(n)),t=e.insertBefore(n.__e,t||null));do t=t&&t.nextSibling;while(t!=null&&t.nodeType==8);return t}function Jp(n,t,e,i){var o,r,s,a=n.key,c=n.type,l=t[e],d=l!=null&&(2&l.__u)==0;if(l===null&&a==null||d&&a==l.key&&c==l.type)return e;if(i>(d?1:0)){for(o=e-1,r=e+1;o>=0||r<t.length;)if((l=t[s=o>=0?o--:r++])!=null&&(2&l.__u)==0&&a==l.key&&c==l.type)return s}return-1}function Eu(n,t,e){t[0]=="-"?n.setProperty(t,e??""):n[t]=e==null?"":typeof e!="number"||$p.test(t)?e:e+"px"}function kr(n,t,e,i,o){var r,s;t:if(t=="style")if(typeof e=="string")n.style.cssText=e;else{if(typeof i=="string"&&(n.style.cssText=i=""),i)for(t in i)e&&t in e||Eu(n.style,t,"");if(e)for(t in e)i&&e[t]==i[t]||Eu(n.style,t,e[t])}else if(t[0]=="o"&&t[1]=="n")r=t!=(t=t.replace(Pd,"$1")),s=t.toLowerCase(),t=s in n||t=="onFocusOut"||t=="onFocusIn"?s.slice(2):t.slice(2),n.l||(n.l={}),n.l[t+r]=e,e?i?e[xr]=i[xr]:(e[xr]=Sc,n.addEventListener(t,r?Ml:xl,r)):n.removeEventListener(t,r?Ml:xl,r);else{if(o=="http://www.w3.org/2000/svg")t=t.replace(/xlink(H|:h)/,"h").replace(/sName$/,"s");else if(t!="width"&&t!="height"&&t!="href"&&t!="list"&&t!="form"&&t!="tabIndex"&&t!="download"&&t!="rowSpan"&&t!="colSpan"&&t!="role"&&t!="popover"&&t in n)try{n[t]=e??"";break t}catch{}typeof e=="function"||(e==null||e===!1&&t[4]!="-"?n.removeAttribute(t):n.setAttribute(t,t=="popover"&&e==1?"":e))}}function Au(n){return function(t){if(this.l){var e=this.l[t.type+n];if(t[Ts]==null)t[Ts]=Sc++;else if(t[Ts]<e[xr])return;return e(pe.event?pe.event(t):t)}}}function Ec(n,t,e,i,o,r,s,a,c,l){var d,h,u,p,f,_,g,m,x,b,v,w,E,T,C,y,M=t.type;if(t.constructor!==void 0)return null;128&e.__u&&(c=!!(32&e.__u),r=[a=t.__e=e.__e]),(d=pe.__b)&&d(t);t:if(typeof M=="function"){h=s.length;try{if(x=t.props,b=M.prototype&&M.prototype.render,v=(d=M.contextType)&&i[d.__c],w=d?v?v.props.value:d.__:i,e.__c?m=(u=t.__c=e.__c).__=u.__E:(b?t.__c=u=new M(x,w):(t.__c=u=new Rs(x,w),u.constructor=M,u.render=tm),v&&v.sub(u),u.state||(u.state={}),u.__n=i,p=u.__d=!0,u.__h=[],u._sb=[]),b&&u.__s==null&&(u.__s=u.state),b&&M.getDerivedStateFromProps!=null&&(u.__s==u.state&&(u.__s=Kn({},u.__s)),Kn(u.__s,M.getDerivedStateFromProps(x,u.__s))),f=u.props,_=u.state,u.__v=t,p)b&&M.getDerivedStateFromProps==null&&u.componentWillMount!=null&&u.componentWillMount(),b&&u.componentDidMount!=null&&u.__h.push(u.componentDidMount);else{if(b&&M.getDerivedStateFromProps==null&&x!==f&&u.componentWillReceiveProps!=null&&u.componentWillReceiveProps(x,w),t.__v==e.__v||!u.__e&&u.shouldComponentUpdate!=null&&u.shouldComponentUpdate(x,u.__s,w)===!1){t.__v!=e.__v&&(u.props=x,u.state=u.__s,u.__d=!1),t.__e=e.__e,t.__k=e.__k,t.__k.some(function(S){S&&(S.__=t)}),Vs.push.apply(u.__h,u._sb),u._sb=[],u.__h.length&&s.push(u),a=Qi(e);break t}u.componentWillUpdate!=null&&u.componentWillUpdate(x,u.__s,w),b&&u.componentDidUpdate!=null&&u.__h.push(function(){u.componentDidUpdate(f,_,g)})}if(u.context=w,u.props=x,u.__P=n,u.__e=!1,E=pe.__r,T=0,b)u.state=u.__s,u.__d=!1,E&&E(t),d=u.render(u.props,u.state,u.context),Vs.push.apply(u.__h,u._sb),u._sb=[];else do u.__d=!1,E&&E(t),d=u.render(u.props,u.state,u.context),u.state=u.__s;while(u.__d&&++T<25);u.state=u.__s,u.getChildContext!=null&&(i=Kn(Kn({},i),u.getChildContext())),b&&!p&&u.getSnapshotBeforeUpdate!=null&&(g=u.getSnapshotBeforeUpdate(f,_)),C=d!=null&&d.type===Ji&&d.key==null?Fd(d.props.children):d,a=Ld(n,aa(C)?C:[C],t,e,i,o,r,s,a,c,l),u.base=t.__e,t.__u&=-161,u.__h.length&&s.push(u),m&&(u.__E=u.__=null)}catch(S){if(s.length=h,t.__v=null,c||r!=null){if(S.then){for(t.__u|=c?160:128;a&&a.nodeType==8&&a.nextSibling;)a=a.nextSibling;r!=null&&(r[r.indexOf(a)]=null),t.__e=a}else if(r!=null)for(y=r.length;y--;)wc(r[y])}else t.__e=e.__e;t.__k==null&&(t.__k=e.__k||[]),S.then||Nd(t),pe.__e(S,t,e)}}else r==null&&t.__v==e.__v?(t.__k=e.__k,t.__e=e.__e):a=t.__e=Qp(e.__e,t,e,i,o,r,s,c,l);return(d=pe.diffed)&&d(t),128&t.__u?void 0:a}function Nd(n){n&&(n.__c&&(n.__c.__e=!0),n.__k&&n.__k.some(Nd))}function Ud(n,t,e){for(var i=0;i<e.length;i++)Ac(e[i],e[++i],e[++i]);pe.__c&&pe.__c(t,n),n.some(function(o){try{n=o.__h,o.__h=[],n.some(function(r){r.call(o)})}catch(r){pe.__e(r,o.__v)}})}function Fd(n){return typeof n!="object"||n==null||n.__b>0?n:aa(n)?n.map(Fd):n.constructor!==void 0?null:Kn({},n)}function Qp(n,t,e,i,o,r,s,a,c){var l,d,h,u,p,f,_,g=e.props||Gs,m=t.props,x=t.type;if(x=="svg"?o="http://www.w3.org/2000/svg":x=="math"?o="http://www.w3.org/1998/Math/MathML":o||(o="http://www.w3.org/1999/xhtml"),r!=null){for(l=0;l<r.length;l++)if((p=r[l])&&"setAttribute"in p==!!x&&(x?p.localName==x:p.nodeType==3)){n=p,r[l]=null;break}}if(n==null){if(x==null)return document.createTextNode(m);n=document.createElementNS(o,x,m.is&&m),a&&(pe.__m&&pe.__m(t,r),a=!1),r=null}if(x==null)g===m||a&&n.data==m||(n.data=m);else{if(r=x=="textarea"&&m.defaultValue!=null?null:r&&sa.call(n.childNodes),!a&&r!=null)for(g={},l=0;l<n.attributes.length;l++)g[(p=n.attributes[l]).name]=p.value;for(l in g)p=g[l],l=="dangerouslySetInnerHTML"?h=p:l=="children"||l in m||l=="value"&&"defaultValue"in m||l=="checked"&&"defaultChecked"in m||kr(n,l,null,p,o);for(l in m)p=m[l],l=="children"?u=p:l=="dangerouslySetInnerHTML"?d=p:l=="value"?f=p:l=="checked"?_=p:a&&typeof p!="function"||g[l]===p||kr(n,l,p,g[l],o);if(d)a||h&&(d.__html==h.__html||d.__html==n.innerHTML)||(n.innerHTML=d.__html),t.__k=[];else if(h&&(n.innerHTML=""),Ld(t.type=="template"?n.content:n,aa(u)?u:[u],t,e,i,x=="foreignObject"?"http://www.w3.org/1999/xhtml":o,r,s,r?r[0]:e.__k&&Qi(e,0),a,c),r!=null)for(l=r.length;l--;)wc(r[l]);a&&x!="textarea"||(l="value",x=="progress"&&f==null?n.removeAttribute("value"):f!=null&&(f!==n[l]||x=="progress"&&!f||x=="option"&&f!=g[l])&&kr(n,l,f,g[l],o),l="checked",_!=null&&_!=n[l]&&kr(n,l,_,g[l],o))}return n}function Ac(n,t,e){try{if(typeof n=="function"){var i=typeof n.__u=="function";i&&n.__u(),i&&t==null||(n.__u=n(t))}else n.current=t}catch(o){pe.__e(o,e)}}function Od(n,t,e){var i,o;if(pe.unmount&&pe.unmount(n),(i=n.ref)&&(i.current&&i.current!=n.__e||Ac(i,null,t)),(i=n.__c)!=null){if(i.componentWillUnmount)try{i.componentWillUnmount()}catch(r){pe.__e(r,t)}i.base=i.__P=i.__n=null}if(i=n.__k)for(o=0;o<i.length;o++)i[o]&&Od(i[o],t,e||typeof n.type!="function");e||wc(n.__e),n.__c=n.__=n.__e=void 0}function tm(n,t,e){return this.constructor(n,e)}function em(n,t,e){var i,o,r,s;t==document&&(t=document.documentElement),pe.__&&pe.__(n,t),o=(i=!1)?null:t.__k,r=[],s=[],Ec(t,n=t.__k=Yp(Ji,null,[n]),o||Gs,Gs,t.namespaceURI,o?null:t.firstChild?sa.call(t.childNodes):null,r,o?o.__e:t.firstChild,i,s),Ud(r,n,s),n.props.children=null}sa=Vs.slice,pe={__e:function(n,t,e,i){for(var o,r,s;t=t.__;)if((o=t.__c)&&!o.__)try{if((r=o.constructor)&&r.getDerivedStateFromError!=null&&(o.setState(r.getDerivedStateFromError(n)),s=o.__d),o.componentDidCatch!=null&&(o.componentDidCatch(n,i||{}),s=o.__d),s)return o.__E=o}catch(a){n=a}throw n}},Td=0,Rs.prototype.setState=function(n,t){var e;e=this.__s!=null&&this.__s!=this.state?this.__s:this.__s=Kn({},this.state),typeof n=="function"&&(n=n(Kn({},e),this.props)),n&&Kn(e,n),n!=null&&this.__v&&(t&&this._sb.push(t),wu(this))},Rs.prototype.forceUpdate=function(n){this.__v&&(this.__e=!0,n&&this.__h.push(n),wu(this))},Rs.prototype.render=Ji,gi=[],Cd=typeof Promise=="function"?Promise.prototype.then.bind(Promise.resolve()):setTimeout,Rd=function(n,t){return n.__v.__b-t.__v.__b},Ws.__r=0,Ma=Math.random().toString(8),Ts="__d"+Ma,xr="__a"+Ma,Pd=/(PointerCapture)$|Capture$/i,Sc=0,xl=Au(!1),Ml=Au(!0);var nm=0;function R(n,t,e,i,o,r){t||(t={});var s,a,c=t;if("ref"in c)for(a in c={},t)a=="ref"?s=t[a]:c[a]=t[a];var l={type:n,props:c,key:e,ref:s,__k:null,__:null,__b:0,__e:null,__c:null,constructor:void 0,__v:--nm,__i:-1,__u:0,__source:o,__self:r};if(typeof n=="function"&&(s=n.defaultProps))for(a in s)c[a]===void 0&&(c[a]=s[a]);return pe.vnode&&pe.vnode(l),l}var br,Ce,ya,Tu,Xs=0,kd=[],De=pe,Cu=De.__b,Ru=De.__r,Pu=De.diffed,Du=De.__c,Lu=De.unmount,Iu=De.__;function Tc(n,t){De.__h&&De.__h(Ce,n,Xs||t),Xs=0;var e=Ce.__H||(Ce.__H={__:[],__h:[]});return n>=e.__.length&&e.__.push({}),e.__[n]}function Rr(n){return Xs=1,im(zd,n)}function im(n,t,e){var i=Tc(br++,2);if(i.t=n,!i.__c&&(i.__=[zd(void 0,t),function(a){var c=i.__N?i.__N[0]:i.__[0],l=i.t(c,a);c!==l&&(i.__N=[l,i.__[1]],i.__c.setState({}))}],i.__c=Ce,!Ce.__f)){var o=function(a,c,l){if(!i.__c.__H)return!0;var d=!1,h=i.__c.props!==a;if(i.__c.__H.__.some(function(p){if(p.__N){d=!0;var f=p.__[0];p.__=p.__N,p.__N=void 0,f!==p.__[0]&&(h=!0)}}),r){var u=r.call(this,a,c,l);return d?u||h:u}return!d||h};Ce.__f=!0;var r=Ce.shouldComponentUpdate,s=Ce.componentWillUpdate;Ce.componentWillUpdate=function(a,c,l){if(this.__e){var d=r;r=void 0,o(a,c,l),r=d}s&&s.call(this,a,c,l)},Ce.shouldComponentUpdate=o}return i.__N||i.__}function kn(n,t){var e=Tc(br++,3);!De.__s&&Bd(e.__H,t)&&(e.__=n,e.u=t,Ce.__H.__h.push(e))}function wi(n){return Xs=5,om(function(){return{current:n}},[])}function om(n,t){var e=Tc(br++,7);return Bd(e.__H,t)&&(e.__=n(),e.__H=t,e.__h=n),e.__}function rm(){for(var n;n=kd.shift();){var t=n.__H;if(n.__P&&t)try{t.__h.some(Ps),t.__h.some(yl),t.__h=[]}catch(e){t.__h=[],De.__e(e,n.__v)}}}De.__b=function(n){Ce=null,Cu&&Cu(n)},De.__=function(n,t){n&&t.__k&&t.__k.__m&&(n.__m=t.__k.__m),Iu&&Iu(n,t)},De.__r=function(n){Ru&&Ru(n),br=0;var t=(Ce=n.__c).__H;t&&(ya===Ce?(t.__h=[],Ce.__h=[],t.__.some(function(e){e.__N&&(e.__=e.__N),e.u=e.__N=void 0})):(t.__h.some(Ps),t.__h.some(yl),t.__h=[],br=0)),ya=Ce},De.diffed=function(n){Pu&&Pu(n);var t=n.__c;t&&t.__H&&(t.__H.__h.length&&(kd.push(t)!==1&&Tu===De.requestAnimationFrame||((Tu=De.requestAnimationFrame)||sm)(rm)),t.__H.__.some(function(e){e.u&&(e.__H=e.u,e.u=void 0)})),ya=Ce=null},De.__c=function(n,t){t.some(function(e){try{e.__h.some(Ps),e.__h=e.__h.filter(function(i){return!i.__||yl(i)})}catch(i){t.some(function(o){o.__h&&(o.__h=[])}),t=[],De.__e(i,e.__v)}}),Du&&Du(n,t)},De.unmount=function(n){Lu&&Lu(n);var t,e=n.__c;e&&e.__H&&(e.__H.__.some(function(i){try{Ps(i)}catch(o){t=o}}),e.__H=void 0,t&&De.__e(t,e.__v))};var Nu=typeof requestAnimationFrame=="function";function sm(n){var t,e=function(){clearTimeout(i),Nu&&cancelAnimationFrame(t),setTimeout(n)},i=setTimeout(e,35);Nu&&(t=requestAnimationFrame(e))}function Ps(n){var t=Ce,e=n.__c;typeof e=="function"&&(n.__c=void 0,e()),Ce=t}function yl(n){var t=Ce;n.__c=n.__(),Ce=t}function Bd(n,t){return!n||n.length!==t.length||t.some(function(e,i){return e!==n[i]})}function zd(n,t){return typeof t=="function"?t(n):t}let Uu=2e3;const ge={HALF:1,BASE_METERS_PER_UNIT:2e3,get METERS_PER_UNIT(){return Uu},SIZE_M:4e3,N_DEFAULT:129,N_DUNE:257,cellMeters:(n,t=Uu)=>2*t/(n-1)},Un={dx:[1,1,0,-1,-1,-1,0,1],dy:[0,1,1,1,0,-1,-1,-1],stepFactor:[1,Math.SQRT2,1,Math.SQRT2,1,Math.SQRT2,1,Math.SQRT2]},am=180/Math.PI;function lm(n){let t=n>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function cm(n){const t=lm(n);let e=null;const i=()=>{if(e!==null){const c=e;return e=null,c}let r=0;for(;r<1e-12;)r=t();const s=Math.sqrt(-2*Math.log(r)),a=2*Math.PI*t();return e=s*Math.sin(a),s*Math.cos(a)},o=(r,s)=>{if(!(r>0))return 0;if(r<1)return o(r+1,s)*Math.pow(t(),1/r);const a=r-1/3,c=1/Math.sqrt(9*a);for(;;){const l=i();let d=1+c*l;if(d<=0)continue;d=d*d*d;const h=t();if(h<1-.0331*l*l*l*l||Math.log(h)<.5*l*l+a*(1-d+Math.log(d)))return s*a*d}};return{seed:n,next:t,uniform:(r,s)=>r+(s-r)*t(),int:r=>Math.floor(t()*r),exp:r=>-Math.log(1-t())/r,gamma:o,normal:i,pick:r=>r[Math.floor(t()*r.length)]}}const Br=[1,-1,0,0,Math.SQRT1_2,-Math.SQRT1_2,Math.SQRT1_2,-Math.SQRT1_2],zr=[0,0,1,-1,Math.SQRT1_2,Math.SQRT1_2,-Math.SQRT1_2,-Math.SQRT1_2],Fu=n=>n*n*n*(n*(n*6-15)+10);function Hd(n){const t=cm(n),e=new Uint8Array(256);for(let c=0;c<256;c++)e[c]=c;for(let c=255;c>0;c--){const l=t.int(c+1),d=e[c];e[c]=e[l],e[l]=d}const i=new Uint8Array(512);for(let c=0;c<512;c++)i[c]=e[c&255];function o(c,l){const d=Math.floor(c),h=Math.floor(l),u=c-d,p=l-h,f=d&255,_=h&255,g=Fu(u),m=Fu(p),x=i[i[f]+_]&7,b=i[i[f+1]+_]&7,v=i[i[f]+_+1]&7,w=i[i[f+1]+_+1]&7,E=Br[x]*u+zr[x]*p,T=Br[b]*(u-1)+zr[b]*p,C=Br[v]*u+zr[v]*(p-1),y=Br[w]*(u-1)+zr[w]*(p-1),M=E+g*(T-E),S=C+g*(y-C);return(M+m*(S-M))*Math.SQRT2}function r(c,l,d=4,h=2,u=.5){let p=0,f=1,_=0,g=1;for(let m=0;m<d;m++)p+=f*o(c*g,l*g),_+=f,f*=u,g*=h;return _>0?p/_:0}function s(c,l,d=4){let h=0,u=1,p=0,f=1;for(let _=0;_<d;_++){let g=1-Math.abs(o(c*f,l*f));g*=g,h+=u*g,p+=u,u*=.5,f*=2}return p>0?h/p:0}function a(c,l){const d=Math.floor(c),h=Math.floor(l);let u=1/0,p=1/0;for(let f=-1;f<=1;f++)for(let _=-1;_<=1;_++){const g=d+_,m=h+f,x=i[i[g&255]+(m&255)],b=g+i[x]/255,v=m+i[x+57&255]/255,w=Math.hypot(b-c,v-l);w<u?(p=u,u=w):w<p&&(p=w)}return[u,p]}return{noise2:o,fbm:r,ridged:s,worley:a}}function um(n,t){for(const e of[n,t&&t.metersPerUnit]){const i=Number(e);if(Number.isFinite(i)&&i>0)return i}return ge.METERS_PER_UNIT}function hm({heightAt:n,N:t=ge.N_DEFAULT,smooth:e=!1,metersPerUnit:i}){const o=um(i,n),r=new Float32Array(t*t),s=2/(t-1);let a=1/0,c=-1/0;for(let l=0;l<t;l++){const d=-1+l*s;for(let h=0;h<t;h++){const u=n(-1+h*s,d);r[l*t+h]=u,u<a&&(a=u),u>c&&(c=u)}}if(e){const l=r.slice();for(let d=0;d<t;d++){const h=d>0?d-1:0,u=d<t-1?d+1:t-1;for(let p=0;p<t;p++){const f=p>0?p-1:0,_=p<t-1?p+1:t-1,g=(l[h*t+f]+2*l[h*t+p]+l[h*t+_]+2*l[d*t+f]+4*l[d*t+p]+2*l[d*t+_]+l[u*t+f]+2*l[u*t+p]+l[u*t+_])/16;r[d*t+p]=g}}a=1/0,c=-1/0;for(let d=0;d<r.length;d++){const h=r[d];h<a&&(a=h),h>c&&(c=h)}}return Gd({N:t,mpu:o,data:r,min:a,max:c})}function Gd({N:n,mpu:t,data:e,min:i,max:o}){const r=ge.cellMeters(n,t),s=2/(n-1);let a=null;const c={N:n,metersPerUnit:t,cellM:r,data:e,min:i,max:o,sample(l,d){let h=(l+ge.HALF)*.5*(n-1),u=(d+ge.HALF)*.5*(n-1);h<0?h=0:h>n-1&&(h=n-1),u<0?u=0:u>n-1&&(u=n-1);let p=Math.floor(h),f=Math.floor(u);p>n-2&&(p=n-2),f>n-2&&(f=n-2);const _=h-p,g=u-f,m=f*n+p,x=m+n,b=e[m]+(e[m+1]-e[m])*_,v=e[x]+(e[x+1]-e[x])*_;return b+(v-b)*g},slopeDeg(l,d){const h=l>0?l-1:0,u=l<n-1?l+1:n-1,p=d>0?d-1:0,f=d<n-1?d+1:n-1,_=d*n,g=(e[_+u]-e[_+h])/((u-h)*r),m=(e[f*n+l]-e[p*n+l])/((f-p)*r);return Math.atan(Math.hypot(g,m))*am},slopeField(){if(!a){a=new Float32Array(n*n);for(let l=0;l<n;l++)for(let d=0;d<n;d++)a[l*n+d]=c.slopeDeg(d,l)}return a},toWorld(l,d){return[-1+l*s,-1+d*s]}};return c}function Vd(n){const t=n.data;let e=1/0,i=-1/0;for(let o=0;o<t.length;o++){const r=t[o];r<e&&(e=r),r>i&&(i=r)}return Gd({N:n.N,mpu:n.metersPerUnit,data:t,min:e,max:i})}let $n=new Float32Array(4096),Vi=0;function dm(n,t,e,i){if(Vi+4>$n.length){const o=new Float32Array($n.length*2);o.set($n),$n=o}$n[Vi++]=n,$n[Vi++]=t,$n[Vi++]=e,$n[Vi++]=i}function Cc(n,t){const e=n.N,i=n.data,o=2/(e-1);Vi=0;const r=[0,0,0,0],s=[0,0,0,0],a=(c,l)=>{const d=l*e+c,h=d+e,u=i[d],p=i[d+1],f=i[h+1],_=i[h],g=(u>t?1:0)|(p>t?2:0)|(f>t?4:0)|(_>t?8:0);if(g===0||g===15)return;const m=-1+c*o,x=-1+l*o,b=(t-u)/(p-u);r[0]=m+b*o,s[0]=x;const v=(t-p)/(f-p);r[1]=m+o,s[1]=x+v*o;const w=(t-_)/(f-_);r[2]=m+w*o,s[2]=x+o;const E=(t-u)/(_-u);r[3]=m,s[3]=x+E*o;const T=(C,y)=>dm(r[C],s[C],r[y],s[y]);switch(g){case 1:case 14:T(3,0);break;case 2:case 13:T(0,1);break;case 3:case 12:T(3,1);break;case 4:case 11:T(1,2);break;case 6:case 9:T(0,2);break;case 7:case 8:T(3,2);break;case 5:case 10:{const C=(u+p+f+_)/4;(g===5?C>t:C<=t)?(T(0,1),T(2,3)):(T(3,0),T(1,2));break}}};for(let c=0;c<e-1;c++)for(let l=0;l<e-1;l++)a(l,c);return $n.slice(0,Vi)}function Sr(n,t,e,i){const o=n.N,r=t[0],s=t[1],a=e[0],c=e[1],l=Math.hypot(a-r,c-s)*(n.metersPerUnit||ge.METERS_PER_UNIT);let d,h;i==null?(h=n.cellM,d=Math.max(2,Math.floor(l/h+1e-9)+1)):(d=Math.max(2,Math.floor(i)),h=l/(d-1));const u=new Float32Array(d),p=new Float32Array(d),f=new Int32Array(d),_=new Int32Array(d),g=ge.HALF;for(let m=0;m<d;m++){const x=l>0?m*h/l:0,b=r+(a-r)*x,v=s+(c-s)*x;u[m]=m*h,p[m]=n.sample(b,v);let w=Math.round((b+g)*.5*(o-1)),E=Math.round((v+g)*.5*(o-1));w<0?w=0:w>o-1&&(w=o-1),E<0?E=0:E>o-1&&(E=o-1),f[m]=w,_[m]=E}return{n:d,dist:u,h:p,i:f,j:_}}function la(n){const t=n.N,e=n.data,i=n.cellM,o=t*t,r=new Int8Array(o).fill(-1),s=new Float32Array(o).fill(1),a=new Int32Array(o);for(let h=0;h<o;h++)a[h]=h;a.sort((h,u)=>e[u]-e[h]||h-u);const c=[1/i,1/(i*Math.SQRT2)],{dx:l,dy:d}=Un;for(let h=0;h<t;h++)for(let u=0;u<t;u++){const p=h*t+u,f=e[p];let _=-1,g=0;for(let m=0;m<8;m++){const x=u+l[m],b=h+d[m];if(x<0||b<0||x>=t||b>=t)continue;const v=f-e[b*t+x];if(v<=0)continue;const w=v*c[m&1];w>g&&(g=w,_=m)}r[p]=_}for(let h=0;h<o;h++){const u=a[h],p=r[u];if(p<0)continue;const f=u%t+l[p],_=(u/t|0)+d[p];s[_*t+f]+=s[u]}return{dir:r,acc:s,order:a}}const je=Math.PI/180,Xe=Math.PI*2,js=n=>n<0?0:n>1?1:n,ee=(n,t,e)=>{const i=js((e-n)/(t-n));return i*i*(3-2*i)},Ou=160,Ri=n=>n>=0?n:-Ou*(1-Math.exp(n/Ou)),fm=[{id:"part-mixed",name:"复合地形",order:101,seed:5},{id:"part-peak",name:"山顶",order:102,seed:7},{id:"part-ridge",name:"山脊",order:103,seed:9},{id:"part-valley",name:"山谷",order:104,seed:13},{id:"part-saddle",name:"鞍部",order:105,seed:17},{id:"part-cliff",name:"陡崖",order:106,seed:19},{id:"part-basin",name:"盆地",order:107,seed:29}],pm=[{id:"barchan",name:"新月形沙丘"},{id:"transverse",name:"横向沙丘链"},{id:"longitudinal",name:"纵向沙垄"}],ie={A_MIN:20,A_MAX:30,A_DEFAULT:25,SHOW_MIN:30,SHOW_MAX:150,SHOW_DEFAULT:90,ALPHA_W_DEG:12,ALPHA_L_DEG:32,BED_M:203,SPACING_NUM:1e3,KEEP_P:.55,MIN_COUNT:6,MAX_COUNT:11,JITTER:.24,SIZE_MIN:.82,ROT_DEG:8,CHAIN_KEEP_P:.32,CHAIN_MIN_COUNT:6,CHAIN_MAX_COUNT:10,CHAIN_SEG_M:250,CHAIN_TAPER_M:60,CHAIN_JITTER:.2,TRANSVERSE_LAMBDA:250,LONGITUDINAL_S:250,RIPPLE_M:[5,15],KM_STEP_M:200};function ku(n){return n/Math.tan(ie.ALPHA_L_DEG*je)}function Bu(n){return n/Math.tan(ie.ALPHA_W_DEG*je)}function Wd(n){const t=Number(n);return Number.isFinite(t)?Math.min(ie.A_MAX,Math.max(ie.A_MIN,t)):ie.A_DEFAULT}function mm(n){const t=Number(n);return Number.isFinite(t)?Math.min(ie.SHOW_MAX,Math.max(ie.SHOW_MIN,t)):ie.SHOW_DEFAULT}function Xd(n,t){const e=Wd(t);return mm(n)/e}function jd(n,t){return ge.BASE_METERS_PER_UNIT/Xd(n,t)}function Ne(n,t,e){let i=Math.imul(n|0,374761393)^Math.imul(t|0,668265263)^Math.imul(e|0,1274126177);return i=Math.imul(i^i>>>13,1274126177),i^=i>>>16,(i>>>0)/4294967296}function qo(n,t){const e=t*.137;return(i,o)=>[i*2.4+e+.3*n.fbm(i*1.05+3.7,o*1.05-5.2,2),o*2.4-e+.3*n.fbm(i*1.05-8.1,o*1.05+2.3,2)]}function Pr(n,t,e,i,o=.085){const r=Math.max(1,Math.min(8,Math.round(5*e)));return(s,a)=>{const[c,l]=i(s,a);return t*o*e*n.fbm(c,l,r)}}function Li(n,t,e,i,o){const r=n-e,s=t-i;return Math.exp(-(r*r+s*s)/(o*o))}const zu=62,gm=67;function _m(n,t){const e=900*n.heightScale,i=qo(t,n.seed),o=Pr(t,e,n.detail,i,.05),r=n.seed*1.31,s=n.seed*2.17,a=.02,c=.32;return(l,d)=>{const[h,u]=i(l,d),p=t.ridged(h*.35+1.3,u*.35-.7,5),f=130+e*Math.pow(p,1.25)+o(l,d),_=.16*Math.sin(2.3*l+r)+.05*Math.sin(5.3*l+s),g=Math.abs(d-_);if(g>=c)return Ri(f);const m=g<=a?0:(g-a)/(c-a);return Ri(zu+(f-zu)*m)}}const Bt={CELL:3,JITTER:.8,MAIN_FRAC:.35,A_MAIN:[250,380],A_SUB:[120,220],FOOT:[60,90],RATIO:[1,1.8],P:[1.6,2.2],Q:[1.45,1.8],CLUSTER_FRAC:.4,BASE:[.3,.45],BASE_R:1.7,SUMMIT_DEG:25,SLOPE_DEG:60,B_BASE:100,B_PER_A:.65,TROUGH_M:26,TROUGH_W:.3,SINK_M:38,SINK_W:.45,DOLINE_M:[32,56],DOLINE_R:[.08,.14],DOLINE_FRAC:.6,GROOVE_M:26,GROOVE_N:[4,6],GROOVE_W:[.3,.36],TEETH_M:8,GROOVE_SHADE:.2,TEETH_SHADE:.12};function vm(n,t,e,i){const o=C=>Ne(n,t,e+C),s=o(5)<Bt.MAIN_FRAC?Bt.A_MAIN[0]+(Bt.A_MAIN[1]-Bt.A_MAIN[0])*o(6):Bt.A_SUB[0]+(Bt.A_SUB[1]-Bt.A_SUB[0])*o(7),a=Bt.Q[0]+(Bt.Q[1]-Bt.Q[0])*o(9),c=Bt.RATIO[0]+(Bt.RATIO[1]-Bt.RATIO[0])*o(4),l=ge.cellMeters(ge.N_DEFAULT,i),d=(C,y,M)=>y>=C?s:s*(1-Math.pow(1-Math.pow(y/C,M),a)),h=(C,y)=>Math.max(d(C,2*l,y)/(2*l),Math.SQRT2*(d(C,l*Math.sqrt(5),y)-d(C,l,y))/(2*l)),u=Math.tan(Bt.SUMMIT_DEG*je),p=(C,y)=>h(C,y)<=u,f=Bt.P[0]+(Bt.P[1]-Bt.P[0])*o(8);let _=(Bt.B_BASE+Bt.B_PER_A*s)*(.9+.25*o(10)),g=f;if(!p(_,g)){let C=f,y=Bt.P[1];if(p(_,y)){for(let M=0;M<40;M++){const S=(C+y)/2;p(_,S)?y=S:C=S}g=y}else{g=Bt.P[1],C=_,y=1600;for(let M=0;M<40;M++){const S=(C+y)/2;p(S,g)?y=S:C=S}_=y}}const m=(g-1)/(g*a-1),x=g*a*Math.pow(m,(g-1)/g)*Math.pow(1-m,a-1);_=Math.max(_,x*s/Math.tan(Bt.SLOPE_DEG*je));const b=_*c,v=o(3)*Math.PI,w=Bt.GROOVE_N[0]+Math.floor(o(15)*(Bt.GROOVE_N[1]-Bt.GROOVE_N[0]+1)),E=Xe/w,T=[];for(let C=0;C<w;C++)T.push({az:(C+.5+.3*(o(20+C)-.5))*E,w:(Bt.GROOVE_W[0]+(Bt.GROOVE_W[1]-Bt.GROOVE_W[0])*o(40+C))*E,d:.7+.3*o(60+C)});return{x:n+.5+(o(1)-.5)*Bt.JITTER,y:t+.5+(o(2)-.5)*Bt.JITTER,cos:Math.cos(v),sin:Math.sin(v),aU:b/i*Bt.CELL,bU:_/i*Bt.CELL,A:s,pe:g,qe:a,cluster:o(11)<Bt.CLUSTER_FRAC,base:Bt.BASE[0]+(Bt.BASE[1]-Bt.BASE[0])*o(12),grooves:T}}function xm(n,t,e){const i=n.heightScale,o=qo(t,n.seed),r=Pr(t,380*i,n.detail,o,.05),s=new Map,a=(u,p)=>{const f=(u+4096)*8192+(p+4096);let _=s.get(f);return _||(_=vm(u,p,n.seed,e),s.set(f,_)),_},c=Bt.CELL,l=1.9,d=(u,p)=>{const f=u*c,_=p*c,g=Math.floor(f),m=Math.floor(_);let x=0,b=1,v=9,w=0,E=0,T=null,C=1/0,y=1/0,M=1/0;for(let $=-1;$<=1;$++)for(let q=-1;q<=1;q++){const W=a(g+q,m+$),Z=f-W.x,dt=_-W.y,yt=(Z*W.cos+dt*W.sin)/W.aU,_t=(-Z*W.sin+dt*W.cos)/W.bU,pt=Math.hypot(yt,_t);pt<C?(M=y,y=C,C=pt):pt<y?(M=y,y=pt):pt<M&&(M=pt);let F=0;if(pt<1&&(F=W.A*i*Math.pow(1-Math.pow(pt,W.pe),W.qe)),W.cluster&&pt<Bt.BASE_R){const bt=1-pt/Bt.BASE_R*(pt/Bt.BASE_R),gt=W.A*i*W.base*bt*bt;F=Math.pow(F**4+gt**4,.25)}F>x&&(x=F,b=W.A*i,v=pt,w=yt,E=_t,T=W)}const S=Bt.FOOT[0]+(Bt.FOOT[1]-Bt.FOOT[0])*(.5+.5*t.fbm(u*1.2+2.2,p*1.2-1.3,2)),P=ee(.95,1.45,C),I=Bt.TROUGH_M*(1-ee(0,Bt.TROUGH_W,y-C))*ee(-.05,.2,t.fbm(u*1.5-6.1,p*1.5+3.9,2)),N=Bt.SINK_M*(1-ee(0,Bt.SINK_W,Math.max(y-C,M-C)))*ee(.05,.3,t.fbm(u*1.7+9.4,p*1.7+.8,2)),U=u*l+5.5,O=p*l-3.3,z=Math.floor(U),B=Math.floor(O);let Q=0;for(let $=-1;$<=1;$++)for(let q=-1;q<=1;q++){const W=z+q,Z=B+$;if(Ne(W,Z,n.seed+47)>=Bt.DOLINE_FRAC)continue;const dt=W+.5+(Ne(W,Z,n.seed+41)-.5)*.8,yt=Z+.5+(Ne(W,Z,n.seed+43)-.5)*.8,_t=Bt.DOLINE_R[0]+(Bt.DOLINE_R[1]-Bt.DOLINE_R[0])*Ne(W,Z,n.seed+44),pt=Bt.DOLINE_M[0]+(Bt.DOLINE_M[1]-Bt.DOLINE_M[0])*Ne(W,Z,n.seed+45),F=Math.hypot(dt-U,yt-O)/(_t*l);F<1&&(Q=Math.max(Q,pt*(1-ee(.45,1,F))))}const J=Math.max(I,N,Q);let ct=0;if(T&&v>.25&&v<.95){const $=Math.hypot(w*T.aU,E*T.bU)*e/Bt.CELL,q=ee(80,140,$)*(1-ee(.7,.95,v));if(q>0){const W=Math.atan2(E,w);for(const Z of T.grooves){let dt=Math.abs(W-Z.az)%Xe;dt>Math.PI&&(dt=Xe-dt),dt<Z.w&&(ct=Math.max(ct,Z.d*.5*(1+Math.cos(Math.PI*dt/Z.w))))}ct*=Bt.GROOVE_M*q}}const at=Bt.TEETH_M*ee(.1,.55,t.fbm(u*24+3.1,p*24-7.3,2)),ht=.3*(1-ee(.02,.22,x/b))+.7*ee(.15,.45,v),k=.5*(.125+.875*ee(.1,.5,v)),V=S+x-J*P+at*ht-ct+k*r(u,p);return{h:Ri(V),groove:ct,teeth:at*ht}};return{heightAt:(u,p)=>d(u,p).h,ripple:(u,p)=>{const f=d(u,p);return 1-Bt.GROOVE_SHADE*(f.groove/Bt.GROOVE_M)+Bt.TEETH_SHADE*(f.teeth/Bt.TEETH_M)}}}function Mm(n){return[.08*Math.sin(n*1.7),.06*Math.cos(n*2.3)]}const To=.085,Po=.95,Hu=110,ym=30.5,bm=6,Hr=.55,ba=2.5,Sm=4.5,wm=.5,Em=[.82,.92];function bl(n,t){const e=t*Po,i=Math.tan(ym*je),o=Math.tan(bm*je),r=1-Hr;if(n>=Hr){const a=Math.min(1,(n-Hr)/r);return(i-o)*e*r*Math.pow(1-a,ba+1)/(ba+1)+o*e*(1-Math.min(1,n))}return(i-o)*e*r/(ba+1)+o*e*r+i*e*(Hr-n)}const Mr=n=>(n=(n+Math.PI)%Xe,n<0&&(n+=Xe),n-Math.PI);function qd(n,t=ge.BASE_METERS_PER_UNIT){const[e,i]=Mm(n),o=bl(To/Po,t),r=_=>Ne(_,977,n),s=15+Math.floor(r(1)*8),a=[];for(let _=0;_<s;_++)a.push({az:Mr((_+.5+.62*(r(10+_)-.5))/s*Xe),wob:.03+.04*r(40+_),freq:5+4*r(70+_),ph:Xe*r(100+_)});const c=a[0],l=Mr(c.az+(r(4)<.5?-1:1)*(75+90*r(3))*je),d=r(12)<wm,[h,u]=Em,p=h+(u-h)*r(11),f=d?{x:e+p*Po*Math.cos(l),y:i+p*Po*Math.sin(l),r:.19+.02*r(13),heightM:o*(.3+.05*r(6)),craterR:.045,dist:p,az:l}:null;return{center:[e,i],gullies:a,breach:{az:c.az,halfWidth:20*je,depthM:62+38*r(5)},side:f,tongue:{az:c.az,r0:To,length:.5+.3*r(7),halfWidth:.04+.01*r(8),heightM:12+3*r(9)}}}function Am(n,t,e){const i=n.heightScale,o=qd(n.seed,e),[r,s]=o.center,a=qo(t,n.seed),c=Pr(t,bl(To/Po,e)*i,n.detail,a),l=Po,d=Math.tan(Sm*je),h=w=>Xe*Ne(w,31,n.seed),u=h(1),p=h(2),f=h(3),_=h(4),g=h(5),m=h(6),x=h(7),b=h(8),v=(w,E)=>w.az+w.wob*Math.sin(E*w.freq+w.ph);return(w,E)=>{const T=w-r,C=E-s,y=Math.hypot(T,C),M=Math.atan2(C,T),S=y*(1+.07*Math.cos(M-x)+.04*Math.cos(2*M-b));let P=S<l?Hu+i*bl(S/l,e):Hu-(S-l)*e*d;const I=To*(1+.06*Math.cos(M-u)+.035*Math.cos(2*M-p)+.02*Math.cos(3*M-f));if(y<I){const ht=y/I;P-=210*i*Math.pow(1-ht*ht,1.5)}const N=20*Math.cos(M-_)+12*Math.cos(2*M-g)+8*Math.cos(3*M-m);P+=N*i*Math.exp(-(((y-I)/.045)**2));const U=Math.abs(Mr(M-o.breach.az));if(U<1.4*o.breach.halfWidth){const ht=1-ee(.3*o.breach.halfWidth,1.4*o.breach.halfWidth,U);P-=o.breach.depthM*i*ht*(1-ee(.9*To,To+.16,y))}const O=o.side?Math.hypot(w-o.side.x,E-o.side.y):1/0;if(o.side&&O<o.side.r){const ht=O/o.side.r;if(P+=o.side.heightM*i*Math.pow(1-Math.pow(ht,1.3),1.15),O<o.side.craterR){const k=O/o.side.craterR;P-=.22*o.side.heightM*i*Math.pow(1-k*k,1.5)}}let z=1/0,B=1/0;for(const ht of o.gullies){const k=Mr(M-v(ht,y));k>=0?k<B&&(B=k):-k<z&&(z=-k)}const Q=ee(.16*l,.46*l,y)*(1-ee(.62*l,.9*l,y))*(o.side?ee(.7*o.side.r,o.side.r,O):1),J=32*i*Q*Math.max(0,1-2*Math.min(z,B)/(z+B)),ct=y-o.tongue.r0;let at=0;if(ct>0&&ct<o.tongue.length){const ht=.6*o.tongue.halfWidth;let k=o.tongue.halfWidth*(.62+.38*Math.sqrt(ct/o.tongue.length));if(ct>o.tongue.length-ht&&(k*=Math.sqrt(Math.max(0,1-((ct-(o.tongue.length-ht))/ht)**2))),k>1e-4){const V=Math.abs(y*Mr(M-v(o.gullies[0],y)));at=(1-ee(.78*k,k,V))*ee(0,.03,ct)}}return P+=o.tongue.heightM*at-J*(1-at)+.14*c(w,E),Ri(P)}}function Rc(n){const t=n.length/2,e=new Float64Array(t);for(let i=1;i<t;i++)e[i]=e[i-1]+Math.hypot(n[2*i]-n[2*i-2],n[2*i+1]-n[2*i-1]);return{pts:n,cum:e,S:e[t-1],n:t}}function mr(n,t){const e=n.length/2,i=[];for(let o=0;o<e-1;o++){const r=o>0?o-1:o,s=o+2<e?o+2:o+1,a=n[2*r],c=n[2*r+1],l=n[2*o],d=n[2*o+1],h=n[2*o+2],u=n[2*o+3],p=n[2*s],f=n[2*s+1],_=Math.max(2,Math.ceil(Math.hypot(h-l,u-d)/t));for(let g=0;g<_;g++){const m=g/_,x=m*m,b=x*m;i.push(.5*(2*l+(h-a)*m+(2*a-5*l+4*h-p)*x+(3*l-a-3*h+p)*b),.5*(2*d+(u-c)*m+(2*c-5*d+4*u-f)*x+(3*d-c-3*u+f)*b))}}return i.push(n[2*e-2],n[2*e-1]),Rc(Float64Array.from(i))}function Sa(n,t,e,i,o,r,s,a=1.25){const c=[n,t];let l=n,d=t;for(let h=0;h<14;h+=s){const u=e+i*Math.sin(Xe*h/o+r);if(l+=Math.cos(u)*s,d+=Math.sin(u)*s,c.push(l,d),Math.abs(l)>a||Math.abs(d)>a)break}return Rc(Float64Array.from(c))}function gr(n,t){const{cum:e,pts:i,n:o}=n;t<=0&&(t=0),t>=n.S&&(t=n.S);let r=0,s=o-2;for(;r<s;){const h=r+s+1>>1;e[h]<=t?r=h:s=h-1}const a=e[r+1]-e[r],c=a>0?(t-e[r])/a:0,l=i[2*r+2]-i[2*r],d=i[2*r+3]-i[2*r+1];return[i[2*r]+l*c,i[2*r+1]+d*c,Math.atan2(d,l)]}function Wi(n,t,e=40){const i=2/e,o=new Array(e*e);for(let h=0;h<o.length;h++)o[h]=[];let r=0;for(const h of n)r+=h.n-1;const s=new Float64Array(r*5),a=new Int32Array(r*2),c=h=>{const u=Math.floor((h+1)/i);return u<0?0:u>e-1?e-1:u};let l=0;for(let h=0;h<n.length;h++){const{pts:u,n:p}=n[h];for(let f=0;f<p-1;f++,l++){const _=u[2*f],g=u[2*f+1],m=u[2*f+2]-_,x=u[2*f+3]-g;s.set([_,g,m,x,m*m+x*x],l*5),a[l*2]=h,a[l*2+1]=f;const b=c(Math.min(_,_+m)-t),v=c(Math.max(_,_+m)+t),w=c(Math.min(g,g+x)-t),E=c(Math.max(g,g+x)+t);for(let T=w;T<=E;T++)for(let C=b;C<=v;C++)o[T*e+C].push(l)}}const d={d:1/0,k:-1,v:0,t:0};return(h,u)=>{let p=Math.floor((h+1)/i),f=Math.floor((u+1)/i);p<0?p=0:p>e-1&&(p=e-1),f<0?f=0:f>e-1&&(f=e-1);const _=o[f*e+p];let g=t*t,m=-1,x=0;for(let b=0;b<_.length;b++){const v=_[b]*5,w=h-s[v],E=u-s[v+1],T=s[v+2],C=s[v+3],y=s[v+4];let M=y>0?(w*T+E*C)/y:0;M<0?M=0:M>1&&(M=1);const S=w-T*M,P=E-C*M,I=S*S+P*P;I<g&&(g=I,m=_[b],x=M)}return m<0?(d.d=1/0,d.k=-1,d):(d.d=Math.sqrt(g),d.k=a[m*2],d.v=a[m*2+1],d.t=x,d)}}function Ds(n,t){return n[t.v]+(n[t.v+1]-n[t.v])*t.t}const te={Y_BASE:-.45,LAND_SLOPE:.035,SEA_SLOPE:.08,HILL_M:34,CAPE_M:14,RIDGE_M:42,MAIN_HEAD_M:60,MAIN_MOUTH_M:-32,BAY_HEAD_T:.18,TRIB_HEAD_M:45,FLOOR_FRAC:.12,CLIFF_M:30,CLIFF_MIN_M:8,CLIFF_BACK:[6,12],CLIFF_FALL_M:.4,BEACH_DEG:3,BEACH_W_M:80,BLUFF:1,SPIT_W:.035,SPIT_M:4,EXPOSED_Y:[-.52,-.3]},Tm=n=>.5-Math.sin(Math.asin(1-2*js(n))/3);function Cm(n,t=1,e=ge.BASE_METERS_PER_UNIT){const i=Hd(n),o=S=>Math.sin(n*S),r=-.04+.08*Math.cos(n*1.1),s=[.05+.08*o(.7),.97,.34+.06*o(1.3),.74,-.2+.08*o(.9),.5,.3+.06*o(1.7),.24,-.24+.06*o(2.1),-.02,.2+.05*o(2.9),-.28,r,-.68],a=mr(s,.01),c=(S,P)=>{let I=0,N=1/0;for(let U=0;U<a.n;U++){const O=Math.hypot(a.pts[2*U]-S,a.pts[2*U+1]-P);O<N&&(N=O,I=U)}return I},l=S=>S<=te.BAY_HEAD_T?te.MAIN_HEAD_M*(1-S/te.BAY_HEAD_T):te.MAIN_MOUTH_M*(S-te.BAY_HEAD_T)/(1-te.BAY_HEAD_T),d=[{x:s[10]+.24,y:-.38,sx:.14,sy:.3,h:te.RIDGE_M},{x:r-.36,y:-.38,sx:.12,sy:.3,h:te.RIDGE_M*.9}],h=(S,P)=>{const I=P-te.Y_BASE;let N=I*e*(I>=0?te.LAND_SLOPE:te.SEA_SLOPE);const U=.3+.7*ee(-.75,-.1,P);N+=te.HILL_M*U*(.65*i.fbm(S*1.5+3.3,P*1.5-1.7,3)+.5*(i.ridged(S*2.1-5.1,P*2.1+2.9,2)-.5)),N+=6*i.fbm(S*6.5+1.3,P*6.5+8.1,3),N+=te.CAPE_M*ee(te.Y_BASE-.03,te.Y_BASE+.17,P)*(1-ee(-.2,.05,P));for(const O of d){const z=(S-O.x)/O.sx,B=(P-O.y)/O.sy;N+=O.h*Math.exp(-(z*z+B*B))}return N*t},u=[],p=(S,P,I,N)=>{const U=new Float64Array(S.n),O=new Float64Array(S.n),z=new Float64Array(S.n),B=new Float64Array(S.n);let Q=0;for(let J=0;J<S.n;J++){const ct=S.S>0?S.cum[J]/S.S:0;if(U[J]=P(ct),O[J]=I(ct),O[J]>Q&&(Q=O[J]),U[J]<0){const at=h(S.pts[2*J],S.pts[2*J+1]),ht=at>U[J]?-U[J]/(at-U[J]):1;if(ht<1){const k=Tm(ht),V=te.FLOOR_FRAC+(1-te.FLOOR_FRAC)*k;z[J]=V*O[J],B[J]=(at-U[J])*(6*k*(1-k))/((1-te.FLOOR_FRAC)*O[J]*e)}}}u.push({path:S,floor:U,w:O,dw:z,gw:B,chan:N,maxW:Q+.01})},f=(S,P)=>1+.24*i.fbm(S*7+P,.31*n,2);p(a,l,S=>(.045+.19*Math.pow(S,1.25))*f(S,1.7),{depthM:3.5,inner:.008,outer:.02,fade:!0});const _=S=>Math.pow(S,1.8)*(1+3*Math.pow(S,6))/4,g=S=>Math.max(te.TRIB_HEAD_M,h(S[0],S[1])-4),m=(S,P,I)=>{const N=-(P[1]-S[1]),U=P[0]-S[0],O=Math.hypot(N,U)||1;return[(S[0]+P[0])/2+I*N/O,(S[1]+P[1])/2+I*U/O]},x=(S,P,I,N)=>{const U=c(s[2*S],s[2*S+1]),O=a.cum[U]/a.S,z=[a.pts[2*U],a.pts[2*U+1]],B=m(z,P,.07*o(6.3+S)),Q=m(P,I,.08*o(8.1+S)),J=mr([z[0],z[1],B[0],B[1],P[0],P[1],Q[0],Q[1],I[0],I[1]],.01),ct=l(O),at=g(I);return p(J,ht=>ct+(at-ct)*_(ht),ht=>(N+(.022-N)*ht)*f(ht,5.3+S),{depthM:1.6,inner:.006,outer:.014,fade:!0}),J},b=x(2,[-.48+.06*o(3.1),.4+.05*o(2.3)],[-.9,.8],.1),v=x(3,[.58+.06*o(1.9),.14+.05*o(2.9)],[.92,.5],.1),w=x(4,[-.52+.05*o(2.7),-.1+.04*o(1.3)],[-.92,.14],.1);x(5,[.52+.05*o(4.7),-.24+.04*o(2.1)],[.93,-.1],.085);const E=(S,P,I,N)=>{const U=gr(S,P*S.S),O=u.find(ht=>ht.path===S);let z=0;for(;z<S.n-2&&S.cum[z+1]<P*S.S;)z++;const B=O.floor[z],Q=g(N),J=m(U,I,.05*o(7.9+P)),ct=m(I,N,.05*o(9.7+P)),at=mr([U[0],U[1],J[0],J[1],I[0],I[1],ct[0],ct[1],N[0],N[1]],.01);p(at,ht=>B+(Q-B)*_(ht),ht=>(.055+(.02-.055)*ht)*f(ht,9.1+P),{depthM:1.2,inner:.005,outer:.012,fade:!0})};E(b,.2,[-.36+.05*o(4.3),.62],[-.34+.06*o(3.7),.84]),E(v,.2,[.5+.05*o(5.9),.44],[.5+.06*o(1.1),.74]),E(w,.2,[-.56,-.2+.04*o(6.1)],[-.8,-.14]);const T=(S,P,I,N,U,O,z)=>({x:S,y:P,r:I,e:N,rot:U,h:O,p1:1.7*o(z),p2:4.1*o(z+2.3)}),C=[T(r-.36,-.74,.1,1.3,.3,26+12*(.5+.5*o(4.1)),1),T(r+.24,-.82,.085,1.2,-.4,32+12*(.5+.5*o(5.3)),2),T(r+.62,-.64,.11,1.5,.8,38+16*(.5+.5*o(6.7)),3),T(r-.66,-.58,.04,1.2,1.1,14,4),T(r+.4,-.74,.045,1.3,.2,16,5),T(r-.08,-.93,.035,1.1,2,12,6)],y=mr([r+.33,-.47,r+.2,-.55,r+.08,-.6,r-.02,-.63],.006),M=te.SPIT_W/2;return{valleys:u,islands:C,spit:y,spitHalf:M,landAt:h,noise:i}}function Rm(n,t,e){const i=Cm(n.seed,n.heightScale,e),o=qo(t,n.seed),r=Pr(t,150*n.heightScale,n.detail,o),s=n.heightScale,a=i.valleys.map(u=>Wi([u.path],u.maxW)),c=Wi([i.spit],3*i.spitHalf),l=Math.tan(te.BEACH_DEG*je),d=te.BEACH_W_M,h=i.noise;return(u,p)=>{let f=i.landAt(u,p),_=0;for(const x of i.islands){const b=u-x.x,v=p-x.y;if(Math.abs(b)>.26||Math.abs(v)>.26)continue;const w=Math.cos(x.rot),E=Math.sin(x.rot),T=b*w+v*E,C=(-b*E+v*w)/x.e,y=Math.atan2(C,T),M=Math.hypot(T,C)/(x.r*(1+.2*Math.sin(3*y+x.p1)+.12*Math.sin(5*y+x.p2)));M<1.5&&(_=s*x.h*.6,f=Math.max(f,s*x.h*(M<1?Math.pow(1-M*M,1.3):-3*(M-1))))}for(let x=0;x<a.length;x++){const b=a[x](u,p);if(b.k<0)continue;const v=i.valleys[x],w=b.d/Ds(v.w,b);if(w>=1)continue;const E=Ds(v.floor,b),T=js((w-te.FLOOR_FRAC)/(1-te.FLOOR_FRAC));let C=E+(f-E)*T*T*(3-2*T);const y=v.chan;b.d<y.outer&&(C-=y.depthM*s*(1-ee(y.inner,y.outer,b.d))*(y.fade?1-ee(.86,1,b.v/(v.path.n-1)):1));const M=Ds(v.dw,b);if(M>0){const S=(b.d-M)*e,P=Math.abs(S),I=P<=d?l*S:S>0?l*d+(P-d)*te.BLUFF:-l*d-(P-d)*te.BLUFF;C=S>=0?Math.min(C,I):Math.max(C,I)}C<f&&(f=C)}const g=1-ee(te.EXPOSED_Y[0],te.EXPOSED_Y[1],p);if(g>0&&f>0){const b=i.landAt(u+.03,p)-i.landAt(u-.03,p),v=i.landAt(u,p+.03)-i.landAt(u,p-.03),w=Math.hypot(b,v),E=Math.max(_,w>1e-6?i.landAt(u+.09*b/w,p+.09*v/w):i.landAt(u,p+.09)),T=g*ee(te.CLIFF_BACK[0],te.CLIFF_BACK[1],E),y=Math.min(te.CLIFF_M*(1+.33*h.fbm(u*2.1+7.7,p*.6-3.1,2)),te.CLIFF_MIN_M+.9*E)*(1-Math.exp(-f/te.CLIFF_FALL_M));y>f&&(f+=T*(y-f))}const m=c(u,p);if(m.k>=0){const x=i.spitHalf*(.3+.7*(1-ee(.45,1,m.v/(i.spit.n-1)))),b=m.d<x?te.SPIT_M*(1-m.d/x*(m.d/x)):-(m.d-x)*e*1.2;b>f&&(f=b)}return Ri(f+.25*r(u,p)*js(Math.abs(f)/15))}}const Qt={BASE_M:100,RELIEF_M:2.5,WATER_M:92,MAIN_BED_M:78,MAIN_HALF:.006,MAIN_BANK:.034,TRIB_BED_M:[84,92],TRIB_HALF:.004,TRIB_BANK:.022,CHUTE_HALF:.005,CHUTE_BANK:.026,LEVEE_M:6,LEVEE_W:.075,OXBOW_BED_M:84,OXBOW_HALF:.007,OXBOW_BANK:.024,OXBOW_OFFSET:.085,BASIN_M:4.5,PALEO_M:5,PALEO_HALF:.018},Pm=Qt.WATER_M;function wa(n){let t=0,e=-1,i=-1;for(let r=0;r<n.n-1;r++)Math.abs(n.pts[2*r])>1||Math.abs(n.pts[2*r+1])>1||(e<0&&(e=r),i=r,t+=Math.hypot(n.pts[2*r+2]-n.pts[2*r],n.pts[2*r+3]-n.pts[2*r+1]));if(e<0)return{len:0,chord:0,sin:0};const o=Math.hypot(n.pts[2*i+2]-n.pts[2*e],n.pts[2*i+3]-n.pts[2*e+1]);return{len:t,chord:o,sin:o>0?t/o:0}}function Dm(n){const t=E=>Math.sin(n*E),e=(-20+3*t(.7))*je,i=1.62,o=.72,r=-1.15,s=-Math.tan(e)*1.15-.1,a=Sa(r,s,e,i,o,0,.002,1.2),c=(E,T)=>(T-s)*Math.cos(e)-(E-r)*Math.sin(e);let l=0;for(let E=0;E<a.n;E++)l=Math.max(l,c(a.pts[2*E],a.pts[2*E+1]));const d=E=>{const T=gr(a,E*o/2),C=c(T[0],T[1])-l/2>=0?1:-1;return{k:E,x:T[0],y:T[1],s:E*o/2,sg:C,out:[Math.sin(e)*-C,Math.cos(e)*C]}},h=E=>{const T=d(E),C=[];for(let y=-o/4;y<=o/4+1e-9;y+=.005){const M=gr(a,T.s+y),S=Qt.OXBOW_OFFSET*(.85+.15*Math.cos(Xe*y/o));C.push(M[0]-Math.sin(M[2])*T.sg*S,M[1]+Math.cos(M[2])*T.sg*S)}return Rc(Float64Array.from(C))},u=E=>{const T=d(E),C=gr(a,T.s-o/4.5),y=gr(a,T.s+o/4.5),M=(C[0]+y[0])/2,S=(C[1]+y[1])/2;return mr([C[0],C[1],M+.12*(T.x-M),S+.12*(T.y-S),y[0],y[1]],.005)},p=(E,T)=>{let C=0,y=1/0;for(let M=0;M<a.n;M++){const S=Math.hypot(a.pts[2*M]-E,a.pts[2*M+1]-T);S<y&&(y=S,C=M)}return C},f=(E,T,C,y,M,S,P)=>{const I=p(E,T);return Sa(a.pts[2*I],a.pts[2*I+1],Math.atan2(y-a.pts[2*I+1],C-a.pts[2*I]),M,S,P,.002,1.02)},_=[f(-.1,.05,-.2,1.05,1.36,.45,.6*t(2.3)),f(.42,-.15,.3,-1.05,1.4,.42,.6*t(3.1)),f(-.86,.22,-.98,-1.05,1.32,.48,.6*t(4.7))],g=[h(4),h(8),h(11)],m=u(6),x=(E,T)=>{const C=d(E);return{x:C.x+C.out[0]*T,y:C.y+C.out[1]*T,ax:[Math.cos(e),Math.sin(e)],sx:.12,sy:.06}},b=[x(9,.2),x(6,.2)],v=Sa(-.7,-.42,-38*je,1.35,.5,1.1,.004,1.05),w={main:wa(a),tribs:_.map(wa),chute:wa(m)};return{main:a,tribs:_,chute:m,oxbows:g,basins:b,paleo:v,stats:w,phi:e,omega:i,lambda:o}}function Gr(n,t,e,i,o){return n>=e+i?1/0:n<=e?t:t+(o-t)*((n-e)/i)}function Lm(n,t){const e=Dm(n.seed),i=qo(t,n.seed),o=n.heightScale,r=Wi([e.main],Qt.MAIN_HALF+Qt.MAIN_BANK+Qt.LEVEE_W+.004),s=Wi(e.tribs,Qt.TRIB_HALF+Qt.TRIB_BANK+.004),a=Wi([e.chute],Qt.CHUTE_HALF+Qt.CHUTE_BANK+.004),c=Wi(e.oxbows,Qt.OXBOW_HALF+Qt.OXBOW_BANK+.004),l=Wi([e.paleo],Qt.PALEO_HALF+.03),d=e.tribs.map(u=>{const p=new Float64Array(u.n);for(let f=0;f<u.n;f++)p[f]=Qt.TRIB_BED_M[0]+(Qt.TRIB_BED_M[1]-Qt.TRIB_BED_M[0])*(u.cum[f]/u.S);return p}),h=t;return(u,p)=>{const[f,_]=i(u,p);let g=Qt.BASE_M+Qt.RELIEF_M*o*h.fbm(f*.7,_*.7,4);for(const T of e.basins){const C=u-T.x,y=p-T.y;if(Math.abs(C)>.4||Math.abs(y)>.4)continue;const M=(C*T.ax[0]+y*T.ax[1])/T.sx,S=(-C*T.ax[1]+y*T.ax[0])/T.sy;g-=Qt.BASIN_M*o*Math.exp(-(M*M+S*S))}const m=l(u,p);m.k>=0&&(g-=Qt.PALEO_M*o*(1-ee(Qt.PALEO_HALF,Qt.PALEO_HALF+.03,m.d)));const x=r(u,p);let b=g;if(x.k>=0){const T=Qt.MAIN_HALF+Qt.MAIN_BANK,C=Qt.LEVEE_M*o*(1+.2*h.fbm(u*3.1+2.2,p*3.1-4.4,2));b=g+C*(1-ee(T,T+Qt.LEVEE_W,x.d))}g=b,x.k>=0&&(g=Math.min(g,Gr(x.d,Qt.MAIN_BED_M,Qt.MAIN_HALF,Qt.MAIN_BANK,b)));const v=a(u,p);v.k>=0&&(g=Math.min(g,Gr(v.d,Qt.MAIN_BED_M,Qt.CHUTE_HALF,Qt.CHUTE_BANK,b)));const w=s(u,p);w.k>=0&&(g=Math.min(g,Gr(w.d,Ds(d[w.k],w),Qt.TRIB_HALF,Qt.TRIB_BANK,b)));const E=c(u,p);return E.k>=0&&(g=Math.min(g,Gr(E.d,Qt.OXBOW_BED_M,Qt.OXBOW_HALF,Qt.OXBOW_BANK,b))),Ri(g)}}const an={STEP_M:20,BUND_M:.55,DISH_M:.15,BASE_M:180,RELIEF_M:200,FREQ:.7,OCT:2,BUND_CELLS:1.5,ARC_CELLS:2,FOOT_CELLS:1},Vr={FIELD:0,BUND:1,ARC:2,FOOT:3};function $d(n,t,e){const i=an.FREQ,o=n.seed*.37,r=an.OCT,s=an.STEP_M,a=ge.cellMeters(ge.N_DUNE,e),c=.5*a/e,l=(g,m)=>t.fbm(g*i+o,m*i-o,r);let d=1/0,h=-1/0;for(let g=0;g<=64;g++)for(let m=0;m<=64;m++){const x=l(-1+m/32,-1+g/32);x<d&&(d=x),x>h&&(h=x)}const u=h-d||1,p=an.RELIEF_M*n.heightScale,f=(g,m)=>an.BASE_M+1.5+(l(g,m)-d)/u*(p-3),_=2/(ge.N_DUNE-1);return(g,m,x)=>{const b=f(g,m),v=(f(g+c,m)-f(g-c,m))/(2*c*e),w=(f(g,m+c)-f(g,m-c))/(2*c*e),E=Math.hypot(v,w)*a/s,T=(b-an.BASE_M)/s,C=Math.floor(T),y=T-C,M=an.BASE_M+C*s;let S=Math.min(an.BUND_CELLS*E,.45),P=Math.min(an.ARC_CELLS*E,.25),I=Math.min(an.FOOT_CELLS*E,.15);const N=S+P+I;if(N>.9){const O=.9/N;S*=O,P*=O,I*=O}const U=Math.min(1-Math.abs(g),1-Math.abs(m));if(x.level=C,U<.5*_||y<S)x.zone=Vr.BUND,x.t=0,x.h=M+an.BUND_M;else if(y<S+P){const O=(y-S)/P;x.zone=Vr.ARC,x.t=O,x.h=M+an.BUND_M*(1-Math.sqrt(1-(1-O)*(1-O)))}else if(y<1-I){const O=(y-S-P)/(1-S-P-I);x.zone=Vr.FIELD,x.t=O,x.h=M-an.DISH_M*4*O*(1-O)}else x.zone=Vr.FOOT,x.t=0,x.h=M;return x}}function Im(n,t,e){const i=$d(n,t,e),o={h:0,level:0,zone:0,t:0};return(r,s)=>Ri(i(r,s,o).h)}function Nm(n,t,e){const i=$d(n,t,e);return(o,r)=>{const s=i(o,r,{h:0,level:0,zone:0,t:0});return{level:s.level,zone:s.zone,t:s.t}}}function Um(n){return Wd(n.duneA)}function Fm(n,t){const e=Um(n),i=Xd(n.duneShow,e),o=jd(n.duneShow,e),r=(Number(n.windDeg)||0)*je,s=Math.cos(r),a=Math.sin(r),c=-a,l=s,d=Bu(e),h=ku(e),u=n.duneKind,p=(v,w)=>ie.BED_M+2*t.fbm(v*1.3+5.1,w*1.3+.4,2)+.06*e*t.fbm(v*14+1.7,w*14-2.9,2),f=(v,w)=>{const E=v*o,T=w*o;return[E*s+T*a,E*c+T*l]};if(u==="transverse"||u==="longitudinal"){const v=ie.CHAIN_SEG_M,w=u==="transverse"?ie.TRANSVERSE_LAMBDA:ie.LONGITUDINAL_S,E=u==="transverse"?"m":"n",T=u==="transverse"?"n":"m",C=Ne(1,1,n.seed+71)*w,y=at=>26*t.fbm(at/420+3.3,.37*n.seed,2),M=at=>.6*t.fbm(at/700+9.4,.21*n.seed,2),S=(at,ht)=>[(at*s+ht*c)/o,(at*a+ht*l)/o],P=(at,ht)=>{const[k,V]=S(at,ht);return Math.abs(k)<=1&&Math.abs(V)<=1},I=o*Math.SQRT2+v,N=Math.ceil(I/w)+1,U=Math.ceil(I/v)+1,O=[];for(let at=-N;at<=N;at++)for(let ht=-U;ht<=U;ht++){const k=(u==="transverse"?ht:at)*v;let V=!1;for(let $=0;$<5&&!V;$++){const q=k+($/2-1)*v*.4;u==="transverse"?V=P(C+at*w+y(q),q):V=P(q,C+ht*w-M(q)*w/Xe)}V&&O.push({n:at,m:ht,u:Ne(at,ht,n.seed+(u==="transverse"?11:23))})}O.sort((at,ht)=>at.u-ht.u);const z=Math.max(ie.CHAIN_MIN_COUNT,Math.min(ie.CHAIN_MAX_COUNT,O.filter(at=>at.u<ie.CHAIN_KEEP_P).length)),B=O.slice(0,z).map(at=>({line:at[T],c0:at[E]*v+(Ne(at.n,at.m,n.seed+37)-.5)*2*ie.CHAIN_JITTER*v,a:(ie.SIZE_MIN+(1-ie.SIZE_MIN)*Ne(at.n,at.m,n.seed+53))*e})),Q=new Map;for(const at of B)Q.has(at.line)||Q.set(at.line,[]),Q.get(at.line).push(at);const J=at=>ee(v/2,v/2-ie.CHAIN_TAPER_M,Math.abs(at)),ct=(at,ht,k)=>{const V=Q.get(at);if(!V)return 0;let $=0;for(const q of V){const W=J(ht-q.c0);W>0&&($=Math.max($,q.a*k*W))}return $};return u==="transverse"?(at,ht)=>{const[k,V]=f(at,ht),$=k-C-y(V),q=Math.round($/w),W=$-q*w,Z=W<=0?W>=-d?1+W/d:0:W<h?1-W/h:0;return p(at,ht)+(Z>0?ct(q,V,Z):0)}:(at,ht)=>{const[k,V]=f(at,ht),$=(V-C)/w+M(k)/Xe,q=Math.round($),W=Math.pow(.5+.5*Math.cos(Xe*($-q)),1.5);return p(at,ht)+(W>0?ct(q,k,W):0)}}const _=ie.SPACING_NUM/i,g=[];for(let v=-2;v<=1;v++)for(let w=-2;w<=1;w++)g.push({gi:w,gj:v,u:Ne(w,v,n.seed+11)});g.sort((v,w)=>v.u-w.u);const m=Math.max(ie.MIN_COUNT,Math.min(ie.MAX_COUNT,g.filter(v=>v.u<ie.KEEP_P).length)),x=g.slice(0,m).map(({gi:v,gj:w})=>{const E=(ie.SIZE_MIN+(1-ie.SIZE_MIN)*Ne(v,w,n.seed+53))*e,T=(Ne(v,w,n.seed+97)-.5)*2*ie.ROT_DEG*je;return{s:(v+.5+(Ne(v,w,n.seed+23)-.5)*2*ie.JITTER)*_,t:(w+.5+(Ne(v,w,n.seed+37)-.5)*2*ie.JITTER)*_,a:E,Lw:Bu(E),Ll:ku(E),Wd:1.5*E*(.85+.3*Ne(v,w,n.seed+71)),horn:1.5*E*(.7+.6*Ne(v,w,n.seed+89)),cr:Math.cos(T),sr:Math.sin(T)}}),b=d+1.5*e*1.3*3.24+h;return(v,w)=>{const[E,T]=f(v,w);let C=0;for(const y of x){const M=E-y.s,S=T-y.t;if(Math.abs(M)>b||Math.abs(S)>b)continue;const P=M*y.cr+S*y.sr,I=-M*y.sr+S*y.cr,N=Math.abs(I)/y.Wd;if(N>1.8)continue;const U=P-y.horn*N*N;if(U<=-y.Lw||U>=y.Ll)continue;const O=U<=0?1-Math.pow(-U/y.Lw,1.3):1-U/y.Ll,z=y.a*Math.exp(-N*N)*O;z>C&&(C=z)}return p(v,w)+C}}function Om({mpu:n,windDeg:t,cellM:e,seed:i=1,noise:o=null}){const[r,s]=ie.RIPPLE_M,a=3*e;if(!(a>=r&&a<=s))return null;const c=(Number(t)||0)*je,l=Math.cos(c),d=Math.sin(c),h=-d,u=l,p=.37*i;return(f,_)=>{const g=f*n,m=_*n,x=g*l+m*d,b=g*h+m*u,v=o?1.4*o.fbm(b/(a*9)+p,x/(a*40)-p,2):0;return 1+.045*Math.sin(Xe*x/a+v)}}function km(n,t,e){const i=400*t.heightScale,o=qo(e,t.seed),r=Pr(e,i,t.detail,o),s=.5+.15*Math.sin(t.seed),a=Math.sin(s),c=Math.cos(s),l=(p,f)=>p*a-f*c,d=(p,f)=>p*c+f*a;let h,u=[];switch(n){case"part-peak":h=(p,f)=>120+i*(Li(p,f,-.25,.1,.42)+.8*Li(p,f,.45,-.3,.3)),u=[{x:-.25,y:.1,kind:"山顶"},{x:.45,y:-.3,kind:"山顶"}];break;case"part-ridge":h=(p,f)=>110+i*Math.exp(-((l(p,f)/.2)**2))*(.78+.22*Math.cos(d(p,f)*1.6)),u=[{x:0,y:0,kind:"山脊"}];break;case"part-valley":h=(p,f)=>60+i*(1-.85*Math.exp(-((l(p,f)/.17)**2))),u=[{x:0,y:0,kind:"山谷"}];break;case"part-saddle":h=(p,f)=>110+i*(Li(p,f,-.42,0,.3)+Li(p,f,.42,0,.3)),u=[{x:-.42,y:0,kind:"山顶"},{x:.42,y:0,kind:"山顶"},{x:0,y:0,kind:"鞍部"}];break;case"part-cliff":h=(p,f)=>140+.65*i*ee(-.035,.035,l(p,f))+.15*i*l(p,f),u=[{x:0,y:0,kind:"陡崖"}];break;case"part-basin":h=(p,f)=>90+.95*i*ee(.25,.85,Math.hypot(p,f)),u=[{x:0,y:0,kind:"盆地"}];break;default:{const p={x:-.25,y:.42};h=(f,_)=>{let g=180;return g+=1.3*i*Li(f,_,-.48,-.42,.26),g+=1.05*i*Li(f,_,.18,-.52,.22),g+=.8*i*Math.exp(-(((f-p.x)*.3-(_-p.y)*.95)**2)/(.12*.12)),g-=.4*i*Math.exp(-(((_-(-.05+.1*f))/.1)**2)),g+=.5*i*ee(.55,.6,f)*(1-.5*ee(.2,.5,Math.abs(_))),g-=.3*i*Li(f,_,.42,.38,.2),g},u=[{x:-.48,y:-.42,kind:"山顶"},{x:.18,y:-.52,kind:"山顶"},{x:-.15,y:-.47,kind:"鞍部"},{x:-.25,y:.42,kind:"山脊"},{x:0,y:-.05,kind:"山谷"},{x:.575,y:0,kind:"陡崖"},{x:.42,y:.38,kind:"盆地"}];break}}return{heightAt:(p,f)=>Ri(h(p,f)+.5*r(p,f)),anchors:u}}function Bm(n){if(!n||!n.data||!(n.N>1))return()=>0;const{N:t,data:e}=n,i=2/(t-1);return(o,r)=>{let s=(o+ge.HALF)/i,a=(r+ge.HALF)/i;s<0?s=0:s>t-1&&(s=t-1),a<0?a=0:a>t-1&&(a=t-1);let c=Math.floor(s),l=Math.floor(a);c>t-2&&(c=t-2),l>t-2&&(l=t-2);const d=s-c,h=a-l,u=l*t+c,p=u+t,f=e[u]+(e[u+1]-e[u])*d,_=e[p]+(e[p+1]-e[p])*d;return f+(_-f)*h}}function zm(n,t={},e=null){const i={seed:t.seed==null?1:Number(t.seed)||1,heightScale:t.heightScale==null?1:Number(t.heightScale),detail:t.detail==null?1:Number(t.detail),duneKind:t.duneKind||"barchan",windDeg:t.windDeg==null?0:Number(t.windDeg)||0,duneA:t.duneA==null?ie.A_DEFAULT:Number(t.duneA),duneShow:t.duneShow==null?ie.SHOW_DEFAULT:Number(t.duneShow)},o=Hd(i.seed),r=n==="dune"?jd(i.duneShow,i.duneA):ge.BASE_METERS_PER_UNIT;let s,a=ge.N_DEFAULT,c=!0,l=null,d=[],h=null,u=0,p=1e3,f=null;switch(n){case"alpine":s=_m(i,o),l=gm;break;case"karst":{const m=xm(i,o,r);s=m.heightAt,f=m.ripple;break}case"volcano":s=Am(i,o,r);break;case"coast":s=Rm(i,o,r),a=ge.N_DUNE,c=!1;break;case"plain":s=Lm(i,o),l=Pm,a=ge.N_DUNE,c=!1;break;case"terrace":s=Im(i,o,r),h=Nm(i,o,r),a=ge.N_DUNE,c=!1;break;case"dune":s=Fm(i,o),a=ge.N_DUNE,c=!1,u=ie.BED_M,p=ie.KM_STEP_M,f=Om({mpu:r,windDeg:i.windDeg,cellM:ge.cellMeters(a,r),seed:i.seed,noise:o});break;default:{const m=km(n,i,o);s=m.heightAt,d=m.anchors;break}}const _=Bm(e),g=_===null?s:(m,x)=>s(m,x)-_(m,x);return g.metersPerUnit=r,{heightAt:g,N:a,smooth:c,waterLevel:l,anchors:d,classify:h,metersPerUnit:r,datumM:u,kmStepM:p,ripple:f}}const Hm=.2,Gm=6,Yd=["山顶","盆地","陡崖","鞍部","山脊","山谷"],Kd={山顶:1,陡崖:.9,盆地:.85,鞍部:.8,山脊:.7,山谷:.7},Vm=.14,Wm=.12,Gu=60,Xm=6,Vu=45,jm=.09;function qm(n,t,e){let i=Float32Array.from(n);for(let o=0;o<e;o++){const r=new Float32Array(t*t);for(let s=0;s<t;s++){const a=s>0?s-1:0,c=s<t-1?s+1:t-1;for(let l=0;l<t;l++){const d=l>0?l-1:0,h=l<t-1?l+1:t-1;r[s*t+l]=(i[a*t+d]+2*i[a*t+l]+i[a*t+h]+2*i[s*t+d]+4*i[s*t+l]+2*i[s*t+h]+i[c*t+d]+2*i[c*t+l]+i[c*t+h])/16}}i=r}return i}function Zd(n){const t=n.N,e=n.cellM,i=2/(t-1),o=Math.max(1,n.max-n.min),r=qm(n.data,t,2),s=C=>C<0?0:C>t-1?t-1:C,a=(C,y)=>r[s(y)*t+s(C)],c=(C,y)=>{const M=s(C),S=s(y);let P=Math.floor(M),I=Math.floor(S);P>t-2&&(P=t-2),I>t-2&&(I=t-2);const N=M-P,U=S-I,O=I*t+P,z=O+t,B=r[O]+(r[O+1]-r[O])*N,Q=r[z]+(r[z+1]-r[z])*N;return B+(Q-B)*U},l=Math.max(4,Math.round(.1/i)),d=Math.max(3,Math.round(.12/i)),h=Math.max(6,Math.round(.22/i)),u=l+1,p=Math.max(30,.12*o),f=Math.max(15,.05*o),_=Math.max(2,.005*o),g=2*f/(l*e*(l*e)),m=(C,y)=>[-1+C*i,-1+y*i];function x(C,y){const M=a(C,y),S=(a(C+1,y)-2*M+a(C-1,y))/(e*e),P=(a(C,y+1)-2*M+a(C,y-1))/(e*e),I=(a(C+1,y+1)-a(C+1,y-1)-a(C-1,y+1)+a(C-1,y-1))/(4*e*e),N=Math.sqrt(Math.max(0,(S-P)*(S-P)+4*I*I)),U=(S+P-N)/2,O=(S+P+N)/2;let z,B;Math.abs(I)>1e-12?(z=U-P,B=I):S<=P?(z=1,B=0):(z=0,B=1);const Q=Math.hypot(z,B)||1;z/=Q,B/=Q;const J=-B,ct=z;let at=0,ht=0,k=0,V=0,$=-1/0,q=-1/0,W=!0,Z=!0,dt=!0,yt=!0;for(let _t=1;_t<=l;_t++){const pt=c(C+z*_t,y+B*_t),F=c(C-z*_t,y-B*_t),bt=c(C+J*_t,y+ct*_t),gt=c(C-J*_t,y-ct*_t);(M-pt<-_||M-F<-_)&&(W=!1),(bt-M<-_||gt-M<-_)&&(Z=!1),bt-M<-_&&(dt=!1),gt-M<-_&&(yt=!1),M-pt>at&&(at=M-pt),M-F>ht&&(ht=M-F),bt-M>k&&(k=bt-M),gt-M>V&&(V=gt-M),pt-M>$&&($=pt-M),F-M>q&&(q=F-M)}return{h:M,l1:U,l2:O,crest:W,trough:Z,upA2:dt,upB2:yt,dropA:at,dropB:ht,riseA:k,riseB:V,riseA1:$,riseB1:q}}function b(C,y){const M=a(C,y);let S=!0,P=!0;for(let I=-1;I<=1;I++)for(let N=-1;N<=1;N++){if(!N&&!I)continue;const U=a(C+N,y+I);U>=M&&(S=!1),U<=M&&(P=!1)}return{h:M,isMax:S,isMin:P}}function v(C,y,M,S,P){for(let I=-M;I<=M;I++)for(let N=-M;N<=M;N++){if(!N&&!I||N*N+I*I>M*M)continue;const U=a(C+N,y+I);if(P?U>S:U<S)return!1}return!0}function w(C,y,M){let S=0;for(let P=0;P<16;P++){const I=P*Xe/16;S+=c(C+M*Math.cos(I),y+M*Math.sin(I))}return S/16}function E(C,y,M,S){let P=1/0;for(let I=0;I<16;I++){const N=I*Xe/16,U=Math.cos(N),O=Math.sin(N);let z=-1/0;for(let B=1;B<=M;B++){const Q=c(C+U*B,y+O*B)-S;Q>z&&(z=Q)}z<P&&(P=z)}return P}function T(C,y){const M=Math.max(4,Math.round(jm/i)),S=(J,ct)=>n.data[s(ct)*t+s(J)],P=(S(C+1,y)-S(C-1,y))/(2*e),I=(S(C,y+1)-S(C,y-1))/(2*e),N=Math.hypot(P,I);if(!(N>0))return!1;const U=P/N,O=I/N,z=J=>n.slopeDeg(s(Math.round(C+U*J)),s(Math.round(y+O*J))),B=(z(M)+z(M*1.5))/2,Q=(z(-M)+z(-M*1.5))/2;return B<=Vu&&Q<=Vu}return{N:t,cell:e,step:i,relief:o,at:a,atF:c,K:l,R1:d,RP:h,MARGIN:u,P:p,D:f,TOL:_,LAMBDA_MIN:g,world:m,profile:x,extremum:b,dominant:v,ringMean:w,closedRise:E,cliffBanded:T}}function $m(n){const t=Zd(n),{N:e,MARGIN:i,P:o,D:r,LAMBDA_MIN:s,at:a}=t,c=[],l=[],d=[],h=[],u=[],p=[];for(let f=i;f<e-i;f++)for(let _=i;_<e-i;_++){const g=t.extremum(_,f);if(g.isMax&&t.dominant(_,f,t.R1,g.h,!0)){const T=g.h-t.ringMean(_,f,t.RP);T>=o&&c.push({i:_,j:f,h:g.h,s:T})}if(g.isMin&&t.dominant(_,f,t.R1,g.h,!1)){const T=t.ringMean(_,f,t.RP)-g.h;T>=o&&t.closedRise(_,f,t.RP,g.h)>=r/2&&l.push({i:_,j:f,h:g.h,s:T})}if(n.slopeDeg(_,f)>=Gu){let T=0;for(let C=-4;C<=4;C++)for(let y=-4;y<=4;y++)n.slopeDeg(_+y,f+C)>=Gu&&T++;T>=Xm&&t.cliffBanded(_,f)&&p.push({i:_,j:f,h:a(_,f),s:T})}const m=g.h,x=(a(_+1,f)-2*m+a(_-1,f))/(t.cell*t.cell),b=(a(_,f+1)-2*m+a(_,f-1))/(t.cell*t.cell),v=(a(_+1,f+1)-a(_+1,f-1)-a(_-1,f+1)+a(_-1,f-1))/(4*t.cell*t.cell),w=Math.sqrt(Math.max(0,(x-b)*(x-b)+4*v*v));if(Math.max(Math.abs((x+b-w)/2),Math.abs((x+b+w)/2))<s)continue;const E=t.profile(_,f);if(E.crest&&E.trough){const T=Math.min(E.dropA,E.dropB,E.riseA,E.riseB);T>=r&&u.push({i:_,j:f,h:m,s:T})}if(E.crest){const T=Math.min(E.dropA,E.dropB);T>=r&&(E.upA2||E.upB2)&&m-t.ringMean(_,f,t.RP)>=r&&d.push({i:_,j:f,h:m,s:T})}if(E.trough){const T=Math.min(E.riseA,E.riseB);T>=r&&Math.min(E.riseA1,E.riseB1)<r&&h.push({i:_,j:f,h:m,s:T})}}return{f:t,cands:{山顶:c,盆地:l,陡崖:p,鞍部:u,山脊:d,山谷:h}}}function Ym(n,t,e){const i=[];for(const o of Yd){if(i.length>=e)break;const s=(t[o]||[]).slice().sort((d,h)=>h.s-d.s).find(d=>{const[h,u]=n.world(d.i,d.j);return!i.some(p=>Math.hypot(p.x-h,p.y-u)<Hm)});if(!s)continue;const[a,c]=n.world(s.i,s.j),l=o==="陡崖"?Math.min(1,s.s/40):Math.min(1,s.s/n.relief);i.push({x:a,y:c,kind:o,score:s.s,rank:.6*l+.4*Kd[o]})}return i}function Km(n,t){const e=Zd(n),i=Math.max(3,Math.round(Vm/e.step)),o=[];for(const s of t){const a=Math.round((s.x+ge.HALF)/e.step),c=Math.round((s.y+ge.HALF)/e.step),l=(u,p)=>{const[f,_]=e.world(u,p);return o.some(g=>Math.hypot(g.x-f,g.y-_)<Wm)};let d=null;for(let u=-i;u<=i;u++)for(let p=-i;p<=i;p++){if(p*p+u*u>i*i)continue;const f=a+p,_=c+u;if(f<1||_<1||f>e.N-2||_>e.N-2||l(f,_))continue;let g=-1/0;if(s.kind==="山顶")e.extremum(f,_).isMax&&(g=e.at(f,_));else if(s.kind==="盆地")e.extremum(f,_).isMin&&(g=-e.at(f,_));else if(s.kind==="陡崖")g=n.slopeDeg(f,_);else{const m=e.profile(f,_);s.kind==="山脊"&&m.crest?g=Math.min(m.dropA,m.dropB):s.kind==="山谷"&&m.trough?g=Math.min(m.riseA,m.riseB):s.kind==="鞍部"&&m.crest&&m.trough&&(g=Math.min(m.dropA,m.dropB,m.riseA,m.riseB))}g>-1/0&&(!d||g>d.s)&&(d={i:f,j:_,s:g})}const h=d?e.world(d.i,d.j):[s.x,s.y];o.push({x:h[0],y:h[1],kind:s.kind,score:d?d.s:0,rank:.6+.4*(Kd[s.kind]||.5)})}const r=new Map;for(const s of o){const a=r.get(s.kind);(!a||s.score>a.score)&&r.set(s.kind,s)}return Yd.filter(s=>r.has(s)).map(s=>r.get(s))}function Zm(n,{max:t=Gm}={}){const{f:e,cands:i}=$m(n);return Ym(e,i,t)}function Jm(n,t,e){if(!t)return[];let i;return e&&e.anchors&&e.anchors.length?i=Km(t,e.anchors):n==="dune"?i=[]:i=Zm(t),i.map(o=>({x:o.x,y:o.y,kind:o.kind,rank:o.rank,text:`${o.kind} ${Math.round(t.sample(o.x,o.y))} m`}))}function Qm(n){const t=new Float32Array(n),e=new Int32Array(n);let i=0;return{get size(){return i},push(o,r){let s=i++;for(;s>0;){const a=s-1>>1;if(t[a]<=r)break;t[s]=t[a],e[s]=e[a],s=a}t[s]=r,e[s]=o},pop(){const o=e[0],r=t[--i],s=e[i];let a=0;for(;;){let c=2*a+1;if(c>=i||(c+1<i&&t[c+1]<t[c]&&c++,t[c]>=r))break;t[a]=t[c],e[a]=e[c],a=c}return t[a]=r,e[a]=s,o}}}function Jd(n,t=1e-4){const e=n.N,i=n.data,o=e*e,r=new Float32Array(o),s=new Uint8Array(o),a=Qm(o);for(let c=0;c<e;c++)for(let l=0;l<e;l++){if(l!==0&&c!==0&&l!==e-1&&c!==e-1)continue;const d=c*e+l;r[d]=i[d],s[d]=1,a.push(d,i[d])}for(;a.size>0;){const c=a.pop(),l=r[c]+t,d=c%e,h=c/e|0;for(let u=-1;u<=1;u++)for(let p=-1;p<=1;p++){if(!p&&!u)continue;const f=d+p,_=h+u;if(f<0||_<0||f>=e||_>=e)continue;const g=_*e+f;s[g]||(s[g]=1,r[g]=i[g]>l?i[g]:l,a.push(g,r[g]))}}return r}function t0(n){return la({N:n.N,cellM:n.cellM,data:Jd(n)})}function e0(n,{threshold:t=80,m:e=.5,n:i=1}={}){const o=n.N,r=o*o,s=t0(n),a=n.cellM*n.cellM,c=new Float32Array(r),l=new Float32Array(r),d=new Float32Array(r),h=new Uint8Array(r);for(let u=0;u<r;u++){c[u]=s.acc[u]*a;const p=s.dir[u];let f;if(p>=0){const g=u%o+Un.dx[p],m=(u/o|0)+Un.dy[p];f=(n.data[u]-n.data[m*o+g])/(n.cellM*Un.stepFactor[p])}else f=Math.tan(n.slopeDeg(u%o,u/o|0)*je);l[u]=f;const _=s.acc[u]>=t;h[u]=_?1:0,d[u]=_&&f>0?Math.pow(c[u],e)*Math.pow(f,i):0}return{A:c,S:l,omega:d,channel:h,dir:s.dir,acc:s.acc}}const n0={kStep:1.5,A_REF:1e5,S_REF:.1,maxDrop:8,m:.5,n:1};function i0(n,t,e={}){const i={...n0,...e},o=n.N*n.N,r=new Float32Array(o);for(let s=0;s<o;s++){if(!t.channel[s]||!(t.S[s]>0))continue;const a=i.kStep*Math.pow(t.A[s]/i.A_REF,i.m)*Math.pow(t.S[s]/i.S_REF,i.n);r[s]=Math.min(i.maxDrop,a)}return r}const o0=250,r0=.02;function s0(n,t,e){let i=0;for(let o=0;o<n.length;o++){const r=Math.min(e,n[o]+t[o]),s=r-n[o];n[o]=r,s>i&&(i=s)}return i}const Sl=[{id:"zhejiang_hill",i18nKey:"scenario.zhejiang",landformId:"terrace",seed:202601,defaultRain:85,stormDurationSec:25,budget:100,village:{count:12,zone:"footslope"},goalDamageMaxPct:15,debris:!1,conclusionKey:"result.conclusion.zhejiang"},{id:"southwest_gorge",i18nKey:"scenario.southwest",landformId:"alpine",seed:202602,defaultRain:90,stormDurationSec:25,budget:120,village:{count:14,zone:"fan"},goalDamageMaxPct:15,debris:!0,conclusionKey:"result.conclusion.southwest"},{id:"free_sandbox",i18nKey:"scenario.free",landformId:"alpine",seed:202603,defaultRain:50,stormDurationSec:25,budget:1/0,village:{count:10,zone:"footslope"},goalDamageMaxPct:null,debris:!0,free:!0,conclusionKey:"result.conclusion.free"}],pi={alpine:{seed:202602,defaultVE:1.45},karst:{seed:202604,defaultVE:1.8},volcano:{seed:202606,defaultVE:1.6},coast:{seed:41,defaultVE:2},plain:{seed:53,defaultVE:2.8},terrace:{seed:202601,defaultVE:3.2},dune:{seed:71,defaultVE:2.2}},a0={"part-mixed":2,"part-peak":1.8,"part-ridge":1.8,"part-valley":1.8,"part-saddle":1.7,"part-cliff":1.6,"part-basin":1.8},l0={"part-mixed":"part.mixed","part-peak":"part.peak","part-ridge":"part.ridge","part-valley":"part.valley","part-saddle":"part.saddle","part-cliff":"part.cliff","part-basin":"part.basin"},ca=fm.map(n=>({id:n.id,key:l0[n.id]||n.id,seed:n.seed,order:n.order,defaultVE:a0[n.id]||1.8})),c0=pm.map((n,t)=>({id:n.id,key:["dune.barchan","dune.transverse","dune.longitudinal"][t]||n.id}));function ua(n){const t=pi[n];if(t)return t.defaultVE;const e=ca.find(i=>i.id===n);return e?e.defaultVE:1}const Qd=[{id:"alpine",key:"landform.alpine",seed:pi.alpine.seed},{id:"karst",key:"landform.karst",seed:pi.karst.seed},{id:"volcano",key:"landform.volcano",seed:pi.volcano.seed},{id:"coast",key:"landform.coast",seed:pi.coast.seed},{id:"plain",key:"landform.plain",seed:pi.plain.seed},{id:"terrace",key:"landform.terrace",seed:pi.terrace.seed},{id:"dune",key:"landform.dune",seed:pi.dune.seed}],Wu=10,u0=100;function ha(n){return Sl.find(t=>t.id===n)||Sl[0]}function h0(n,t=!0){let e=Math.max(1,Math.floor(Number(n)||1));if(!t)return e;for(let i=0;i<200;i++){if(qd(e).side===null)return e;e++}return e}function d0(n){return!!ca.find(t=>t.id===n)}function f0(n,t,e){if(e!=null&&Number.isFinite(Number(e)))return Number(e);const i=ca.find(o=>o.id===t);if(i)return i.seed;if(n.free&&t){const o=Qd.find(r=>r.id===t);if(o)return o.seed}return n.seed}function tf(n,t,e,i={}){let r=t||n.landformId,s=f0(n,r,e);r==="volcano"&&(s=h0(s,i.forbidSidePeak!==!1));const a=zm(r,{seed:s,duneKind:i.duneKind,windDeg:i.windDeg}),c=hm({heightAt:a.heightAt,N:a.N,smooth:a.smooth});return{grid:c,landformId:r,seed:s,built:{N:a.N,smooth:a.smooth,waterLevel:a.waterLevel,anchors:a.anchors||[],classify:a.classify||null,metersPerUnit:a.metersPerUnit||c.metersPerUnit,datumM:a.datumM||0,kmStepM:a.kmStepM||1e3,ripple:a.ripple||null}}}function p0(n,t){const e=n.N,i=e*e,o=new Float32Array(i);for(let f=0;f<e;f++)for(let _=0;_<e;_++)o[f*e+_]=n.slopeDeg(_,f);const r=t.zone==="fan",s=r?15:6,a=r?15:10,c=n.min+(r?10:.2*(n.max-n.min)),l=[];for(let f=2;f<e-2;f++)for(let _=2;_<e-2;_++){const g=f*e+_;if(!(o[g]>s||n.data[g]>c)){if(!r){let m=0;for(let x=-2;x<=2;x++)for(let b=-2;b<=2;b++)o[(f+x)*e+(_+b)]>=25&&m++;if(m<4)continue}l.push(g)}}l.sort((f,_)=>n.data[f]-n.data[_]||f-_);const d=l.length?l[0]:Math.floor(i/2),h=new Set([d]),u=[d],p=[];for(;u.length&&p.length<t.count;){const f=u.shift();p.push(f);const _=f%e,g=f/e|0;for(const[m,x]of[[1,0],[-1,0],[0,1],[0,-1]]){const b=_+m,v=g+x;if(b<0||v<0||b>=e||v>=e)continue;const w=v*e+b;h.has(w)||o[w]>=a||(h.add(w),u.push(w))}}if(p.length<t.count){const f=d%e,_=d/e|0,g=[];for(let m=1;m<e-1;m++)for(let x=1;x<e-1;x++){const b=m*e+x;h.has(b)||o[b]>=a||g.push({k:b,d:Math.hypot(x-f,m-_)})}g.sort((m,x)=>m.d-x.d||m.k-x.k);for(const m of g){if(p.length>=t.count)break;h.add(m.k),p.push(m.k)}}return p.map(f=>{const _=f%e,g=f/e|0,[m,x]=n.toWorld(_,g);return{k:f,i:_,j:g,x:m,y:x,evacuated:!1,damaged:!1}})}const Ea=Math.PI/180,m0={sand:28,loam:32,clay:20};function Dr(n){return m0[n]??32}const Do={cPrime:5,gamma:19,gammaW:9.8,crMax:15,rainMax:100},g0=2,ef=1.3,_0=60;function qs(n){const t=Number(n);return Number.isFinite(t)?Do.crMax*Math.min(1,Math.max(0,t)):0}function wr(n){const t=Number(n);return!Number.isFinite(t)||t<=0?0:Math.min(1,t/Do.rainMax)}function Wr(n,t={}){const e={rain:0,z:2,phiDeg:32,slopeGain:1,...t},i=e.cPrime==null?Do.cPrime:Number(e.cPrime),o=e.gamma==null?Do.gamma:Number(e.gamma),r=e.gammaW==null?Do.gammaW:Number(e.gammaW),s=e.cr==null?0:Number(e.cr),a=Math.max(.01,Number(e.z)||2),c=Math.max(0,Number(e.slopeGain)||1),l=wr(e.rain),d=l*r*a,h=Math.tan((Number(e.phiDeg)||0)*Ea),u=n.N,p=u*u,f=n.cellM*n.cellM,_=new Float32Array(p),g=new Float32Array(p),m=new Uint8Array(p),x=new Uint8Array(p);let b=0,v=0,w=1/0,E=0,T=0;for(let C=0;C<u;C++)for(let y=0;y<u;y++){const M=C*u+y,S=n.slopeDeg(y,C),P=Math.atan(Math.tan(S*Ea)*c),I=P/Ea;if(g[M]=I,I>=_0&&(x[M]=1,v++),I<g0){_[M]=99;continue}const N=Math.cos(P),U=Math.sin(P),O=i+s+(o*a*N*N-d)*h,z=o*a*U*N,B=O/z;_[M]=B,B<1&&(m[M]=1,b++),B<w&&(w=B),E+=B,T++}return{fos:_,beta:g,slide:m,slideCount:b,slideAreaM2:b*f,collapse:x,collapseCount:v,collapseAreaM2:v*f,minFoS:T?w:99,meanFoS:T?E/T:99,m:l,u:d,cr:s,phiDeg:Number(e.phiDeg)||0,tanPhi:h}}const Aa=Math.PI/180,_n={PHI_DEG:32,WET_FACTOR:.6,GAMMA:Do.gamma,COLLAPSE_DEG:60,REPOSE_DEG:35,RATE:.03,COLLAPSE_RATE:.12,DT:1,REG_MIN:.05,MIN_DELTA_M:.02,ZONE_EPS_M:.01},v0=[1,1,0,-1,-1,-1,0,1],x0=[0,1,1,1,0,-1,-1,-1];function M0(n,{reg:t=2,m:e=0}={}){const i=n.N,o=i*i,r=Math.max(_n.REG_MIN,Number(t)||0),s=Math.min(1,Math.max(0,Number(e)||0));return{N:i,cellM:n.cellM,h:Float32Array.from(n.data),h0:Float32Array.from(n.data),reg:new Float32Array(o).fill(r),m:new Float32Array(o).fill(s),reg0:r,m0:s,steps:0,movedM3:0}}function y0(n,t={}){const e={cr:0,phiDeg:_n.PHI_DEG,gamma:_n.GAMMA,rate:_n.RATE,dt:_n.DT,gate:null,...t},{N:i,cellM:o,h:r,reg:s,m:a}=n,c=Math.tan(e.phiDeg*Aa),l=Math.tan(_n.COLLAPSE_DEG*Aa),d=Math.tan(_n.REPOSE_DEG*Aa),h=e.gate;let u=0,p=0;for(let f=0;f<i;f++)for(let _=0;_<i;_++){const g=f*i+_;if(h&&!h[g])continue;const m=s[g];if(!(m>_n.REG_MIN))continue;const x=r[g];let b=-1,v=0,w=1;for(let T=0;T<8;T++){const C=_+v0[T],y=f+x0[T];if(C<0||y<0||C>=i||y>=i)continue;const M=y*i+C,S=x-r[M];if(S<=0)continue;const P=T&1?Math.SQRT2:1,I=S/(P*o);I>v&&(v=I,b=M,w=P)}if(b<0)continue;let E;if(v>=l){const T=x-r[b]-d*w*o;if(!(T>0))continue;E=T/2*_n.COLLAPSE_RATE}else{const T=c*(1-_n.WET_FACTOR*a[g])+e.cr/(e.gamma*m);if(!(v>T))continue;E=e.rate*(v-T)*e.dt*o}E>=_n.MIN_DELTA_M&&(E>m&&(E=m),r[g]=x-E,r[b]+=E,s[g]=m-E,s[b]+=E,u+=E,p++)}return n.steps++,n.movedM3+=u*o*o,{moved:u,movedM3:u*o*o,activeCells:p}}function nf(n){const{cellM:t,h:e,h0:i}=n,o=t*t,r=_n.ZONE_EPS_M;let s=0,a=0,c=0,l=0,d=0,h=0,u=0,p=0;for(let f=0;f<e.length;f++){const _=e[f]-i[f];c+=i[f],l+=e[f],_<-r?(s-=_,d++,-_>u&&(u=-_)):_>r&&(a+=_,h++,_>p&&(p=_))}return{sourceVolumeM3:s*o,depositVolumeM3:a*o,volumeBeforeM3:c*o,volumeAfterM3:l*o,balanceError:Math.abs(l-c)/Math.max(Math.abs(c),1e-9),sourceCells:d,depositCells:h,maxCutM:u,maxFillM:p}}const Ls=Math.PI/180,b0=86400,of=1/(1e3*b0),Ki={slopeMinDeg:17,aCrCoef:1790,qCoef:.78,qDmExp:1.5,qTanExp:1.27,supplyLoDeg:25,supplyHiDeg:45},Tn={minCells:30,sourceThreshold:.1,rainMax:100,maxPaths:40};function S0(n){return n>0?Ki.aCrCoef*Math.pow(n,-1.84):1/0}function w0(n,t){return!(t>0)||!(n>0)?1/0:Ki.qCoef*Math.pow(n,Ki.qDmExp)/Math.pow(t,Ki.qTanExp)}function E0(n,t,e,i){return!(t>0)||!(e>0)||!(i>0)||!Number.isFinite(n)?1/0:n*e/(i*t)/of}function da(n,{minCells:t=Tn.minCells}={}){const e=n.N,i=e*e,o=Jd(n),r=la({N:e,cellM:n.cellM,data:o}),s=n.cellM*n.cellM,a=new Int32Array(i).fill(-1),c=new Float32Array(i),l=new Float32Array(i),d=new Uint8Array(i);for(let h=0;h<i;h++){c[h]=r.acc[h]*s;const u=r.dir[h];let p=0;if(u>=0){const f=h%e,g=((h/e|0)+Un.dy[u])*e+f+Un.dx[u];a[h]=g;const m=n.cellM*Un.stepFactor[u],x=n.data[h]-n.data[g];p=x>0?x/m:(o[h]-o[g])/m}l[h]=p,d[h]=r.acc[h]>=t?1:0}return{N:e,next:a,acc:r.acc,dir:r.dir,A:c,S:l,channel:d,cellArea:s,minCells:t}}function Pc(n){const t=n.N;let e=0;for(let i=0;i<t;i++)for(let o=0;o<t;o++){const r=n.slopeDeg(o,i);r>=Ki.supplyLoDeg&&r<=Ki.supplyHiDeg&&e++}return e*n.cellM*n.cellM}function Dc(n,t={}){const{rain:e=0,dM:i=.05,C:o=.5,W:r=31.25,sourceOK:s=!1,sourceRain:a=0}=t,c=n.A.length,l=new Uint8Array(c),d=new Uint8Array(c),h=new Uint8Array(c),u=new Uint8Array(c),p=new Uint8Array(c),f=new Float32Array(c),_=Math.tan(Ki.slopeMinDeg*Ls),g={channel:0,slope:0,area:0,hydro:0,start:0};let m=1/0,x=1/0,b=-1,v=-1,w=-1;for(let C=0;C<c;C++){if(!n.channel[C])continue;g.channel++;const y=n.A[C],M=n.S[C],S=M>=_,P=y>=S0(M),I=E0(w0(i,M),y,r,o),N=e>=I;f[C]=I,h[C]=S?1:0,u[C]=P?1:0,p[C]=N?1:0,S&&g.slope++,P&&g.area++,N&&g.hydro++;const U=(S?1:0)+(P?1:0)+(N?1:0)+(s?1:0);if(l[C]=U,U===4&&(d[C]=1,g.start++),S&&P){y>w&&(w=y,v=C),I<x&&(x=I,b=C);const O=Math.max(I,a);O<m&&(m=O)}}const E=v>=0?{cell:v,A:w,thetaDeg:Math.atan(n.S[v])/Ls,iMin:f[v]}:null,T={rain:m,cell:b,A:b>=0?n.A[b]:0,thetaDeg:b>=0?Math.atan(n.S[b])/Ls:0};return{k:l,start:d,slopeOK:h,areaOK:u,hydroOK:p,iMin:f,counts:g,sourceOK:!!s,first:T,biggest:E}}function A0(n,t,e,{maxPaths:i=Tn.maxPaths}={}){const o=n.N,r=o*o,s=new Uint8Array(r);for(let h=0;h<r;h++){if(!e[h])continue;const u=t.next[h];u>=0&&e[u]&&s[u]++}const a=[];for(let h=0;h<r;h++)e[h]&&s[h]===0&&a.push(h);a.sort((h,u)=>t.A[u]-t.A[h]||h-u);const c=new Uint8Array(r),l=2/(o-1),d=[];for(const h of a){if(d.length>=i)break;const u=[],p=[];let f=h,_=0;for(;f>=0&&!c[f]&&_++<r;)c[f]=1,u.push(f),p.push([-1+f%o*l,-1+(f/o|0)*l]),f=t.next[f];u.length>=2&&d.push({head:h,cells:u,points:p})}return d}const he={manningN:.05,shields:.047,rho:2e3,rhoS:2650,g:9.8,sMin:.002,depositSlopeDeg:8,erodeRate:11e-6,maxCutStepM:.25,maxCutM:16,fanFraction:.25,fanNominalM:3,fanRMin:2,fanRMax:16,fanClimbM:12,fanMaxM:30,dt:60};function Er(n,t,e){return!(t>0)||!(e>0)?0:e*n*of*t}function wl(n,t,e,i=he.manningN){return!(n>0)||!(t>0)||!(e>0)||!(i>0)?0:Math.pow(i*n/(e*Math.sqrt(t)),3/5)}function T0(n,t,e=he.manningN){return!(n>0)||!(t>0)||!(e>0)?0:Math.pow(n,2/3)*Math.sqrt(t)/e}function rf(n,t,e=he.rho,i=he.g){return!(n>0)||!(t>0)?0:e*i*n*t}function El(n,t=he.shields,e=he.rhoS,i=he.rho,o=he.g){const r=Number(n);return r>0?t*(e-i)*o*r:1/0}function C0(n,t){const e=t*t;if(!(e>0)||!(n>0))return he.fanRMin;const i=Math.sqrt(n/(Math.PI*e*he.fanNominalM));return Math.min(he.fanRMax,Math.max(he.fanRMin,i))}function R0(n,t,e){const{N:i,cellM:o}=n,r=i*i,s=Math.tan(he.depositSlopeDeg*Ls),a=new Int32Array(r).fill(-1),c=(e||[]).map(d=>({head:d.head,cells:d.cells,points:d.points,front:0,pool:0,fanM3:0,apex:-1,down:-1,step:new Float32Array(d.cells.length)}));c.forEach((d,h)=>{for(const u of d.cells)a[u]=h});const l=new Uint8Array(r);return c.forEach(d=>{const h=d.cells.length;for(let f=0;f<h;f++){const _=t.dir[d.cells[f]];d.step[f]=_>=0?Un.stepFactor[_]:1}let u=h;for(;u>0&&t.S[d.cells[u-1]]<s;)u--;u<h?d.apex=u:t.next[d.cells[h-1]]<0?d.apex=h-1:d.down=a[t.next[d.cells[h-1]]];const p=d.apex>=0?d.apex:h;for(let f=0;f<p;f++)l[d.cells[f]]=1}),{N:i,cellM:o,h:Float32Array.from(n.data),h0:Float32Array.from(n.data),paths:c,erodeZone:l,A:t.A,next:t.next,steps:0,erodedM3:0,depositedM3:0}}function Xu(n,t,e){const{h:i,cellM:o}=n,r=t.cells.length,s=t.cells[e];let a=-1,c=t.step[e];if(e<r-1?a=t.cells[e+1]:n.next[s]>=0&&(a=n.next[s]),a<0)return r>=2?Math.max((i[t.cells[r-2]]-i[s])/(o*t.step[r-2]),he.sMin):he.sMin;const l=(i[s]-i[a])/(o*c);return l>he.sMin?l:he.sMin}function P0(n,t,e){const{N:i,cellM:o,h:r,h0:s,erodeZone:a}=n,c=t.cells[t.apex];t.fanM3+=e;const l=C0(t.fanM3,o),d=Math.ceil(l),h=c%i,u=c/i|0,p=s[c]+he.fanClimbM,f=[],_=[];let g=0;for(let b=-d;b<=d;b++)for(let v=-d;v<=d;v++){const w=h+v,E=u+b;if(w<0||E<0||w>=i||E>=i)continue;const T=Math.hypot(v,b);if(T>=l)continue;const C=E*i+w;if(s[C]>p||a[C]||r[C]-s[C]>=he.fanMaxM)continue;const y=1-T/l*(T/l);f.push(C),_.push(y),g+=y}if(!(g>0))return 0;const m=o*o;let x=0;for(let b=0;b<f.length;b++){const v=f[b];let w=e*_[b]/(g*m);const E=he.fanMaxM-(r[v]-s[v]);w>E&&(w=E),w>0&&(r[v]+=w,x+=w)}return x*m}function D0(n,t={}){const e={rain:0,C:.5,W:31.25,dM:.05,dt:he.dt,...t},{cellM:i,h:o,h0:r,paths:s,A:a}=n,c=i*i,l=El(e.dM);let d=0,h=0,u=!0;for(const f of s){const _=f.cells.length;if(f.front<_){const v=Math.min(_-1,Math.floor(f.front)),w=f.cells[v],E=Xu(n,f,v),T=wl(Er(e.rain,a[w],e.C),E,e.W);f.front=Math.min(_,f.front+T0(T,E)*e.dt/(i*f.step[v]))}f.front<_&&(u=!1);const g=Math.floor(f.front),m=f.apex>=0?f.apex:_;let x=0;for(let v=0;v<g&&v<m;v++){const w=f.cells[v],E=r[w]-o[w];if(E>=he.maxCutM)continue;const T=Xu(n,f,v),C=wl(Er(e.rain,a[w],e.C),T,e.W),y=rf(C,T);if(!(y>l))continue;let M=he.erodeRate*(y-l)*e.dt;M>he.maxCutStepM&&(M=he.maxCutStepM),E+M>he.maxCutM&&(M=he.maxCutM-E),M>0&&(o[w]=r[w]-(E+M),x+=M,h++)}const b=x*c;f.pool+=b,d+=b,f.down>=0&&f.front>=_&&f.pool>0&&(s[f.down].pool+=f.pool,f.pool=0)}let p=0;for(const f of s){if(f.apex<0||f.front<f.apex+1||!(f.pool>0))continue;const _=P0(n,f,f.pool*he.fanFraction);f.pool-=_,p+=_}return n.steps++,n.erodedM3+=d,n.depositedM3+=p,{erodedM3:d,depositedM3:p,active:h,arrived:u}}function sf(n){const{h:t,h0:e,cellM:i,paths:o}=n,r=i*i;let s=0,a=0,c=0,l=0,d=0,h=0;for(let g=0;g<t.length;g++){const m=t[g]-e[g];m<-1e-4?(s-=m,d++,-m>c&&(c=-m)):m>1e-4&&(a+=m,h++,m>l&&(l=m))}let u=0,p=0,f=0,_=!0;for(const g of o)u+=g.pool,p+=Math.min(g.cells.length,g.front),f+=g.cells.length,g.front<g.cells.length&&(_=!1);return{erodedM3:s*r,depositedM3:a*r,poolM3:u,maxCutM:c,maxFillM:l,cutCells:d,fillCells:h,progress:f?p/f:0,arrived:_,steps:n.steps}}const af=6.5,L0=5.5,I0=9.8,N0=5,Al=.5,lf=.9,$s=.3,Tl=100,U0=Math.PI/180,Ar=(n,t,e)=>n<t?t:n>e?e:n;function F0(n){const t=n.N,e=n.cellM,i=n.data,o=new Float32Array(t*t),r=new Float32Array(t*t);for(let s=0;s<t;s++){const a=s>0?s-1:0,c=s<t-1?s+1:t-1;for(let l=0;l<t;l++){const d=l>0?l-1:0,h=l<t-1?l+1:t-1,u=s*t+l;o[u]=(i[s*t+h]-i[s*t+d])/((h-d)*e),r[u]=(i[c*t+l]-i[a*t+l])/((c-a)*e)}}return{gx:o,gy:r}}function O0(n,t,e){const i=F0(n),o=(Number(t)||0)*U0,r=Math.cos(o),s=Math.sin(o),a=i.gx.length,c=new Float32Array(a);for(let l=0;l<a;l++){const d=i.gx[l],h=i.gy[l],u=(d*r+h*s)/Math.sqrt(1+d*d+h*h);c[l]=Ar(u+.5,0,1)}return c}function k0(n){const t=n.data,e=new Float32Array(t.length);for(let i=0;i<t.length;i++)e[i]=Ar((t[i]-n.min)/1e3,0,lf);return e}function B0(n,t){return $s+(1+Al*n-$s)*t}function z0(n,t){const e=n.data,i=new Float32Array(e.length);for(let o=0;o<e.length;o++){const r=(I0-L0)*(n.max-e[o])/1e3;i[o]=(1-t[o])*Math.min(N0,r>0?r:0)}return i}function H0(n,t,e){const i=Ar(Number(e)||0,0,Tl)/Tl;return Ar((t-.8)/.2,0,1)*((1+Al*n-$s)/(1+Al*lf-$s))*i}function G0(n,{t0:t,rain:e,windDirDeg:i}){const o=O0(n,i),r=k0(n),s=new Float32Array(o.length);for(let u=0;u<o.length;u++)s[u]=B0(r[u],o[u]);const a=z0(n,o),c=new Float32Array(o.length),l=new Float32Array(o.length),d=new Float32Array(o.length),h=Ar(Number(e)||0,0,Tl);for(let u=0;u<o.length;u++)c[u]=t-af*n.data[u]/1e3+a[u],l[u]=h*s[u],d[u]=H0(r[u],o[u],h);return{w:o,lift:r,mult:s,delta:a,temp:c,precip:l,cloud:d}}function V0(n,t){const e=n.data,i=e.length;let o=0,r=0,s=0,a=0,c=0,l=0,d=0,h=0,u=1/0,p=-1/0;for(let f=0;f<i;f++){const _=t.w[f];_>=1?(o++,a+=t.precip[f]):_<=0?(r++,c+=t.precip[f]):s++,t.delta[f]>l&&(l=t.delta[f]),e[f]>e[d]&&(d=f),e[f]<e[h]&&(h=f);const g=t.temp[f];g<u&&(u=g),g>p&&(p=g)}return{windward:o,leeward:r,transition:s,meanPrecipWindward:o?a/o:0,meanPrecipLeeward:r?c/r:0,maxDelta:l,summitH:e[d],summitT:t.temp[d],lowestH:e[h],lowestT:t.temp[h],tempMin:u,tempMax:p}}function W0(n,t){return t-af*n.max/1e3}const Lc={raise:{key:"brush.raise",gain:18},lower:{key:"brush.lower",gain:-18},smooth:{key:"brush.smooth",gain:0},trench:{key:"brush.trench",gain:-26}},Cl=[3,6,10],X0=42;function Ic(n){return!!Lc[n]}function cf(n,t){const e=Math.max(0,Math.min(Cl.length-1,Number(t)||0));return Math.max(2,Math.round(Cl[e]*n/129))}function uf(n){return new Float32Array(n*n)}function Nc(n){const t=n*n;return{target:new Float32Array(t),shown:new Float32Array(t),maxStep:0,animating:!1}}function j0(n,t,e,i,o,r){const s=Lc[i];if(!s)return!1;const a=o%e,c=o/e|0,l=Math.max(1,r|0),d=l*l;if(i==="smooth"){const u=2*l+1,p=new Float32Array(u*u);for(let f=-l;f<=l;f++)for(let _=-l;_<=l;_++){const g=a+_,m=c+f;if(g<0||m<0||g>=e||m>=e)continue;const x=m*e+g;p[(f+l)*u+(_+l)]=n[x]+t[x]}for(let f=-l;f<=l;f++)for(let _=-l;_<=l;_++){const g=_*_+f*f;if(g>d)continue;const m=a+_,x=c+f;if(m<0||x<0||m>=e||x>=e)continue;const b=x*e+m,v=Math.exp(-g/(d*.45));let w=0,E=0;for(let y=-1;y<=1;y++)for(let M=-1;M<=1;M++){const S=m+M,P=x+y;if(S<0||P<0||S>=e||P>=e)continue;const I=S-a,N=P-c,U=Math.abs(I)<=l&&Math.abs(N)<=l;w+=U?p[(N+l)*u+(I+l)]:n[P*e+S]+t[P*e+S],E++}const T=w/E,C=n[b]+t[b];t[b]+=(T-C)*v*.85}return!0}const h=i==="trench"?.32:.5;for(let u=-l;u<=l;u++)for(let p=-l;p<=l;p++){const f=p*p+u*u;if(f>d)continue;const _=a+p,g=c+u;if(_<0||g<0||_>=e||g>=e)continue;const m=Math.exp(-f/(d*h));t[g*e+_]+=s.gain*m}return!0}function hf(n,t,e){const i=Float32Array.from(n.data);for(let o=0;o<i.length;o++)i[o]+=t[o],e&&(i[o]-=e[o]);return Vd({N:n.N,metersPerUnit:n.metersPerUnit,data:i})}function q0(n,t,e={}){const i=e0(n,{threshold:e.threshold||80}),o=i0(n,i,e),r=s0(t.target,o,X0);return t.maxStep=Math.max(t.maxStep,r),t.animating=r>.01,{sp:i,drop:o,stepMax:r}}function $0(n,t){const{shown:e,target:i}=n,o=1-Math.exp(-t/o0);let r=0;for(let s=0;s<e.length;s++){const a=i[s],c=e[s];if(c===a)continue;const l=c+(a-c)*o,d=Math.abs(a-l);d>r&&(r=d),e[s]=l}return r<=r0*Math.max(.5,n.maxStep)?(e.set(i),n.animating=!1,{done:!0,remain:0}):{done:!1,remain:r}}const Qn={forest:{cost:1,key:"brush.forest"},ditch:{cost:2,key:"brush.ditch"},wall:{cost:4,key:"brush.wall"},evacuate:{cost:3,key:"brush.evacuate"}},Y0=8,K0=4,Z0=2,J0=4,Xr=2;function Q0(n){return Math.max(3,Math.round(n/36))}function df(n){return Math.max(1,Math.round(n/85))}function Uc(n){const t=n*n;return{N:n,veg:new Uint8Array(t),treeCenter:new Uint8Array(t),ditch:new Uint8Array(t),ditchSide:new Uint8Array(t),wall:new Uint8Array(t),drained:new Uint8Array(t),wallCap:new Float32Array(t)}}function tg(n,t,e,i){const o=n.N,r=i*i;for(let s=-i;s<=i;s++)for(let a=-i;a<=i;a++){if(a*a+s*s>=r)continue;const l=t+a,d=e+s;if(!(l<0||d<0||l>=o||d>=o)&&n.treeCenter[d*o+l])return!0}return!1}function eg(n,t,e,i){const o=n.N,r=i*i;for(let s=-i;s<=i;s++)for(let a=-i;a<=i;a++){if(a*a+s*s>r)continue;const c=t+a,l=e+s;c<0||l<0||c>=o||l>=o||(n.veg[l*o+c]=1)}}function ng(n,t){const e=n.N,i=t%e,o=t/e|0;for(let r=-Xr;r<=Xr;r++)for(let s=-Xr;s<=Xr;s++){const a=i+s,c=o+r;a<0||c<0||a>=e||c>=e||(n.drained[c*e+a]=1)}}function Is(n,t,e){if(t==="forest"){const i=n.N,o=e%i,r=e/i|0;return tg(n,o,r,Q0(i))?0:(n.treeCenter[e]=1,eg(n,o,r,df(i)),Qn.forest.cost)}if(t==="ditch"){if(n.ditch[e])return 0;n.ditch[e]=1,n.ditchSide[e]=0;const i=n.N,o=e%i,r=e/i|0,s=[[o+1,r],[o-1,r],[o,r+1],[o,r-1]];for(const[a,c]of s){if(a<0||c<0||a>=i||c>=i)continue;const l=c*i+a;n.ditch[l]||(n.ditchSide[l]=1)}return ng(n,e),Qn.ditch.cost}return t==="wall"?n.wall[e]?0:(n.wall[e]=1,n.wallCap[e]=J0,Qn.wall.cost):0}function ig(n,t){const e=Float32Array.from(n.data);for(let i=0;i<e.length;i++)t.ditch[i]?e[i]-=Y0:t.ditchSide[i]&&(e[i]-=K0),t.wall[i]&&(e[i]+=Z0);return Vd({N:n.N,metersPerUnit:n.metersPerUnit,data:e})}function ff(n,t,e={}){const i=Number(e.rain)||0,o=e.z==null?2:Number(e.z),r=e.phiDeg==null?Dr("loam"):Number(e.phiDeg),s=e.vegFactor==null?1:Math.max(0,Math.min(1,Number(e.vegFactor))),a={z:o,phiDeg:r,slopeGain:1},c=qs(s),l=Wr(n,{...a,rain:i,cr:0}),d=Wr(n,{...a,rain:i*.75,cr:0}),h=Wr(n,{...a,rain:i,cr:c}),u=Wr(n,{...a,rain:i*.75,cr:c}),p=t.veg.length,f=new Float32Array(p),_=new Uint8Array(p),g=new Uint8Array(p);let m=0,x=0,b=0;for(let w=0;w<p;w++){const E=t.veg[w]===1,T=t.drained[w]===1,C=E?T?u:h:T?d:l;f[w]=C.fos[w];const y=C.slide[w]||C.collapse[w]?1:0;_[w]=C.slide[w]?1:0,y&&m++,t.wall[w]?g[w]=0:g[w]=y,f[w]<99&&(x+=f[w],b++)}const v=n.cellM*n.cellM;return{bare:l,bareD:d,veg:h,vegD:u,fos:f,slide:_,gate:g,slideCount:m,slideAreaM2:m*v,meanFos:b?x/b:99}}function og(n,t,e,i=20){const o=M0(n,{reg:i,m:wr(e)}),r=wr(e*.75);for(let s=0;s<o.m.length;s++)t.drained[s]&&(o.m[s]=r);return o}function rg(n,t){const e=n.N,i=new Int32Array(e*e).fill(-1),o=[1,1,0,-1,-1,-1,0,1],r=[0,1,1,1,0,-1,-1,-1];for(let s=0;s<i.length;s++){if(!t.wall[s])continue;const a=s%e,c=s/e|0;let l=-1,d=0;for(let h=0;h<8;h++){const u=a+o[h],p=c+r[h];if(u<0||p<0||u>=e||p>=e)continue;const f=p*e+u,_=n.data[s]-n.data[f];if(_<=0)continue;const g=_/((h&1?Math.SQRT2:1)*n.cellM);g>d&&(d=g,l=f)}i[s]=l}return i}function sg(n,t,e,i){for(let o=0;o<t.wall.length;o++){if(!t.wall[o]||t.wallCap[o]<=0)continue;const r=[o,e[o]];for(const s of r){if(s<0)continue;const a=n.h[s]-i[s];if(!(a>0))continue;const c=Math.min(a,t.wallCap[o]);if(n.h[s]-=c,n.reg[s]=Math.max(0,n.reg[s]-c),t.wallCap[o]-=c,t.wallCap[o]<=0)break}}}function Lo(n,t,e){if(!(t>0))return 0;const i=e===n.rain?n.physics:ff(n.workGrid,n.int,{rain:e,z:n.soilZ,phiDeg:Dr(n.soil),vegFactor:n.baseVeg});let o=0;const r=i.slide;for(let a=0;a<r.length;a++)r[a]&&o++;const s=n.workGrid.cellM*n.workGrid.cellM;return Math.min(1,o*s/t)}function pf(n,t,e,i){if(Lo(n,t,0)>=e)return 0;if(Lo(n,t,i)<e)return 1/0;let o=0,r=i;for(let s=0;s<8;s++){const a=(o+r)/2;Lo(n,t,a)>=e?r=a:o=a}return r}function ag(n){const t=n.workGrid,e=da(t),i=Pc(t),o=Lo(n,i,n.rain),r=pf(n,i,Tn.sourceThreshold,Tn.rainMax),s=Dc(e,{rain:n.rain,dM:.05,C:.5,W:31.25,sourceOK:o>=Tn.sourceThreshold,sourceRain:r});n.flowInfo={fields:e,supply:i,ev:s,sourceAmount:o,sourceRain:r};let a=0;for(let c=0;c<e.channel.length;c++){if(!e.channel[c])continue;const l=Er(n.rain,e.A[c],.5);l>a&&(a=l)}if(n.peakRunoff=a,s.counts.start>0){const c=A0(t,e,s.start);n.flow=R0(t,e,c)}}function lg(n,t,e){const i=D0(n,e),o=n.cellM*n.cellM;for(const r of n.paths)for(let s=0;s<r.cells.length;s++){const a=r.cells[s];if(!(!t.wall[a]||t.wallCap[a]<=0)&&r.front>s+.5){r.front=s+.5;const c=Er(e.rain,n.A[a],e.C),l=Math.max(0,c*e.dt/o);t.wallCap[a]=Math.max(0,t.wallCap[a]-l);break}}return i}const cg=Qn.evacuate.cost,ug=25,hg=32;function Fc(n,t){return p0(n,t).map((i,o)=>({id:o+1,origI:i.i,origJ:i.j,i:i.i,j:i.j,k:i.k,x:i.x,y:i.y,relocated:!1,evacuated:!1,damaged:!1,damageCause:"none",damageMetric:0,deposit:0,peakWaterDepth:0,minFos:1/0}))}function dg(n){return n.map(t=>({id:t.id,origI:t.origI,origJ:t.origJ,i:t.i,j:t.j,k:t.k,x:t.x,y:t.y,relocated:t.relocated,evacuated:t.evacuated,damaged:t.damaged,damageCause:t.damageCause,damageMetric:t.damageMetric,deposit:t.deposit,peakWaterDepth:t.peakWaterDepth,minFos:t.minFos}))}function fg(n,t){for(let e=0;e<n.length;e++){const i=t[e];i&&Object.assign(n[e],i)}}function mf(n){const t=n.workGrid||n.grid;if(n._siteCache&&n._siteCache.grid===t)return n._siteCache;const e=da(t),i=t.N,o=i*i,r=new Int32Array(o).fill(99),s=[];for(let a=0;a<o;a++)e.channel[a]&&(r[a]=0,s.push(a));for(let a=0;a<s.length;a++){const c=s[a],l=r[c];if(l>=2)continue;const d=c%i,h=c/i|0,u=[[d+1,h],[d-1,h],[d,h+1],[d,h-1]];for(const[p,f]of u){if(p<0||f<0||p>=i||f>=i)continue;const _=f*i+p;r[_]>l+1&&(r[_]=l+1,s.push(_))}}return n._siteCache={grid:t,dist:r},n._siteCache}function gf(n,t,e){const i=n.workGrid||n.grid,o=i.N,r=Math.max(0,Math.min(o-1,t|0)),s=Math.max(0,Math.min(o-1,e|0)),a=s*o+r,c=n.physics&&n.physics.fos?n.physics.fos[a]:99,l=i.slopeDeg(r,s),d=mf(n).dist[a],h=d===0,u=n.built&&n.built.waterLevel!=null?n.built.waterLevel:null,p=u==null||i.data[a]>u+1,f=[];let _=!1,g=!1;return c<1?(_=!0,f.push("fos")):c<ef&&(g=!0,f.push("fos")),l>hg?(_=!0,f.push("slope")):l>ug&&(g=!0,f.push("slope")),h?(_=!0,f.push("channel")):d<=2&&(g=!0,f.push("channel")),p||(_=!0,f.push("water")),{k:a,i:r,j:s,fos:c,slope:l,distChannel:d,onChannel:h,aboveWater:p,level:_?"danger":g?"warn":"safe",reasons:f}}function pg(n,t,e,i){const o=n.workGrid||n.grid,r=o.N,{dist:s}=mf(n),a=[],c=new Set,l=[],d=(h,u,p)=>{if(h<1||u<1||h>=r-1||u>=r-1)return;const f=u*r+h;l.push({k:f,i:h,j:u,ring:p,slope:o.slopeDeg(h,u),ch:s[f]})};d(e,i,0);for(let h=1;h<=4;h++)for(let u=-h;u<=h;u++)for(let p=-h;p<=h;p++)Math.max(Math.abs(p),Math.abs(u))===h&&d(e+p,i+u,h);l.sort((h,u)=>(h.ch>0?0:1)-(u.ch>0?0:1)||h.ring-u.ring||h.slope-u.slope||h.k-u.k);for(const h of l){if(a.length>=t)break;if(c.has(h.k))continue;let u=!1;for(const p of c)if(Math.hypot(p%r-h.i,(p/r|0)-h.j)<1.5){u=!0;break}u||(c.add(h.k),a.push(h))}return a}function mg(n,t,e,i){const o=t.filter(l=>n.houses[l]&&!n.houses[l].relocated);if(!o.length)return{ok:!1,reason:"none"};const r=cg*o.length;if(n.budget<r)return{ok:!1,reason:"budget"};const s=pg(n,o.length,e,i);if(!s.length)return{ok:!1,reason:"none"};const a=n.grid.N;let c=0;for(let l=0;l<o.length&&l<s.length;l++){const d=n.houses[o[l]],h=s[l];d.i=h.i,d.j=h.j,d.k=h.j*a+h.i;const[u,p]=n.grid.toWorld(h.i,h.j);d.x=u,d.y=p,d.relocated=!0,d.evacuated=!0,d.damaged=!1,d.damageCause="none",d.damageMetric=0,d.deposit=0,d.peakWaterDepth=0,d.minFos=1/0,c++}return n.budget-=r,n.version++,{ok:!0,cost:r,count:c,sites:s,level:gf(n,e,i).level}}function gg(n){let t=0,e=0,i=0;for(const o of n)o.damaged?i++:o.relocated?e++:t++;return{total:n.length,origSafe:t,relocated:e,damaged:i}}const Oc=6,_g=2,ju=.3,vg=.4,xg=.25,_f=2,Mg=20,Ta={windDirDeg:45,windSpeed:6,t0:20};function kc(n,t={}){const e=t.landformId||n.landformId,i=tf(n,e,t.seed,{duneKind:t.duneKind,forbidSidePeak:t.forbidSidePeak}),o=i.grid,r={scenario:n,landformId:i.landformId,seed:i.seed,built:i.built,duneKind:t.duneKind||"barchan",forbidSidePeak:t.forbidSidePeak!==!1,soil:t.soil||"loam",soilZ:t.soilZ==null?_f:Number(t.soilZ),baseVeg:t.baseVeg==null?1:Math.max(0,Math.min(1,Number(t.baseVeg))),ve:t.ve!=null?Number(t.ve):ua(e),weather:{windDirDeg:t.windDirDeg==null?Ta.windDirDeg:Number(t.windDirDeg),windSpeed:t.windSpeed==null?Ta.windSpeed:Number(t.windSpeed),t0:t.t0==null?Ta.t0:Number(t.t0)},grid:o,baseGrid:o,sculptDelta:uf(o.N),erosion:Nc(o.N),datum:o.min,int:Uc(o.N),workGrid:null,physics:null,dyn:null,flow:null,flowInfo:null,wallDown:null,prevH:new Float32Array(o.N*o.N),houses:Fc(o,n.village),rain:n.defaultRain,budget:n.budget,running:!1,done:!1,steps:0,totalSteps:Math.round(n.stormDurationSec*Oc),peakRunoff:0,lastResult:null,diagCache:null,diagKey:"",version:0,_siteCache:null,_wxCache:null};return Pn(r),r}function yg(n){for(const t of n.houses)t.damaged=!1,t.damageCause="none",t.damageMetric=0,t.deposit=0,t.peakWaterDepth=0,t.minFos=1/0}function Pn(n){n.workGrid=ig(n.grid,n.int),n.physics=ff(n.workGrid,n.int,{rain:n.rain,z:n.soilZ,phiDeg:Dr(n.soil),vegFactor:n.baseVeg}),n.wallDown=rg(n.workGrid,n.int),n.dyn=og(n.workGrid,n.int,n.rain,Mg),n.flow=null,n.flowInfo=null,n.running=!1,n.done=!1,n.steps=0,n.peakRunoff=0,n.lastResult=null,n._siteCache=null,n._wxCache=null,yg(n),n.version++}function vf(n){n.grid=n.baseGrid,n.sculptDelta.fill(0),n.erosion=Nc(n.grid.N),n.datum=n.baseGrid.min,n.ve=ua(n.landformId),n.int=Uc(n.grid.N),n.houses=Fc(n.grid,n.scenario.village),n.budget=n.scenario.budget,n.rain=n.scenario.defaultRain,Pn(n)}function xf(n,t,e,i={}){const o=n.landformId===t,r=tf(n.scenario,t,e,{duneKind:i.duneKind||n.duneKind,forbidSidePeak:i.forbidSidePeak==null?n.forbidSidePeak:i.forbidSidePeak});n.landformId=r.landformId,n.seed=r.seed,n.built=r.built,i.duneKind&&(n.duneKind=i.duneKind),i.forbidSidePeak!=null&&(n.forbidSidePeak=i.forbidSidePeak),n.grid=r.grid,n.baseGrid=r.grid,n.sculptDelta=uf(r.grid.N),n.erosion=Nc(r.grid.N),n.datum=r.grid.min,(!o||i.resetVE)&&(n.ve=ua(t)),n.int=Uc(r.grid.N),n.prevH=new Float32Array(r.grid.N*r.grid.N),n.houses=Fc(r.grid,n.scenario.village),n.budget=n.scenario.budget,n.diagCache=null,n.diagKey="",Pn(n)}function Mf(n,t){n.running||(n.rain=Math.max(10,Math.min(100,Number(t)||10)),Pn(n))}function Bc(n,t,e){n.running||(t&&(n.soil=t),e!=null&&(n.soilZ=Math.max(.2,Number(e)||_f)),Pn(n))}function yf(n,t){n.running||(n.baseVeg=Math.max(0,Math.min(1,Number(t))),Pn(n))}function Ys(n,t){n.ve=Math.max(.5,Math.min(6,Number(t)||1)),n.version++}function bf(n,t={}){const e=n.weather;t.windDirDeg!=null&&(e.windDirDeg=(Number(t.windDirDeg)%360+360)%360),t.windSpeed!=null&&(e.windSpeed=Math.max(0,Math.min(20,Number(t.windSpeed)||0))),t.t0!=null&&(e.t0=Math.max(-10,Math.min(45,Number(t.t0)))),n._wxCache=null,n.version++}function zc(n){const t=n.workGrid||n.grid,e=n.weather,i=n._wxCache;if(i&&i.grid===t&&i.t0===e.t0&&i.rain===n.rain&&i.dir===e.windDirDeg)return i.fields;const o=G0(t,{t0:e.t0,rain:n.rain,windDirDeg:e.windDirDeg});return n._wxCache={grid:t,t0:e.t0,rain:n.rain,dir:e.windDirDeg,fields:o},o}function Hc(n){n.grid=hf(n.baseGrid,n.sculptDelta,n.erosion.shown),Pn(n)}function bg(n,t,e,i){if(n.running)return{ok:!1,reason:"busy"};const o=cf(n.grid.N,i);return j0(n.baseGrid.data,n.sculptDelta,n.grid.N,t,e,o)?(Hc(n),{ok:!0,cost:0}):{ok:!1,reason:"noop"}}function Sg(n){if(n.running)return{ok:!1,reason:"busy"};const{stepMax:t}=q0(n.grid,n.erosion);return t>.01?(n.version++,{ok:!0,stepMax:t}):{ok:!1,reason:"noop"}}function wg(n,t){if(!n.erosion.animating)return!1;const e=$0(n.erosion,t);return Hc(n),!e.done}function Eg(n,t,e){if(n.running)return{ok:!1,reason:"busy"};if(!Qn[t]||t==="evacuate")return{ok:!1,reason:"none"};const i=Qn[t].cost;if(n.budget<i)return{ok:!1,reason:"budget"};const o=Is(n.int,t,e);return o===0?{ok:!1,reason:"noop"}:(n.budget-=o,Pn(n),{ok:!0,cost:o})}function fa(n){return{budget:n.budget,rain:n.rain,veg:n.int.veg.slice(),treeCenter:n.int.treeCenter.slice(),ditch:n.int.ditch.slice(),ditchSide:n.int.ditchSide.slice(),wall:n.int.wall.slice(),drained:n.int.drained.slice(),wallCap:n.int.wallCap.slice(),houses:dg(n.houses),sculptDelta:n.sculptDelta.slice(),erosionTarget:n.erosion.target.slice(),erosionShown:n.erosion.shown.slice()}}function Ag(n,t){n.budget=t.budget,n.rain=t.rain,n.int.veg.set(t.veg),t.treeCenter&&n.int.treeCenter.set(t.treeCenter),n.int.ditch.set(t.ditch),t.ditchSide&&n.int.ditchSide.set(t.ditchSide),n.int.wall.set(t.wall),n.int.drained.set(t.drained),n.int.wallCap.set(t.wallCap),t.houses&&fg(n.houses,t.houses),t.sculptDelta&&n.sculptDelta.set(t.sculptDelta),t.erosionTarget&&t.erosionShown&&(n.erosion.target.set(t.erosionTarget),n.erosion.shown.set(t.erosionShown)),(t.sculptDelta||t.erosionShown)&&(n.grid=hf(n.baseGrid,n.sculptDelta,n.erosion.shown)),Pn(n)}function Tg(n){return n.running||n.done||n.steps===0?!1:(n.running=!0,!0)}function Sf(n){return n.running?!1:!n.done&&n.steps>0?Tg(n):(Pn(n),n.running=!0,n.done=!1,n.scenario.debris&&ag(n),!0)}function Cg(n){n.running=!1}function wf(n){for(const t of n.houses){const e=t.k,i=n.dyn.h[e]-n.dyn.h0[e],o=n.flow?n.flow.h[e]-n.flow.h0[e]:0,r=Math.max(0,i),s=Math.max(0,o),a=n.physics.fos[e];a<t.minFos&&(t.minFos=a),t.deposit=r+s,t.peakWaterDepth=Math.max(t.peakWaterDepth,Math.max(0,i)*(n.physics.gate[e]?0:1));let c="none",l=0;s>=ju?(c="debris",l=s):r>=ju||a<1&&r>xg?(c="slide",l=r):t.peakWaterDepth>=vg&&(c="flood",l=t.peakWaterDepth),t.damaged=c!=="none",t.damageCause=c,t.damageMetric=l}}function Ef(n){if(!n.running)return null;if(n.prevH.set(n.dyn.h),y0(n.dyn,{cr:0,phiDeg:Dr(n.soil),gate:n.physics.gate}),sg(n.dyn,n.int,n.wallDown,n.prevH),n.flow){const t={rain:n.rain,C:.5,W:31.25,dM:.05,dt:60};for(let e=0;e<_g;e++)lg(n.flow,n.int,t)}return wf(n),n.steps++,n.steps>=n.totalSteps&&(n.running=!1,n.done=!0,n.lastResult=Af(n)),n.lastResult}function Af(n){wf(n);const t=n.houses.length,e=n.houses.filter(d=>d.relocated).length,i=n.houses.filter(d=>d.damaged).length,o=t?i/t*100:0,r=nf(n.dyn),s=n.flow?sf(n.flow):null,a=s?s.depositedM3:0,c=n.scenario.goalDamageMaxPct==null?null:o<=n.scenario.goalDamageMaxPct,l={forest:0,ditch:0,wall:0};for(let d=0;d<n.int.treeCenter.length;d++)n.int.treeCenter[d]&&l.forest++,n.int.ditch[d]&&l.ditch++,n.int.wall[d]&&l.wall++;return{works:l,total:t,safe:t-i,damaged:i,evacuated:e,relocated:e,damagePct:o,goalPass:c,slideVolumeM3:r.depositVolumeM3,debrisM3:a,volumeM3:r.depositVolumeM3+a,meanFos:n.physics.meanFos,steps:n.steps,scenarioId:n.scenario.id,landformId:n.landformId,seed:n.seed,rain:n.rain,soil:n.soil,soilZ:n.soilZ,budgetLeft:n.budget,budgetMax:n.scenario.budget,houses:n.houses.map((d,h)=>({n:h+1,k:d.k,i:d.i,j:d.j,origI:d.origI,origJ:d.origJ,relocated:!!d.relocated,damaged:!!d.damaged,damageCause:d.damageCause,damageMetric:d.damageMetric||0,deposit:d.deposit||0,peakWaterDepth:d.peakWaterDepth||0}))}}function Rg(n){const t=nf(n.dyn),e=n.flow?sf(n.flow):null,i=n.houses.length,o=n.houses.filter(s=>s.damaged).length,r=n.grid.cellM*n.grid.cellM*n.grid.N*n.grid.N;return{slideAreaPct:r>0?n.physics.slideAreaM2/r*100:0,slideVolumeM3:t.depositVolumeM3,debrisStatus:e?e.arrived?"done":"flowing":"idle",meanFos:n.physics.meanFos,peakRunoff:n.peakRunoff,damagePct:i?o/i*100:0}}const Eo=new Map,tr=new Map,Tf="geo_v5_badges",qu="geo_v5_landforms",Cf=["zero_loss","eco_first","precise_relocate","frugal","turnaround","master"];let Ca=null;function Rf(n,t){try{if(typeof localStorage>"u")return t;const e=localStorage.getItem(n);return e?JSON.parse(e):t}catch{return t}}function Pf(n,t){try{typeof localStorage<"u"&&localStorage.setItem(n,JSON.stringify(t))}catch{}}function Pg(n){if(!n.scenario.debris)return{applicable:!1};const t=Tr(n);if(n.diagCache&&n.diagKey===t)return n.diagCache;const e=n.workGrid,i=da(e),o=Pc(e),r=Lo(n,o,n.rain),s=Dc(i,{rain:n.rain,dM:.05,C:.5,W:31.25,sourceOK:r>=Tn.sourceThreshold,sourceRain:0}),a={applicable:!0,counts:s.counts,sourceOK:s.sourceOK,sourceAmount:r,sourceThreshold:Tn.sourceThreshold};return n.diagCache=a,n.diagKey=t,a}function Tr(n){return[n.scenario.id,n.landformId,n.seed,n.rain,n.soil,n.soilZ,n.baseVeg,n.duneKind||"barchan"].join("|")}function Dg(n){return Eo.get(Tr(n))||null}function Lg(n,t){const e=Tr(n);if(Eo.has(e)){t&&t(Eo.get(e));return}if(tr.has(e)){t&&tr.get(e).push(t);return}tr.set(e,t?[t]:[]);const i={landformId:n.landformId,seed:n.seed,soil:n.soil,soilZ:n.soilZ,baseVeg:n.baseVeg,duneKind:n.duneKind,forbidSidePeak:n.forbidSidePeak},o=()=>{if(!Eo.has(e)){const s=kc(n.scenario,i);for(Sf(s);s.running;)Ef(s);Eo.set(e,Af(s))}const r=tr.get(e)||[];tr.delete(e);for(const s of r)s(Eo.get(e))};typeof requestIdleCallback=="function"?requestIdleCallback(o,{timeout:1200}):setTimeout(o,0)}function Gc(n,t,e){const i=Number.isFinite(e)&&e>0?t/e:1;return n.damaged===0&&i>=.2?{grade:"S",stars:3}:n.damagePct<=15?{grade:"A",stars:n.damaged===0?2:1}:n.damagePct<=40?{grade:"B",stars:1}:{grade:"C",stars:0}}function Vc(){return Ca||(Ca=Rf(Tf,{})||{}),Ca}function Ig(n){const t=Vc();return t[n]?!1:(t[n]=!0,Pf(Tf,t),!0)}function $u(){const n=Vc();return Cf.filter(t=>n[t])}function Ng(n,t,e,i){const o=[],r=Number.isFinite(e)&&e>0?t/e:1,s=n.works||{forest:0},a=l=>{Ig(l)&&o.push(l)};n.total>0&&n.damaged===0&&a("zero_loss"),n.damaged===0&&s.forest>=6&&a("eco_first"),n.damaged===0&&(n.relocated||0)>0&&a("precise_relocate"),n.damaged===0&&r>=.5&&a("frugal"),i&&i.damaged>0&&n.damaged===0&&a("turnaround");const c=Vc();return Cf.slice(0,5).every(l=>c[l])&&a("master"),o}function Wc(n){const t=Rf(qu,[])||[];return t.includes(n)||(t.push(n),Pf(qu,t)),t.length}function Xc(n){const t=ne(),e=Wt();if(!t||t.running||!e.relocHouses.length)return{ok:!1};const i=t.grid.N,o=fa(t),r=mg(t,e.relocHouses,n%i,n/i|0);return r.ok?(pu({kind:"sim",snap:o}),Object.assign(e,{brush:null,relocStage:"idle",relocHouses:[],relocPreview:null}),Le("hint.relocated",{n:r.count}),Se(),Ft(),r):(r.reason==="budget"&&Le("hint.budgetEmpty"),Ft(),r)}function Ug(){const n=ne(),t=Wt();if(!n||n.running)return;const e=[];n.houses.forEach((i,o)=>{i.relocated||e.push(o)}),e.length&&(t.brush="evacuate",t.relocHouses=e,t.relocStage="pick",Le("hint.pickSite"),Ft())}function Df(n){const t=ne(),e=Wt();if(!t||e.relocStage!=="pick"||!n){e.relocPreview&&(e.relocPreview=null,Ft());return}const i=gf(t,n.i,n.j),o=e.relocPreview;o&&o.k===i.k&&o.level===i.level||(e.relocPreview={k:i.k,i:i.i,j:i.j,level:i.level,reasons:i.reasons},Le(i.level==="safe"?"hint.siteSafe":i.level==="warn"?"hint.siteWarn":"hint.siteDanger"),Ft())}function Lf(){const n=Wt();Object.assign(n,{relocStage:"idle",relocHouses:[],relocPreview:null}),n.brush==="evacuate"&&(n.brush=null),Le(null),Ft()}const Fg=5;function jc(n,t){const e=[],i=[],o=[],r=n.int;for(let a=0;a<r.treeCenter.length;a++)r.treeCenter[a]&&e.push(a),r.ditch[a]&&i.push(a),r.wall[a]&&o.push(a);const s=t&&t.profile;return{v:Fg,scenarioId:n.scenario.id,landformId:n.landformId,seed:n.seed,duneKind:n.duneKind||"barchan",forbidSidePeak:n.forbidSidePeak!==!1,ve:n.ve,rain:n.rain,soil:n.soil,soilZ:n.soilZ,baseVeg:n.baseVeg,weather:{...n.weather},budget:Number.isFinite(n.budget)?n.budget:null,trees:e,ditches:i,walls:o,houses:n.houses.map(a=>({i:a.i,j:a.j,relocated:!!a.relocated})),a:s&&s.a?[Number(s.a[0]),Number(s.a[1])]:null,b:s&&s.b?[Number(s.b[0]),Number(s.b[1])]:null}}function qc(n,t){if(!t||typeof t!="object"||!t.landformId)return!1;xf(n,t.landformId,t.seed,{duneKind:t.duneKind,forbidSidePeak:t.forbidSidePeak,resetVE:!0}),t.rain!=null&&Mf(n,t.rain),t.soil&&Bc(n,t.soil,t.soilZ),t.baseVeg!=null&&yf(n,t.baseVeg),t.ve!=null&&Ys(n,t.ve),t.weather&&bf(n,t.weather);const e=n.int;for(const o of t.ditches||[])Is(e,"ditch",o);for(const o of t.trees||[])Is(e,"forest",o);for(const o of t.walls||[])Is(e,"wall",o);const i=n.grid.N;return(t.houses||[]).forEach((o,r)=>{const s=n.houses[r];if(!s)return;const a=Math.max(0,Math.min(i-1,o.i|0)),c=Math.max(0,Math.min(i-1,o.j|0));s.i=a,s.j=c,s.k=c*i+a;const[l,d]=n.grid.toWorld(a,c);s.x=l,s.y=d,s.relocated=!!o.relocated,s.evacuated=!!o.relocated}),n.budget=t.budget==null?n.scenario.budget:t.budget,Pn(n),!0}const Og=n=>typeof btoa=="function"?btoa(unescape(encodeURIComponent(n))):Buffer.from(n,"utf8").toString("base64"),kg=n=>typeof atob=="function"?decodeURIComponent(escape(atob(n))):Buffer.from(n,"base64").toString("utf8");function Bg(n){return Og(JSON.stringify(n)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")}function zg(n){try{const t=String(n||"").replace(/-/g,"+").replace(/_/g,"/"),e=t+"=".repeat((4-t.length%4)%4),i=JSON.parse(kg(e));return i&&typeof i=="object"?i:null}catch{return null}}function Hg(n){const e=String(n||"").match(/[#&?]s=([A-Za-z0-9\-_]+)/);return e?zg(e[1]):null}function Gg(n,t,e,i){if(!t)return null;const o=t.works||{forest:0,ditch:0,wall:0};return{budgetLeft:t.budgetLeft,budgetMax:Number.isFinite(t.budgetMax)?t.budgetMax:null,works:{...o},relocated:t.relocated||0,damaged:t.damaged,damagePct:t.damagePct,slideVolumeM3:t.slideVolumeM3,debrisM3:t.debrisM3,grade:e.grade,stars:e.stars,baselineDamaged:i?i.damaged:null}}const Vg={"app.title":"地质灾害与地形测绘沙盘","status.ready":"待命","status.running":"暴雨演进中","status.eroding":"侵蚀演进中","status.done":"灾后复盘","mode.defense":"防灾实训","mode.lab":"自由沙盘","scenario.zhejiang":"浙江丘陵村落","scenario.southwest":"西南高山峡谷","scenario.free":"自由沙盘","hud.goal":"目标：村落民居受损率 ≤ {p}%","hud.badges":"勋章 {n}/6","top.winContour":"2D等高线","top.winProfile":"A–B剖面","top.winThreshold":"灾害阈值","top.winBorehole":"钻孔探针","top.winInspector":"图层参数","top.winCompare":"方案对比","top.measure":"测距","top.lecture":"教学导览","top.misconceptions":"易错问答","top.citations":"公式与出处","top.export":"导出","export.png":"高清测绘截图 PNG","export.svg":"等高线矢量 SVG","export.html":"图文实验报告 HTML","export.link":"复制 #s= 分享链接","export.json":"导出 JSON 工程","export.import":"导入 JSON 工程","export.resetLayout":"重置窗口布局","theme.atlas":"图册","theme.night":"夜间","theme.projector":"投影","camera.persp":"斜视全景","camera.top":"正射俯视","camera.low":"低角侧视","camera.village":"村落近景","camera.profile":"剖面正视","camera.orbit":"环绕","landform.alpine":"高山峡谷","landform.karst":"喀斯特峰林","landform.volcano":"火山锥","landform.coast":"海岸岬湾","landform.plain":"平原河网","landform.terrace":"丘陵梯田","landform.dune":"风沙·沙丘","part.mixed":"复合地形","part.peak":"山顶","part.ridge":"山脊","part.valley":"山谷","part.saddle":"鞍部","part.cliff":"陡崖","part.basin":"盆地","dune.barchan":"新月形","dune.transverse":"横向链","dune.longitudinal":"纵向垄","lab.partPreset":"地形部位预设","lab.randomSeed":"随机种子","lab.seed":"种子 {n}","lab.singlePeak":"单主锥（无寄生侧锥）","brush.forest":"植树护坡","brush.ditch":"截水排洪沟","brush.wall":"坡脚挡土墙","brush.evacuate":"异地搬迁","brush.mech.forest":"固土增黏聚","brush.mech.ditch":"降孔压导流","brush.mech.wall":"拦挡泥石流","brush.mech.evacuate":"迁建安全新址","brush.costGrid":"每格 {n} 分","brush.costHouse":"每户 {n} 分","brush.raise":"抬升","brush.lower":"下切","brush.smooth":"平滑","brush.trench":"刻槽","brush.radius":"半径 {n} 格","brush.free":"免费","dock.houses":"村落民居（共 {n} 户）","dock.origSafe":"原址完好 {n} 户","dock.relocated":"异地新址 {n} 户","dock.damaged":"已受损 {n} 户","dock.budget":"防灾工程预算：剩余 {left} / {max} 分","dock.budgetFree":"自由沙盘 · 预算不限","dock.budgetHint":"（在地形施工下方工程扣分）","dock.erosion":"流水侵蚀演进","dock.relocateStep":"第1步：点选待搬迁民居（或点 [整村搬迁]）→ 第2步：在3D地形或2D等高线图点选新址","dock.relocateAll":"整村搬迁","dock.cancelPick":"取消","rain.label":"日降雨量","rain.mod":"中雨","rain.heavy":"大雨","rain.storm":"暴雨","rain.extreme":"特大暴雨","action.undo":"撤销","action.undoN":"撤销 ({n})","action.start":"开始暴雨模拟","action.pause":"暂停","action.reset":"重置","hint.budgetEmpty":"预算已用完，不能再放置工程","hint.relocated":"已搬迁 {n} 户民居","hint.selectHouse":"请点击一栋民居，或点 [整村搬迁]","hint.pickSite":"在 3D 地形或 2D 等高线图上点选新址（绿=安全 琥珀=警戒 红=高危）","hint.siteSafe":"选址安全：FoS 充足、坡度平缓、避开沟道","hint.siteWarn":"选址警戒：FoS 或坡度接近临界，或临近沟道","hint.siteDanger":"选址高危：FoS 不足、坡度过陡、位于沟道或水面以下","hint.erosionDone":"侵蚀推进：本步最大下切 {v} m","hint.erosionNone":"当前地形已无可下切沟道","hint.noHouse":"附近没有待搬迁民居","hint.copied":"已复制 #s= 分享链接","hint.imported":"已导入 JSON 工程","hint.importFail":"JSON 工程格式不正确","win.contour":"2D 等高线平面图","win.profile":"A–B 地形剖面","win.threshold":"灾害判据与阈值","win.borehole":"钻孔岩土柱状探针","win.inspector":"图层、气象与地质参数","win.compare":"方案 A/B 对比","win.collapse":"折叠","win.close":"关闭","contour.hachure":"示坡线","contour.stream":"河网","contour.hint":"拖拽 A/B 手柄或方向键微调（Alt+方向键调 B）","profile.dist":"水平距 {v} m","profile.delta":"最大高差 {v} m","profile.slope":"平均坡度 {v}°","profile.abs":"绝对高程","profile.rel":"相对基准","profile.pickA":"点击地形选择 A 点","profile.pickB":"点击地形选择 B 点","profile.reset":"重设 A/B","profile.ve":"垂直夸大 {v}×","threshold.fos":"滑坡失稳（FoS）","threshold.fosRule":"FoS < 1.0 红区失稳 · 1.0–1.3 黄区临界 · ≥ 1.3 绿区稳定","threshold.slideArea":"失稳面积 {v}%","threshold.pore":"孔隙水压比 m = {v}","threshold.root":"根系黏聚力 {lo}–{hi} kPa","threshold.debris":"泥石流启动","threshold.rainNow":"当前雨强 {v} mm/d","threshold.rainCrit":"临界启动雨强 {v} mm/d","threshold.supply":"供源指数 {v}%","threshold.shear":"沟道切应力 τ = {a} Pa / 临界 τc = {b} Pa","threshold.start":"起动沟道 {n} 条","threshold.noDebris":"不适用（当前剧本无泥石流沟道）","threshold.damage":"民居受损红线","threshold.damageRule":"淤埋 ≥ 0.30 m · 地基滑塌（FoS 低于 1.0 且位移大于 0.25 m）· 积水 ≥ 0.40 m","threshold.houses":"逐户状态与死因","threshold.houseLine":"#{n} {pos} · {cause} · {metric} m","cause.none":"完好","cause.debris":"泥石流淤埋","cause.slide":"滑坡滑塌","cause.flood":"暴雨积水","borehole.veg":"植被根系层","borehole.weathered":"风化土层","borehole.water":"地下浸润水位","borehole.bedrock":"基岩","borehole.noPick":"点击 3D 地形或 2D 等高线图插入钻孔标钉","borehole.elev":"高程 {v} m","borehole.slope":"坡度 {v}°","borehole.aspect":"坡向 {v}°","borehole.catchment":"汇水面积 {v} m²","borehole.phi":"内摩擦角 {v}°","borehole.cohesion":"有效黏聚力 {v} kPa","borehole.fos":"安全系数 FoS {v}","borehole.temp":"气温 {v} ℃","borehole.precip":"地形降水 {v} mm/d","borehole.depth":"土厚 {v} m","inspector.layers":"专题图层","view.real":"真实地层","view.fos":"安全系数 FoS","view.slope":"坡度","view.aspect":"坡向","view.flow":"汇流与流域","view.elev":"高程分层","view.temp":"气温分布","view.precip":"地形降水","inspector.display":"显示叠加","view.contours":"等高线","view.hachure":"示坡线","view.kmGrid":"公里格网","view.wire":"线框","view.xray":"线框透视","view.base":"地质块体底座","view.windArrows":"风场箭头","view.parts":"地貌部位标注","view.colorblind":"色觉辅助纹理","inspector.weather":"气象沙盘","weather.windDir":"风向 {n}°","weather.windSpeed":"风速 {n} m/s","weather.t0":"海平面气温 {n} ℃","weather.summitTemp":"山顶气温 {v} ℃","weather.windward":"迎风坡均雨 {v} mm/d","weather.leeward":"背风坡均雨 {v} mm/d","weather.foehn":"最大焚风增温 +{v} ℃","inspector.geo":"地质参数","geo.soil":"土质","geo.soilZ":"土厚 {n} m","geo.veg":"基底植被 {n}%","geo.ve":"垂直夸大 {n}×","geo.labOnly":"自由沙盘模式可调","soil.sand":"砂土","soil.loam":"壤土","soil.clay":"黏土","geo.contourStep":"等高距 {v} m","measure.hint":"依次点击地形两点测距","measure.dh":"水平距 {v} m","measure.ds":"地表距 {v} m","measure.dz":"高差 {v} m","measure.slope":"平均坡度 {v}°","compare.planA":"方案 A","compare.planB":"方案 B","compare.saveA":"保存为方案 A","compare.saveB":"保存为方案 B","compare.empty":"暴雨模拟结束后保存方案，再并排比较预算、工程量、受损户数与星级。","compare.budget":"剩余预算","compare.works":"工程量（树/沟/墙）","compare.damaged":"受损户数","compare.stars":"星级","compare.volume":"滑坡方量","compare.before":"暴雨前","compare.after":"灾后","lecture.title":"教学导览","lecture.prev":"上一步","lecture.next":"下一步","lecture.exit":"退出导览","lecture.step":"第 {n} / 7 步","misc.title":"高中地理与地灾易错点","misc.demo":"一键在沙盘中演示","citations.title":"公式与出处","citations.note":"系数取值见各公式说明，未查到文献的一律标为演示设定。","citations.group.debris":"泥石流判据与流动","citations.group.slope":"边坡稳定与滑坡","citations.group.erosion":"土壤侵蚀与流域","result.title":"灾情复盘","result.grade":"综合评级 {g}","result.grade.S":"S 级 · 零损伤高效益","result.grade.A":"A 级 · 达标","result.grade.B":"B 级 · 部分受损","result.grade.C":"C 级 · 严重受损","result.stars":"{n} 星","result.baseline":"零干预基线：受损 {d} 户 · 方量 {v} m³","result.baselinePending":"零干预基线计算中…","result.houses":"逐户受损与搬迁明细","result.noDamage":"无民居受损","result.badges":"实训勋章","result.newBadges":"新解锁：{list}","result.again":"再试一次","result.exportHtml":"导出实验报告 HTML","result.exportPng":"导出测绘截图 PNG","result.compare":"分屏对比","result.goalPass":"防灾达标：受损率不超过 {p}%","result.goalFail":"未达标：受损率超过 {p}%","result.conclusion.zhejiang":"植被根系提高土体黏聚力，截水沟降低孔隙水压，坡脚挡土墙拦挡下滑土体；三者配合能减少坡脚民居受损。","result.conclusion.southwest":"沟口冲积扇是泥石流堆积区；挡土墙拦挡或引导泥石流，迁建安全新址能避免人员财产损失。","result.conclusion.free":"地形坡度、降雨与植被共同决定边坡稳定；动手改一改，看失稳面积和村落受损怎么变。","badge.zero_loss":"零损卫士","badge.eco_first":"生态优先","badge.precise_relocate":"精准迁村","badge.frugal":"精打细算","badge.turnaround":"逆天改命","badge.master":"全能总工","report.title":"地质灾害推演实验报告","report.q1":"对比零干预基线，你的工程组合各自减少了哪一类受损？","report.q2":"迁入沟道的新址在暴雨中是否仍然受损？说明选址为什么要看 FoS、坡度与沟道。","report.q3":"若把雨强从 50 mm/d 提高到 100 mm/d，孔隙水压比与失稳面积会怎样变化？","report.footer":"本报告由离线沙盘在浏览器本地生成，无真实数据。","report.scenario":"剧本","report.landform":"地貌","report.params":"参数","unit.m":"m","unit.km":"km","unit.mm_d":"mm/d","unit.deg":"°","unit.mps":"m/s","unit.c":"℃","unit.pct":"%","unit.m3":"m³","unit.m2":"m²","unit.kpa":"kPa","hover.house":"民居 #{n} · 淤积 {d} m {op} {t} m","label.village":"山谷村落 · {n} 户","label.villageNew":"新村 · {n} 户","label.dist":"Dh {dh} m · Ds {ds} m · ΔH {dz} m","pos.orig":"原址","pos.new":"新址","snap.done":"已保存方案"},Wg={"app.title":"地質災害與地形測繪沙盤","status.ready":"待命","status.running":"暴雨演進中","status.eroding":"侵蝕演進中","status.done":"災後復盤","mode.defense":"防災實訓","mode.lab":"自由沙盤","scenario.zhejiang":"浙江丘陵村落","scenario.southwest":"西南高山峽谷","scenario.free":"自由沙盤","hud.goal":"目標：村落民居受損率 ≤ {p}%","hud.badges":"勳章 {n}/6","top.winContour":"2D等高線","top.winProfile":"A–B剖面","top.winThreshold":"災害閾值","top.winBorehole":"鑽孔探針","top.winInspector":"圖層參數","top.winCompare":"方案對比","top.measure":"測距","top.lecture":"教學導覽","top.misconceptions":"易錯問答","top.citations":"公式與出處","top.export":"匯出","export.png":"高清測繪截圖 PNG","export.svg":"等高線向量 SVG","export.html":"圖文實驗報告 HTML","export.link":"複製 #s= 分享連結","export.json":"匯出 JSON 工程","export.import":"匯入 JSON 工程","export.resetLayout":"重置視窗佈局","theme.atlas":"圖冊","theme.night":"夜間","theme.projector":"投影","camera.persp":"斜視全景","camera.top":"正射俯視","camera.low":"低角側視","camera.village":"村落近景","camera.profile":"剖面正視","camera.orbit":"環繞","landform.alpine":"高山峽谷","landform.karst":"喀斯特峰林","landform.volcano":"火山錐","landform.coast":"海岸岬灣","landform.plain":"平原河網","landform.terrace":"丘陵梯田","landform.dune":"風沙·沙丘","part.mixed":"複合地形","part.peak":"山頂","part.ridge":"山脊","part.valley":"山谷","part.saddle":"鞍部","part.cliff":"陡崖","part.basin":"盆地","dune.barchan":"新月形","dune.transverse":"橫向鏈","dune.longitudinal":"縱向壟","lab.partPreset":"地形部位預設","lab.randomSeed":"隨機種子","lab.seed":"種子 {n}","lab.singlePeak":"單主錐（無寄生側錐）","brush.forest":"植樹護坡","brush.ditch":"截水排洪溝","brush.wall":"坡腳擋土牆","brush.evacuate":"異地搬遷","brush.mech.forest":"固土增黏聚","brush.mech.ditch":"降孔壓導流","brush.mech.wall":"攔擋泥石流","brush.mech.evacuate":"遷建安全新址","brush.costGrid":"每格 {n} 分","brush.costHouse":"每戶 {n} 分","brush.raise":"抬升","brush.lower":"下切","brush.smooth":"平滑","brush.trench":"刻槽","brush.radius":"半徑 {n} 格","brush.free":"免費","dock.houses":"村落民居（共 {n} 戶）","dock.origSafe":"原址完好 {n} 戶","dock.relocated":"異地新址 {n} 戶","dock.damaged":"已受損 {n} 戶","dock.budget":"防災工程預算：剩餘 {left} / {max} 分","dock.budgetFree":"自由沙盤 · 預算不限","dock.budgetHint":"（在地形施工下方工程扣分）","dock.erosion":"流水侵蝕演進","dock.relocateStep":"第1步：點選待搬遷民居（或點 [整村搬遷]）→ 第2步：在3D地形或2D等高線圖點選新址","dock.relocateAll":"整村搬遷","dock.cancelPick":"取消","rain.label":"日降雨量","rain.mod":"中雨","rain.heavy":"大雨","rain.storm":"暴雨","rain.extreme":"特大暴雨","action.undo":"撤銷","action.undoN":"撤銷 ({n})","action.start":"開始暴雨模擬","action.pause":"暫停","action.reset":"重置","hint.budgetEmpty":"預算已用完，不能再放置工程","hint.relocated":"已搬遷 {n} 戶民居","hint.selectHouse":"請點擊一棟民居，或點 [整村搬遷]","hint.pickSite":"在 3D 地形或 2D 等高線圖上點選新址（綠=安全 琥珀=警戒 紅=高危）","hint.siteSafe":"選址安全：FoS 充足、坡度平緩、避開溝道","hint.siteWarn":"選址警戒：FoS 或坡度接近臨界，或臨近溝道","hint.siteDanger":"選址高危：FoS 不足、坡度過陡、位於溝道或水面以下","hint.erosionDone":"侵蝕推進：本步最大下切 {v} m","hint.erosionNone":"當前地形已無可下切溝道","hint.noHouse":"附近沒有待搬遷民居","hint.copied":"已複製 #s= 分享連結","hint.imported":"已匯入 JSON 工程","hint.importFail":"JSON 工程格式不正確","win.contour":"2D 等高線平面圖","win.profile":"A–B 地形剖面","win.threshold":"災害判據與閾值","win.borehole":"鑽孔岩土柱狀探針","win.inspector":"圖層、氣象與地質參數","win.compare":"方案 A/B 對比","win.collapse":"折疊","win.close":"關閉","contour.hachure":"示坡線","contour.stream":"河網","contour.hint":"拖拽 A/B 手柄或方向鍵微調（Alt+方向鍵調 B）","profile.dist":"水平距 {v} m","profile.delta":"最大高差 {v} m","profile.slope":"平均坡度 {v}°","profile.abs":"絕對高程","profile.rel":"相對基準","profile.pickA":"點擊地形選擇 A 點","profile.pickB":"點擊地形選擇 B 點","profile.reset":"重設 A/B","profile.ve":"垂直誇大 {v}×","threshold.fos":"滑坡失穩（FoS）","threshold.fosRule":"FoS < 1.0 紅區失穩 · 1.0–1.3 黃區臨界 · ≥ 1.3 綠區穩定","threshold.slideArea":"失穩面積 {v}%","threshold.pore":"孔隙水壓比 m = {v}","threshold.root":"根系黏聚力 {lo}–{hi} kPa","threshold.debris":"泥石流啟動","threshold.rainNow":"當前雨強 {v} mm/d","threshold.rainCrit":"臨界啟動雨強 {v} mm/d","threshold.supply":"供源指數 {v}%","threshold.shear":"溝道切應力 τ = {a} Pa / 臨界 τc = {b} Pa","threshold.start":"起動溝道 {n} 條","threshold.noDebris":"不適用（當前劇本無泥石流溝道）","threshold.damage":"民居受損紅線","threshold.damageRule":"淤埋 ≥ 0.30 m · 地基滑塌（FoS 低於 1.0 且位移大於 0.25 m）· 積水 ≥ 0.40 m","threshold.houses":"逐戶狀態與死因","threshold.houseLine":"#{n} {pos} · {cause} · {metric} m","cause.none":"完好","cause.debris":"泥石流淤埋","cause.slide":"滑坡滑塌","cause.flood":"暴雨積水","borehole.veg":"植被根系層","borehole.weathered":"風化土層","borehole.water":"地下浸潤水位","borehole.bedrock":"基岩","borehole.noPick":"點擊 3D 地形或 2D 等高線圖插入鑽孔標釘","borehole.elev":"高程 {v} m","borehole.slope":"坡度 {v}°","borehole.aspect":"坡向 {v}°","borehole.catchment":"匯水面積 {v} m²","borehole.phi":"內摩擦角 {v}°","borehole.cohesion":"有效黏聚力 {v} kPa","borehole.fos":"安全係數 FoS {v}","borehole.temp":"氣溫 {v} ℃","borehole.precip":"地形降水 {v} mm/d","borehole.depth":"土厚 {v} m","inspector.layers":"專題圖層","view.real":"真實地層","view.fos":"安全係數 FoS","view.slope":"坡度","view.aspect":"坡向","view.flow":"匯流與流域","view.elev":"高程分層","view.temp":"氣溫分布","view.precip":"地形降水","inspector.display":"顯示疊加","view.contours":"等高線","view.hachure":"示坡線","view.kmGrid":"公里格網","view.wire":"線框","view.xray":"線框透視","view.base":"地質塊體底座","view.windArrows":"風場箭頭","view.parts":"地貌部位標註","view.colorblind":"色覺輔助紋理","inspector.weather":"氣象沙盤","weather.windDir":"風向 {n}°","weather.windSpeed":"風速 {n} m/s","weather.t0":"海平面氣溫 {n} ℃","weather.summitTemp":"山頂氣溫 {v} ℃","weather.windward":"迎風坡均雨 {v} mm/d","weather.leeward":"背風坡均雨 {v} mm/d","weather.foehn":"最大焚風增溫 +{v} ℃","inspector.geo":"地質參數","geo.soil":"土質","geo.soilZ":"土厚 {n} m","geo.veg":"基底植被 {n}%","geo.ve":"垂直誇大 {n}×","geo.labOnly":"自由沙盤模式可調","soil.sand":"砂土","soil.loam":"壤土","soil.clay":"黏土","geo.contourStep":"等高距 {v} m","measure.hint":"依次點擊地形兩點測距","measure.dh":"水平距 {v} m","measure.ds":"地表距 {v} m","measure.dz":"高差 {v} m","measure.slope":"平均坡度 {v}°","compare.planA":"方案 A","compare.planB":"方案 B","compare.saveA":"保存為方案 A","compare.saveB":"保存為方案 B","compare.empty":"暴雨模擬結束後保存方案，再並排比較預算、工程量、受損戶數與星級。","compare.budget":"剩餘預算","compare.works":"工程量（樹/溝/牆）","compare.damaged":"受損戶數","compare.stars":"星級","compare.volume":"滑坡方量","compare.before":"暴雨前","compare.after":"災後","lecture.title":"教學導覽","lecture.prev":"上一步","lecture.next":"下一步","lecture.exit":"退出導覽","lecture.step":"第 {n} / 7 步","misc.title":"高中地理與地災易錯點","misc.demo":"一鍵在沙盤中演示","citations.title":"公式與出處","citations.note":"係數取值見各公式說明，未查到文獻的一律標為演示設定。","citations.group.debris":"泥石流判據與流動","citations.group.slope":"邊坡穩定與滑坡","citations.group.erosion":"土壤侵蝕與流域","result.title":"災情復盤","result.grade":"綜合評級 {g}","result.grade.S":"S 級 · 零損傷高效益","result.grade.A":"A 級 · 達標","result.grade.B":"B 級 · 部分受損","result.grade.C":"C 級 · 嚴重受損","result.stars":"{n} 星","result.baseline":"零干預基線：受損 {d} 戶 · 方量 {v} m³","result.baselinePending":"零干預基線計算中…","result.houses":"逐戶受損與搬遷明細","result.noDamage":"無民居受損","result.badges":"實訓勳章","result.newBadges":"新解鎖：{list}","result.again":"再試一次","result.exportHtml":"匯出實驗報告 HTML","result.exportPng":"匯出測繪截圖 PNG","result.compare":"分屏對比","result.goalPass":"防災達標：受損率不超過 {p}%","result.goalFail":"未達標：受損率超過 {p}%","result.conclusion.zhejiang":"植被根系提高土體黏聚力，截水溝降低孔隙水壓，坡腳擋土牆攔擋下滑土體；三者配合能減少坡腳民居受損。","result.conclusion.southwest":"溝口沖積扇是泥石流堆積區；擋土牆攔擋或引導泥石流，遷建安全新址能避免人員財產損失。","result.conclusion.free":"地形坡度、降雨與植被共同決定邊坡穩定；動手改一改，看失穩面積和村落受損怎麼變。","badge.zero_loss":"零損衛士","badge.eco_first":"生態優先","badge.precise_relocate":"精準遷村","badge.frugal":"精打細算","badge.turnaround":"逆天改命","badge.master":"全能總工","report.title":"地質災害推演實驗報告","report.q1":"對比零干預基線，你的工程組合各自減少了哪一類受損？","report.q2":"遷入溝道的新址在暴雨中是否仍然受損？說明選址為什麼要看 FoS、坡度與溝道。","report.q3":"若把雨強從 50 mm/d 提高到 100 mm/d，孔隙水壓比與失穩面積會怎樣變化？","report.footer":"本報告由離線沙盤在瀏覽器本地生成，無真實資料。","report.scenario":"劇本","report.landform":"地貌","report.params":"參數","unit.m":"m","unit.km":"km","unit.mm_d":"mm/d","unit.deg":"°","unit.mps":"m/s","unit.c":"℃","unit.pct":"%","unit.m3":"m³","unit.m2":"m²","unit.kpa":"kPa","hover.house":"民居 #{n} · 淤積 {d} m {op} {t} m","label.village":"山谷村落 · {n} 戶","label.villageNew":"新村 · {n} 戶","label.dist":"Dh {dh} m · Ds {ds} m · ΔH {dz} m","pos.orig":"原址","pos.new":"新址","snap.done":"已保存方案"},Xg={"app.title":"Geohazard & Terrain Survey Sandbox","status.ready":"Standby","status.running":"Storm running","status.eroding":"Erosion running","status.done":"Review","mode.defense":"Defense Drill","mode.lab":"Free Sandbox","scenario.zhejiang":"Zhejiang Hills","scenario.southwest":"SW Alpine Gorge","scenario.free":"Free Sandbox","hud.goal":"Goal: village damage rate ≤ {p}%","hud.badges":"Badges {n}/6","top.winContour":"2D Contours","top.winProfile":"A–B Profile","top.winThreshold":"Thresholds","top.winBorehole":"Borehole","top.winInspector":"Layers & Data","top.winCompare":"Plans","top.measure":"Measure","top.lecture":"Guided Tour","top.misconceptions":"Misconceptions","top.citations":"Formulas & Sources","top.export":"Export","export.png":"Survey screenshot PNG","export.svg":"Contour vector SVG","export.html":"Lab report HTML","export.link":"Copy #s= share link","export.json":"Export JSON project","export.import":"Import JSON project","export.resetLayout":"Reset window layout","theme.atlas":"Atlas","theme.night":"Night","theme.projector":"Projector","camera.persp":"Perspective","camera.top":"Top-down","camera.low":"Low side","camera.village":"Village","camera.profile":"Profile view","camera.orbit":"Orbit","landform.alpine":"Alpine Gorge","landform.karst":"Karst Peaks","landform.volcano":"Volcano","landform.coast":"Coastal Bay","landform.plain":"Alluvial Plain","landform.terrace":"Hilly Terraces","landform.dune":"Sand Dunes","part.mixed":"Mixed relief","part.peak":"Peak","part.ridge":"Ridge","part.valley":"Valley","part.saddle":"Saddle","part.cliff":"Cliff","part.basin":"Basin","dune.barchan":"Barchan","dune.transverse":"Transverse","dune.longitudinal":"Longitudinal","lab.partPreset":"Landform part preset","lab.randomSeed":"Random seed","lab.seed":"Seed {n}","lab.singlePeak":"Single cone (no side cone)","brush.forest":"Plant trees","brush.ditch":"Drainage ditch","brush.wall":"Toe retaining wall","brush.evacuate":"Relocate village","brush.mech.forest":"Root cohesion","brush.mech.ditch":"Lower pore pressure","brush.mech.wall":"Block debris flow","brush.mech.evacuate":"Safe new site","brush.costGrid":"{n} pts / cell","brush.costHouse":"{n} pts / house","brush.raise":"Raise","brush.lower":"Lower","brush.smooth":"Smooth","brush.trench":"Trench","brush.radius":"Radius {n} cells","brush.free":"Free","dock.houses":"Village houses ({n} total)","dock.origSafe":"Orig. safe {n}","dock.relocated":"Relocated {n}","dock.damaged":"Damaged {n}","dock.budget":"Budget left {left} / {max}","dock.budgetFree":"Free sandbox · unlimited budget","dock.budgetHint":"(cost deducted below terrain tools)","dock.erosion":"Fluvial erosion step","dock.relocateStep":"Step 1: pick a house (or [Relocate all]) → Step 2: pick a new site on the 3D terrain or 2D contour map","dock.relocateAll":"Relocate all","dock.cancelPick":"Cancel","rain.label":"Daily rainfall","rain.mod":"Moderate","rain.heavy":"Heavy","rain.storm":"Storm","rain.extreme":"Extreme","action.undo":"Undo","action.undoN":"Undo ({n})","action.start":"Start storm","action.pause":"Pause","action.reset":"Reset","hint.budgetEmpty":"Budget exhausted — no more works","hint.relocated":"Relocated {n} houses","hint.selectHouse":"Click a house, or click [Relocate all]","hint.pickSite":"Pick a new site on 3D terrain or 2D map (green=safe amber=warn red=danger)","hint.siteSafe":"Safe site: adequate FoS, gentle slope, off-channel","hint.siteWarn":"Caution: FoS or slope near threshold, or near channel","hint.siteDanger":"Danger: low FoS, steep slope, in channel or below water","hint.erosionDone":"Erosion step: max incision {v} m","hint.erosionNone":"No incising channel left on this terrain","hint.noHouse":"No house to relocate nearby","hint.copied":"#s= share link copied","hint.imported":"JSON project imported","hint.importFail":"Invalid JSON project","win.contour":"2D Contour Map","win.profile":"A–B Terrain Profile","win.threshold":"Hazard Criteria & Thresholds","win.borehole":"Borehole Soil Column","win.inspector":"Layers, Weather & Geology","win.compare":"Plan A/B Compare","win.collapse":"Collapse","win.close":"Close","contour.hachure":"Hachures","contour.stream":"Streams","contour.hint":"Drag A/B handles or use arrow keys (Alt+arrows for B)","profile.dist":"Horizontal {v} m","profile.delta":"Max relief {v} m","profile.slope":"Mean slope {v}°","profile.abs":"Absolute","profile.rel":"Relative","profile.pickA":"Click terrain to pick A","profile.pickB":"Click terrain to pick B","profile.reset":"Reset A/B","profile.ve":"Vertical exaggeration {v}×","threshold.fos":"Slope stability (FoS)","threshold.fosRule":"FoS < 1.0 unstable · 1.0–1.3 critical · ≥ 1.3 stable","threshold.slideArea":"Unstable area {v}%","threshold.pore":"Pore pressure ratio m = {v}","threshold.root":"Root cohesion {lo}–{hi} kPa","threshold.debris":"Debris-flow initiation","threshold.rainNow":"Rain now {v} mm/d","threshold.rainCrit":"Critical rain {v} mm/d","threshold.supply":"Supply index {v}%","threshold.shear":"Bed shear τ = {a} Pa / critical τc = {b} Pa","threshold.start":"Starting channels {n}","threshold.noDebris":"Not applicable (no debris channel in this scenario)","threshold.damage":"House damage thresholds","threshold.damageRule":"Burial ≥ 0.30 m · foundation slide (FoS below 1.0 & disp over 0.25 m) · ponding ≥ 0.40 m","threshold.houses":"Per-house status & cause","threshold.houseLine":"#{n} {pos} · {cause} · {metric} m","cause.none":"Intact","cause.debris":"Debris burial","cause.slide":"Landslide","cause.flood":"Rain ponding","borehole.veg":"Root zone","borehole.weathered":"Weathered soil","borehole.water":"Water table","borehole.bedrock":"Bedrock","borehole.noPick":"Click the 3D terrain or 2D map to place a borehole pin","borehole.elev":"Elevation {v} m","borehole.slope":"Slope {v}°","borehole.aspect":"Aspect {v}°","borehole.catchment":"Catchment {v} m²","borehole.phi":"Friction angle {v}°","borehole.cohesion":"Effective cohesion {v} kPa","borehole.fos":"FoS {v}","borehole.temp":"Air temp {v} ℃","borehole.precip":"Orographic rain {v} mm/d","borehole.depth":"Soil depth {v} m","inspector.layers":"Thematic layers","view.real":"Real strata","view.fos":"Safety factor FoS","view.slope":"Slope","view.aspect":"Aspect","view.flow":"Flow & catchment","view.elev":"Hypsometric","view.temp":"Temperature","view.precip":"Orographic rain","inspector.display":"Overlays","view.contours":"Contours","view.hachure":"Hachures","view.kmGrid":"km grid","view.wire":"Wireframe","view.xray":"X-ray wire","view.base":"Geologic block base","view.windArrows":"Wind arrows","view.parts":"Landform part labels","view.colorblind":"Color-blind texture","inspector.weather":"Weather sandbox","weather.windDir":"Wind dir {n}°","weather.windSpeed":"Wind speed {n} m/s","weather.t0":"Sea-level temp {n} ℃","weather.summitTemp":"Summit temp {v} ℃","weather.windward":"Windward rain {v} mm/d","weather.leeward":"Leeward rain {v} mm/d","weather.foehn":"Max foehn warming +{v} ℃","inspector.geo":"Geology","geo.soil":"Soil","geo.soilZ":"Soil depth {n} m","geo.veg":"Baseline veg {n}%","geo.ve":"Vertical exaggeration {n}×","geo.labOnly":"Editable in Free Sandbox","soil.sand":"Sand","soil.loam":"Loam","soil.clay":"Clay","geo.contourStep":"Contour interval {v} m","measure.hint":"Click two terrain points to measure","measure.dh":"Horizontal {v} m","measure.ds":"Surface {v} m","measure.dz":"Relief {v} m","measure.slope":"Mean slope {v}°","compare.planA":"Plan A","compare.planB":"Plan B","compare.saveA":"Save as Plan A","compare.saveB":"Save as Plan B","compare.empty":"Save plans after a storm to compare budget, works, damage and stars side by side.","compare.budget":"Budget left","compare.works":"Works (tree/ditch/wall)","compare.damaged":"Damaged houses","compare.stars":"Stars","compare.volume":"Slide volume","compare.before":"Before storm","compare.after":"After storm","lecture.title":"Guided Tour","lecture.prev":"Prev","lecture.next":"Next","lecture.exit":"Exit tour","lecture.step":"Step {n} / 7","misc.title":"Geography Misconceptions","misc.demo":"Demo in sandbox","citations.title":"Formulas & Sources","citations.note":"Coefficients are documented per formula; items without a source are marked as demo settings.","citations.group.debris":"Debris-flow criteria & flow","citations.group.slope":"Slope stability & landslides","citations.group.erosion":"Soil erosion & catchments","result.title":"Storm Review","result.grade":"Grade {g}","result.grade.S":"S · Zero loss, high efficiency","result.grade.A":"A · Goal met","result.grade.B":"B · Partial damage","result.grade.C":"C · Severe damage","result.stars":"{n} stars","result.baseline":"No-intervention baseline: {d} damaged · {v} m³","result.baselinePending":"Computing baseline…","result.houses":"Per-house damage & relocation","result.noDamage":"No house damaged","result.badges":"Drill badges","result.newBadges":"Unlocked: {list}","result.again":"Try again","result.exportHtml":"Export report HTML","result.exportPng":"Export screenshot PNG","result.compare":"Split compare","result.goalPass":"Goal met: damage rate ≤ {p}%","result.goalFail":"Not met: damage rate exceeds {p}%","result.conclusion.zhejiang":"Roots raise soil cohesion, ditches lower pore pressure, toe walls block sliding soil; together they protect footslope houses.","result.conclusion.southwest":"The fan at the gorge mouth is a debris deposition zone; walls block or guide debris, and relocating to a safe site avoids loss.","result.conclusion.free":"Slope, rainfall and vegetation jointly control stability; edit the terrain and watch unstable area and village damage change.","badge.zero_loss":"Zero-loss Guardian","badge.eco_first":"Ecology First","badge.precise_relocate":"Precise Relocation","badge.frugal":"Cost Saver","badge.turnaround":"Game Changer","badge.master":"Master Engineer","report.title":"Geohazard Drill Lab Report","report.q1":"Compared with the no-intervention baseline, which damage type did each of your works reduce?","report.q2":"Does a new site inside the channel still get damaged in the storm? Explain why site selection checks FoS, slope and channels.","report.q3":"If rainfall rises from 50 to 100 mm/d, how do pore pressure ratio and unstable area change?","report.footer":"Generated locally in the browser by an offline sandbox; no real data.","report.scenario":"Scenario","report.landform":"Landform","report.params":"Parameters","unit.m":"m","unit.km":"km","unit.mm_d":"mm/d","unit.deg":"°","unit.mps":"m/s","unit.c":"℃","unit.pct":"%","unit.m3":"m³","unit.m2":"m²","unit.kpa":"kPa","hover.house":"House #{n} · deposit {d} m {op} {t} m","label.village":"Valley village · {n} houses","label.villageNew":"New village · {n} houses","label.dist":"Dh {dh} m · Ds {ds} m · ΔH {dz} m","pos.orig":"Original site","pos.new":"New site","snap.done":"Plan saved"},jg={steps:[{id:"s1",title:"一张平面图，藏着整座山",body:"切到正射俯视并压平垂直夸大，同时打开 2D 等高线图：平面上的每一条闭合曲线，都是山上同一高度的点连成的线。"},{id:"s2",title:"让等高线站起来",body:"还原垂直夸大倍率，回到斜视全景：平面上的等高线立刻变成有高有低的三维山体，等高线越密的地方坡越陡。"},{id:"s3",title:"疏密就是坡度",body:"切到坡度专题图层：颜色越红坡度越陡。对比等高线疏密与坡度色带，验证「密陡疏缓」。"},{id:"s4",title:"凸低为脊，凸高为谷",body:"切到汇流与流域图层，打开示坡线与地貌部位标注：等高线向低处凸出是山脊，向高处凸出是山谷，山谷是水流汇集的通道。"},{id:"s5",title:"切一刀，看地形剖面",body:"切到剖面正视机位并打开 A–B 剖面窗：沿剖面线读取高程变化，曲线下方的色带标出每段的 FoS 风险。"},{id:"s6",title:"为何泥石流专挑山谷冲",body:"切到村落近景并打开灾害阈值窗：沟道纵比降、汇水面积与物源共同决定泥石流是否启动，沟口冲积扇正是村落所在的危险区。"},{id:"s7",title:"工程减灾与科学迁村",body:"回到斜视全景：底部工程台可植树、挖截水沟、筑挡土墙与异地搬迁，暴雨模拟后逐户核对受损死因。"}],cards:[{id:"c1",title:"等高线会相交吗？",body:"同一高度面上，两条等高线不可能相交；只有在陡崖处，多条等高线才会重合在一起，形成锯齿状的陡崖符号。",demo:"part-cliff"},{id:"c2",title:"凸低为脊，凸高为谷",body:"等高线向海拔低处凸出，中间比两侧高，是山脊；向海拔高处凸出，中间比两侧低，是山谷。判断要看凸出方向指向高处还是低处。",demo:"part-ridge"},{id:"c3",title:"疏密判坡度有前提",body:"同一幅图、同一等高距下，等高线越密坡度越陡；不同图幅之间必须先换算等高距与比例尺，不能直接比疏密。",demo:"part-valley"},{id:"c4",title:"示坡线指向哪里？",body:"示坡线是垂直于等高线、指向海拔降低方向的小短线，用来标出山脊两侧的下坡方向，不能把它当作水流方向。",demo:"part-peak"},{id:"c5",title:"垂直夸大不是真实坡度",body:"为了看清起伏把垂直方向放大后，画面上山坡看起来更陡，但真实坡度必须用水平距与高差直接计算，不能用夸大后的图量角。",demo:"part-saddle"},{id:"c6",title:"陡崖相对高度怎么算？",body:"陡崖处有 n 条等高线重合、等高距为 d 时，相对高度 H 满足 (n−1)d ≤ H < (n+1)d，不能直接写成 n·d。",demo:"part-cliff"},{id:"c7",title:"暴雨为什么会触发滑坡？",body:"降雨入渗抬高地下水位，孔隙水压比 m 随雨强增大，有效应力下降，无限边坡安全系数 FoS 随之降低，低于 1.0 时失稳。",demo:"terrace"},{id:"c8",title:"泥石流为什么堆在沟口？",body:"泥石流沿沟道下泄，到沟口坡度骤减、断面展宽，流速下降，固体物质在沟口堆积成扇形冲积扇，所以扇体上不宜建村。",demo:"alpine"},{id:"c9",title:"植树能挡住所有滑坡吗？",body:"植被根系提高土体黏聚力，但只对浅层滑坡有效；陡崖垮塌、深厚滑坡与沟道泥石流不能只靠植树，需要配合截排水与拦挡工程。",demo:"karst"},{id:"c10",title:"迁村选址要看什么？",body:"新址要同时满足 FoS 充足、坡度平缓、避开沟道与冲积扇、高于洪水位；迁入沟道的新址在暴雨中依然会受损。",demo:"part-basin"}]},qg={steps:[{id:"s1",title:"一張平面圖，藏著整座山",body:"切到正射俯視並壓平垂直誇大，同時打開 2D 等高線圖：平面上的每一條閉合曲線，都是山上同一高度的點連成的線。"},{id:"s2",title:"讓等高線站起來",body:"還原垂直誇大倍率，回到斜視全景：平面上的等高線立刻變成有高有低的三維山體，等高線越密的地方坡越陡。"},{id:"s3",title:"疏密就是坡度",body:"切到坡度專題圖層：顏色越紅坡度越陡。對比等高線疏密與坡度色帶，驗證「密陡疏緩」。"},{id:"s4",title:"凸低為脊，凸高為谷",body:"切到匯流與流域圖層，打開示坡線與地貌部位標註：等高線向低處凸出是山脊，向高處凸出是山谷，山谷是水流匯集的通道。"},{id:"s5",title:"切一刀，看地形剖面",body:"切到剖面正視機位並打開 A–B 剖面窗：沿剖面線讀取高程變化，曲線下方的色帶標出每段的 FoS 風險。"},{id:"s6",title:"為何泥石流專挑山谷衝",body:"切到村落近景並打開災害閾值窗：溝道縱比降、匯水面積與物源共同決定泥石流是否啟動，溝口沖積扇正是村落所在的危險區。"},{id:"s7",title:"工程減災與科學遷村",body:"回到斜視全景：底部工程台可植樹、挖截水溝、築擋土牆與異地搬遷，暴雨模擬後逐戶核對受損死因。"}],cards:[{id:"c1",title:"等高線會相交嗎？",body:"同一高度面上，兩條等高線不可能相交；只有在陡崖處，多條等高線才會重合在一起，形成鋸齒狀的陡崖符號。",demo:"part-cliff"},{id:"c2",title:"凸低為脊，凸高為谷",body:"等高線向海拔低處凸出，中間比兩側高，是山脊；向海拔高處凸出，中間比兩側低，是山谷。判斷要看凸出方向指向高處還是低處。",demo:"part-ridge"},{id:"c3",title:"疏密判坡度有前提",body:"同一幅圖、同一等高距下，等高線越密坡度越陡；不同圖幅之間必須先換算等高距與比例尺，不能直接比疏密。",demo:"part-valley"},{id:"c4",title:"示坡線指向哪裡？",body:"示坡線是垂直於等高線、指向海拔降低方向的小短線，用來標出山脊兩側的下坡方向，不能把它當作水流方向。",demo:"part-peak"},{id:"c5",title:"垂直誇大不是真實坡度",body:"為了看清起伏把垂直方向放大後，畫面上山坡看起來更陡，但真實坡度必須用水平距與高差直接計算，不能用誇大後的圖量角。",demo:"part-saddle"},{id:"c6",title:"陡崖相對高度怎麼算？",body:"陡崖處有 n 條等高線重合、等高距為 d 時，相對高度 H 滿足 (n−1)d ≤ H < (n+1)d，不能直接寫成 n·d。",demo:"part-cliff"},{id:"c7",title:"暴雨為什麼會觸發滑坡？",body:"降雨入滲抬高地下水位，孔隙水壓比 m 隨雨強增大，有效應力下降，無限邊坡安全係數 FoS 隨之降低，低於 1.0 時失穩。",demo:"terrace"},{id:"c8",title:"泥石流為什麼堆在溝口？",body:"泥石流沿溝道下洩，到溝口坡度驟減、斷面展寬，流速下降，固體物質在溝口堆積成扇形沖積扇，所以扇體上不宜建村。",demo:"alpine"},{id:"c9",title:"植樹能擋住所有滑坡嗎？",body:"植被根系提高土體黏聚力，但只對淺層滑坡有效；陡崖垮塌、深厚滑坡與溝道泥石流不能只靠植樹，需要配合截排水與攔擋工程。",demo:"karst"},{id:"c10",title:"遷村選址要看什麼？",body:"新址要同時滿足 FoS 充足、坡度平緩、避開溝道與沖積扇、高於洪水位；遷入溝道的新址在暴雨中依然會受損。",demo:"part-basin"}]},$g={steps:[{id:"s1",title:"A flat map hides a whole mountain",body:"Switch to top-down view, flatten the vertical exaggeration and open the 2D contour map: each closed curve joins points of equal elevation."},{id:"s2",title:"Make contours stand up",body:"Restore the vertical exaggeration and return to perspective: the flat contours become a 3D mountain, and closer contours mean steeper slopes."},{id:"s3",title:"Spacing is slope",body:'Switch to the slope layer: redder means steeper. Compare contour spacing with the slope bands to confirm "close = steep, wide = gentle".'},{id:"s4",title:"Convex to low = ridge, convex to high = valley",body:"Switch to the flow layer, turn on hachures and part labels: contours bulging toward lower ground mark a ridge, toward higher ground a valley where water collects."},{id:"s5",title:"Slice it and read the profile",body:"Switch to the profile camera and open the A–B profile window: read elevation along the line, and the band below the curve shows FoS risk per segment."},{id:"s6",title:"Why debris flows rush down valleys",body:"Switch to the village view and open the threshold window: channel slope, catchment area and supply decide initiation; the fan at the gorge mouth is the danger zone."},{id:"s7",title:"Engineering and scientific relocation",body:"Return to perspective: plant trees, dig ditches, build toe walls or relocate houses in the bottom dock, then check each house cause after the storm."}],cards:[{id:"c1",title:"Can contour lines cross?",body:"On the same elevation surface two contours cannot cross; only at a cliff do several contours coincide, forming the jagged cliff symbol.",demo:"part-cliff"},{id:"c2",title:"Convex low = ridge, convex high = valley",body:"Contours bulging toward lower elevation mean the middle is higher — a ridge. Bulging toward higher elevation means a valley. Check the direction of the bulge.",demo:"part-ridge"},{id:"c3",title:"Spacing-to-slope needs a precondition",body:"On the same map with the same contour interval, closer contours mean steeper slopes; across different maps you must convert interval and scale first.",demo:"part-valley"},{id:"c4",title:"Where do hachures point?",body:"Hachure ticks are short lines perpendicular to contours pointing downhill, marking the downhill side of a ridge; they are not flow directions.",demo:"part-peak"},{id:"c5",title:"Exaggeration is not real slope",body:"Amplifying the vertical axis makes slopes look steeper on screen, but real slope must be computed from horizontal distance and relief, not measured on an exaggerated model.",demo:"part-saddle"},{id:"c6",title:"Cliff relative height formula",body:"If n contours coincide at a cliff with interval d, the relative height H satisfies (n−1)d ≤ H < (n+1)d, not simply n·d.",demo:"part-cliff"},{id:"c7",title:"Why storms trigger landslides",body:"Rainfall raises the water table and pore pressure ratio m, reducing effective stress; the infinite-slope FoS drops and failure occurs below 1.0.",demo:"terrace"},{id:"c8",title:"Why debris piles up at the gorge mouth",body:"Debris slows and spreads where the channel leaves the gorge, depositing a fan; building villages on the fan is dangerous.",demo:"alpine"},{id:"c9",title:"Can trees stop every landslide?",body:"Roots add cohesion and help shallow slides only; cliff collapse, deep slides and channel debris flows also need drainage and retaining works.",demo:"karst"},{id:"c10",title:"What makes a safe relocation site?",body:"A new site needs adequate FoS, gentle slope, no channel or fan, and ground above flood level; a site inside the channel still gets damaged in the storm.",demo:"part-basin"}]},Ks=["zh-CN","zh-TW","en"],yr={"zh-CN":Vg,"zh-TW":Wg,en:Xg},Yu={"zh-CN":jg,"zh-TW":qg,en:$g},If="geo_v5_locale",Yg=new Set;function Kg(){try{const n=localStorage.getItem(If);if(n&&yr[n])return n}catch{}return Ks[0]}let vi=Kg();function Nf(){return vi}function Zg(n){if(!yr[n]||n===vi)return vi;vi=n;try{localStorage.setItem(If,n)}catch{}typeof document<"u"&&(document.documentElement.lang=n),typeof window<"u"&&window.dispatchEvent(new Event("geo-locale"));for(const t of Yg)t(vi);return vi}function G(n,t){let i=(yr[vi]||yr[Ks[0]])[n];return i==null&&(i=yr[Ks[0]][n]??n),t&&(i=i.replace(/\{(\w+)\}/g,(o,r)=>t[r]==null?o:String(t[r]))),i}function Uf(){return Yu[vi]||Yu[Ks[0]]}let tn=null,Ii=null,Ra=!1;function Zs(n){try{if(typeof window>"u")return;const t=window.AudioContext||window.webkitAudioContext;if(!t)return;if(!n){Ii&&tn&&Ii.gain.setTargetAtTime(0,tn.currentTime,.18);return}if(!tn){tn=new t;const i=Math.floor(tn.sampleRate*2),o=tn.createBuffer(1,i,tn.sampleRate),r=o.getChannelData(0);for(let c=0;c<i;c++)r[c]=Math.random()*2-1;const s=tn.createBufferSource();s.buffer=o,s.loop=!0;const a=tn.createBiquadFilter();a.type="bandpass",a.frequency.value=1300,a.Q.value=.55,Ii=tn.createGain(),Ii.gain.value=0,s.connect(a),a.connect(Ii),Ii.connect(tn.destination),s.start(),Ra=!0}tn.state==="suspended"&&tn.resume();const e=Math.min(.32,.03+n/100*.28);Ii.gain.setTargetAtTime(e,tn.currentTime,.25),Ra||(Ra=!0)}catch{}}const $c=["contour2d","profile","threshold","borehole","inspector","compare"],Jg={contour2d:{w:344,key:"win.contour"},profile:{w:380,key:"win.profile"},threshold:{w:356,key:"win.threshold"},borehole:{w:340,key:"win.borehole"},inspector:{w:350,key:"win.inspector"},compare:{w:380,key:"win.compare"}},Rl="geo_v5_side_panel",Pl=new Set;let Be=null;function Ff(){const n={};return $c.forEach(t=>{n[t]={open:!1}}),n}function Qg(){const n=Ff();try{const t=localStorage.getItem(Rl);if(t){const e=String(t).trim();n[e]&&(n[e].open=!0)}}catch{}return n}function t_(){try{const n=$c.find(t=>Be[t].open);n?localStorage.setItem(Rl,n):localStorage.removeItem(Rl)}catch{}}function Yc(){t_();for(const n of Pl)n(Be)}function $o(){return Be||(Be=Qg()),Be}function e_(){return Be||$o(),Be}function n_(n){return Pl.add(n),()=>Pl.delete(n)}function xi(n){if(Be||$o(),!!Be[n]){for(const t of $c)Be[t].open=t===n;Yc()}}function Of(n){!Be||!Be[n]||(Be[n].open=!1,Yc())}function i_(n){Be||$o(),Be[n]&&(Be[n].open?Of(n):xi(n))}function o_(){Be=Ff(),Yc()}const Pa=[5,10,20,50,100,200],Hn=n=>String(n??"").replace(/[&<>"]/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[t]);function r_(n){for(const t of Pa)if(n/t<=18)return t;return Pa[Pa.length-1]}function s_(n,t,e){const i=r_(n.max-n.min),o=[],r=[],s=[],a=Math.ceil((n.min+1e-6)/i),c=Math.floor((n.max-1e-6)/i);for(let l=a;l<=c;l++){const d=l*i,h=Cc(n,d);let u="",p=null;for(let _=0;_<h.length;_+=4)u+=`M${t(h[_]).toFixed(1)} ${e(h[_+1]).toFixed(1)}L${t(h[_+2]).toFixed(1)} ${e(h[_+3]).toFixed(1)}`,!p&&_===Math.floor(h.length/8)*4&&(p=[t((h[_]+h[_+2])/2),e((h[_+1]+h[_+3])/2)]);if(!u)continue;const f=l%5===0;(f?r:o).push(u),f&&p&&s.push({x:p[0],y:p[1],text:String(Math.round(d))})}return{minor:o,major:r,labels:s,step:i}}function kf(n,t){const e=n.workGrid||n.grid,i=640,o=34,r=i-o*2,s=x=>o+(x+1)/2*r,a=x=>o+(1-(x+1)/2)*r,{minor:c,major:l,labels:d,step:h}=s_(e,s,a),u=t&&t.profile||{a:[-.75,-.35],b:[.75,.35]},p=s(u.a[0]),f=a(u.a[1]),_=s(u.b[0]),g=a(u.b[1]),m=[];m.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${i}" height="${i}" viewBox="0 0 ${i} ${i}">`),m.push('<rect width="100%" height="100%" fill="#fcfbf8"/>'),m.push(`<rect x="${o}" y="${o}" width="${r}" height="${r}" fill="none" stroke="#182026" stroke-width="1.4"/>`),m.push(`<text x="${o}" y="22" font-family="sans-serif" font-size="13" fill="#182026">等高线图 · 等高距 ${h} m · 范围 ${Math.round(e.min)}–${Math.round(e.max)} m</text>`),m.push(`<path d="${c.join("")}" fill="none" stroke="#8c5a32" stroke-width="0.7" opacity="0.75"/>`),m.push(`<path d="${l.join("")}" fill="none" stroke="#5c3b22" stroke-width="1.7"/>`);for(const x of d)m.push(`<text x="${x.x.toFixed(1)}" y="${x.y.toFixed(1)}" font-family="monospace" font-size="10" fill="#3b2010">${x.text}</text>`);return m.push(`<line x1="${p.toFixed(1)}" y1="${f.toFixed(1)}" x2="${_.toFixed(1)}" y2="${g.toFixed(1)}" stroke="#d93829" stroke-width="2" stroke-dasharray="7 4"/>`),m.push(`<circle cx="${p.toFixed(1)}" cy="${f.toFixed(1)}" r="6" fill="#d93829"/><text x="${(p+8).toFixed(1)}" y="${(f-6).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="13" fill="#d93829">A</text>`),m.push(`<circle cx="${_.toFixed(1)}" cy="${g.toFixed(1)}" r="6" fill="#1d64d8"/><text x="${(_+8).toFixed(1)}" y="${(g-6).toFixed(1)}" font-family="sans-serif" font-weight="700" font-size="13" fill="#1d64d8">B</text>`),m.push("</svg>"),m.join("")}function a_(n,t){const e=n.workGrid||n.grid,i=Sr(e,t.a,t.b,128),o=460,r=150,s=18;let a=1/0,c=-1/0;for(let _=0;_<i.n;_++)i.h[_]<a&&(a=i.h[_]),i.h[_]>c&&(c=i.h[_]);const l=Math.max(1,c-a),d=_=>s+(o-s*2)*_/(i.n-1),h=_=>r-s-(_-a)/l*(r-s*2);let u="";for(let _=0;_<i.n;_++)u+=`${_===0?"M":"L"}${d(_).toFixed(1)} ${h(i.h[_]).toFixed(1)}`;const p=[],f=e.N;for(let _=0;_<i.n-1;_++){const g=i.j[_]*f+i.i[_],m=n.physics&&n.physics.fos?n.physics.fos[g]:99,x=m<1?"#bf2a2a":m<1.3?"#b4690e":"#1f6f43",b=d(_),v=d(_+1)-b+.6,w=h(i.h[_])+4;p.push(`<rect x="${b.toFixed(1)}" y="${w.toFixed(1)}" width="${v.toFixed(1)}" height="5" fill="${x}"/>`)}return[`<svg xmlns="http://www.w3.org/2000/svg" width="${o}" height="${r}" viewBox="0 0 ${o} ${r}">`,'<rect width="100%" height="100%" fill="#fcfbf8"/>',`<path d="${u}" fill="none" stroke="#0e5a78" stroke-width="2"/>`,p.join(""),`<text x="${s}" y="13" font-family="monospace" font-size="10" fill="#182026">A</text>`,`<text x="${o-s-8}" y="13" font-family="monospace" font-size="10" fill="#182026">B</text>`,"</svg>"].join("")}function Bf(n,t={}){if(!n||typeof document>"u")return null;const e=n.width,i=n.height,o=58,r=34,s=document.createElement("canvas");s.width=e,s.height=i+o+r;const a=s.getContext("2d");a.fillStyle="#fcfbf8",a.fillRect(0,0,s.width,s.height),a.fillStyle="#182026",a.font="bold 20px sans-serif",a.fillText(t.title||"地质灾害与地形测绘沙盘",18,26),a.font="12px monospace",a.fillStyle="#3b4752",a.fillText(t.sub||"",18,46);try{a.drawImage(n,0,o)}catch{}const c=Math.max(1e-4,Number(t.metersPerPx)||1);let l=100;for(const _ of[10,20,50,100,200,500,1e3,2e3])if(_>=c*120){l=_;break}const d=Math.max(20,Math.min(180,l/c)),h=o+i+22;a.strokeStyle="#182026",a.lineWidth=2,a.beginPath(),a.moveTo(18,h),a.lineTo(18+d,h),a.stroke(),a.fillStyle="#182026",a.font="11px monospace",a.fillText(l>=1e3?`${l/1e3} km`:`${l} m`,24+d,h+4);const u=Number(t.azimuth)||0,p=s.width-34,f=h-8;return a.save(),a.translate(p,f),a.rotate(-u),a.fillStyle="#bf2a2a",a.beginPath(),a.moveTo(0,-16),a.lineTo(6,8),a.lineTo(0,4),a.lineTo(-6,8),a.closePath(),a.fill(),a.restore(),a.fillStyle="#182026",a.font="bold 11px sans-serif",a.fillText("N",p-4,f-20),s.toDataURL("image/png")}function l_(n){const t=n.result||{},e=n.grade||{grade:"-",stars:0},i=t.works||{forest:0,ditch:0,wall:0},r=(t.houses||[]).map(c=>`<tr><td>${c.n}</td><td>${c.relocated?"新址":"原址"}</td><td>${c.damaged?"受损":"完好"}</td><td>${Hn(n.causeName?n.causeName(c.damageCause):c.damageCause)}</td><td>${Number(c.deposit||0).toFixed(2)} m</td></tr>`).join(""),s=(n.badges||[]).map(c=>`<span class="badge">${Hn(n.badgeName?n.badgeName(c):c)}</span>`).join(" ")||"—",a=n.questions||[];return`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${Hn(n.title||"实验报告")}</title>
<style>body{font-family:"PingFang SC","Noto Sans SC",sans-serif;color:#182026;background:#fcfbf8;margin:0;padding:28px;line-height:1.6}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:22px 0 8px;border-bottom:1px solid #cfc8b8;padding-bottom:4px}
.meta{color:#5d6974;font-size:12px;font-family:monospace}.grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
img,svg{max-width:100%;border:1px solid #cfc8b8;background:#fff}table{width:100%;border-collapse:collapse;font-size:12px}
th,td{border:1px solid #cfc8b8;padding:4px 6px;text-align:left}th{background:#eae5d8}
.badge{display:inline-block;border:1px solid #0e5a78;color:#0e5a78;padding:1px 6px;margin-right:4px;font-size:12px}
.kpi{display:flex;gap:18px;flex-wrap:wrap;font-family:monospace;font-size:13px}.kpi b{font-size:18px}
ol{padding-left:20px}@media print{body{padding:10mm}}</style></head><body>
<h1>${Hn(n.title||"地质灾害推演实验报告")}</h1>
<div class="meta">${Hn(n.sub||"")} · ${Hn(n.dateStr||"")}</div>
<h2>一、实验参数与结果</h2>
<div class="kpi"><span>评级 <b>${Hn(e.grade)}</b>（${e.stars} 星）</span><span>受损 <b>${t.damaged}</b> / ${t.total} 户</span>
<span>搬迁 <b>${t.relocated||0}</b> 户</span><span>剩余预算 <b>${t.budgetLeft}</b></span><span>滑坡方量 <b>${Math.round(t.slideVolumeM3||0)}</b> m³</span></div>
<p>工程量：植树 ${i.forest} 株 · 截水排洪沟 ${i.ditch} 格 · 挡土墙 ${i.wall} 格。零干预基线：${n.baseline?`受损 ${n.baseline.damaged} 户`:"计算中"}。</p>
<h2>二、3D 灾后图与 2D 等高线图</h2>
<div class="grid">${n.pngDataUrl?`<img src="${n.pngDataUrl}" alt="3D 截图"/>`:"<p>（无 3D 截图）</p>"}${n.contourSvg||""}</div>
<h2>三、A–B 地形剖面</h2>${n.profileSvg||""}
<h2>四、逐户受损与搬迁明细</h2>
<table><thead><tr><th>#</th><th>位置</th><th>状态</th><th>死因</th><th>淤积</th></tr></thead><tbody>${r}</tbody></table>
<h2>五、已获勋章</h2><p>${s}</p>
<h2>六、探究思考题</h2><ol>${a.map(c=>`<li>${Hn(c)}</li>`).join("")}</ol>
<p class="meta">${Hn(n.footer||"本报告由离线沙盘在浏览器本地生成，无真实数据。")}</p>
</body></html>`}function Kc(n,t,e="text/plain;charset=utf-8"){if(typeof document>"u")return;const i=new Blob([t],{type:e}),o=URL.createObjectURL(i),r=document.createElement("a");r.href=o,r.download=n,document.body.appendChild(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(o),1500)}function c_(n,t){if(typeof document>"u"||!t)return;const e=document.createElement("a");e.href=t,e.download=n,document.body.appendChild(e),e.click(),e.remove()}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Zc="170",ti={ROTATE:0,DOLLY:1,PAN:2},yi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},u_=0,Ku=1,h_=2,zf=1,Hf=2,Yn=3,Pi=0,Ze=1,rn=2,Ei=0,Io=1,Zu=2,Ju=3,Qu=4,d_=5,Xi=100,f_=101,p_=102,m_=103,g_=104,__=200,v_=201,x_=202,M_=203,Dl=204,Ll=205,y_=206,b_=207,S_=208,w_=209,E_=210,A_=211,T_=212,C_=213,R_=214,Il=0,Nl=1,Ul=2,Bo=3,Fl=4,Ol=5,kl=6,Bl=7,Jc=0,P_=1,D_=2,Ai=0,L_=1,I_=2,N_=3,U_=4,F_=5,O_=6,k_=7,Gf=300,zo=301,Ho=302,zl=303,Hl=304,pa=306,Gl=1e3,Zn=1001,Vl=1002,hn=1003,B_=1004,jr=1005,xn=1006,Da=1007,$i=1008,Fn=1009,Vf=1010,Wf=1011,Cr=1012,Qc=1013,to=1014,Nn=1015,Lr=1016,tu=1017,eu=1018,Go=1020,Xf=35902,jf=1021,qf=1022,Mn=1023,$f=1024,Yf=1025,No=1026,Vo=1027,nu=1028,iu=1029,Kf=1030,ou=1031,ru=1033,Ns=33776,Us=33777,Fs=33778,Os=33779,Wl=35840,Xl=35841,jl=35842,ql=35843,$l=36196,Yl=37492,Kl=37496,Zl=37808,Jl=37809,Ql=37810,tc=37811,ec=37812,nc=37813,ic=37814,oc=37815,rc=37816,sc=37817,ac=37818,lc=37819,cc=37820,uc=37821,ks=36492,hc=36494,dc=36495,Zf=36283,fc=36284,pc=36285,mc=36286,z_=3200,H_=3201,su=0,G_=1,Mi="",un="srgb",Yo="srgb-linear",ma="linear",ue="srgb",lo=7680,th=519,V_=512,W_=513,X_=514,Jf=515,j_=516,q_=517,$_=518,Y_=519,eh=35044,K_=35048,nh="300 es",Jn=2e3,Js=2001;class oo{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const i=this._listeners;return i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const o=this._listeners[t];if(o!==void 0){const r=o.indexOf(e);r!==-1&&o.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const i=this._listeners[t.type];if(i!==void 0){t.target=this;const o=i.slice(0);for(let r=0,s=o.length;r<s;r++)o[r].call(this,t);t.target=null}}}const He=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Bs=Math.PI/180,gc=180/Math.PI;function Ir(){const n=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(He[n&255]+He[n>>8&255]+He[n>>16&255]+He[n>>24&255]+"-"+He[t&255]+He[t>>8&255]+"-"+He[t>>16&15|64]+He[t>>24&255]+"-"+He[e&63|128]+He[e>>8&255]+"-"+He[e>>16&255]+He[e>>24&255]+He[i&255]+He[i>>8&255]+He[i>>16&255]+He[i>>24&255]).toLowerCase()}function Ke(n,t,e){return Math.max(t,Math.min(e,n))}function Z_(n,t){return(n%t+t)%t}function La(n,t,e){return(1-e)*n+e*t}function er(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("Invalid component type.")}}function en(n,t){switch(t.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("Invalid component type.")}}const J_={DEG2RAD:Bs};class jt{constructor(t=0,e=0){jt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,i=this.y,o=t.elements;return this.x=o[0]*e+o[3]*i+o[6],this.y=o[1]*e+o[4]*i+o[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ke(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const i=Math.cos(e),o=Math.sin(e),r=this.x-t.x,s=this.y-t.y;return this.x=r*i-s*o+t.x,this.y=r*o+s*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Zt{constructor(t,e,i,o,r,s,a,c,l){Zt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,o,r,s,a,c,l)}set(t,e,i,o,r,s,a,c,l){const d=this.elements;return d[0]=t,d[1]=o,d[2]=a,d[3]=e,d[4]=r,d[5]=c,d[6]=i,d[7]=s,d[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,o=e.elements,r=this.elements,s=i[0],a=i[3],c=i[6],l=i[1],d=i[4],h=i[7],u=i[2],p=i[5],f=i[8],_=o[0],g=o[3],m=o[6],x=o[1],b=o[4],v=o[7],w=o[2],E=o[5],T=o[8];return r[0]=s*_+a*x+c*w,r[3]=s*g+a*b+c*E,r[6]=s*m+a*v+c*T,r[1]=l*_+d*x+h*w,r[4]=l*g+d*b+h*E,r[7]=l*m+d*v+h*T,r[2]=u*_+p*x+f*w,r[5]=u*g+p*b+f*E,r[8]=u*m+p*v+f*T,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[1],o=t[2],r=t[3],s=t[4],a=t[5],c=t[6],l=t[7],d=t[8];return e*s*d-e*a*l-i*r*d+i*a*c+o*r*l-o*s*c}invert(){const t=this.elements,e=t[0],i=t[1],o=t[2],r=t[3],s=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=d*s-a*l,u=a*c-d*r,p=l*r-s*c,f=e*h+i*u+o*p;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);const _=1/f;return t[0]=h*_,t[1]=(o*l-d*i)*_,t[2]=(a*i-o*s)*_,t[3]=u*_,t[4]=(d*e-o*c)*_,t[5]=(o*r-a*e)*_,t[6]=p*_,t[7]=(i*c-l*e)*_,t[8]=(s*e-i*r)*_,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,o,r,s,a){const c=Math.cos(r),l=Math.sin(r);return this.set(i*c,i*l,-i*(c*s+l*a)+s+t,-o*l,o*c,-o*(-l*s+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ia.makeScale(t,e)),this}rotate(t){return this.premultiply(Ia.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ia.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,i=t.elements;for(let o=0;o<9;o++)if(e[o]!==i[o])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ia=new Zt;function Qf(n){for(let t=n.length-1;t>=0;--t)if(n[t]>=65535)return!0;return!1}function Qs(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Q_(){const n=Qs("canvas");return n.style.display="block",n}const ih={};function _r(n){n in ih||(ih[n]=!0,console.warn(n))}function tv(n,t,e){return new Promise(function(i,o){function r(){switch(n.clientWaitSync(t,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:o();break;case n.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}function ev(n){const t=n.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function nv(n){const t=n.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const oe={enabled:!0,workingColorSpace:Yo,spaces:{},convert:function(n,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ue&&(n.r=ei(n.r),n.g=ei(n.g),n.b=ei(n.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(n.applyMatrix3(this.spaces[t].toXYZ),n.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ue&&(n.r=Uo(n.r),n.g=Uo(n.g),n.b=Uo(n.b))),n},fromWorkingColorSpace:function(n,t){return this.convert(n,this.workingColorSpace,t)},toWorkingColorSpace:function(n,t){return this.convert(n,t,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Mi?ma:this.spaces[n].transfer},getLuminanceCoefficients:function(n,t=this.workingColorSpace){return n.fromArray(this.spaces[t].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,t,e){return n.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}};function ei(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Uo(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}const oh=[.64,.33,.3,.6,.15,.06],rh=[.2126,.7152,.0722],sh=[.3127,.329],ah=new Zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),lh=new Zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);oe.define({[Yo]:{primaries:oh,whitePoint:sh,transfer:ma,toXYZ:ah,fromXYZ:lh,luminanceCoefficients:rh,workingColorSpaceConfig:{unpackColorSpace:un},outputColorSpaceConfig:{drawingBufferColorSpace:un}},[un]:{primaries:oh,whitePoint:sh,transfer:ue,toXYZ:ah,fromXYZ:lh,luminanceCoefficients:rh,outputColorSpaceConfig:{drawingBufferColorSpace:un}}});let co;class iv{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{co===void 0&&(co=Qs("canvas")),co.width=t.width,co.height=t.height;const i=co.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),e=co}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Qs("canvas");e.width=t.width,e.height=t.height;const i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);const o=i.getImageData(0,0,t.width,t.height),r=o.data;for(let s=0;s<r.length;s++)r[s]=ei(r[s]/255)*255;return i.putImageData(o,0,0),e}else if(t.data){const e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(ei(e[i]/255)*255):e[i]=ei(e[i]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let ov=0;class tp{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ov++}),this.uuid=Ir(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const i={uuid:this.uuid,url:""},o=this.data;if(o!==null){let r;if(Array.isArray(o)){r=[];for(let s=0,a=o.length;s<a;s++)o[s].isDataTexture?r.push(Na(o[s].image)):r.push(Na(o[s]))}else r=Na(o);i.url=r}return e||(t.images[this.uuid]=i),i}}function Na(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?iv.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let rv=0;class Je extends oo{constructor(t=Je.DEFAULT_IMAGE,e=Je.DEFAULT_MAPPING,i=Zn,o=Zn,r=xn,s=$i,a=Mn,c=Fn,l=Je.DEFAULT_ANISOTROPY,d=Mi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rv++}),this.uuid=Ir(),this.name="",this.source=new tp(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=o,this.magFilter=r,this.minFilter=s,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new jt(0,0),this.repeat=new jt(1,1),this.center=new jt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Zt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=d,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const i={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Gf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Gl:t.x=t.x-Math.floor(t.x);break;case Zn:t.x=t.x<0?0:1;break;case Vl:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Gl:t.y=t.y-Math.floor(t.y);break;case Zn:t.y=t.y<0?0:1;break;case Vl:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Je.DEFAULT_IMAGE=null;Je.DEFAULT_MAPPING=Gf;Je.DEFAULT_ANISOTROPY=1;class Ee{constructor(t=0,e=0,i=0,o=1){Ee.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=o}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,o){return this.x=t,this.y=e,this.z=i,this.w=o,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,i=this.y,o=this.z,r=this.w,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*o+s[12]*r,this.y=s[1]*e+s[5]*i+s[9]*o+s[13]*r,this.z=s[2]*e+s[6]*i+s[10]*o+s[14]*r,this.w=s[3]*e+s[7]*i+s[11]*o+s[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,o,r;const c=t.elements,l=c[0],d=c[4],h=c[8],u=c[1],p=c[5],f=c[9],_=c[2],g=c[6],m=c[10];if(Math.abs(d-u)<.01&&Math.abs(h-_)<.01&&Math.abs(f-g)<.01){if(Math.abs(d+u)<.1&&Math.abs(h+_)<.1&&Math.abs(f+g)<.1&&Math.abs(l+p+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const b=(l+1)/2,v=(p+1)/2,w=(m+1)/2,E=(d+u)/4,T=(h+_)/4,C=(f+g)/4;return b>v&&b>w?b<.01?(i=0,o=.707106781,r=.707106781):(i=Math.sqrt(b),o=E/i,r=T/i):v>w?v<.01?(i=.707106781,o=0,r=.707106781):(o=Math.sqrt(v),i=E/o,r=C/o):w<.01?(i=.707106781,o=.707106781,r=0):(r=Math.sqrt(w),i=T/r,o=C/r),this.set(i,o,r,e),this}let x=Math.sqrt((g-f)*(g-f)+(h-_)*(h-_)+(u-d)*(u-d));return Math.abs(x)<.001&&(x=1),this.x=(g-f)/x,this.y=(h-_)/x,this.z=(u-d)/x,this.w=Math.acos((l+p+m-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class sv extends oo{constructor(t=1,e=1,i={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e);const o={width:t,height:e,depth:1};i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},i);const r=new Je(o,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace);r.flipY=!1,r.generateMipmaps=i.generateMipmaps,r.internalFormat=i.internalFormat,this.textures=[];const s=i.count;for(let a=0;a<s;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.depthTexture=i.depthTexture,this.samples=i.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let o=0,r=this.textures.length;o<r;o++)this.textures[o].image.width=t,this.textures[o].image.height=e,this.textures[o].image.depth=i;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let i=0,o=t.textures.length;i<o;i++)this.textures[i]=t.textures[i].clone(),this.textures[i].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new tp(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class eo extends sv{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}}class ep extends Je{constructor(t=null,e=1,i=1,o=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:o},this.magFilter=hn,this.minFilter=hn,this.wrapR=Zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class av extends Je{constructor(t=null,e=1,i=1,o=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:o},this.magFilter=hn,this.minFilter=hn,this.wrapR=Zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class no{constructor(t=0,e=0,i=0,o=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=o}static slerpFlat(t,e,i,o,r,s,a){let c=i[o+0],l=i[o+1],d=i[o+2],h=i[o+3];const u=r[s+0],p=r[s+1],f=r[s+2],_=r[s+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h;return}if(a===1){t[e+0]=u,t[e+1]=p,t[e+2]=f,t[e+3]=_;return}if(h!==_||c!==u||l!==p||d!==f){let g=1-a;const m=c*u+l*p+d*f+h*_,x=m>=0?1:-1,b=1-m*m;if(b>Number.EPSILON){const w=Math.sqrt(b),E=Math.atan2(w,m*x);g=Math.sin(g*E)/w,a=Math.sin(a*E)/w}const v=a*x;if(c=c*g+u*v,l=l*g+p*v,d=d*g+f*v,h=h*g+_*v,g===1-a){const w=1/Math.sqrt(c*c+l*l+d*d+h*h);c*=w,l*=w,d*=w,h*=w}}t[e]=c,t[e+1]=l,t[e+2]=d,t[e+3]=h}static multiplyQuaternionsFlat(t,e,i,o,r,s){const a=i[o],c=i[o+1],l=i[o+2],d=i[o+3],h=r[s],u=r[s+1],p=r[s+2],f=r[s+3];return t[e]=a*f+d*h+c*p-l*u,t[e+1]=c*f+d*u+l*h-a*p,t[e+2]=l*f+d*p+a*u-c*h,t[e+3]=d*f-a*h-c*u-l*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,o){return this._x=t,this._y=e,this._z=i,this._w=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const i=t._x,o=t._y,r=t._z,s=t._order,a=Math.cos,c=Math.sin,l=a(i/2),d=a(o/2),h=a(r/2),u=c(i/2),p=c(o/2),f=c(r/2);switch(s){case"XYZ":this._x=u*d*h+l*p*f,this._y=l*p*h-u*d*f,this._z=l*d*f+u*p*h,this._w=l*d*h-u*p*f;break;case"YXZ":this._x=u*d*h+l*p*f,this._y=l*p*h-u*d*f,this._z=l*d*f-u*p*h,this._w=l*d*h+u*p*f;break;case"ZXY":this._x=u*d*h-l*p*f,this._y=l*p*h+u*d*f,this._z=l*d*f+u*p*h,this._w=l*d*h-u*p*f;break;case"ZYX":this._x=u*d*h-l*p*f,this._y=l*p*h+u*d*f,this._z=l*d*f-u*p*h,this._w=l*d*h+u*p*f;break;case"YZX":this._x=u*d*h+l*p*f,this._y=l*p*h+u*d*f,this._z=l*d*f-u*p*h,this._w=l*d*h-u*p*f;break;case"XZY":this._x=u*d*h-l*p*f,this._y=l*p*h-u*d*f,this._z=l*d*f+u*p*h,this._w=l*d*h+u*p*f;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+s)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const i=e/2,o=Math.sin(i);return this._x=t.x*o,this._y=t.y*o,this._z=t.z*o,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,i=e[0],o=e[4],r=e[8],s=e[1],a=e[5],c=e[9],l=e[2],d=e[6],h=e[10],u=i+a+h;if(u>0){const p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(d-c)*p,this._y=(r-l)*p,this._z=(s-o)*p}else if(i>a&&i>h){const p=2*Math.sqrt(1+i-a-h);this._w=(d-c)/p,this._x=.25*p,this._y=(o+s)/p,this._z=(r+l)/p}else if(a>h){const p=2*Math.sqrt(1+a-i-h);this._w=(r-l)/p,this._x=(o+s)/p,this._y=.25*p,this._z=(c+d)/p}else{const p=2*Math.sqrt(1+h-i-a);this._w=(s-o)/p,this._x=(r+l)/p,this._y=(c+d)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<Number.EPSILON?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ke(this.dot(t),-1,1)))}rotateTowards(t,e){const i=this.angleTo(t);if(i===0)return this;const o=Math.min(1,e/i);return this.slerp(t,o),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const i=t._x,o=t._y,r=t._z,s=t._w,a=e._x,c=e._y,l=e._z,d=e._w;return this._x=i*d+s*a+o*l-r*c,this._y=o*d+s*c+r*a-i*l,this._z=r*d+s*l+i*c-o*a,this._w=s*d-i*a-o*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const i=this._x,o=this._y,r=this._z,s=this._w;let a=s*t._w+i*t._x+o*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=s,this._x=i,this._y=o,this._z=r,this;const c=1-a*a;if(c<=Number.EPSILON){const p=1-e;return this._w=p*s+e*this._w,this._x=p*i+e*this._x,this._y=p*o+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),d=Math.atan2(l,a),h=Math.sin((1-e)*d)/l,u=Math.sin(e*d)/l;return this._w=s*h+this._w*u,this._x=i*h+this._x*u,this._y=o*h+this._y*u,this._z=r*h+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),o=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(o*Math.sin(t),o*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class X{constructor(t=0,e=0,i=0){X.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ch.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ch.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,i=this.y,o=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*o,this.y=r[1]*e+r[4]*i+r[7]*o,this.z=r[2]*e+r[5]*i+r[8]*o,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,i=this.y,o=this.z,r=t.elements,s=1/(r[3]*e+r[7]*i+r[11]*o+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*o+r[12])*s,this.y=(r[1]*e+r[5]*i+r[9]*o+r[13])*s,this.z=(r[2]*e+r[6]*i+r[10]*o+r[14])*s,this}applyQuaternion(t){const e=this.x,i=this.y,o=this.z,r=t.x,s=t.y,a=t.z,c=t.w,l=2*(s*o-a*i),d=2*(a*e-r*o),h=2*(r*i-s*e);return this.x=e+c*l+s*h-a*d,this.y=i+c*d+a*l-r*h,this.z=o+c*h+r*d-s*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,i=this.y,o=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*o,this.y=r[1]*e+r[5]*i+r[9]*o,this.z=r[2]*e+r[6]*i+r[10]*o,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const i=this.length();return this.divideScalar(i||1).multiplyScalar(Math.max(t,Math.min(e,i)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const i=t.x,o=t.y,r=t.z,s=e.x,a=e.y,c=e.z;return this.x=o*c-r*a,this.y=r*s-i*c,this.z=i*a-o*s,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Ua.copy(this).projectOnVector(t),this.sub(Ua)}reflect(t){return this.sub(Ua.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const i=this.dot(t)/e;return Math.acos(Ke(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,i=this.y-t.y,o=this.z-t.z;return e*e+i*i+o*o}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){const o=Math.sin(e)*t;return this.x=o*Math.sin(i),this.y=Math.cos(e)*t,this.z=o*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),o=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=o,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Ua=new X,ch=new no;class ro{constructor(t=new X(1/0,1/0,1/0),e=new X(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Sn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Sn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const i=Sn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const i=t.geometry;if(i!==void 0){const r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let s=0,a=r.count;s<a;s++)t.isMesh===!0?t.getVertexPosition(s,Sn):Sn.fromBufferAttribute(r,s),Sn.applyMatrix4(t.matrixWorld),this.expandByPoint(Sn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),qr.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),qr.copy(i.boundingBox)),qr.applyMatrix4(t.matrixWorld),this.union(qr)}const o=t.children;for(let r=0,s=o.length;r<s;r++)this.expandByObject(o[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Sn),Sn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(nr),$r.subVectors(this.max,nr),uo.subVectors(t.a,nr),ho.subVectors(t.b,nr),fo.subVectors(t.c,nr),ri.subVectors(ho,uo),si.subVectors(fo,ho),Ni.subVectors(uo,fo);let e=[0,-ri.z,ri.y,0,-si.z,si.y,0,-Ni.z,Ni.y,ri.z,0,-ri.x,si.z,0,-si.x,Ni.z,0,-Ni.x,-ri.y,ri.x,0,-si.y,si.x,0,-Ni.y,Ni.x,0];return!Fa(e,uo,ho,fo,$r)||(e=[1,0,0,0,1,0,0,0,1],!Fa(e,uo,ho,fo,$r))?!1:(Yr.crossVectors(ri,si),e=[Yr.x,Yr.y,Yr.z],Fa(e,uo,ho,fo,$r))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Sn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Sn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Gn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Gn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Gn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Gn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Gn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Gn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Gn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Gn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Gn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Gn=[new X,new X,new X,new X,new X,new X,new X,new X],Sn=new X,qr=new ro,uo=new X,ho=new X,fo=new X,ri=new X,si=new X,Ni=new X,nr=new X,$r=new X,Yr=new X,Ui=new X;function Fa(n,t,e,i,o){for(let r=0,s=n.length-3;r<=s;r+=3){Ui.fromArray(n,r);const a=o.x*Math.abs(Ui.x)+o.y*Math.abs(Ui.y)+o.z*Math.abs(Ui.z),c=t.dot(Ui),l=e.dot(Ui),d=i.dot(Ui);if(Math.max(-Math.max(c,l,d),Math.min(c,l,d))>a)return!1}return!0}const lv=new ro,ir=new X,Oa=new X;class so{constructor(t=new X,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const i=this.center;e!==void 0?i.copy(e):lv.setFromPoints(t).getCenter(i);let o=0;for(let r=0,s=t.length;r<s;r++)o=Math.max(o,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(o),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ir.subVectors(t,this.center);const e=ir.lengthSq();if(e>this.radius*this.radius){const i=Math.sqrt(e),o=(i-this.radius)*.5;this.center.addScaledVector(ir,o/i),this.radius+=o}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Oa.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ir.copy(t.center).add(Oa)),this.expandByPoint(ir.copy(t.center).sub(Oa))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Vn=new X,ka=new X,Kr=new X,ai=new X,Ba=new X,Zr=new X,za=new X;class Nr{constructor(t=new X,e=new X(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Vn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=Vn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Vn.copy(this.origin).addScaledVector(this.direction,e),Vn.distanceToSquared(t))}distanceSqToSegment(t,e,i,o){ka.copy(t).add(e).multiplyScalar(.5),Kr.copy(e).sub(t).normalize(),ai.copy(this.origin).sub(ka);const r=t.distanceTo(e)*.5,s=-this.direction.dot(Kr),a=ai.dot(this.direction),c=-ai.dot(Kr),l=ai.lengthSq(),d=Math.abs(1-s*s);let h,u,p,f;if(d>0)if(h=s*c-a,u=s*a-c,f=r*d,h>=0)if(u>=-f)if(u<=f){const _=1/d;h*=_,u*=_,p=h*(h+s*u+2*a)+u*(s*h+u+2*c)+l}else u=r,h=Math.max(0,-(s*u+a)),p=-h*h+u*(u+2*c)+l;else u=-r,h=Math.max(0,-(s*u+a)),p=-h*h+u*(u+2*c)+l;else u<=-f?(h=Math.max(0,-(-s*r+a)),u=h>0?-r:Math.min(Math.max(-r,-c),r),p=-h*h+u*(u+2*c)+l):u<=f?(h=0,u=Math.min(Math.max(-r,-c),r),p=u*(u+2*c)+l):(h=Math.max(0,-(s*r+a)),u=h>0?r:Math.min(Math.max(-r,-c),r),p=-h*h+u*(u+2*c)+l);else u=s>0?-r:r,h=Math.max(0,-(s*u+a)),p=-h*h+u*(u+2*c)+l;return i&&i.copy(this.origin).addScaledVector(this.direction,h),o&&o.copy(ka).addScaledVector(Kr,u),p}intersectSphere(t,e){Vn.subVectors(t.center,this.origin);const i=Vn.dot(this.direction),o=Vn.dot(Vn)-i*i,r=t.radius*t.radius;if(o>r)return null;const s=Math.sqrt(r-o),a=i-s,c=i+s;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){const i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,o,r,s,a,c;const l=1/this.direction.x,d=1/this.direction.y,h=1/this.direction.z,u=this.origin;return l>=0?(i=(t.min.x-u.x)*l,o=(t.max.x-u.x)*l):(i=(t.max.x-u.x)*l,o=(t.min.x-u.x)*l),d>=0?(r=(t.min.y-u.y)*d,s=(t.max.y-u.y)*d):(r=(t.max.y-u.y)*d,s=(t.min.y-u.y)*d),i>s||r>o||((r>i||isNaN(i))&&(i=r),(s<o||isNaN(o))&&(o=s),h>=0?(a=(t.min.z-u.z)*h,c=(t.max.z-u.z)*h):(a=(t.max.z-u.z)*h,c=(t.min.z-u.z)*h),i>c||a>o)||((a>i||i!==i)&&(i=a),(c<o||o!==o)&&(o=c),o<0)?null:this.at(i>=0?i:o,e)}intersectsBox(t){return this.intersectBox(t,Vn)!==null}intersectTriangle(t,e,i,o,r){Ba.subVectors(e,t),Zr.subVectors(i,t),za.crossVectors(Ba,Zr);let s=this.direction.dot(za),a;if(s>0){if(o)return null;a=1}else if(s<0)a=-1,s=-s;else return null;ai.subVectors(this.origin,t);const c=a*this.direction.dot(Zr.crossVectors(ai,Zr));if(c<0)return null;const l=a*this.direction.dot(Ba.cross(ai));if(l<0||c+l>s)return null;const d=-a*ai.dot(za);return d<0?null:this.at(d/s,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class fe{constructor(t,e,i,o,r,s,a,c,l,d,h,u,p,f,_,g){fe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,o,r,s,a,c,l,d,h,u,p,f,_,g)}set(t,e,i,o,r,s,a,c,l,d,h,u,p,f,_,g){const m=this.elements;return m[0]=t,m[4]=e,m[8]=i,m[12]=o,m[1]=r,m[5]=s,m[9]=a,m[13]=c,m[2]=l,m[6]=d,m[10]=h,m[14]=u,m[3]=p,m[7]=f,m[11]=_,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new fe().fromArray(this.elements)}copy(t){const e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){const e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,i=t.elements,o=1/po.setFromMatrixColumn(t,0).length(),r=1/po.setFromMatrixColumn(t,1).length(),s=1/po.setFromMatrixColumn(t,2).length();return e[0]=i[0]*o,e[1]=i[1]*o,e[2]=i[2]*o,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*s,e[9]=i[9]*s,e[10]=i[10]*s,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,i=t.x,o=t.y,r=t.z,s=Math.cos(i),a=Math.sin(i),c=Math.cos(o),l=Math.sin(o),d=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){const u=s*d,p=s*h,f=a*d,_=a*h;e[0]=c*d,e[4]=-c*h,e[8]=l,e[1]=p+f*l,e[5]=u-_*l,e[9]=-a*c,e[2]=_-u*l,e[6]=f+p*l,e[10]=s*c}else if(t.order==="YXZ"){const u=c*d,p=c*h,f=l*d,_=l*h;e[0]=u+_*a,e[4]=f*a-p,e[8]=s*l,e[1]=s*h,e[5]=s*d,e[9]=-a,e[2]=p*a-f,e[6]=_+u*a,e[10]=s*c}else if(t.order==="ZXY"){const u=c*d,p=c*h,f=l*d,_=l*h;e[0]=u-_*a,e[4]=-s*h,e[8]=f+p*a,e[1]=p+f*a,e[5]=s*d,e[9]=_-u*a,e[2]=-s*l,e[6]=a,e[10]=s*c}else if(t.order==="ZYX"){const u=s*d,p=s*h,f=a*d,_=a*h;e[0]=c*d,e[4]=f*l-p,e[8]=u*l+_,e[1]=c*h,e[5]=_*l+u,e[9]=p*l-f,e[2]=-l,e[6]=a*c,e[10]=s*c}else if(t.order==="YZX"){const u=s*c,p=s*l,f=a*c,_=a*l;e[0]=c*d,e[4]=_-u*h,e[8]=f*h+p,e[1]=h,e[5]=s*d,e[9]=-a*d,e[2]=-l*d,e[6]=p*h+f,e[10]=u-_*h}else if(t.order==="XZY"){const u=s*c,p=s*l,f=a*c,_=a*l;e[0]=c*d,e[4]=-h,e[8]=l*d,e[1]=u*h+_,e[5]=s*d,e[9]=p*h-f,e[2]=f*h-p,e[6]=a*d,e[10]=_*h+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(cv,t,uv)}lookAt(t,e,i){const o=this.elements;return ln.subVectors(t,e),ln.lengthSq()===0&&(ln.z=1),ln.normalize(),li.crossVectors(i,ln),li.lengthSq()===0&&(Math.abs(i.z)===1?ln.x+=1e-4:ln.z+=1e-4,ln.normalize(),li.crossVectors(i,ln)),li.normalize(),Jr.crossVectors(ln,li),o[0]=li.x,o[4]=Jr.x,o[8]=ln.x,o[1]=li.y,o[5]=Jr.y,o[9]=ln.y,o[2]=li.z,o[6]=Jr.z,o[10]=ln.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const i=t.elements,o=e.elements,r=this.elements,s=i[0],a=i[4],c=i[8],l=i[12],d=i[1],h=i[5],u=i[9],p=i[13],f=i[2],_=i[6],g=i[10],m=i[14],x=i[3],b=i[7],v=i[11],w=i[15],E=o[0],T=o[4],C=o[8],y=o[12],M=o[1],S=o[5],P=o[9],I=o[13],N=o[2],U=o[6],O=o[10],z=o[14],B=o[3],Q=o[7],J=o[11],ct=o[15];return r[0]=s*E+a*M+c*N+l*B,r[4]=s*T+a*S+c*U+l*Q,r[8]=s*C+a*P+c*O+l*J,r[12]=s*y+a*I+c*z+l*ct,r[1]=d*E+h*M+u*N+p*B,r[5]=d*T+h*S+u*U+p*Q,r[9]=d*C+h*P+u*O+p*J,r[13]=d*y+h*I+u*z+p*ct,r[2]=f*E+_*M+g*N+m*B,r[6]=f*T+_*S+g*U+m*Q,r[10]=f*C+_*P+g*O+m*J,r[14]=f*y+_*I+g*z+m*ct,r[3]=x*E+b*M+v*N+w*B,r[7]=x*T+b*S+v*U+w*Q,r[11]=x*C+b*P+v*O+w*J,r[15]=x*y+b*I+v*z+w*ct,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],i=t[4],o=t[8],r=t[12],s=t[1],a=t[5],c=t[9],l=t[13],d=t[2],h=t[6],u=t[10],p=t[14],f=t[3],_=t[7],g=t[11],m=t[15];return f*(+r*c*h-o*l*h-r*a*u+i*l*u+o*a*p-i*c*p)+_*(+e*c*p-e*l*u+r*s*u-o*s*p+o*l*d-r*c*d)+g*(+e*l*h-e*a*p-r*s*h+i*s*p+r*a*d-i*l*d)+m*(-o*a*d-e*c*h+e*a*u+o*s*h-i*s*u+i*c*d)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){const o=this.elements;return t.isVector3?(o[12]=t.x,o[13]=t.y,o[14]=t.z):(o[12]=t,o[13]=e,o[14]=i),this}invert(){const t=this.elements,e=t[0],i=t[1],o=t[2],r=t[3],s=t[4],a=t[5],c=t[6],l=t[7],d=t[8],h=t[9],u=t[10],p=t[11],f=t[12],_=t[13],g=t[14],m=t[15],x=h*g*l-_*u*l+_*c*p-a*g*p-h*c*m+a*u*m,b=f*u*l-d*g*l-f*c*p+s*g*p+d*c*m-s*u*m,v=d*_*l-f*h*l+f*a*p-s*_*p-d*a*m+s*h*m,w=f*h*c-d*_*c-f*a*u+s*_*u+d*a*g-s*h*g,E=e*x+i*b+o*v+r*w;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const T=1/E;return t[0]=x*T,t[1]=(_*u*r-h*g*r-_*o*p+i*g*p+h*o*m-i*u*m)*T,t[2]=(a*g*r-_*c*r+_*o*l-i*g*l-a*o*m+i*c*m)*T,t[3]=(h*c*r-a*u*r-h*o*l+i*u*l+a*o*p-i*c*p)*T,t[4]=b*T,t[5]=(d*g*r-f*u*r+f*o*p-e*g*p-d*o*m+e*u*m)*T,t[6]=(f*c*r-s*g*r-f*o*l+e*g*l+s*o*m-e*c*m)*T,t[7]=(s*u*r-d*c*r+d*o*l-e*u*l-s*o*p+e*c*p)*T,t[8]=v*T,t[9]=(f*h*r-d*_*r-f*i*p+e*_*p+d*i*m-e*h*m)*T,t[10]=(s*_*r-f*a*r+f*i*l-e*_*l-s*i*m+e*a*m)*T,t[11]=(d*a*r-s*h*r-d*i*l+e*h*l+s*i*p-e*a*p)*T,t[12]=w*T,t[13]=(d*_*o-f*h*o+f*i*u-e*_*u-d*i*g+e*h*g)*T,t[14]=(f*a*o-s*_*o-f*i*c+e*_*c+s*i*g-e*a*g)*T,t[15]=(s*h*o-d*a*o+d*i*c-e*h*c-s*i*u+e*a*u)*T,this}scale(t){const e=this.elements,i=t.x,o=t.y,r=t.z;return e[0]*=i,e[4]*=o,e[8]*=r,e[1]*=i,e[5]*=o,e[9]*=r,e[2]*=i,e[6]*=o,e[10]*=r,e[3]*=i,e[7]*=o,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],o=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,o))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const i=Math.cos(e),o=Math.sin(e),r=1-i,s=t.x,a=t.y,c=t.z,l=r*s,d=r*a;return this.set(l*s+i,l*a-o*c,l*c+o*a,0,l*a+o*c,d*a+i,d*c-o*s,0,l*c-o*a,d*c+o*s,r*c*c+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,o,r,s){return this.set(1,i,r,0,t,1,s,0,e,o,1,0,0,0,0,1),this}compose(t,e,i){const o=this.elements,r=e._x,s=e._y,a=e._z,c=e._w,l=r+r,d=s+s,h=a+a,u=r*l,p=r*d,f=r*h,_=s*d,g=s*h,m=a*h,x=c*l,b=c*d,v=c*h,w=i.x,E=i.y,T=i.z;return o[0]=(1-(_+m))*w,o[1]=(p+v)*w,o[2]=(f-b)*w,o[3]=0,o[4]=(p-v)*E,o[5]=(1-(u+m))*E,o[6]=(g+x)*E,o[7]=0,o[8]=(f+b)*T,o[9]=(g-x)*T,o[10]=(1-(u+_))*T,o[11]=0,o[12]=t.x,o[13]=t.y,o[14]=t.z,o[15]=1,this}decompose(t,e,i){const o=this.elements;let r=po.set(o[0],o[1],o[2]).length();const s=po.set(o[4],o[5],o[6]).length(),a=po.set(o[8],o[9],o[10]).length();this.determinant()<0&&(r=-r),t.x=o[12],t.y=o[13],t.z=o[14],wn.copy(this);const l=1/r,d=1/s,h=1/a;return wn.elements[0]*=l,wn.elements[1]*=l,wn.elements[2]*=l,wn.elements[4]*=d,wn.elements[5]*=d,wn.elements[6]*=d,wn.elements[8]*=h,wn.elements[9]*=h,wn.elements[10]*=h,e.setFromRotationMatrix(wn),i.x=r,i.y=s,i.z=a,this}makePerspective(t,e,i,o,r,s,a=Jn){const c=this.elements,l=2*r/(e-t),d=2*r/(i-o),h=(e+t)/(e-t),u=(i+o)/(i-o);let p,f;if(a===Jn)p=-(s+r)/(s-r),f=-2*s*r/(s-r);else if(a===Js)p=-s/(s-r),f=-s*r/(s-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=f,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,o,r,s,a=Jn){const c=this.elements,l=1/(e-t),d=1/(i-o),h=1/(s-r),u=(e+t)*l,p=(i+o)*d;let f,_;if(a===Jn)f=(s+r)*h,_=-2*h;else if(a===Js)f=r*h,_=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*d,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=_,c[14]=-f,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,i=t.elements;for(let o=0;o<16;o++)if(e[o]!==i[o])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){const i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}}const po=new X,wn=new fe,cv=new X(0,0,0),uv=new X(1,1,1),li=new X,Jr=new X,ln=new X,uh=new fe,hh=new no;class Rn{constructor(t=0,e=0,i=0,o=Rn.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=o}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,o=this._order){return this._x=t,this._y=e,this._z=i,this._order=o,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){const o=t.elements,r=o[0],s=o[4],a=o[8],c=o[1],l=o[5],d=o[9],h=o[2],u=o[6],p=o[10];switch(e){case"XYZ":this._y=Math.asin(Ke(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-d,p),this._z=Math.atan2(-s,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-Ke(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(a,p),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ke(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-h,p),this._z=Math.atan2(-s,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ke(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-s,l));break;case"YZX":this._z=Math.asin(Ke(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-d,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,p));break;case"XZY":this._z=Math.asin(-Ke(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-d,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return uh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(uh,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return hh.setFromEuler(this),this.setFromQuaternion(hh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Rn.DEFAULT_ORDER="XYZ";class au{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let hv=0;const dh=new X,mo=new no,Wn=new fe,Qr=new X,or=new X,dv=new X,fv=new no,fh=new X(1,0,0),ph=new X(0,1,0),mh=new X(0,0,1),gh={type:"added"},pv={type:"removed"},go={type:"childadded",child:null},Ha={type:"childremoved",child:null};class Re extends oo{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:hv++}),this.uuid=Ir(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Re.DEFAULT_UP.clone();const t=new X,e=new Rn,i=new no,o=new X(1,1,1);function r(){i.setFromEuler(e,!1)}function s(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(s),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:o},modelViewMatrix:{value:new fe},normalMatrix:{value:new Zt}}),this.matrix=new fe,this.matrixWorld=new fe,this.matrixAutoUpdate=Re.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Re.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new au,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return mo.setFromAxisAngle(t,e),this.quaternion.multiply(mo),this}rotateOnWorldAxis(t,e){return mo.setFromAxisAngle(t,e),this.quaternion.premultiply(mo),this}rotateX(t){return this.rotateOnAxis(fh,t)}rotateY(t){return this.rotateOnAxis(ph,t)}rotateZ(t){return this.rotateOnAxis(mh,t)}translateOnAxis(t,e){return dh.copy(t).applyQuaternion(this.quaternion),this.position.add(dh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(fh,t)}translateY(t){return this.translateOnAxis(ph,t)}translateZ(t){return this.translateOnAxis(mh,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Wn.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Qr.copy(t):Qr.set(t,e,i);const o=this.parent;this.updateWorldMatrix(!0,!1),or.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Wn.lookAt(or,Qr,this.up):Wn.lookAt(Qr,or,this.up),this.quaternion.setFromRotationMatrix(Wn),o&&(Wn.extractRotation(o.matrixWorld),mo.setFromRotationMatrix(Wn),this.quaternion.premultiply(mo.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(gh),go.child=t,this.dispatchEvent(go),go.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(pv),Ha.child=t,this.dispatchEvent(Ha),Ha.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Wn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Wn.multiply(t.parent.matrixWorld)),t.applyMatrix4(Wn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(gh),go.child=t,this.dispatchEvent(go),go.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,o=this.children.length;i<o;i++){const s=this.children[i].getObjectByProperty(t,e);if(s!==void 0)return s}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);const o=this.children;for(let r=0,s=o.length;r<s;r++)o[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(or,t,dv),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(or,fv,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let i=0,o=e.length;i<o;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let i=0,o=e.length;i<o;i++)e[i].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let i=0,o=e.length;i<o;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){const i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const o=this.children;for(let r=0,s=o.length;r<s;r++)o[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const o={};o.uuid=this.uuid,o.type=this.type,this.name!==""&&(o.name=this.name),this.castShadow===!0&&(o.castShadow=!0),this.receiveShadow===!0&&(o.receiveShadow=!0),this.visible===!1&&(o.visible=!1),this.frustumCulled===!1&&(o.frustumCulled=!1),this.renderOrder!==0&&(o.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(o.userData=this.userData),o.layers=this.layers.mask,o.matrix=this.matrix.toArray(),o.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(o.matrixAutoUpdate=!1),this.isInstancedMesh&&(o.type="InstancedMesh",o.count=this.count,o.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(o.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(o.type="BatchedMesh",o.perObjectFrustumCulled=this.perObjectFrustumCulled,o.sortObjects=this.sortObjects,o.drawRanges=this._drawRanges,o.reservedRanges=this._reservedRanges,o.visibility=this._visibility,o.active=this._active,o.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),o.maxInstanceCount=this._maxInstanceCount,o.maxVertexCount=this._maxVertexCount,o.maxIndexCount=this._maxIndexCount,o.geometryInitialized=this._geometryInitialized,o.geometryCount=this._geometryCount,o.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(o.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(o.boundingSphere={center:o.boundingSphere.center.toArray(),radius:o.boundingSphere.radius}),this.boundingBox!==null&&(o.boundingBox={min:o.boundingBox.min.toArray(),max:o.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?o.background=this.background.toJSON():this.background.isTexture&&(o.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(o.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){o.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const c=a.shapes;if(Array.isArray(c))for(let l=0,d=c.length;l<d;l++){const h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(o.bindMode=this.bindMode,o.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),o.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));o.material=a}else o.material=r(t.materials,this.material);if(this.children.length>0){o.children=[];for(let a=0;a<this.children.length;a++)o.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){o.animations=[];for(let a=0;a<this.animations.length;a++){const c=this.animations[a];o.animations.push(r(t.animations,c))}}if(e){const a=s(t.geometries),c=s(t.materials),l=s(t.textures),d=s(t.images),h=s(t.shapes),u=s(t.skeletons),p=s(t.animations),f=s(t.nodes);a.length>0&&(i.geometries=a),c.length>0&&(i.materials=c),l.length>0&&(i.textures=l),d.length>0&&(i.images=d),h.length>0&&(i.shapes=h),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),f.length>0&&(i.nodes=f)}return i.object=o,i;function s(a){const c=[];for(const l in a){const d=a[l];delete d.metadata,c.push(d)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){const o=t.children[i];this.add(o.clone())}return this}}Re.DEFAULT_UP=new X(0,1,0);Re.DEFAULT_MATRIX_AUTO_UPDATE=!0;Re.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const En=new X,Xn=new X,Ga=new X,jn=new X,_o=new X,vo=new X,_h=new X,Va=new X,Wa=new X,Xa=new X,ja=new Ee,qa=new Ee,$a=new Ee;class An{constructor(t=new X,e=new X,i=new X){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,o){o.subVectors(i,e),En.subVectors(t,e),o.cross(En);const r=o.lengthSq();return r>0?o.multiplyScalar(1/Math.sqrt(r)):o.set(0,0,0)}static getBarycoord(t,e,i,o,r){En.subVectors(o,e),Xn.subVectors(i,e),Ga.subVectors(t,e);const s=En.dot(En),a=En.dot(Xn),c=En.dot(Ga),l=Xn.dot(Xn),d=Xn.dot(Ga),h=s*l-a*a;if(h===0)return r.set(0,0,0),null;const u=1/h,p=(l*c-a*d)*u,f=(s*d-a*c)*u;return r.set(1-p-f,f,p)}static containsPoint(t,e,i,o){return this.getBarycoord(t,e,i,o,jn)===null?!1:jn.x>=0&&jn.y>=0&&jn.x+jn.y<=1}static getInterpolation(t,e,i,o,r,s,a,c){return this.getBarycoord(t,e,i,o,jn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,jn.x),c.addScaledVector(s,jn.y),c.addScaledVector(a,jn.z),c)}static getInterpolatedAttribute(t,e,i,o,r,s){return ja.setScalar(0),qa.setScalar(0),$a.setScalar(0),ja.fromBufferAttribute(t,e),qa.fromBufferAttribute(t,i),$a.fromBufferAttribute(t,o),s.setScalar(0),s.addScaledVector(ja,r.x),s.addScaledVector(qa,r.y),s.addScaledVector($a,r.z),s}static isFrontFacing(t,e,i,o){return En.subVectors(i,e),Xn.subVectors(t,e),En.cross(Xn).dot(o)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,o){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[o]),this}setFromAttributeAndIndices(t,e,i,o){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,o),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return En.subVectors(this.c,this.b),Xn.subVectors(this.a,this.b),En.cross(Xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return An.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return An.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,o,r){return An.getInterpolation(t,this.a,this.b,this.c,e,i,o,r)}containsPoint(t){return An.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return An.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const i=this.a,o=this.b,r=this.c;let s,a;_o.subVectors(o,i),vo.subVectors(r,i),Va.subVectors(t,i);const c=_o.dot(Va),l=vo.dot(Va);if(c<=0&&l<=0)return e.copy(i);Wa.subVectors(t,o);const d=_o.dot(Wa),h=vo.dot(Wa);if(d>=0&&h<=d)return e.copy(o);const u=c*h-d*l;if(u<=0&&c>=0&&d<=0)return s=c/(c-d),e.copy(i).addScaledVector(_o,s);Xa.subVectors(t,r);const p=_o.dot(Xa),f=vo.dot(Xa);if(f>=0&&p<=f)return e.copy(r);const _=p*l-c*f;if(_<=0&&l>=0&&f<=0)return a=l/(l-f),e.copy(i).addScaledVector(vo,a);const g=d*f-p*h;if(g<=0&&h-d>=0&&p-f>=0)return _h.subVectors(r,o),a=(h-d)/(h-d+(p-f)),e.copy(o).addScaledVector(_h,a);const m=1/(g+_+u);return s=_*m,a=u*m,e.copy(i).addScaledVector(_o,s).addScaledVector(vo,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const np={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ci={h:0,s:0,l:0},ts={h:0,s:0,l:0};function Ya(n,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?n+(t-n)*6*e:e<1/2?t:e<2/3?n+(t-n)*6*(2/3-e):n}class Rt{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){const o=t;o&&o.isColor?this.copy(o):typeof o=="number"?this.setHex(o):typeof o=="string"&&this.setStyle(o)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=un){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,i,o=oe.workingColorSpace){return this.r=t,this.g=e,this.b=i,oe.toWorkingColorSpace(this,o),this}setHSL(t,e,i,o=oe.workingColorSpace){if(t=Z_(t,1),e=Ke(e,0,1),i=Ke(i,0,1),e===0)this.r=this.g=this.b=i;else{const r=i<=.5?i*(1+e):i+e-i*e,s=2*i-r;this.r=Ya(s,r,t+1/3),this.g=Ya(s,r,t),this.b=Ya(s,r,t-1/3)}return oe.toWorkingColorSpace(this,o),this}setStyle(t,e=un){function i(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let o;if(o=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const s=o[1],a=o[2];switch(s){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(o=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=o[1],s=r.length;if(s===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(s===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=un){const i=np[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ei(t.r),this.g=ei(t.g),this.b=ei(t.b),this}copyLinearToSRGB(t){return this.r=Uo(t.r),this.g=Uo(t.g),this.b=Uo(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=un){return oe.fromWorkingColorSpace(Ge.copy(this),t),Math.round(Ke(Ge.r*255,0,255))*65536+Math.round(Ke(Ge.g*255,0,255))*256+Math.round(Ke(Ge.b*255,0,255))}getHexString(t=un){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(Ge.copy(this),e);const i=Ge.r,o=Ge.g,r=Ge.b,s=Math.max(i,o,r),a=Math.min(i,o,r);let c,l;const d=(a+s)/2;if(a===s)c=0,l=0;else{const h=s-a;switch(l=d<=.5?h/(s+a):h/(2-s-a),s){case i:c=(o-r)/h+(o<r?6:0);break;case o:c=(r-i)/h+2;break;case r:c=(i-o)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=d,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(Ge.copy(this),e),t.r=Ge.r,t.g=Ge.g,t.b=Ge.b,t}getStyle(t=un){oe.fromWorkingColorSpace(Ge.copy(this),t);const e=Ge.r,i=Ge.g,o=Ge.b;return t!==un?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${o.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(o*255)})`}offsetHSL(t,e,i){return this.getHSL(ci),this.setHSL(ci.h+t,ci.s+e,ci.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(ci),t.getHSL(ts);const i=La(ci.h,ts.h,e),o=La(ci.s,ts.s,e),r=La(ci.l,ts.l,e);return this.setHSL(i,o,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,i=this.g,o=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*o,this.g=r[1]*e+r[4]*i+r[7]*o,this.b=r[2]*e+r[5]*i+r[8]*o,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ge=new Rt;Rt.NAMES=np;let mv=0;class ni extends oo{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mv++}),this.uuid=Ir(),this.name="",this.blending=Io,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Dl,this.blendDst=Ll,this.blendEquation=Xi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Rt(0,0,0),this.blendAlpha=0,this.depthFunc=Bo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=th,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=lo,this.stencilZFail=lo,this.stencilZPass=lo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const o=this[e];if(o===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}o&&o.isColor?o.set(i):o&&o.isVector3&&i&&i.isVector3?o.copy(i):this[e]=i}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const i={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Io&&(i.blending=this.blending),this.side!==Pi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Dl&&(i.blendSrc=this.blendSrc),this.blendDst!==Ll&&(i.blendDst=this.blendDst),this.blendEquation!==Xi&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==Bo&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==th&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==lo&&(i.stencilFail=this.stencilFail),this.stencilZFail!==lo&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==lo&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function o(r){const s=[];for(const a in r){const c=r[a];delete c.metadata,s.push(c)}return s}if(e){const r=o(t.textures),s=o(t.images);r.length>0&&(i.textures=r),s.length>0&&(i.images=s)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let i=null;if(e!==null){const o=e.length;i=new Array(o);for(let r=0;r!==o;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class on extends ni{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.combine=Jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const Pe=new X,es=new jt;class xe{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=eh,this.updateRanges=[],this.gpuType=Nn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let o=0,r=this.itemSize;o<r;o++)this.array[t+o]=e.array[i+o];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)es.fromBufferAttribute(this,e),es.applyMatrix3(t),this.setXY(e,es.x,es.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix3(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyMatrix4(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.applyNormalMatrix(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Pe.fromBufferAttribute(this,e),Pe.transformDirection(t),this.setXYZ(e,Pe.x,Pe.y,Pe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=er(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=en(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=er(e,this.array)),e}setX(t,e){return this.normalized&&(e=en(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=er(e,this.array)),e}setY(t,e){return this.normalized&&(e=en(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=er(e,this.array)),e}setZ(t,e){return this.normalized&&(e=en(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=er(e,this.array)),e}setW(t,e){return this.normalized&&(e=en(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=en(e,this.array),i=en(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,o){return t*=this.itemSize,this.normalized&&(e=en(e,this.array),i=en(i,this.array),o=en(o,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=o,this}setXYZW(t,e,i,o,r){return t*=this.itemSize,this.normalized&&(e=en(e,this.array),i=en(i,this.array),o=en(o,this.array),r=en(r,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=o,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==eh&&(t.usage=this.usage),t}}class ip extends xe{constructor(t,e,i){super(new Uint16Array(t),e,i)}}class op extends xe{constructor(t,e,i){super(new Uint32Array(t),e,i)}}class Ae extends xe{constructor(t,e,i){super(new Float32Array(t),e,i)}}let gv=0;const pn=new fe,Ka=new Re,xo=new X,cn=new ro,rr=new ro,Oe=new X;class ye extends oo{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:gv++}),this.uuid=Ir(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Qf(t)?op:ip)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const i=this.attributes.normal;if(i!==void 0){const r=new Zt().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}const o=this.attributes.tangent;return o!==void 0&&(o.transformDirection(t),o.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return pn.makeRotationFromQuaternion(t),this.applyMatrix4(pn),this}rotateX(t){return pn.makeRotationX(t),this.applyMatrix4(pn),this}rotateY(t){return pn.makeRotationY(t),this.applyMatrix4(pn),this}rotateZ(t){return pn.makeRotationZ(t),this.applyMatrix4(pn),this}translate(t,e,i){return pn.makeTranslation(t,e,i),this.applyMatrix4(pn),this}scale(t,e,i){return pn.makeScale(t,e,i),this.applyMatrix4(pn),this}lookAt(t){return Ka.lookAt(t),Ka.updateMatrix(),this.applyMatrix4(Ka.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(xo).negate(),this.translate(xo.x,xo.y,xo.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const i=[];for(let o=0,r=t.length;o<r;o++){const s=t[o];i.push(s.x,s.y,s.z||0)}this.setAttribute("position",new Ae(i,3))}else{for(let i=0,o=e.count;i<o;i++){const r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ro);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new X(-1/0,-1/0,-1/0),new X(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,o=e.length;i<o;i++){const r=e[i];cn.setFromBufferAttribute(r),this.morphTargetsRelative?(Oe.addVectors(this.boundingBox.min,cn.min),this.boundingBox.expandByPoint(Oe),Oe.addVectors(this.boundingBox.max,cn.max),this.boundingBox.expandByPoint(Oe)):(this.boundingBox.expandByPoint(cn.min),this.boundingBox.expandByPoint(cn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new so);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new X,1/0);return}if(t){const i=this.boundingSphere.center;if(cn.setFromBufferAttribute(t),e)for(let r=0,s=e.length;r<s;r++){const a=e[r];rr.setFromBufferAttribute(a),this.morphTargetsRelative?(Oe.addVectors(cn.min,rr.min),cn.expandByPoint(Oe),Oe.addVectors(cn.max,rr.max),cn.expandByPoint(Oe)):(cn.expandByPoint(rr.min),cn.expandByPoint(rr.max))}cn.getCenter(i);let o=0;for(let r=0,s=t.count;r<s;r++)Oe.fromBufferAttribute(t,r),o=Math.max(o,i.distanceToSquared(Oe));if(e)for(let r=0,s=e.length;r<s;r++){const a=e[r],c=this.morphTargetsRelative;for(let l=0,d=a.count;l<d;l++)Oe.fromBufferAttribute(a,l),c&&(xo.fromBufferAttribute(t,l),Oe.add(xo)),o=Math.max(o,i.distanceToSquared(Oe))}this.boundingSphere.radius=Math.sqrt(o),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const i=e.position,o=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xe(new Float32Array(4*i.count),4));const s=this.getAttribute("tangent"),a=[],c=[];for(let C=0;C<i.count;C++)a[C]=new X,c[C]=new X;const l=new X,d=new X,h=new X,u=new jt,p=new jt,f=new jt,_=new X,g=new X;function m(C,y,M){l.fromBufferAttribute(i,C),d.fromBufferAttribute(i,y),h.fromBufferAttribute(i,M),u.fromBufferAttribute(r,C),p.fromBufferAttribute(r,y),f.fromBufferAttribute(r,M),d.sub(l),h.sub(l),p.sub(u),f.sub(u);const S=1/(p.x*f.y-f.x*p.y);isFinite(S)&&(_.copy(d).multiplyScalar(f.y).addScaledVector(h,-p.y).multiplyScalar(S),g.copy(h).multiplyScalar(p.x).addScaledVector(d,-f.x).multiplyScalar(S),a[C].add(_),a[y].add(_),a[M].add(_),c[C].add(g),c[y].add(g),c[M].add(g))}let x=this.groups;x.length===0&&(x=[{start:0,count:t.count}]);for(let C=0,y=x.length;C<y;++C){const M=x[C],S=M.start,P=M.count;for(let I=S,N=S+P;I<N;I+=3)m(t.getX(I+0),t.getX(I+1),t.getX(I+2))}const b=new X,v=new X,w=new X,E=new X;function T(C){w.fromBufferAttribute(o,C),E.copy(w);const y=a[C];b.copy(y),b.sub(w.multiplyScalar(w.dot(y))).normalize(),v.crossVectors(E,y);const S=v.dot(c[C])<0?-1:1;s.setXYZW(C,b.x,b.y,b.z,S)}for(let C=0,y=x.length;C<y;++C){const M=x[C],S=M.start,P=M.count;for(let I=S,N=S+P;I<N;I+=3)T(t.getX(I+0)),T(t.getX(I+1)),T(t.getX(I+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new xe(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);const o=new X,r=new X,s=new X,a=new X,c=new X,l=new X,d=new X,h=new X;if(t)for(let u=0,p=t.count;u<p;u+=3){const f=t.getX(u+0),_=t.getX(u+1),g=t.getX(u+2);o.fromBufferAttribute(e,f),r.fromBufferAttribute(e,_),s.fromBufferAttribute(e,g),d.subVectors(s,r),h.subVectors(o,r),d.cross(h),a.fromBufferAttribute(i,f),c.fromBufferAttribute(i,_),l.fromBufferAttribute(i,g),a.add(d),c.add(d),l.add(d),i.setXYZ(f,a.x,a.y,a.z),i.setXYZ(_,c.x,c.y,c.z),i.setXYZ(g,l.x,l.y,l.z)}else for(let u=0,p=e.count;u<p;u+=3)o.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),s.fromBufferAttribute(e,u+2),d.subVectors(s,r),h.subVectors(o,r),d.cross(h),i.setXYZ(u+0,d.x,d.y,d.z),i.setXYZ(u+1,d.x,d.y,d.z),i.setXYZ(u+2,d.x,d.y,d.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Oe.fromBufferAttribute(t,e),Oe.normalize(),t.setXYZ(e,Oe.x,Oe.y,Oe.z)}toNonIndexed(){function t(a,c){const l=a.array,d=a.itemSize,h=a.normalized,u=new l.constructor(c.length*d);let p=0,f=0;for(let _=0,g=c.length;_<g;_++){a.isInterleavedBufferAttribute?p=c[_]*a.data.stride+a.offset:p=c[_]*d;for(let m=0;m<d;m++)u[f++]=l[p++]}return new xe(u,d,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new ye,i=this.index.array,o=this.attributes;for(const a in o){const c=o[a],l=t(c,i);e.setAttribute(a,l)}const r=this.morphAttributes;for(const a in r){const c=[],l=r[a];for(let d=0,h=l.length;d<h;d++){const u=l[d],p=t(u,i);c.push(p)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;const s=this.groups;for(let a=0,c=s.length;a<c;a++){const l=s[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const i=this.attributes;for(const c in i){const l=i[c];t.data.attributes[c]=l.toJSON(t.data)}const o={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],d=[];for(let h=0,u=l.length;h<u;h++){const p=l[h];d.push(p.toJSON(t.data))}d.length>0&&(o[c]=d,r=!0)}r&&(t.data.morphAttributes=o,t.data.morphTargetsRelative=this.morphTargetsRelative);const s=this.groups;s.length>0&&(t.data.groups=JSON.parse(JSON.stringify(s)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const i=t.index;i!==null&&this.setIndex(i.clone(e));const o=t.attributes;for(const l in o){const d=o[l];this.setAttribute(l,d.clone(e))}const r=t.morphAttributes;for(const l in r){const d=[],h=r[l];for(let u=0,p=h.length;u<p;u++)d.push(h[u].clone(e));this.morphAttributes[l]=d}this.morphTargetsRelative=t.morphTargetsRelative;const s=t.groups;for(let l=0,d=s.length;l<d;l++){const h=s[l];this.addGroup(h.start,h.count,h.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const vh=new fe,Fi=new Nr,ns=new so,xh=new X,is=new X,os=new X,rs=new X,Za=new X,ss=new X,Mh=new X,as=new X;class Me extends Re{constructor(t=new ye,e=new on){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const o=e[i[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=o.length;r<s;r++){const a=o[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const i=this.geometry,o=i.attributes.position,r=i.morphAttributes.position,s=i.morphTargetsRelative;e.fromBufferAttribute(o,t);const a=this.morphTargetInfluences;if(r&&a){ss.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const d=a[c],h=r[c];d!==0&&(Za.fromBufferAttribute(h,t),s?ss.addScaledVector(Za,d):ss.addScaledVector(Za.sub(e),d))}e.add(ss)}return e}raycast(t,e){const i=this.geometry,o=this.material,r=this.matrixWorld;o!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ns.copy(i.boundingSphere),ns.applyMatrix4(r),Fi.copy(t.ray).recast(t.near),!(ns.containsPoint(Fi.origin)===!1&&(Fi.intersectSphere(ns,xh)===null||Fi.origin.distanceToSquared(xh)>(t.far-t.near)**2))&&(vh.copy(r).invert(),Fi.copy(t.ray).applyMatrix4(vh),!(i.boundingBox!==null&&Fi.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,Fi)))}_computeIntersections(t,e,i){let o;const r=this.geometry,s=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,d=r.attributes.uv1,h=r.attributes.normal,u=r.groups,p=r.drawRange;if(a!==null)if(Array.isArray(s))for(let f=0,_=u.length;f<_;f++){const g=u[f],m=s[g.materialIndex],x=Math.max(g.start,p.start),b=Math.min(a.count,Math.min(g.start+g.count,p.start+p.count));for(let v=x,w=b;v<w;v+=3){const E=a.getX(v),T=a.getX(v+1),C=a.getX(v+2);o=ls(this,m,t,i,l,d,h,E,T,C),o&&(o.faceIndex=Math.floor(v/3),o.face.materialIndex=g.materialIndex,e.push(o))}}else{const f=Math.max(0,p.start),_=Math.min(a.count,p.start+p.count);for(let g=f,m=_;g<m;g+=3){const x=a.getX(g),b=a.getX(g+1),v=a.getX(g+2);o=ls(this,s,t,i,l,d,h,x,b,v),o&&(o.faceIndex=Math.floor(g/3),e.push(o))}}else if(c!==void 0)if(Array.isArray(s))for(let f=0,_=u.length;f<_;f++){const g=u[f],m=s[g.materialIndex],x=Math.max(g.start,p.start),b=Math.min(c.count,Math.min(g.start+g.count,p.start+p.count));for(let v=x,w=b;v<w;v+=3){const E=v,T=v+1,C=v+2;o=ls(this,m,t,i,l,d,h,E,T,C),o&&(o.faceIndex=Math.floor(v/3),o.face.materialIndex=g.materialIndex,e.push(o))}}else{const f=Math.max(0,p.start),_=Math.min(c.count,p.start+p.count);for(let g=f,m=_;g<m;g+=3){const x=g,b=g+1,v=g+2;o=ls(this,s,t,i,l,d,h,x,b,v),o&&(o.faceIndex=Math.floor(g/3),e.push(o))}}}}function _v(n,t,e,i,o,r,s,a){let c;if(t.side===Ze?c=i.intersectTriangle(s,r,o,!0,a):c=i.intersectTriangle(o,r,s,t.side===Pi,a),c===null)return null;as.copy(a),as.applyMatrix4(n.matrixWorld);const l=e.ray.origin.distanceTo(as);return l<e.near||l>e.far?null:{distance:l,point:as.clone(),object:n}}function ls(n,t,e,i,o,r,s,a,c,l){n.getVertexPosition(a,is),n.getVertexPosition(c,os),n.getVertexPosition(l,rs);const d=_v(n,t,e,i,is,os,rs,Mh);if(d){const h=new X;An.getBarycoord(Mh,is,os,rs,h),o&&(d.uv=An.getInterpolatedAttribute(o,a,c,l,h,new jt)),r&&(d.uv1=An.getInterpolatedAttribute(r,a,c,l,h,new jt)),s&&(d.normal=An.getInterpolatedAttribute(s,a,c,l,h,new X),d.normal.dot(i.direction)>0&&d.normal.multiplyScalar(-1));const u={a,b:c,c:l,normal:new X,materialIndex:0};An.getNormal(is,os,rs,u.normal),d.face=u,d.barycoord=h}return d}class We extends ye{constructor(t=1,e=1,i=1,o=1,r=1,s=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:o,heightSegments:r,depthSegments:s};const a=this;o=Math.floor(o),r=Math.floor(r),s=Math.floor(s);const c=[],l=[],d=[],h=[];let u=0,p=0;f("z","y","x",-1,-1,i,e,t,s,r,0),f("z","y","x",1,-1,i,e,-t,s,r,1),f("x","z","y",1,1,t,i,e,o,s,2),f("x","z","y",1,-1,t,i,-e,o,s,3),f("x","y","z",1,-1,t,e,i,o,r,4),f("x","y","z",-1,-1,t,e,-i,o,r,5),this.setIndex(c),this.setAttribute("position",new Ae(l,3)),this.setAttribute("normal",new Ae(d,3)),this.setAttribute("uv",new Ae(h,2));function f(_,g,m,x,b,v,w,E,T,C,y){const M=v/T,S=w/C,P=v/2,I=w/2,N=E/2,U=T+1,O=C+1;let z=0,B=0;const Q=new X;for(let J=0;J<O;J++){const ct=J*S-I;for(let at=0;at<U;at++){const ht=at*M-P;Q[_]=ht*x,Q[g]=ct*b,Q[m]=N,l.push(Q.x,Q.y,Q.z),Q[_]=0,Q[g]=0,Q[m]=E>0?1:-1,d.push(Q.x,Q.y,Q.z),h.push(at/T),h.push(1-J/C),z+=1}}for(let J=0;J<C;J++)for(let ct=0;ct<T;ct++){const at=u+ct+U*J,ht=u+ct+U*(J+1),k=u+(ct+1)+U*(J+1),V=u+(ct+1)+U*J;c.push(at,ht,V),c.push(ht,k,V),B+=6}a.addGroup(p,B,y),p+=B,u+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new We(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Wo(n){const t={};for(const e in n){t[e]={};for(const i in n[e]){const o=n[e][i];o&&(o.isColor||o.isMatrix3||o.isMatrix4||o.isVector2||o.isVector3||o.isVector4||o.isTexture||o.isQuaternion)?o.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=o.clone():Array.isArray(o)?t[e][i]=o.slice():t[e][i]=o}}return t}function $e(n){const t={};for(let e=0;e<n.length;e++){const i=Wo(n[e]);for(const o in i)t[o]=i[o]}return t}function vv(n){const t=[];for(let e=0;e<n.length;e++)t.push(n[e].clone());return t}function rp(n){const t=n.getRenderTarget();return t===null?n.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}const xv={clone:Wo,merge:$e};var Mv=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yv=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class On extends ni{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Mv,this.fragmentShader=yv,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Wo(t.uniforms),this.uniformsGroups=vv(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const o in this.uniforms){const s=this.uniforms[o].value;s&&s.isTexture?e.uniforms[o]={type:"t",value:s.toJSON(t).uuid}:s&&s.isColor?e.uniforms[o]={type:"c",value:s.getHex()}:s&&s.isVector2?e.uniforms[o]={type:"v2",value:s.toArray()}:s&&s.isVector3?e.uniforms[o]={type:"v3",value:s.toArray()}:s&&s.isVector4?e.uniforms[o]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?e.uniforms[o]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?e.uniforms[o]={type:"m4",value:s.toArray()}:e.uniforms[o]={value:s}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const i={};for(const o in this.extensions)this.extensions[o]===!0&&(i[o]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}}class sp extends Re{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new fe,this.projectionMatrix=new fe,this.projectionMatrixInverse=new fe,this.coordinateSystem=Jn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const ui=new X,yh=new jt,bh=new jt;class vn extends sp{constructor(t=50,e=1,i=.1,o=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=o,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=gc*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Bs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return gc*2*Math.atan(Math.tan(Bs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){ui.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ui.x,ui.y).multiplyScalar(-t/ui.z),ui.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(ui.x,ui.y).multiplyScalar(-t/ui.z)}getViewSize(t,e){return this.getViewBounds(t,yh,bh),e.subVectors(bh,yh)}setViewOffset(t,e,i,o,r,s){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=o,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Bs*.5*this.fov)/this.zoom,i=2*e,o=this.aspect*i,r=-.5*o;const s=this.view;if(this.view!==null&&this.view.enabled){const c=s.fullWidth,l=s.fullHeight;r+=s.offsetX*o/c,e-=s.offsetY*i/l,o*=s.width/c,i*=s.height/l}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+o,e,e-i,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Mo=-90,yo=1;class bv extends Re{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;const o=new vn(Mo,yo,t,e);o.layers=this.layers,this.add(o);const r=new vn(Mo,yo,t,e);r.layers=this.layers,this.add(r);const s=new vn(Mo,yo,t,e);s.layers=this.layers,this.add(s);const a=new vn(Mo,yo,t,e);a.layers=this.layers,this.add(a);const c=new vn(Mo,yo,t,e);c.layers=this.layers,this.add(c);const l=new vn(Mo,yo,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[i,o,r,s,a,c]=e;for(const l of e)this.remove(l);if(t===Jn)i.up.set(0,1,0),i.lookAt(1,0,0),o.up.set(0,1,0),o.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),s.up.set(0,0,1),s.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Js)i.up.set(0,-1,0),i.lookAt(-1,0,0),o.up.set(0,-1,0),o.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),s.up.set(0,0,-1),s.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:i,activeMipmapLevel:o}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,s,a,c,l,d]=this.children,h=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),f=t.xr.enabled;t.xr.enabled=!1;const _=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,o),t.render(e,r),t.setRenderTarget(i,1,o),t.render(e,s),t.setRenderTarget(i,2,o),t.render(e,a),t.setRenderTarget(i,3,o),t.render(e,c),t.setRenderTarget(i,4,o),t.render(e,l),i.texture.generateMipmaps=_,t.setRenderTarget(i,5,o),t.render(e,d),t.setRenderTarget(h,u,p),t.xr.enabled=f,i.texture.needsPMREMUpdate=!0}}class ap extends Je{constructor(t,e,i,o,r,s,a,c,l,d){t=t!==void 0?t:[],e=e!==void 0?e:zo,super(t,e,i,o,r,s,a,c,l,d),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Sv extends eo{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const i={width:t,height:t,depth:1},o=[i,i,i,i,i,i];this.texture=new ap(o,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:xn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},o=new We(5,5,5),r=new On({name:"CubemapFromEquirect",uniforms:Wo(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ze,blending:Ei});r.uniforms.tEquirect.value=e;const s=new Me(o,r),a=e.minFilter;return e.minFilter===$i&&(e.minFilter=xn),new bv(1,10,this).update(t,s),e.minFilter=a,s.geometry.dispose(),s.material.dispose(),this}clear(t,e,i,o){const r=t.getRenderTarget();for(let s=0;s<6;s++)t.setRenderTarget(this,s),t.clear(e,i,o);t.setRenderTarget(r)}}const Ja=new X,wv=new X,Ev=new Zt;class _i{constructor(t=new X(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,o){return this.normal.set(t,e,i),this.constant=o,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){const o=Ja.subVectors(i,e).cross(wv.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(o,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const i=t.delta(Ja),o=this.normal.dot(i);if(o===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/o;return r<0||r>1?null:e.copy(t.start).addScaledVector(i,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const i=e||Ev.getNormalMatrix(t),o=this.coplanarPoint(Ja).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-o.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Oi=new so,cs=new X;class lu{constructor(t=new _i,e=new _i,i=new _i,o=new _i,r=new _i,s=new _i){this.planes=[t,e,i,o,r,s]}set(t,e,i,o,r,s){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(o),a[4].copy(r),a[5].copy(s),this}copy(t){const e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Jn){const i=this.planes,o=t.elements,r=o[0],s=o[1],a=o[2],c=o[3],l=o[4],d=o[5],h=o[6],u=o[7],p=o[8],f=o[9],_=o[10],g=o[11],m=o[12],x=o[13],b=o[14],v=o[15];if(i[0].setComponents(c-r,u-l,g-p,v-m).normalize(),i[1].setComponents(c+r,u+l,g+p,v+m).normalize(),i[2].setComponents(c+s,u+d,g+f,v+x).normalize(),i[3].setComponents(c-s,u-d,g-f,v-x).normalize(),i[4].setComponents(c-a,u-h,g-_,v-b).normalize(),e===Jn)i[5].setComponents(c+a,u+h,g+_,v+b).normalize();else if(e===Js)i[5].setComponents(a,h,_,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Oi.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Oi.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Oi)}intersectsSprite(t){return Oi.center.set(0,0,0),Oi.radius=.7071067811865476,Oi.applyMatrix4(t.matrixWorld),this.intersectsSphere(Oi)}intersectsSphere(t){const e=this.planes,i=t.center,o=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<o)return!1;return!0}intersectsBox(t){const e=this.planes;for(let i=0;i<6;i++){const o=e[i];if(cs.x=o.normal.x>0?t.max.x:t.min.x,cs.y=o.normal.y>0?t.max.y:t.min.y,cs.z=o.normal.z>0?t.max.z:t.min.z,o.distanceToPoint(cs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function lp(){let n=null,t=!1,e=null,i=null;function o(r,s){e(r,s),i=n.requestAnimationFrame(o)}return{start:function(){t!==!0&&e!==null&&(i=n.requestAnimationFrame(o),t=!0)},stop:function(){n.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){n=r}}}function Av(n){const t=new WeakMap;function e(a,c){const l=a.array,d=a.usage,h=l.byteLength,u=n.createBuffer();n.bindBuffer(c,u),n.bufferData(c,l,d),a.onUploadCallback();let p;if(l instanceof Float32Array)p=n.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?p=n.HALF_FLOAT:p=n.UNSIGNED_SHORT;else if(l instanceof Int16Array)p=n.SHORT;else if(l instanceof Uint32Array)p=n.UNSIGNED_INT;else if(l instanceof Int32Array)p=n.INT;else if(l instanceof Int8Array)p=n.BYTE;else if(l instanceof Uint8Array)p=n.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)p=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:p,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function i(a,c,l){const d=c.array,h=c.updateRanges;if(n.bindBuffer(l,a),h.length===0)n.bufferSubData(l,0,d);else{h.sort((p,f)=>p.start-f.start);let u=0;for(let p=1;p<h.length;p++){const f=h[u],_=h[p];_.start<=f.start+f.count+1?f.count=Math.max(f.count,_.start+_.count-f.start):(++u,h[u]=_)}h.length=u+1;for(let p=0,f=h.length;p<f;p++){const _=h[p];n.bufferSubData(l,_.start*d.BYTES_PER_ELEMENT,d,_.start,_.count)}c.clearUpdateRanges()}c.onUploadCallback()}function o(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);const c=t.get(a);c&&(n.deleteBuffer(c.buffer),t.delete(a))}function s(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){const d=t.get(a);(!d||d.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}const l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(l.buffer,a,c),l.version=a.version}}return{get:o,remove:r,update:s}}class ga extends ye{constructor(t=1,e=1,i=1,o=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:o};const r=t/2,s=e/2,a=Math.floor(i),c=Math.floor(o),l=a+1,d=c+1,h=t/a,u=e/c,p=[],f=[],_=[],g=[];for(let m=0;m<d;m++){const x=m*u-s;for(let b=0;b<l;b++){const v=b*h-r;f.push(v,-x,0),_.push(0,0,1),g.push(b/a),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let x=0;x<a;x++){const b=x+l*m,v=x+l*(m+1),w=x+1+l*(m+1),E=x+1+l*m;p.push(b,v,E),p.push(v,w,E)}this.setIndex(p),this.setAttribute("position",new Ae(f,3)),this.setAttribute("normal",new Ae(_,3)),this.setAttribute("uv",new Ae(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new ga(t.width,t.height,t.widthSegments,t.heightSegments)}}var Tv=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Cv=`#ifdef USE_ALPHAHASH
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
#endif`,Rv=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Pv=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Dv=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Lv=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Iv=`#ifdef USE_AOMAP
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
#endif`,Nv=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Uv=`#ifdef USE_BATCHING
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
#endif`,Fv=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ov=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,kv=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Bv=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,zv=`#ifdef USE_IRIDESCENCE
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
#endif`,Hv=`#ifdef USE_BUMPMAP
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
#endif`,Gv=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Vv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Wv=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Xv=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,jv=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,qv=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,$v=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yv=`#if defined( USE_COLOR_ALPHA )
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
#endif`,Kv=`#define PI 3.141592653589793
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
} // validated`,Zv=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Jv=`vec3 transformedNormal = objectNormal;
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
#endif`,Qv=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,tx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ex=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,nx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ix="gl_FragColor = linearToOutputTexel( gl_FragColor );",ox=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,rx=`#ifdef USE_ENVMAP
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
#endif`,sx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ax=`#ifdef USE_ENVMAP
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
#endif`,lx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,cx=`#ifdef USE_ENVMAP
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
#endif`,ux=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,dx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,px=`#ifdef USE_GRADIENTMAP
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
}`,mx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,gx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_x=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,vx=`uniform bool receiveShadow;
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
#endif`,xx=`#ifdef USE_ENVMAP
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
#endif`,Mx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,bx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wx=`PhysicalMaterial material;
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
#endif`,Ex=`struct PhysicalMaterial {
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
}`,Ax=`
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
#endif`,Tx=`#if defined( RE_IndirectDiffuse )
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
#endif`,Cx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Rx=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Px=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Dx=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Lx=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ix=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Nx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ux=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Fx=`#if defined( USE_POINTS_UV )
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
#endif`,Ox=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,kx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Bx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,zx=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Hx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gx=`#ifdef USE_MORPHTARGETS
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
#endif`,Vx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Xx=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,jx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,qx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$x=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yx=`#ifdef USE_NORMALMAP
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
#endif`,Kx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Jx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Qx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tM=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,eM=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,nM=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,iM=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,oM=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,rM=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,sM=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,aM=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,lM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,cM=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,uM=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,hM=`float getShadowMask() {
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
}`,dM=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,fM=`#ifdef USE_SKINNING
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
#endif`,pM=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,mM=`#ifdef USE_SKINNING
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
#endif`,gM=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,_M=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,vM=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,xM=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,MM=`#ifdef USE_TRANSMISSION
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
#endif`,yM=`#ifdef USE_TRANSMISSION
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
#endif`,bM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,SM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wM=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,EM=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const AM=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,TM=`uniform sampler2D t2D;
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
}`,CM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,RM=`#ifdef ENVMAP_TYPE_CUBE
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
}`,PM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,DM=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,LM=`#include <common>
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
}`,IM=`#if DEPTH_PACKING == 3200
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
}`,NM=`#define DISTANCE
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
}`,UM=`#define DISTANCE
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
}`,FM=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,OM=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kM=`uniform float scale;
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
}`,BM=`uniform vec3 diffuse;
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
}`,zM=`#include <common>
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
}`,HM=`uniform vec3 diffuse;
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
}`,GM=`#define LAMBERT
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
}`,VM=`#define LAMBERT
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
}`,WM=`#define MATCAP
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
}`,XM=`#define MATCAP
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
}`,jM=`#define NORMAL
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
}`,qM=`#define NORMAL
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
}`,$M=`#define PHONG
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
}`,YM=`#define PHONG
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
}`,KM=`#define STANDARD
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
}`,ZM=`#define STANDARD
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
}`,JM=`#define TOON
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
}`,QM=`#define TOON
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
}`,ty=`uniform float size;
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
}`,ey=`uniform vec3 diffuse;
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
}`,ny=`#include <common>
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
}`,iy=`uniform vec3 color;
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
}`,oy=`uniform float rotation;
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
}`,ry=`uniform vec3 diffuse;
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
}`,Jt={alphahash_fragment:Tv,alphahash_pars_fragment:Cv,alphamap_fragment:Rv,alphamap_pars_fragment:Pv,alphatest_fragment:Dv,alphatest_pars_fragment:Lv,aomap_fragment:Iv,aomap_pars_fragment:Nv,batching_pars_vertex:Uv,batching_vertex:Fv,begin_vertex:Ov,beginnormal_vertex:kv,bsdfs:Bv,iridescence_fragment:zv,bumpmap_pars_fragment:Hv,clipping_planes_fragment:Gv,clipping_planes_pars_fragment:Vv,clipping_planes_pars_vertex:Wv,clipping_planes_vertex:Xv,color_fragment:jv,color_pars_fragment:qv,color_pars_vertex:$v,color_vertex:Yv,common:Kv,cube_uv_reflection_fragment:Zv,defaultnormal_vertex:Jv,displacementmap_pars_vertex:Qv,displacementmap_vertex:tx,emissivemap_fragment:ex,emissivemap_pars_fragment:nx,colorspace_fragment:ix,colorspace_pars_fragment:ox,envmap_fragment:rx,envmap_common_pars_fragment:sx,envmap_pars_fragment:ax,envmap_pars_vertex:lx,envmap_physical_pars_fragment:xx,envmap_vertex:cx,fog_vertex:ux,fog_pars_vertex:hx,fog_fragment:dx,fog_pars_fragment:fx,gradientmap_pars_fragment:px,lightmap_pars_fragment:mx,lights_lambert_fragment:gx,lights_lambert_pars_fragment:_x,lights_pars_begin:vx,lights_toon_fragment:Mx,lights_toon_pars_fragment:yx,lights_phong_fragment:bx,lights_phong_pars_fragment:Sx,lights_physical_fragment:wx,lights_physical_pars_fragment:Ex,lights_fragment_begin:Ax,lights_fragment_maps:Tx,lights_fragment_end:Cx,logdepthbuf_fragment:Rx,logdepthbuf_pars_fragment:Px,logdepthbuf_pars_vertex:Dx,logdepthbuf_vertex:Lx,map_fragment:Ix,map_pars_fragment:Nx,map_particle_fragment:Ux,map_particle_pars_fragment:Fx,metalnessmap_fragment:Ox,metalnessmap_pars_fragment:kx,morphinstance_vertex:Bx,morphcolor_vertex:zx,morphnormal_vertex:Hx,morphtarget_pars_vertex:Gx,morphtarget_vertex:Vx,normal_fragment_begin:Wx,normal_fragment_maps:Xx,normal_pars_fragment:jx,normal_pars_vertex:qx,normal_vertex:$x,normalmap_pars_fragment:Yx,clearcoat_normal_fragment_begin:Kx,clearcoat_normal_fragment_maps:Zx,clearcoat_pars_fragment:Jx,iridescence_pars_fragment:Qx,opaque_fragment:tM,packing:eM,premultiplied_alpha_fragment:nM,project_vertex:iM,dithering_fragment:oM,dithering_pars_fragment:rM,roughnessmap_fragment:sM,roughnessmap_pars_fragment:aM,shadowmap_pars_fragment:lM,shadowmap_pars_vertex:cM,shadowmap_vertex:uM,shadowmask_pars_fragment:hM,skinbase_vertex:dM,skinning_pars_vertex:fM,skinning_vertex:pM,skinnormal_vertex:mM,specularmap_fragment:gM,specularmap_pars_fragment:_M,tonemapping_fragment:vM,tonemapping_pars_fragment:xM,transmission_fragment:MM,transmission_pars_fragment:yM,uv_pars_fragment:bM,uv_pars_vertex:SM,uv_vertex:wM,worldpos_vertex:EM,background_vert:AM,background_frag:TM,backgroundCube_vert:CM,backgroundCube_frag:RM,cube_vert:PM,cube_frag:DM,depth_vert:LM,depth_frag:IM,distanceRGBA_vert:NM,distanceRGBA_frag:UM,equirect_vert:FM,equirect_frag:OM,linedashed_vert:kM,linedashed_frag:BM,meshbasic_vert:zM,meshbasic_frag:HM,meshlambert_vert:GM,meshlambert_frag:VM,meshmatcap_vert:WM,meshmatcap_frag:XM,meshnormal_vert:jM,meshnormal_frag:qM,meshphong_vert:$M,meshphong_frag:YM,meshphysical_vert:KM,meshphysical_frag:ZM,meshtoon_vert:JM,meshtoon_frag:QM,points_vert:ty,points_frag:ey,shadow_vert:ny,shadow_frag:iy,sprite_vert:oy,sprite_frag:ry},Ct={common:{diffuse:{value:new Rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Zt}},envmap:{envMap:{value:null},envMapRotation:{value:new Zt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Zt},normalScale:{value:new jt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0},uvTransform:{value:new Zt}},sprite:{diffuse:{value:new Rt(16777215)},opacity:{value:1},center:{value:new jt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Zt},alphaMap:{value:null},alphaMapTransform:{value:new Zt},alphaTest:{value:0}}},In={basic:{uniforms:$e([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.fog]),vertexShader:Jt.meshbasic_vert,fragmentShader:Jt.meshbasic_frag},lambert:{uniforms:$e([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,Ct.lights,{emissive:{value:new Rt(0)}}]),vertexShader:Jt.meshlambert_vert,fragmentShader:Jt.meshlambert_frag},phong:{uniforms:$e([Ct.common,Ct.specularmap,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,Ct.lights,{emissive:{value:new Rt(0)},specular:{value:new Rt(1118481)},shininess:{value:30}}]),vertexShader:Jt.meshphong_vert,fragmentShader:Jt.meshphong_frag},standard:{uniforms:$e([Ct.common,Ct.envmap,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.roughnessmap,Ct.metalnessmap,Ct.fog,Ct.lights,{emissive:{value:new Rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag},toon:{uniforms:$e([Ct.common,Ct.aomap,Ct.lightmap,Ct.emissivemap,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.gradientmap,Ct.fog,Ct.lights,{emissive:{value:new Rt(0)}}]),vertexShader:Jt.meshtoon_vert,fragmentShader:Jt.meshtoon_frag},matcap:{uniforms:$e([Ct.common,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,Ct.fog,{matcap:{value:null}}]),vertexShader:Jt.meshmatcap_vert,fragmentShader:Jt.meshmatcap_frag},points:{uniforms:$e([Ct.points,Ct.fog]),vertexShader:Jt.points_vert,fragmentShader:Jt.points_frag},dashed:{uniforms:$e([Ct.common,Ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Jt.linedashed_vert,fragmentShader:Jt.linedashed_frag},depth:{uniforms:$e([Ct.common,Ct.displacementmap]),vertexShader:Jt.depth_vert,fragmentShader:Jt.depth_frag},normal:{uniforms:$e([Ct.common,Ct.bumpmap,Ct.normalmap,Ct.displacementmap,{opacity:{value:1}}]),vertexShader:Jt.meshnormal_vert,fragmentShader:Jt.meshnormal_frag},sprite:{uniforms:$e([Ct.sprite,Ct.fog]),vertexShader:Jt.sprite_vert,fragmentShader:Jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Jt.background_vert,fragmentShader:Jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Zt}},vertexShader:Jt.backgroundCube_vert,fragmentShader:Jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Jt.cube_vert,fragmentShader:Jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Jt.equirect_vert,fragmentShader:Jt.equirect_frag},distanceRGBA:{uniforms:$e([Ct.common,Ct.displacementmap,{referencePosition:{value:new X},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Jt.distanceRGBA_vert,fragmentShader:Jt.distanceRGBA_frag},shadow:{uniforms:$e([Ct.lights,Ct.fog,{color:{value:new Rt(0)},opacity:{value:1}}]),vertexShader:Jt.shadow_vert,fragmentShader:Jt.shadow_frag}};In.physical={uniforms:$e([In.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Zt},clearcoatNormalScale:{value:new jt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Zt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Zt},sheen:{value:0},sheenColor:{value:new Rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Zt},transmissionSamplerSize:{value:new jt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Zt},attenuationDistance:{value:0},attenuationColor:{value:new Rt(0)},specularColor:{value:new Rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Zt},anisotropyVector:{value:new jt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Zt}}]),vertexShader:Jt.meshphysical_vert,fragmentShader:Jt.meshphysical_frag};const us={r:0,b:0,g:0},ki=new Rn,sy=new fe;function ay(n,t,e,i,o,r,s){const a=new Rt(0);let c=r===!0?0:1,l,d,h=null,u=0,p=null;function f(x){let b=x.isScene===!0?x.background:null;return b&&b.isTexture&&(b=(x.backgroundBlurriness>0?e:t).get(b)),b}function _(x){let b=!1;const v=f(x);v===null?m(a,c):v&&v.isColor&&(m(v,1),b=!0);const w=n.xr.getEnvironmentBlendMode();w==="additive"?i.buffers.color.setClear(0,0,0,1,s):w==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,s),(n.autoClear||b)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function g(x,b){const v=f(b);v&&(v.isCubeTexture||v.mapping===pa)?(d===void 0&&(d=new Me(new We(1,1,1),new On({name:"BackgroundCubeMaterial",uniforms:Wo(In.backgroundCube.uniforms),vertexShader:In.backgroundCube.vertexShader,fragmentShader:In.backgroundCube.fragmentShader,side:Ze,depthTest:!1,depthWrite:!1,fog:!1})),d.geometry.deleteAttribute("normal"),d.geometry.deleteAttribute("uv"),d.onBeforeRender=function(w,E,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(d.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),o.update(d)),ki.copy(b.backgroundRotation),ki.x*=-1,ki.y*=-1,ki.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ki.y*=-1,ki.z*=-1),d.material.uniforms.envMap.value=v,d.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,d.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,d.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,d.material.uniforms.backgroundRotation.value.setFromMatrix4(sy.makeRotationFromEuler(ki)),d.material.toneMapped=oe.getTransfer(v.colorSpace)!==ue,(h!==v||u!==v.version||p!==n.toneMapping)&&(d.material.needsUpdate=!0,h=v,u=v.version,p=n.toneMapping),d.layers.enableAll(),x.unshift(d,d.geometry,d.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Me(new ga(2,2),new On({name:"BackgroundMaterial",uniforms:Wo(In.background.uniforms),vertexShader:In.background.vertexShader,fragmentShader:In.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),o.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=oe.getTransfer(v.colorSpace)!==ue,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||p!==n.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,p=n.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function m(x,b){x.getRGB(us,rp(n)),i.buffers.color.setClear(us.r,us.g,us.b,b,s)}return{getClearColor:function(){return a},setClearColor:function(x,b=1){a.set(x),c=b,m(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(x){c=x,m(a,c)},render:_,addToRenderList:g}}function ly(n,t){const e=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},o=u(null);let r=o,s=!1;function a(M,S,P,I,N){let U=!1;const O=h(I,P,S);r!==O&&(r=O,l(r.object)),U=p(M,I,P,N),U&&f(M,I,P,N),N!==null&&t.update(N,n.ELEMENT_ARRAY_BUFFER),(U||s)&&(s=!1,v(M,S,P,I),N!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,t.get(N).buffer))}function c(){return n.createVertexArray()}function l(M){return n.bindVertexArray(M)}function d(M){return n.deleteVertexArray(M)}function h(M,S,P){const I=P.wireframe===!0;let N=i[M.id];N===void 0&&(N={},i[M.id]=N);let U=N[S.id];U===void 0&&(U={},N[S.id]=U);let O=U[I];return O===void 0&&(O=u(c()),U[I]=O),O}function u(M){const S=[],P=[],I=[];for(let N=0;N<e;N++)S[N]=0,P[N]=0,I[N]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:P,attributeDivisors:I,object:M,attributes:{},index:null}}function p(M,S,P,I){const N=r.attributes,U=S.attributes;let O=0;const z=P.getAttributes();for(const B in z)if(z[B].location>=0){const J=N[B];let ct=U[B];if(ct===void 0&&(B==="instanceMatrix"&&M.instanceMatrix&&(ct=M.instanceMatrix),B==="instanceColor"&&M.instanceColor&&(ct=M.instanceColor)),J===void 0||J.attribute!==ct||ct&&J.data!==ct.data)return!0;O++}return r.attributesNum!==O||r.index!==I}function f(M,S,P,I){const N={},U=S.attributes;let O=0;const z=P.getAttributes();for(const B in z)if(z[B].location>=0){let J=U[B];J===void 0&&(B==="instanceMatrix"&&M.instanceMatrix&&(J=M.instanceMatrix),B==="instanceColor"&&M.instanceColor&&(J=M.instanceColor));const ct={};ct.attribute=J,J&&J.data&&(ct.data=J.data),N[B]=ct,O++}r.attributes=N,r.attributesNum=O,r.index=I}function _(){const M=r.newAttributes;for(let S=0,P=M.length;S<P;S++)M[S]=0}function g(M){m(M,0)}function m(M,S){const P=r.newAttributes,I=r.enabledAttributes,N=r.attributeDivisors;P[M]=1,I[M]===0&&(n.enableVertexAttribArray(M),I[M]=1),N[M]!==S&&(n.vertexAttribDivisor(M,S),N[M]=S)}function x(){const M=r.newAttributes,S=r.enabledAttributes;for(let P=0,I=S.length;P<I;P++)S[P]!==M[P]&&(n.disableVertexAttribArray(P),S[P]=0)}function b(M,S,P,I,N,U,O){O===!0?n.vertexAttribIPointer(M,S,P,N,U):n.vertexAttribPointer(M,S,P,I,N,U)}function v(M,S,P,I){_();const N=I.attributes,U=P.getAttributes(),O=S.defaultAttributeValues;for(const z in U){const B=U[z];if(B.location>=0){let Q=N[z];if(Q===void 0&&(z==="instanceMatrix"&&M.instanceMatrix&&(Q=M.instanceMatrix),z==="instanceColor"&&M.instanceColor&&(Q=M.instanceColor)),Q!==void 0){const J=Q.normalized,ct=Q.itemSize,at=t.get(Q);if(at===void 0)continue;const ht=at.buffer,k=at.type,V=at.bytesPerElement,$=k===n.INT||k===n.UNSIGNED_INT||Q.gpuType===Qc;if(Q.isInterleavedBufferAttribute){const q=Q.data,W=q.stride,Z=Q.offset;if(q.isInstancedInterleavedBuffer){for(let dt=0;dt<B.locationSize;dt++)m(B.location+dt,q.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let dt=0;dt<B.locationSize;dt++)g(B.location+dt);n.bindBuffer(n.ARRAY_BUFFER,ht);for(let dt=0;dt<B.locationSize;dt++)b(B.location+dt,ct/B.locationSize,k,J,W*V,(Z+ct/B.locationSize*dt)*V,$)}else{if(Q.isInstancedBufferAttribute){for(let q=0;q<B.locationSize;q++)m(B.location+q,Q.meshPerAttribute);M.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let q=0;q<B.locationSize;q++)g(B.location+q);n.bindBuffer(n.ARRAY_BUFFER,ht);for(let q=0;q<B.locationSize;q++)b(B.location+q,ct/B.locationSize,k,J,ct*V,ct/B.locationSize*q*V,$)}}else if(O!==void 0){const J=O[z];if(J!==void 0)switch(J.length){case 2:n.vertexAttrib2fv(B.location,J);break;case 3:n.vertexAttrib3fv(B.location,J);break;case 4:n.vertexAttrib4fv(B.location,J);break;default:n.vertexAttrib1fv(B.location,J)}}}}x()}function w(){C();for(const M in i){const S=i[M];for(const P in S){const I=S[P];for(const N in I)d(I[N].object),delete I[N];delete S[P]}delete i[M]}}function E(M){if(i[M.id]===void 0)return;const S=i[M.id];for(const P in S){const I=S[P];for(const N in I)d(I[N].object),delete I[N];delete S[P]}delete i[M.id]}function T(M){for(const S in i){const P=i[S];if(P[M.id]===void 0)continue;const I=P[M.id];for(const N in I)d(I[N].object),delete I[N];delete P[M.id]}}function C(){y(),s=!0,r!==o&&(r=o,l(r.object))}function y(){o.geometry=null,o.program=null,o.wireframe=!1}return{setup:a,reset:C,resetDefaultState:y,dispose:w,releaseStatesOfGeometry:E,releaseStatesOfProgram:T,initAttributes:_,enableAttribute:g,disableUnusedAttributes:x}}function cy(n,t,e){let i;function o(l){i=l}function r(l,d){n.drawArrays(i,l,d),e.update(d,i,1)}function s(l,d,h){h!==0&&(n.drawArraysInstanced(i,l,d,h),e.update(d,i,h))}function a(l,d,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,d,0,h);let p=0;for(let f=0;f<h;f++)p+=d[f];e.update(p,i,1)}function c(l,d,h,u){if(h===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let f=0;f<l.length;f++)s(l[f],d[f],u[f]);else{p.multiDrawArraysInstancedWEBGL(i,l,0,d,0,u,0,h);let f=0;for(let _=0;_<h;_++)f+=d[_]*u[_];e.update(f,i,1)}}this.setMode=o,this.render=r,this.renderInstances=s,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function uy(n,t,e,i){let o;function r(){if(o!==void 0)return o;if(t.has("EXT_texture_filter_anisotropic")===!0){const T=t.get("EXT_texture_filter_anisotropic");o=n.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else o=0;return o}function s(T){return!(T!==Mn&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){const C=T===Lr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Fn&&i.convert(T)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Nn&&!C)}function c(T){if(T==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const d=c(l);d!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",d,"instead."),l=d);const h=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),p=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),f=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_TEXTURE_SIZE),g=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),m=n.getParameter(n.MAX_VERTEX_ATTRIBS),x=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),b=n.getParameter(n.MAX_VARYING_VECTORS),v=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),w=f>0,E=n.getParameter(n.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:s,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:u,maxTextures:p,maxVertexTextures:f,maxTextureSize:_,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:v,vertexTextures:w,maxSamples:E}}function hy(n){const t=this;let e=null,i=0,o=!1,r=!1;const s=new _i,a=new Zt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,u){const p=h.length!==0||u||i!==0||o;return o=u,i=h.length,p},this.beginShadows=function(){r=!0,d(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,u){e=d(h,u,0)},this.setState=function(h,u,p){const f=h.clippingPlanes,_=h.clipIntersection,g=h.clipShadows,m=n.get(h);if(!o||f===null||f.length===0||r&&!g)r?d(null):l();else{const x=r?0:i,b=x*4;let v=m.clippingState||null;c.value=v,v=d(f,u,b,p);for(let w=0;w!==b;++w)v[w]=e[w];m.clippingState=v,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function d(h,u,p,f){const _=h!==null?h.length:0;let g=null;if(_!==0){if(g=c.value,f!==!0||g===null){const m=p+_*4,x=u.matrixWorldInverse;a.getNormalMatrix(x),(g===null||g.length<m)&&(g=new Float32Array(m));for(let b=0,v=p;b!==_;++b,v+=4)s.copy(h[b]).applyMatrix4(x,a),s.normal.toArray(g,v),g[v+3]=s.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,g}}function dy(n){let t=new WeakMap;function e(s,a){return a===zl?s.mapping=zo:a===Hl&&(s.mapping=Ho),s}function i(s){if(s&&s.isTexture){const a=s.mapping;if(a===zl||a===Hl)if(t.has(s)){const c=t.get(s).texture;return e(c,s.mapping)}else{const c=s.image;if(c&&c.height>0){const l=new Sv(c.height);return l.fromEquirectangularTexture(n,s),t.set(s,l),s.addEventListener("dispose",o),e(l.texture,s.mapping)}else return null}}return s}function o(s){const a=s.target;a.removeEventListener("dispose",o);const c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:i,dispose:r}}class cp extends sp{constructor(t=-1,e=1,i=1,o=-1,r=.1,s=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=o,this.near=r,this.far=s,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,o,r,s){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=o,this.view.width=r,this.view.height=s,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,o=(this.top+this.bottom)/2;let r=i-t,s=i+t,a=o+e,c=o-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,d=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,s=r+l*this.view.width,a-=d*this.view.offsetY,c=a-d*this.view.height}this.projectionMatrix.makeOrthographic(r,s,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Co=4,Sh=[.125,.215,.35,.446,.526,.582],ji=20,Qa=new cp,wh=new Rt;let tl=null,el=0,nl=0,il=!1;const Gi=(1+Math.sqrt(5))/2,bo=1/Gi,Eh=[new X(-Gi,bo,0),new X(Gi,bo,0),new X(-bo,0,Gi),new X(bo,0,Gi),new X(0,Gi,-bo),new X(0,Gi,bo),new X(-1,1,-1),new X(1,1,-1),new X(-1,1,1),new X(1,1,1)];class Ah{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,o=100){tl=this._renderer.getRenderTarget(),el=this._renderer.getActiveCubeFace(),nl=this._renderer.getActiveMipmapLevel(),il=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,i,o,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Rh(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ch(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(tl,el,nl),this._renderer.xr.enabled=il,t.scissorTest=!1,hs(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===zo||t.mapping===Ho?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),tl=this._renderer.getRenderTarget(),el=this._renderer.getActiveCubeFace(),nl=this._renderer.getActiveMipmapLevel(),il=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:xn,minFilter:xn,generateMipmaps:!1,type:Lr,format:Mn,colorSpace:Yo,depthBuffer:!1},o=Th(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Th(t,e,i);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=fy(r)),this._blurMaterial=py(r,t,e)}return o}_compileMaterial(t){const e=new Me(this._lodPlanes[0],t);this._renderer.compile(e,Qa)}_sceneToCubeUV(t,e,i,o){const a=new vn(90,1,e,i),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,u=d.toneMapping;d.getClearColor(wh),d.toneMapping=Ai,d.autoClear=!1;const p=new on({name:"PMREM.Background",side:Ze,depthWrite:!1,depthTest:!1}),f=new Me(new We,p);let _=!1;const g=t.background;g?g.isColor&&(p.color.copy(g),t.background=null,_=!0):(p.color.copy(wh),_=!0);for(let m=0;m<6;m++){const x=m%3;x===0?(a.up.set(0,c[m],0),a.lookAt(l[m],0,0)):x===1?(a.up.set(0,0,c[m]),a.lookAt(0,l[m],0)):(a.up.set(0,c[m],0),a.lookAt(0,0,l[m]));const b=this._cubeSize;hs(o,x*b,m>2?b:0,b,b),d.setRenderTarget(o),_&&d.render(f,a),d.render(t,a)}f.geometry.dispose(),f.material.dispose(),d.toneMapping=u,d.autoClear=h,t.background=g}_textureToCubeUV(t,e){const i=this._renderer,o=t.mapping===zo||t.mapping===Ho;o?(this._cubemapMaterial===null&&(this._cubemapMaterial=Rh()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ch());const r=o?this._cubemapMaterial:this._equirectMaterial,s=new Me(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const c=this._cubeSize;hs(e,0,0,3*c,2*c),i.setRenderTarget(e),i.render(s,Qa)}_applyPMREM(t){const e=this._renderer,i=e.autoClear;e.autoClear=!1;const o=this._lodPlanes.length;for(let r=1;r<o;r++){const s=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Eh[(o-r-1)%Eh.length];this._blur(t,r-1,r,s,a)}e.autoClear=i}_blur(t,e,i,o,r){const s=this._pingPongRenderTarget;this._halfBlur(t,s,e,i,o,"latitudinal",r),this._halfBlur(s,t,i,i,o,"longitudinal",r)}_halfBlur(t,e,i,o,r,s,a){const c=this._renderer,l=this._blurMaterial;s!=="latitudinal"&&s!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const d=3,h=new Me(this._lodPlanes[o],l),u=l.uniforms,p=this._sizeLods[i]-1,f=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*ji-1),_=r/f,g=isFinite(r)?1+Math.floor(d*_):ji;g>ji&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${ji}`);const m=[];let x=0;for(let T=0;T<ji;++T){const C=T/_,y=Math.exp(-C*C/2);m.push(y),T===0?x+=y:T<g&&(x+=2*y)}for(let T=0;T<m.length;T++)m[T]=m[T]/x;u.envMap.value=t.texture,u.samples.value=g,u.weights.value=m,u.latitudinal.value=s==="latitudinal",a&&(u.poleAxis.value=a);const{_lodMax:b}=this;u.dTheta.value=f,u.mipInt.value=b-i;const v=this._sizeLods[o],w=3*v*(o>b-Co?o-b+Co:0),E=4*(this._cubeSize-v);hs(e,w,E,3*v,2*v),c.setRenderTarget(e),c.render(h,Qa)}}function fy(n){const t=[],e=[],i=[];let o=n;const r=n-Co+1+Sh.length;for(let s=0;s<r;s++){const a=Math.pow(2,o);e.push(a);let c=1/a;s>n-Co?c=Sh[s-n+Co-1]:s===0&&(c=0),i.push(c);const l=1/(a-2),d=-l,h=1+l,u=[d,d,h,d,h,h,d,d,h,h,d,h],p=6,f=6,_=3,g=2,m=1,x=new Float32Array(_*f*p),b=new Float32Array(g*f*p),v=new Float32Array(m*f*p);for(let E=0;E<p;E++){const T=E%3*2/3-1,C=E>2?0:-1,y=[T,C,0,T+2/3,C,0,T+2/3,C+1,0,T,C,0,T+2/3,C+1,0,T,C+1,0];x.set(y,_*f*E),b.set(u,g*f*E);const M=[E,E,E,E,E,E];v.set(M,m*f*E)}const w=new ye;w.setAttribute("position",new xe(x,_)),w.setAttribute("uv",new xe(b,g)),w.setAttribute("faceIndex",new xe(v,m)),t.push(w),o>Co&&o--}return{lodPlanes:t,sizeLods:e,sigmas:i}}function Th(n,t,e){const i=new eo(n,t,e);return i.texture.mapping=pa,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function hs(n,t,e,i,o){n.viewport.set(t,e,i,o),n.scissor.set(t,e,i,o)}function py(n,t,e){const i=new Float32Array(ji),o=new X(0,1,0);return new On({name:"SphericalGaussianBlur",defines:{n:ji,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:o}},vertexShader:cu(),fragmentShader:`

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
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function Ch(){return new On({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:cu(),fragmentShader:`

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
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function Rh(){return new On({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:cu(),fragmentShader:`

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
	`}function my(n){let t=new WeakMap,e=null;function i(a){if(a&&a.isTexture){const c=a.mapping,l=c===zl||c===Hl,d=c===zo||c===Ho;if(l||d){let h=t.get(a);const u=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==u)return e===null&&(e=new Ah(n)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{const p=a.image;return l&&p&&p.height>0||d&&p&&o(p)?(e===null&&(e=new Ah(n)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function o(a){let c=0;const l=6;for(let d=0;d<l;d++)a[d]!==void 0&&c++;return c===l}function r(a){const c=a.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function s(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:i,dispose:s}}function gy(n){const t={};function e(i){if(t[i]!==void 0)return t[i];let o;switch(i){case"WEBGL_depth_texture":o=n.getExtension("WEBGL_depth_texture")||n.getExtension("MOZ_WEBGL_depth_texture")||n.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":o=n.getExtension("EXT_texture_filter_anisotropic")||n.getExtension("MOZ_EXT_texture_filter_anisotropic")||n.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":o=n.getExtension("WEBGL_compressed_texture_s3tc")||n.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":o=n.getExtension("WEBGL_compressed_texture_pvrtc")||n.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:o=n.getExtension(i)}return t[i]=o,o}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){const o=e(i);return o===null&&_r("THREE.WebGLRenderer: "+i+" extension not supported."),o}}}function _y(n,t,e,i){const o={},r=new WeakMap;function s(h){const u=h.target;u.index!==null&&t.remove(u.index);for(const f in u.attributes)t.remove(u.attributes[f]);for(const f in u.morphAttributes){const _=u.morphAttributes[f];for(let g=0,m=_.length;g<m;g++)t.remove(_[g])}u.removeEventListener("dispose",s),delete o[u.id];const p=r.get(u);p&&(t.remove(p),r.delete(u)),i.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function a(h,u){return o[u.id]===!0||(u.addEventListener("dispose",s),o[u.id]=!0,e.memory.geometries++),u}function c(h){const u=h.attributes;for(const f in u)t.update(u[f],n.ARRAY_BUFFER);const p=h.morphAttributes;for(const f in p){const _=p[f];for(let g=0,m=_.length;g<m;g++)t.update(_[g],n.ARRAY_BUFFER)}}function l(h){const u=[],p=h.index,f=h.attributes.position;let _=0;if(p!==null){const x=p.array;_=p.version;for(let b=0,v=x.length;b<v;b+=3){const w=x[b+0],E=x[b+1],T=x[b+2];u.push(w,E,E,T,T,w)}}else if(f!==void 0){const x=f.array;_=f.version;for(let b=0,v=x.length/3-1;b<v;b+=3){const w=b+0,E=b+1,T=b+2;u.push(w,E,E,T,T,w)}}else return;const g=new(Qf(u)?op:ip)(u,1);g.version=_;const m=r.get(h);m&&t.remove(m),r.set(h,g)}function d(h){const u=r.get(h);if(u){const p=h.index;p!==null&&u.version<p.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:d}}function vy(n,t,e){let i;function o(u){i=u}let r,s;function a(u){r=u.type,s=u.bytesPerElement}function c(u,p){n.drawElements(i,p,r,u*s),e.update(p,i,1)}function l(u,p,f){f!==0&&(n.drawElementsInstanced(i,p,r,u*s,f),e.update(p,i,f))}function d(u,p,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,p,0,r,u,0,f);let g=0;for(let m=0;m<f;m++)g+=p[m];e.update(g,i,1)}function h(u,p,f,_){if(f===0)return;const g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<u.length;m++)l(u[m]/s,p[m],_[m]);else{g.multiDrawElementsInstancedWEBGL(i,p,0,r,u,0,_,0,f);let m=0;for(let x=0;x<f;x++)m+=p[x]*_[x];e.update(m,i,1)}}this.setMode=o,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=d,this.renderMultiDrawInstances=h}function xy(n){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,s,a){switch(e.calls++,s){case n.TRIANGLES:e.triangles+=a*(r/3);break;case n.LINES:e.lines+=a*(r/2);break;case n.LINE_STRIP:e.lines+=a*(r-1);break;case n.LINE_LOOP:e.lines+=a*r;break;case n.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",s);break}}function o(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:o,update:i}}function My(n,t,e){const i=new WeakMap,o=new Ee;function r(s,a,c){const l=s.morphTargetInfluences,d=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=d!==void 0?d.length:0;let u=i.get(a);if(u===void 0||u.count!==h){let M=function(){C.dispose(),i.delete(a),a.removeEventListener("dispose",M)};var p=M;u!==void 0&&u.texture.dispose();const f=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],x=a.morphAttributes.normal||[],b=a.morphAttributes.color||[];let v=0;f===!0&&(v=1),_===!0&&(v=2),g===!0&&(v=3);let w=a.attributes.position.count*v,E=1;w>t.maxTextureSize&&(E=Math.ceil(w/t.maxTextureSize),w=t.maxTextureSize);const T=new Float32Array(w*E*4*h),C=new ep(T,w,E,h);C.type=Nn,C.needsUpdate=!0;const y=v*4;for(let S=0;S<h;S++){const P=m[S],I=x[S],N=b[S],U=w*E*4*S;for(let O=0;O<P.count;O++){const z=O*y;f===!0&&(o.fromBufferAttribute(P,O),T[U+z+0]=o.x,T[U+z+1]=o.y,T[U+z+2]=o.z,T[U+z+3]=0),_===!0&&(o.fromBufferAttribute(I,O),T[U+z+4]=o.x,T[U+z+5]=o.y,T[U+z+6]=o.z,T[U+z+7]=0),g===!0&&(o.fromBufferAttribute(N,O),T[U+z+8]=o.x,T[U+z+9]=o.y,T[U+z+10]=o.z,T[U+z+11]=N.itemSize===4?o.w:1)}}u={count:h,texture:C,size:new jt(w,E)},i.set(a,u),a.addEventListener("dispose",M)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)c.getUniforms().setValue(n,"morphTexture",s.morphTexture,e);else{let f=0;for(let g=0;g<l.length;g++)f+=l[g];const _=a.morphTargetsRelative?1:1-f;c.getUniforms().setValue(n,"morphTargetBaseInfluence",_),c.getUniforms().setValue(n,"morphTargetInfluences",l)}c.getUniforms().setValue(n,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(n,"morphTargetsTextureSize",u.size)}return{update:r}}function yy(n,t,e,i){let o=new WeakMap;function r(c){const l=i.render.frame,d=c.geometry,h=t.get(c,d);if(o.get(h)!==l&&(t.update(h),o.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),o.get(c)!==l&&(e.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,n.ARRAY_BUFFER),o.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;o.get(u)!==l&&(u.update(),o.set(u,l))}return h}function s(){o=new WeakMap}function a(c){const l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:s}}class up extends Je{constructor(t,e,i,o,r,s,a,c,l,d=No){if(d!==No&&d!==Vo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");i===void 0&&d===No&&(i=to),i===void 0&&d===Vo&&(i=Go),super(null,o,r,s,a,c,d,i,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:hn,this.minFilter=c!==void 0?c:hn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const hp=new Je,Ph=new up(1,1),dp=new ep,fp=new av,pp=new ap,Dh=[],Lh=[],Ih=new Float32Array(16),Nh=new Float32Array(9),Uh=new Float32Array(4);function Ko(n,t,e){const i=n[0];if(i<=0||i>0)return n;const o=t*e;let r=Dh[o];if(r===void 0&&(r=new Float32Array(o),Dh[o]=r),t!==0){i.toArray(r,0);for(let s=1,a=0;s!==t;++s)a+=e,n[s].toArray(r,a)}return r}function Ue(n,t){if(n.length!==t.length)return!1;for(let e=0,i=n.length;e<i;e++)if(n[e]!==t[e])return!1;return!0}function Fe(n,t){for(let e=0,i=t.length;e<i;e++)n[e]=t[e]}function _a(n,t){let e=Lh[t];e===void 0&&(e=new Int32Array(t),Lh[t]=e);for(let i=0;i!==t;++i)e[i]=n.allocateTextureUnit();return e}function by(n,t){const e=this.cache;e[0]!==t&&(n.uniform1f(this.addr,t),e[0]=t)}function Sy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;n.uniform2fv(this.addr,t),Fe(e,t)}}function wy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(n.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ue(e,t))return;n.uniform3fv(this.addr,t),Fe(e,t)}}function Ey(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;n.uniform4fv(this.addr,t),Fe(e,t)}}function Ay(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ue(e,t))return;n.uniformMatrix2fv(this.addr,!1,t),Fe(e,t)}else{if(Ue(e,i))return;Uh.set(i),n.uniformMatrix2fv(this.addr,!1,Uh),Fe(e,i)}}function Ty(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ue(e,t))return;n.uniformMatrix3fv(this.addr,!1,t),Fe(e,t)}else{if(Ue(e,i))return;Nh.set(i),n.uniformMatrix3fv(this.addr,!1,Nh),Fe(e,i)}}function Cy(n,t){const e=this.cache,i=t.elements;if(i===void 0){if(Ue(e,t))return;n.uniformMatrix4fv(this.addr,!1,t),Fe(e,t)}else{if(Ue(e,i))return;Ih.set(i),n.uniformMatrix4fv(this.addr,!1,Ih),Fe(e,i)}}function Ry(n,t){const e=this.cache;e[0]!==t&&(n.uniform1i(this.addr,t),e[0]=t)}function Py(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;n.uniform2iv(this.addr,t),Fe(e,t)}}function Dy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;n.uniform3iv(this.addr,t),Fe(e,t)}}function Ly(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;n.uniform4iv(this.addr,t),Fe(e,t)}}function Iy(n,t){const e=this.cache;e[0]!==t&&(n.uniform1ui(this.addr,t),e[0]=t)}function Ny(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(n.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ue(e,t))return;n.uniform2uiv(this.addr,t),Fe(e,t)}}function Uy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(n.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ue(e,t))return;n.uniform3uiv(this.addr,t),Fe(e,t)}}function Fy(n,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(n.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ue(e,t))return;n.uniform4uiv(this.addr,t),Fe(e,t)}}function Oy(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o);let r;this.type===n.SAMPLER_2D_SHADOW?(Ph.compareFunction=Jf,r=Ph):r=hp,e.setTexture2D(t||r,o)}function ky(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o),e.setTexture3D(t||fp,o)}function By(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o),e.setTextureCube(t||pp,o)}function zy(n,t,e){const i=this.cache,o=e.allocateTextureUnit();i[0]!==o&&(n.uniform1i(this.addr,o),i[0]=o),e.setTexture2DArray(t||dp,o)}function Hy(n){switch(n){case 5126:return by;case 35664:return Sy;case 35665:return wy;case 35666:return Ey;case 35674:return Ay;case 35675:return Ty;case 35676:return Cy;case 5124:case 35670:return Ry;case 35667:case 35671:return Py;case 35668:case 35672:return Dy;case 35669:case 35673:return Ly;case 5125:return Iy;case 36294:return Ny;case 36295:return Uy;case 36296:return Fy;case 35678:case 36198:case 36298:case 36306:case 35682:return Oy;case 35679:case 36299:case 36307:return ky;case 35680:case 36300:case 36308:case 36293:return By;case 36289:case 36303:case 36311:case 36292:return zy}}function Gy(n,t){n.uniform1fv(this.addr,t)}function Vy(n,t){const e=Ko(t,this.size,2);n.uniform2fv(this.addr,e)}function Wy(n,t){const e=Ko(t,this.size,3);n.uniform3fv(this.addr,e)}function Xy(n,t){const e=Ko(t,this.size,4);n.uniform4fv(this.addr,e)}function jy(n,t){const e=Ko(t,this.size,4);n.uniformMatrix2fv(this.addr,!1,e)}function qy(n,t){const e=Ko(t,this.size,9);n.uniformMatrix3fv(this.addr,!1,e)}function $y(n,t){const e=Ko(t,this.size,16);n.uniformMatrix4fv(this.addr,!1,e)}function Yy(n,t){n.uniform1iv(this.addr,t)}function Ky(n,t){n.uniform2iv(this.addr,t)}function Zy(n,t){n.uniform3iv(this.addr,t)}function Jy(n,t){n.uniform4iv(this.addr,t)}function Qy(n,t){n.uniform1uiv(this.addr,t)}function tb(n,t){n.uniform2uiv(this.addr,t)}function eb(n,t){n.uniform3uiv(this.addr,t)}function nb(n,t){n.uniform4uiv(this.addr,t)}function ib(n,t,e){const i=this.cache,o=t.length,r=_a(e,o);Ue(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));for(let s=0;s!==o;++s)e.setTexture2D(t[s]||hp,r[s])}function ob(n,t,e){const i=this.cache,o=t.length,r=_a(e,o);Ue(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));for(let s=0;s!==o;++s)e.setTexture3D(t[s]||fp,r[s])}function rb(n,t,e){const i=this.cache,o=t.length,r=_a(e,o);Ue(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));for(let s=0;s!==o;++s)e.setTextureCube(t[s]||pp,r[s])}function sb(n,t,e){const i=this.cache,o=t.length,r=_a(e,o);Ue(i,r)||(n.uniform1iv(this.addr,r),Fe(i,r));for(let s=0;s!==o;++s)e.setTexture2DArray(t[s]||dp,r[s])}function ab(n){switch(n){case 5126:return Gy;case 35664:return Vy;case 35665:return Wy;case 35666:return Xy;case 35674:return jy;case 35675:return qy;case 35676:return $y;case 5124:case 35670:return Yy;case 35667:case 35671:return Ky;case 35668:case 35672:return Zy;case 35669:case 35673:return Jy;case 5125:return Qy;case 36294:return tb;case 36295:return eb;case 36296:return nb;case 35678:case 36198:case 36298:case 36306:case 35682:return ib;case 35679:case 36299:case 36307:return ob;case 35680:case 36300:case 36308:case 36293:return rb;case 36289:case 36303:case 36311:case 36292:return sb}}class lb{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Hy(e.type)}}class cb{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ab(e.type)}}class ub{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){const o=this.seq;for(let r=0,s=o.length;r!==s;++r){const a=o[r];a.setValue(t,e[a.id],i)}}}const ol=/(\w+)(\])?(\[|\.)?/g;function Fh(n,t){n.seq.push(t),n.map[t.id]=t}function hb(n,t,e){const i=n.name,o=i.length;for(ol.lastIndex=0;;){const r=ol.exec(i),s=ol.lastIndex;let a=r[1];const c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&s+2===o){Fh(e,l===void 0?new lb(a,n,t):new cb(a,n,t));break}else{let h=e.map[a];h===void 0&&(h=new ub(a),Fh(e,h)),e=h}}}class zs{constructor(t,e){this.seq=[],this.map={};const i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){const r=t.getActiveUniform(e,o),s=t.getUniformLocation(e,r.name);hb(r,s,this)}}setValue(t,e,i,o){const r=this.map[e];r!==void 0&&r.setValue(t,i,o)}setOptional(t,e,i){const o=e[i];o!==void 0&&this.setValue(t,i,o)}static upload(t,e,i,o){for(let r=0,s=e.length;r!==s;++r){const a=e[r],c=i[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,o)}}static seqWithValue(t,e){const i=[];for(let o=0,r=t.length;o!==r;++o){const s=t[o];s.id in e&&i.push(s)}return i}}function Oh(n,t,e){const i=n.createShader(t);return n.shaderSource(i,e),n.compileShader(i),i}const db=37297;let fb=0;function pb(n,t){const e=n.split(`
`),i=[],o=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let s=o;s<r;s++){const a=s+1;i.push(`${a===t?">":" "} ${a}: ${e[s]}`)}return i.join(`
`)}const kh=new Zt;function mb(n){oe._getMatrix(kh,oe.workingColorSpace,n);const t=`mat3( ${kh.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(n)){case ma:return[t,"LinearTransferOETF"];case ue:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",n),[t,"LinearTransferOETF"]}}function Bh(n,t,e){const i=n.getShaderParameter(t,n.COMPILE_STATUS),o=n.getShaderInfoLog(t).trim();if(i&&o==="")return"";const r=/ERROR: 0:(\d+)/.exec(o);if(r){const s=parseInt(r[1]);return e.toUpperCase()+`

`+o+`

`+pb(n.getShaderSource(t),s)}else return o}function gb(n,t){const e=mb(t);return[`vec4 ${n}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function _b(n,t){let e;switch(t){case L_:e="Linear";break;case I_:e="Reinhard";break;case N_:e="Cineon";break;case U_:e="ACESFilmic";break;case O_:e="AgX";break;case k_:e="Neutral";break;case F_:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+n+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ds=new X;function vb(){oe.getLuminanceCoefficients(ds);const n=ds.x.toFixed(4),t=ds.y.toFixed(4),e=ds.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function xb(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vr).join(`
`)}function Mb(n){const t=[];for(const e in n){const i=n[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function yb(n,t){const e={},i=n.getProgramParameter(t,n.ACTIVE_ATTRIBUTES);for(let o=0;o<i;o++){const r=n.getActiveAttrib(t,o),s=r.name;let a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),e[s]={type:r.type,location:n.getAttribLocation(t,s),locationSize:a}}return e}function vr(n){return n!==""}function zh(n,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Hh(n,t){return n.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const bb=/^[ \t]*#include +<([\w\d./]+)>/gm;function _c(n){return n.replace(bb,wb)}const Sb=new Map;function wb(n,t){let e=Jt[t];if(e===void 0){const i=Sb.get(t);if(i!==void 0)e=Jt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i);else throw new Error("Can not resolve #include <"+t+">")}return _c(e)}const Eb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gh(n){return n.replace(Eb,Ab)}function Ab(n,t,e,i){let o="";for(let r=parseInt(t);r<parseInt(e);r++)o+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return o}function Vh(n){let t=`precision ${n.precision} float;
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
#define LOW_PRECISION`),t}function Tb(n){let t="SHADOWMAP_TYPE_BASIC";return n.shadowMapType===zf?t="SHADOWMAP_TYPE_PCF":n.shadowMapType===Hf?t="SHADOWMAP_TYPE_PCF_SOFT":n.shadowMapType===Yn&&(t="SHADOWMAP_TYPE_VSM"),t}function Cb(n){let t="ENVMAP_TYPE_CUBE";if(n.envMap)switch(n.envMapMode){case zo:case Ho:t="ENVMAP_TYPE_CUBE";break;case pa:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Rb(n){let t="ENVMAP_MODE_REFLECTION";if(n.envMap)switch(n.envMapMode){case Ho:t="ENVMAP_MODE_REFRACTION";break}return t}function Pb(n){let t="ENVMAP_BLENDING_NONE";if(n.envMap)switch(n.combine){case Jc:t="ENVMAP_BLENDING_MULTIPLY";break;case P_:t="ENVMAP_BLENDING_MIX";break;case D_:t="ENVMAP_BLENDING_ADD";break}return t}function Db(n){const t=n.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,i=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:i,maxMip:e}}function Lb(n,t,e,i){const o=n.getContext(),r=e.defines;let s=e.vertexShader,a=e.fragmentShader;const c=Tb(e),l=Cb(e),d=Rb(e),h=Pb(e),u=Db(e),p=xb(e),f=Mb(r),_=o.createProgram();let g,m,x=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vr).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vr).join(`
`),m.length>0&&(m+=`
`)):(g=[Vh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+d:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vr).join(`
`),m=[Vh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+d:"",e.envMap?"#define "+h:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Ai?"#define TONE_MAPPING":"",e.toneMapping!==Ai?Jt.tonemapping_pars_fragment:"",e.toneMapping!==Ai?_b("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Jt.colorspace_pars_fragment,gb("linearToOutputTexel",e.outputColorSpace),vb(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vr).join(`
`)),s=_c(s),s=zh(s,e),s=Hh(s,e),a=_c(a),a=zh(a,e),a=Hh(a,e),s=Gh(s),a=Gh(a),e.isRawShaderMaterial!==!0&&(x=`#version 300 es
`,g=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===nh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===nh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);const b=x+g+s,v=x+m+a,w=Oh(o,o.VERTEX_SHADER,b),E=Oh(o,o.FRAGMENT_SHADER,v);o.attachShader(_,w),o.attachShader(_,E),e.index0AttributeName!==void 0?o.bindAttribLocation(_,0,e.index0AttributeName):e.morphTargets===!0&&o.bindAttribLocation(_,0,"position"),o.linkProgram(_);function T(S){if(n.debug.checkShaderErrors){const P=o.getProgramInfoLog(_).trim(),I=o.getShaderInfoLog(w).trim(),N=o.getShaderInfoLog(E).trim();let U=!0,O=!0;if(o.getProgramParameter(_,o.LINK_STATUS)===!1)if(U=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(o,_,w,E);else{const z=Bh(o,w,"vertex"),B=Bh(o,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+o.getError()+" - VALIDATE_STATUS "+o.getProgramParameter(_,o.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+P+`
`+z+`
`+B)}else P!==""?console.warn("THREE.WebGLProgram: Program Info Log:",P):(I===""||N==="")&&(O=!1);O&&(S.diagnostics={runnable:U,programLog:P,vertexShader:{log:I,prefix:g},fragmentShader:{log:N,prefix:m}})}o.deleteShader(w),o.deleteShader(E),C=new zs(o,_),y=yb(o,_)}let C;this.getUniforms=function(){return C===void 0&&T(this),C};let y;this.getAttributes=function(){return y===void 0&&T(this),y};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=o.getProgramParameter(_,db)),M},this.destroy=function(){i.releaseStatesOfProgram(this),o.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=fb++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=w,this.fragmentShader=E,this}let Ib=0;class Nb{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,i=t.fragmentShader,o=this._getShaderStage(e),r=this._getShaderStage(i),s=this._getShaderCacheForMaterial(t);return s.has(o)===!1&&(s.add(o),o.usedTimes++),s.has(r)===!1&&(s.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){const e=this.shaderCache;let i=e.get(t);return i===void 0&&(i=new Ub(t),e.set(t,i)),i}}class Ub{constructor(t){this.id=Ib++,this.code=t,this.usedTimes=0}}function Fb(n,t,e,i,o,r,s){const a=new au,c=new Nb,l=new Set,d=[],h=o.logarithmicDepthBuffer,u=o.vertexTextures;let p=o.precision;const f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(y){return l.add(y),y===0?"uv":`uv${y}`}function g(y,M,S,P,I){const N=P.fog,U=I.geometry,O=y.isMeshStandardMaterial?P.environment:null,z=(y.isMeshStandardMaterial?e:t).get(y.envMap||O),B=z&&z.mapping===pa?z.image.height:null,Q=f[y.type];y.precision!==null&&(p=o.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));const J=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,ct=J!==void 0?J.length:0;let at=0;U.morphAttributes.position!==void 0&&(at=1),U.morphAttributes.normal!==void 0&&(at=2),U.morphAttributes.color!==void 0&&(at=3);let ht,k,V,$;if(Q){const ce=In[Q];ht=ce.vertexShader,k=ce.fragmentShader}else ht=y.vertexShader,k=y.fragmentShader,c.update(y),V=c.getVertexShaderID(y),$=c.getFragmentShaderID(y);const q=n.getRenderTarget(),W=n.state.buffers.depth.getReversed(),Z=I.isInstancedMesh===!0,dt=I.isBatchedMesh===!0,yt=!!y.map,_t=!!y.matcap,pt=!!z,F=!!y.aoMap,bt=!!y.lightMap,gt=!!y.bumpMap,xt=!!y.normalMap,Mt=!!y.displacementMap,et=!!y.emissiveMap,ot=!!y.metalnessMap,D=!!y.roughnessMap,A=y.anisotropy>0,H=y.clearcoat>0,tt=y.dispersion>0,ut=y.iridescence>0,st=y.sheen>0,At=y.transmission>0,mt=A&&!!y.anisotropyMap,St=H&&!!y.clearcoatMap,kt=H&&!!y.clearcoatNormalMap,rt=H&&!!y.clearcoatRoughnessMap,wt=ut&&!!y.iridescenceMap,Ut=ut&&!!y.iridescenceThicknessMap,Ot=st&&!!y.sheenColorMap,Tt=st&&!!y.sheenRoughnessMap,$t=!!y.specularMap,Xt=!!y.specularColorMap,se=!!y.specularIntensityMap,j=At&&!!y.transmissionMap,Pt=At&&!!y.thicknessMap,lt=!!y.gradientMap,ft=!!y.alphaMap,Nt=y.alphaTest>0,Dt=!!y.alphaHash,Yt=!!y.extensions;let we=Ai;y.toneMapped&&(q===null||q.isXRRenderTarget===!0)&&(we=n.toneMapping);const ze={shaderID:Q,shaderType:y.type,shaderName:y.name,vertexShader:ht,fragmentShader:k,defines:y.defines,customVertexShaderID:V,customFragmentShaderID:$,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:dt,batchingColor:dt&&I._colorsTexture!==null,instancing:Z,instancingColor:Z&&I.instanceColor!==null,instancingMorph:Z&&I.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:q===null?n.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:Yo,alphaToCoverage:!!y.alphaToCoverage,map:yt,matcap:_t,envMap:pt,envMapMode:pt&&z.mapping,envMapCubeUVHeight:B,aoMap:F,lightMap:bt,bumpMap:gt,normalMap:xt,displacementMap:u&&Mt,emissiveMap:et,normalMapObjectSpace:xt&&y.normalMapType===G_,normalMapTangentSpace:xt&&y.normalMapType===su,metalnessMap:ot,roughnessMap:D,anisotropy:A,anisotropyMap:mt,clearcoat:H,clearcoatMap:St,clearcoatNormalMap:kt,clearcoatRoughnessMap:rt,dispersion:tt,iridescence:ut,iridescenceMap:wt,iridescenceThicknessMap:Ut,sheen:st,sheenColorMap:Ot,sheenRoughnessMap:Tt,specularMap:$t,specularColorMap:Xt,specularIntensityMap:se,transmission:At,transmissionMap:j,thicknessMap:Pt,gradientMap:lt,opaque:y.transparent===!1&&y.blending===Io&&y.alphaToCoverage===!1,alphaMap:ft,alphaTest:Nt,alphaHash:Dt,combine:y.combine,mapUv:yt&&_(y.map.channel),aoMapUv:F&&_(y.aoMap.channel),lightMapUv:bt&&_(y.lightMap.channel),bumpMapUv:gt&&_(y.bumpMap.channel),normalMapUv:xt&&_(y.normalMap.channel),displacementMapUv:Mt&&_(y.displacementMap.channel),emissiveMapUv:et&&_(y.emissiveMap.channel),metalnessMapUv:ot&&_(y.metalnessMap.channel),roughnessMapUv:D&&_(y.roughnessMap.channel),anisotropyMapUv:mt&&_(y.anisotropyMap.channel),clearcoatMapUv:St&&_(y.clearcoatMap.channel),clearcoatNormalMapUv:kt&&_(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:rt&&_(y.clearcoatRoughnessMap.channel),iridescenceMapUv:wt&&_(y.iridescenceMap.channel),iridescenceThicknessMapUv:Ut&&_(y.iridescenceThicknessMap.channel),sheenColorMapUv:Ot&&_(y.sheenColorMap.channel),sheenRoughnessMapUv:Tt&&_(y.sheenRoughnessMap.channel),specularMapUv:$t&&_(y.specularMap.channel),specularColorMapUv:Xt&&_(y.specularColorMap.channel),specularIntensityMapUv:se&&_(y.specularIntensityMap.channel),transmissionMapUv:j&&_(y.transmissionMap.channel),thicknessMapUv:Pt&&_(y.thicknessMap.channel),alphaMapUv:ft&&_(y.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(xt||A),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:I.isPoints===!0&&!!U.attributes.uv&&(yt||ft),fog:!!N,useFog:y.fog===!0,fogExp2:!!N&&N.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:W,skinning:I.isSkinnedMesh===!0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:at,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:y.dithering,shadowMapEnabled:n.shadowMap.enabled&&S.length>0,shadowMapType:n.shadowMap.type,toneMapping:we,decodeVideoTexture:yt&&y.map.isVideoTexture===!0&&oe.getTransfer(y.map.colorSpace)===ue,decodeVideoTextureEmissive:et&&y.emissiveMap.isVideoTexture===!0&&oe.getTransfer(y.emissiveMap.colorSpace)===ue,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===rn,flipSided:y.side===Ze,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:Yt&&y.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Yt&&y.extensions.multiDraw===!0||dt)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return ze.vertexUv1s=l.has(1),ze.vertexUv2s=l.has(2),ze.vertexUv3s=l.has(3),l.clear(),ze}function m(y){const M=[];if(y.shaderID?M.push(y.shaderID):(M.push(y.customVertexShaderID),M.push(y.customFragmentShaderID)),y.defines!==void 0)for(const S in y.defines)M.push(S),M.push(y.defines[S]);return y.isRawShaderMaterial===!1&&(x(M,y),b(M,y),M.push(n.outputColorSpace)),M.push(y.customProgramCacheKey),M.join()}function x(y,M){y.push(M.precision),y.push(M.outputColorSpace),y.push(M.envMapMode),y.push(M.envMapCubeUVHeight),y.push(M.mapUv),y.push(M.alphaMapUv),y.push(M.lightMapUv),y.push(M.aoMapUv),y.push(M.bumpMapUv),y.push(M.normalMapUv),y.push(M.displacementMapUv),y.push(M.emissiveMapUv),y.push(M.metalnessMapUv),y.push(M.roughnessMapUv),y.push(M.anisotropyMapUv),y.push(M.clearcoatMapUv),y.push(M.clearcoatNormalMapUv),y.push(M.clearcoatRoughnessMapUv),y.push(M.iridescenceMapUv),y.push(M.iridescenceThicknessMapUv),y.push(M.sheenColorMapUv),y.push(M.sheenRoughnessMapUv),y.push(M.specularMapUv),y.push(M.specularColorMapUv),y.push(M.specularIntensityMapUv),y.push(M.transmissionMapUv),y.push(M.thicknessMapUv),y.push(M.combine),y.push(M.fogExp2),y.push(M.sizeAttenuation),y.push(M.morphTargetsCount),y.push(M.morphAttributeCount),y.push(M.numDirLights),y.push(M.numPointLights),y.push(M.numSpotLights),y.push(M.numSpotLightMaps),y.push(M.numHemiLights),y.push(M.numRectAreaLights),y.push(M.numDirLightShadows),y.push(M.numPointLightShadows),y.push(M.numSpotLightShadows),y.push(M.numSpotLightShadowsWithMaps),y.push(M.numLightProbes),y.push(M.shadowMapType),y.push(M.toneMapping),y.push(M.numClippingPlanes),y.push(M.numClipIntersection),y.push(M.depthPacking)}function b(y,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),y.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),y.push(a.mask)}function v(y){const M=f[y.type];let S;if(M){const P=In[M];S=xv.clone(P.uniforms)}else S=y.uniforms;return S}function w(y,M){let S;for(let P=0,I=d.length;P<I;P++){const N=d[P];if(N.cacheKey===M){S=N,++S.usedTimes;break}}return S===void 0&&(S=new Lb(n,M,y,r),d.push(S)),S}function E(y){if(--y.usedTimes===0){const M=d.indexOf(y);d[M]=d[d.length-1],d.pop(),y.destroy()}}function T(y){c.remove(y)}function C(){c.dispose()}return{getParameters:g,getProgramCacheKey:m,getUniforms:v,acquireProgram:w,releaseProgram:E,releaseShaderCache:T,programs:d,dispose:C}}function Ob(){let n=new WeakMap;function t(s){return n.has(s)}function e(s){let a=n.get(s);return a===void 0&&(a={},n.set(s,a)),a}function i(s){n.delete(s)}function o(s,a,c){n.get(s)[a]=c}function r(){n=new WeakMap}return{has:t,get:e,remove:i,update:o,dispose:r}}function kb(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.material.id!==t.material.id?n.material.id-t.material.id:n.z!==t.z?n.z-t.z:n.id-t.id}function Wh(n,t){return n.groupOrder!==t.groupOrder?n.groupOrder-t.groupOrder:n.renderOrder!==t.renderOrder?n.renderOrder-t.renderOrder:n.z!==t.z?t.z-n.z:n.id-t.id}function Xh(){const n=[];let t=0;const e=[],i=[],o=[];function r(){t=0,e.length=0,i.length=0,o.length=0}function s(h,u,p,f,_,g){let m=n[t];return m===void 0?(m={id:h.id,object:h,geometry:u,material:p,groupOrder:f,renderOrder:h.renderOrder,z:_,group:g},n[t]=m):(m.id=h.id,m.object=h,m.geometry=u,m.material=p,m.groupOrder=f,m.renderOrder=h.renderOrder,m.z=_,m.group=g),t++,m}function a(h,u,p,f,_,g){const m=s(h,u,p,f,_,g);p.transmission>0?i.push(m):p.transparent===!0?o.push(m):e.push(m)}function c(h,u,p,f,_,g){const m=s(h,u,p,f,_,g);p.transmission>0?i.unshift(m):p.transparent===!0?o.unshift(m):e.unshift(m)}function l(h,u){e.length>1&&e.sort(h||kb),i.length>1&&i.sort(u||Wh),o.length>1&&o.sort(u||Wh)}function d(){for(let h=t,u=n.length;h<u;h++){const p=n[h];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:o,init:r,push:a,unshift:c,finish:d,sort:l}}function Bb(){let n=new WeakMap;function t(i,o){const r=n.get(i);let s;return r===void 0?(s=new Xh,n.set(i,[s])):o>=r.length?(s=new Xh,r.push(s)):s=r[o],s}function e(){n=new WeakMap}return{get:t,dispose:e}}function zb(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new X,color:new Rt};break;case"SpotLight":e={position:new X,direction:new X,color:new Rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new X,color:new Rt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new X,skyColor:new Rt,groundColor:new Rt};break;case"RectAreaLight":e={color:new Rt,position:new X,halfWidth:new X,halfHeight:new X};break}return n[t.id]=e,e}}}function Hb(){const n={};return{get:function(t){if(n[t.id]!==void 0)return n[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new jt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new jt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new jt,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[t.id]=e,e}}}let Gb=0;function Vb(n,t){return(t.castShadow?2:0)-(n.castShadow?2:0)+(t.map?1:0)-(n.map?1:0)}function Wb(n){const t=new zb,e=Hb(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)i.probe.push(new X);const o=new X,r=new fe,s=new fe;function a(l){let d=0,h=0,u=0;for(let y=0;y<9;y++)i.probe[y].set(0,0,0);let p=0,f=0,_=0,g=0,m=0,x=0,b=0,v=0,w=0,E=0,T=0;l.sort(Vb);for(let y=0,M=l.length;y<M;y++){const S=l[y],P=S.color,I=S.intensity,N=S.distance,U=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)d+=P.r*I,h+=P.g*I,u+=P.b*I;else if(S.isLightProbe){for(let O=0;O<9;O++)i.probe[O].addScaledVector(S.sh.coefficients[O],I);T++}else if(S.isDirectionalLight){const O=t.get(S);if(O.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){const z=S.shadow,B=e.get(S);B.shadowIntensity=z.intensity,B.shadowBias=z.bias,B.shadowNormalBias=z.normalBias,B.shadowRadius=z.radius,B.shadowMapSize=z.mapSize,i.directionalShadow[p]=B,i.directionalShadowMap[p]=U,i.directionalShadowMatrix[p]=S.shadow.matrix,x++}i.directional[p]=O,p++}else if(S.isSpotLight){const O=t.get(S);O.position.setFromMatrixPosition(S.matrixWorld),O.color.copy(P).multiplyScalar(I),O.distance=N,O.coneCos=Math.cos(S.angle),O.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),O.decay=S.decay,i.spot[_]=O;const z=S.shadow;if(S.map&&(i.spotLightMap[w]=S.map,w++,z.updateMatrices(S),S.castShadow&&E++),i.spotLightMatrix[_]=z.matrix,S.castShadow){const B=e.get(S);B.shadowIntensity=z.intensity,B.shadowBias=z.bias,B.shadowNormalBias=z.normalBias,B.shadowRadius=z.radius,B.shadowMapSize=z.mapSize,i.spotShadow[_]=B,i.spotShadowMap[_]=U,v++}_++}else if(S.isRectAreaLight){const O=t.get(S);O.color.copy(P).multiplyScalar(I),O.halfWidth.set(S.width*.5,0,0),O.halfHeight.set(0,S.height*.5,0),i.rectArea[g]=O,g++}else if(S.isPointLight){const O=t.get(S);if(O.color.copy(S.color).multiplyScalar(S.intensity),O.distance=S.distance,O.decay=S.decay,S.castShadow){const z=S.shadow,B=e.get(S);B.shadowIntensity=z.intensity,B.shadowBias=z.bias,B.shadowNormalBias=z.normalBias,B.shadowRadius=z.radius,B.shadowMapSize=z.mapSize,B.shadowCameraNear=z.camera.near,B.shadowCameraFar=z.camera.far,i.pointShadow[f]=B,i.pointShadowMap[f]=U,i.pointShadowMatrix[f]=S.shadow.matrix,b++}i.point[f]=O,f++}else if(S.isHemisphereLight){const O=t.get(S);O.skyColor.copy(S.color).multiplyScalar(I),O.groundColor.copy(S.groundColor).multiplyScalar(I),i.hemi[m]=O,m++}}g>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ct.LTC_FLOAT_1,i.rectAreaLTC2=Ct.LTC_FLOAT_2):(i.rectAreaLTC1=Ct.LTC_HALF_1,i.rectAreaLTC2=Ct.LTC_HALF_2)),i.ambient[0]=d,i.ambient[1]=h,i.ambient[2]=u;const C=i.hash;(C.directionalLength!==p||C.pointLength!==f||C.spotLength!==_||C.rectAreaLength!==g||C.hemiLength!==m||C.numDirectionalShadows!==x||C.numPointShadows!==b||C.numSpotShadows!==v||C.numSpotMaps!==w||C.numLightProbes!==T)&&(i.directional.length=p,i.spot.length=_,i.rectArea.length=g,i.point.length=f,i.hemi.length=m,i.directionalShadow.length=x,i.directionalShadowMap.length=x,i.pointShadow.length=b,i.pointShadowMap.length=b,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=x,i.pointShadowMatrix.length=b,i.spotLightMatrix.length=v+w-E,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=E,i.numLightProbes=T,C.directionalLength=p,C.pointLength=f,C.spotLength=_,C.rectAreaLength=g,C.hemiLength=m,C.numDirectionalShadows=x,C.numPointShadows=b,C.numSpotShadows=v,C.numSpotMaps=w,C.numLightProbes=T,i.version=Gb++)}function c(l,d){let h=0,u=0,p=0,f=0,_=0;const g=d.matrixWorldInverse;for(let m=0,x=l.length;m<x;m++){const b=l[m];if(b.isDirectionalLight){const v=i.directional[h];v.direction.setFromMatrixPosition(b.matrixWorld),o.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(o),v.direction.transformDirection(g),h++}else if(b.isSpotLight){const v=i.spot[p];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(g),v.direction.setFromMatrixPosition(b.matrixWorld),o.setFromMatrixPosition(b.target.matrixWorld),v.direction.sub(o),v.direction.transformDirection(g),p++}else if(b.isRectAreaLight){const v=i.rectArea[f];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(g),s.identity(),r.copy(b.matrixWorld),r.premultiply(g),s.extractRotation(r),v.halfWidth.set(b.width*.5,0,0),v.halfHeight.set(0,b.height*.5,0),v.halfWidth.applyMatrix4(s),v.halfHeight.applyMatrix4(s),f++}else if(b.isPointLight){const v=i.point[u];v.position.setFromMatrixPosition(b.matrixWorld),v.position.applyMatrix4(g),u++}else if(b.isHemisphereLight){const v=i.hemi[_];v.direction.setFromMatrixPosition(b.matrixWorld),v.direction.transformDirection(g),_++}}}return{setup:a,setupView:c,state:i}}function jh(n){const t=new Wb(n),e=[],i=[];function o(d){l.camera=d,e.length=0,i.length=0}function r(d){e.push(d)}function s(d){i.push(d)}function a(){t.setup(e)}function c(d){t.setupView(e,d)}const l={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:o,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:s}}function Xb(n){let t=new WeakMap;function e(o,r=0){const s=t.get(o);let a;return s===void 0?(a=new jh(n),t.set(o,[a])):r>=s.length?(a=new jh(n),s.push(a)):a=s[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}class jb extends ni{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=z_,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class qb extends ni{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const $b=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Yb=`uniform sampler2D shadow_pass;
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
}`;function Kb(n,t,e){let i=new lu;const o=new jt,r=new jt,s=new Ee,a=new jb({depthPacking:H_}),c=new qb,l={},d=e.maxTextureSize,h={[Pi]:Ze,[Ze]:Pi,[rn]:rn},u=new On({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new jt},radius:{value:4}},vertexShader:$b,fragmentShader:Yb}),p=u.clone();p.defines.HORIZONTAL_PASS=1;const f=new ye;f.setAttribute("position",new xe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const _=new Me(f,u),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=zf;let m=this.type;this.render=function(E,T,C){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;const y=n.getRenderTarget(),M=n.getActiveCubeFace(),S=n.getActiveMipmapLevel(),P=n.state;P.setBlending(Ei),P.buffers.color.setClear(1,1,1,1),P.buffers.depth.setTest(!0),P.setScissorTest(!1);const I=m!==Yn&&this.type===Yn,N=m===Yn&&this.type!==Yn;for(let U=0,O=E.length;U<O;U++){const z=E[U],B=z.shadow;if(B===void 0){console.warn("THREE.WebGLShadowMap:",z,"has no shadow.");continue}if(B.autoUpdate===!1&&B.needsUpdate===!1)continue;o.copy(B.mapSize);const Q=B.getFrameExtents();if(o.multiply(Q),r.copy(B.mapSize),(o.x>d||o.y>d)&&(o.x>d&&(r.x=Math.floor(d/Q.x),o.x=r.x*Q.x,B.mapSize.x=r.x),o.y>d&&(r.y=Math.floor(d/Q.y),o.y=r.y*Q.y,B.mapSize.y=r.y)),B.map===null||I===!0||N===!0){const ct=this.type!==Yn?{minFilter:hn,magFilter:hn}:{};B.map!==null&&B.map.dispose(),B.map=new eo(o.x,o.y,ct),B.map.texture.name=z.name+".shadowMap",B.camera.updateProjectionMatrix()}n.setRenderTarget(B.map),n.clear();const J=B.getViewportCount();for(let ct=0;ct<J;ct++){const at=B.getViewport(ct);s.set(r.x*at.x,r.y*at.y,r.x*at.z,r.y*at.w),P.viewport(s),B.updateMatrices(z,ct),i=B.getFrustum(),v(T,C,B.camera,z,this.type)}B.isPointLightShadow!==!0&&this.type===Yn&&x(B,C),B.needsUpdate=!1}m=this.type,g.needsUpdate=!1,n.setRenderTarget(y,M,S)};function x(E,T){const C=t.update(_);u.defines.VSM_SAMPLES!==E.blurSamples&&(u.defines.VSM_SAMPLES=E.blurSamples,p.defines.VSM_SAMPLES=E.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new eo(o.x,o.y)),u.uniforms.shadow_pass.value=E.map.texture,u.uniforms.resolution.value=E.mapSize,u.uniforms.radius.value=E.radius,n.setRenderTarget(E.mapPass),n.clear(),n.renderBufferDirect(T,null,C,u,_,null),p.uniforms.shadow_pass.value=E.mapPass.texture,p.uniforms.resolution.value=E.mapSize,p.uniforms.radius.value=E.radius,n.setRenderTarget(E.map),n.clear(),n.renderBufferDirect(T,null,C,p,_,null)}function b(E,T,C,y){let M=null;const S=C.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(S!==void 0)M=S;else if(M=C.isPointLight===!0?c:a,n.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){const P=M.uuid,I=T.uuid;let N=l[P];N===void 0&&(N={},l[P]=N);let U=N[I];U===void 0&&(U=M.clone(),N[I]=U,T.addEventListener("dispose",w)),M=U}if(M.visible=T.visible,M.wireframe=T.wireframe,y===Yn?M.side=T.shadowSide!==null?T.shadowSide:T.side:M.side=T.shadowSide!==null?T.shadowSide:h[T.side],M.alphaMap=T.alphaMap,M.alphaTest=T.alphaTest,M.map=T.map,M.clipShadows=T.clipShadows,M.clippingPlanes=T.clippingPlanes,M.clipIntersection=T.clipIntersection,M.displacementMap=T.displacementMap,M.displacementScale=T.displacementScale,M.displacementBias=T.displacementBias,M.wireframeLinewidth=T.wireframeLinewidth,M.linewidth=T.linewidth,C.isPointLight===!0&&M.isMeshDistanceMaterial===!0){const P=n.properties.get(M);P.light=C}return M}function v(E,T,C,y,M){if(E.visible===!1)return;if(E.layers.test(T.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&M===Yn)&&(!E.frustumCulled||i.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,E.matrixWorld);const I=t.update(E),N=E.material;if(Array.isArray(N)){const U=I.groups;for(let O=0,z=U.length;O<z;O++){const B=U[O],Q=N[B.materialIndex];if(Q&&Q.visible){const J=b(E,Q,y,M);E.onBeforeShadow(n,E,T,C,I,J,B),n.renderBufferDirect(C,null,I,J,E,B),E.onAfterShadow(n,E,T,C,I,J,B)}}}else if(N.visible){const U=b(E,N,y,M);E.onBeforeShadow(n,E,T,C,I,U,null),n.renderBufferDirect(C,null,I,U,E,null),E.onAfterShadow(n,E,T,C,I,U,null)}}const P=E.children;for(let I=0,N=P.length;I<N;I++)v(P[I],T,C,y,M)}function w(E){E.target.removeEventListener("dispose",w);for(const C in l){const y=l[C],M=E.target.uuid;M in y&&(y[M].dispose(),delete y[M])}}}const Zb={[Il]:Nl,[Ul]:kl,[Fl]:Bl,[Bo]:Ol,[Nl]:Il,[kl]:Ul,[Bl]:Fl,[Ol]:Bo};function Jb(n,t){function e(){let j=!1;const Pt=new Ee;let lt=null;const ft=new Ee(0,0,0,0);return{setMask:function(Nt){lt!==Nt&&!j&&(n.colorMask(Nt,Nt,Nt,Nt),lt=Nt)},setLocked:function(Nt){j=Nt},setClear:function(Nt,Dt,Yt,we,ze){ze===!0&&(Nt*=we,Dt*=we,Yt*=we),Pt.set(Nt,Dt,Yt,we),ft.equals(Pt)===!1&&(n.clearColor(Nt,Dt,Yt,we),ft.copy(Pt))},reset:function(){j=!1,lt=null,ft.set(-1,0,0,0)}}}function i(){let j=!1,Pt=!1,lt=null,ft=null,Nt=null;return{setReversed:function(Dt){if(Pt!==Dt){const Yt=t.get("EXT_clip_control");Pt?Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.ZERO_TO_ONE_EXT):Yt.clipControlEXT(Yt.LOWER_LEFT_EXT,Yt.NEGATIVE_ONE_TO_ONE_EXT);const we=Nt;Nt=null,this.setClear(we)}Pt=Dt},getReversed:function(){return Pt},setTest:function(Dt){Dt?q(n.DEPTH_TEST):W(n.DEPTH_TEST)},setMask:function(Dt){lt!==Dt&&!j&&(n.depthMask(Dt),lt=Dt)},setFunc:function(Dt){if(Pt&&(Dt=Zb[Dt]),ft!==Dt){switch(Dt){case Il:n.depthFunc(n.NEVER);break;case Nl:n.depthFunc(n.ALWAYS);break;case Ul:n.depthFunc(n.LESS);break;case Bo:n.depthFunc(n.LEQUAL);break;case Fl:n.depthFunc(n.EQUAL);break;case Ol:n.depthFunc(n.GEQUAL);break;case kl:n.depthFunc(n.GREATER);break;case Bl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ft=Dt}},setLocked:function(Dt){j=Dt},setClear:function(Dt){Nt!==Dt&&(Pt&&(Dt=1-Dt),n.clearDepth(Dt),Nt=Dt)},reset:function(){j=!1,lt=null,ft=null,Nt=null,Pt=!1}}}function o(){let j=!1,Pt=null,lt=null,ft=null,Nt=null,Dt=null,Yt=null,we=null,ze=null;return{setTest:function(ce){j||(ce?q(n.STENCIL_TEST):W(n.STENCIL_TEST))},setMask:function(ce){Pt!==ce&&!j&&(n.stencilMask(ce),Pt=ce)},setFunc:function(ce,yn,Bn){(lt!==ce||ft!==yn||Nt!==Bn)&&(n.stencilFunc(ce,yn,Bn),lt=ce,ft=yn,Nt=Bn)},setOp:function(ce,yn,Bn){(Dt!==ce||Yt!==yn||we!==Bn)&&(n.stencilOp(ce,yn,Bn),Dt=ce,Yt=yn,we=Bn)},setLocked:function(ce){j=ce},setClear:function(ce){ze!==ce&&(n.clearStencil(ce),ze=ce)},reset:function(){j=!1,Pt=null,lt=null,ft=null,Nt=null,Dt=null,Yt=null,we=null,ze=null}}}const r=new e,s=new i,a=new o,c=new WeakMap,l=new WeakMap;let d={},h={},u=new WeakMap,p=[],f=null,_=!1,g=null,m=null,x=null,b=null,v=null,w=null,E=null,T=new Rt(0,0,0),C=0,y=!1,M=null,S=null,P=null,I=null,N=null;const U=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let O=!1,z=0;const B=n.getParameter(n.VERSION);B.indexOf("WebGL")!==-1?(z=parseFloat(/^WebGL (\d)/.exec(B)[1]),O=z>=1):B.indexOf("OpenGL ES")!==-1&&(z=parseFloat(/^OpenGL ES (\d)/.exec(B)[1]),O=z>=2);let Q=null,J={};const ct=n.getParameter(n.SCISSOR_BOX),at=n.getParameter(n.VIEWPORT),ht=new Ee().fromArray(ct),k=new Ee().fromArray(at);function V(j,Pt,lt,ft){const Nt=new Uint8Array(4),Dt=n.createTexture();n.bindTexture(j,Dt),n.texParameteri(j,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(j,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Yt=0;Yt<lt;Yt++)j===n.TEXTURE_3D||j===n.TEXTURE_2D_ARRAY?n.texImage3D(Pt,0,n.RGBA,1,1,ft,0,n.RGBA,n.UNSIGNED_BYTE,Nt):n.texImage2D(Pt+Yt,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Nt);return Dt}const $={};$[n.TEXTURE_2D]=V(n.TEXTURE_2D,n.TEXTURE_2D,1),$[n.TEXTURE_CUBE_MAP]=V(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[n.TEXTURE_2D_ARRAY]=V(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),$[n.TEXTURE_3D]=V(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),s.setClear(1),a.setClear(0),q(n.DEPTH_TEST),s.setFunc(Bo),gt(!1),xt(Ku),q(n.CULL_FACE),F(Ei);function q(j){d[j]!==!0&&(n.enable(j),d[j]=!0)}function W(j){d[j]!==!1&&(n.disable(j),d[j]=!1)}function Z(j,Pt){return h[j]!==Pt?(n.bindFramebuffer(j,Pt),h[j]=Pt,j===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Pt),j===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Pt),!0):!1}function dt(j,Pt){let lt=p,ft=!1;if(j){lt=u.get(Pt),lt===void 0&&(lt=[],u.set(Pt,lt));const Nt=j.textures;if(lt.length!==Nt.length||lt[0]!==n.COLOR_ATTACHMENT0){for(let Dt=0,Yt=Nt.length;Dt<Yt;Dt++)lt[Dt]=n.COLOR_ATTACHMENT0+Dt;lt.length=Nt.length,ft=!0}}else lt[0]!==n.BACK&&(lt[0]=n.BACK,ft=!0);ft&&n.drawBuffers(lt)}function yt(j){return f!==j?(n.useProgram(j),f=j,!0):!1}const _t={[Xi]:n.FUNC_ADD,[f_]:n.FUNC_SUBTRACT,[p_]:n.FUNC_REVERSE_SUBTRACT};_t[m_]=n.MIN,_t[g_]=n.MAX;const pt={[__]:n.ZERO,[v_]:n.ONE,[x_]:n.SRC_COLOR,[Dl]:n.SRC_ALPHA,[E_]:n.SRC_ALPHA_SATURATE,[S_]:n.DST_COLOR,[y_]:n.DST_ALPHA,[M_]:n.ONE_MINUS_SRC_COLOR,[Ll]:n.ONE_MINUS_SRC_ALPHA,[w_]:n.ONE_MINUS_DST_COLOR,[b_]:n.ONE_MINUS_DST_ALPHA,[A_]:n.CONSTANT_COLOR,[T_]:n.ONE_MINUS_CONSTANT_COLOR,[C_]:n.CONSTANT_ALPHA,[R_]:n.ONE_MINUS_CONSTANT_ALPHA};function F(j,Pt,lt,ft,Nt,Dt,Yt,we,ze,ce){if(j===Ei){_===!0&&(W(n.BLEND),_=!1);return}if(_===!1&&(q(n.BLEND),_=!0),j!==d_){if(j!==g||ce!==y){if((m!==Xi||v!==Xi)&&(n.blendEquation(n.FUNC_ADD),m=Xi,v=Xi),ce)switch(j){case Io:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Zu:n.blendFunc(n.ONE,n.ONE);break;case Ju:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qu:n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}else switch(j){case Io:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Zu:n.blendFunc(n.SRC_ALPHA,n.ONE);break;case Ju:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case Qu:n.blendFunc(n.ZERO,n.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",j);break}x=null,b=null,w=null,E=null,T.set(0,0,0),C=0,g=j,y=ce}return}Nt=Nt||Pt,Dt=Dt||lt,Yt=Yt||ft,(Pt!==m||Nt!==v)&&(n.blendEquationSeparate(_t[Pt],_t[Nt]),m=Pt,v=Nt),(lt!==x||ft!==b||Dt!==w||Yt!==E)&&(n.blendFuncSeparate(pt[lt],pt[ft],pt[Dt],pt[Yt]),x=lt,b=ft,w=Dt,E=Yt),(we.equals(T)===!1||ze!==C)&&(n.blendColor(we.r,we.g,we.b,ze),T.copy(we),C=ze),g=j,y=!1}function bt(j,Pt){j.side===rn?W(n.CULL_FACE):q(n.CULL_FACE);let lt=j.side===Ze;Pt&&(lt=!lt),gt(lt),j.blending===Io&&j.transparent===!1?F(Ei):F(j.blending,j.blendEquation,j.blendSrc,j.blendDst,j.blendEquationAlpha,j.blendSrcAlpha,j.blendDstAlpha,j.blendColor,j.blendAlpha,j.premultipliedAlpha),s.setFunc(j.depthFunc),s.setTest(j.depthTest),s.setMask(j.depthWrite),r.setMask(j.colorWrite);const ft=j.stencilWrite;a.setTest(ft),ft&&(a.setMask(j.stencilWriteMask),a.setFunc(j.stencilFunc,j.stencilRef,j.stencilFuncMask),a.setOp(j.stencilFail,j.stencilZFail,j.stencilZPass)),et(j.polygonOffset,j.polygonOffsetFactor,j.polygonOffsetUnits),j.alphaToCoverage===!0?q(n.SAMPLE_ALPHA_TO_COVERAGE):W(n.SAMPLE_ALPHA_TO_COVERAGE)}function gt(j){M!==j&&(j?n.frontFace(n.CW):n.frontFace(n.CCW),M=j)}function xt(j){j!==u_?(q(n.CULL_FACE),j!==S&&(j===Ku?n.cullFace(n.BACK):j===h_?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):W(n.CULL_FACE),S=j}function Mt(j){j!==P&&(O&&n.lineWidth(j),P=j)}function et(j,Pt,lt){j?(q(n.POLYGON_OFFSET_FILL),(I!==Pt||N!==lt)&&(n.polygonOffset(Pt,lt),I=Pt,N=lt)):W(n.POLYGON_OFFSET_FILL)}function ot(j){j?q(n.SCISSOR_TEST):W(n.SCISSOR_TEST)}function D(j){j===void 0&&(j=n.TEXTURE0+U-1),Q!==j&&(n.activeTexture(j),Q=j)}function A(j,Pt,lt){lt===void 0&&(Q===null?lt=n.TEXTURE0+U-1:lt=Q);let ft=J[lt];ft===void 0&&(ft={type:void 0,texture:void 0},J[lt]=ft),(ft.type!==j||ft.texture!==Pt)&&(Q!==lt&&(n.activeTexture(lt),Q=lt),n.bindTexture(j,Pt||$[j]),ft.type=j,ft.texture=Pt)}function H(){const j=J[Q];j!==void 0&&j.type!==void 0&&(n.bindTexture(j.type,null),j.type=void 0,j.texture=void 0)}function tt(){try{n.compressedTexImage2D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function ut(){try{n.compressedTexImage3D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function st(){try{n.texSubImage2D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function At(){try{n.texSubImage3D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function mt(){try{n.compressedTexSubImage2D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function St(){try{n.compressedTexSubImage3D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function kt(){try{n.texStorage2D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function rt(){try{n.texStorage3D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function wt(){try{n.texImage2D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Ut(){try{n.texImage3D.apply(n,arguments)}catch(j){console.error("THREE.WebGLState:",j)}}function Ot(j){ht.equals(j)===!1&&(n.scissor(j.x,j.y,j.z,j.w),ht.copy(j))}function Tt(j){k.equals(j)===!1&&(n.viewport(j.x,j.y,j.z,j.w),k.copy(j))}function $t(j,Pt){let lt=l.get(Pt);lt===void 0&&(lt=new WeakMap,l.set(Pt,lt));let ft=lt.get(j);ft===void 0&&(ft=n.getUniformBlockIndex(Pt,j.name),lt.set(j,ft))}function Xt(j,Pt){const ft=l.get(Pt).get(j);c.get(Pt)!==ft&&(n.uniformBlockBinding(Pt,ft,j.__bindingPointIndex),c.set(Pt,ft))}function se(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),s.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),d={},Q=null,J={},h={},u=new WeakMap,p=[],f=null,_=!1,g=null,m=null,x=null,b=null,v=null,w=null,E=null,T=new Rt(0,0,0),C=0,y=!1,M=null,S=null,P=null,I=null,N=null,ht.set(0,0,n.canvas.width,n.canvas.height),k.set(0,0,n.canvas.width,n.canvas.height),r.reset(),s.reset(),a.reset()}return{buffers:{color:r,depth:s,stencil:a},enable:q,disable:W,bindFramebuffer:Z,drawBuffers:dt,useProgram:yt,setBlending:F,setMaterial:bt,setFlipSided:gt,setCullFace:xt,setLineWidth:Mt,setPolygonOffset:et,setScissorTest:ot,activeTexture:D,bindTexture:A,unbindTexture:H,compressedTexImage2D:tt,compressedTexImage3D:ut,texImage2D:wt,texImage3D:Ut,updateUBOMapping:$t,uniformBlockBinding:Xt,texStorage2D:kt,texStorage3D:rt,texSubImage2D:st,texSubImage3D:At,compressedTexSubImage2D:mt,compressedTexSubImage3D:St,scissor:Ot,viewport:Tt,reset:se}}function qh(n,t,e,i){const o=Qb(i);switch(e){case jf:return n*t;case $f:return n*t;case Yf:return n*t*2;case nu:return n*t/o.components*o.byteLength;case iu:return n*t/o.components*o.byteLength;case Kf:return n*t*2/o.components*o.byteLength;case ou:return n*t*2/o.components*o.byteLength;case qf:return n*t*3/o.components*o.byteLength;case Mn:return n*t*4/o.components*o.byteLength;case ru:return n*t*4/o.components*o.byteLength;case Ns:case Us:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Fs:case Os:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Xl:case ql:return Math.max(n,16)*Math.max(t,8)/4;case Wl:case jl:return Math.max(n,8)*Math.max(t,8)/2;case $l:case Yl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*8;case Kl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Zl:return Math.floor((n+3)/4)*Math.floor((t+3)/4)*16;case Jl:return Math.floor((n+4)/5)*Math.floor((t+3)/4)*16;case Ql:return Math.floor((n+4)/5)*Math.floor((t+4)/5)*16;case tc:return Math.floor((n+5)/6)*Math.floor((t+4)/5)*16;case ec:return Math.floor((n+5)/6)*Math.floor((t+5)/6)*16;case nc:return Math.floor((n+7)/8)*Math.floor((t+4)/5)*16;case ic:return Math.floor((n+7)/8)*Math.floor((t+5)/6)*16;case oc:return Math.floor((n+7)/8)*Math.floor((t+7)/8)*16;case rc:return Math.floor((n+9)/10)*Math.floor((t+4)/5)*16;case sc:return Math.floor((n+9)/10)*Math.floor((t+5)/6)*16;case ac:return Math.floor((n+9)/10)*Math.floor((t+7)/8)*16;case lc:return Math.floor((n+9)/10)*Math.floor((t+9)/10)*16;case cc:return Math.floor((n+11)/12)*Math.floor((t+9)/10)*16;case uc:return Math.floor((n+11)/12)*Math.floor((t+11)/12)*16;case ks:case hc:case dc:return Math.ceil(n/4)*Math.ceil(t/4)*16;case Zf:case fc:return Math.ceil(n/4)*Math.ceil(t/4)*8;case pc:case mc:return Math.ceil(n/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Qb(n){switch(n){case Fn:case Vf:return{byteLength:1,components:1};case Cr:case Wf:case Lr:return{byteLength:2,components:1};case tu:case eu:return{byteLength:2,components:4};case to:case Qc:case Nn:return{byteLength:4,components:1};case Xf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)}function tS(n,t,e,i,o,r,s){const a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new jt,d=new WeakMap;let h;const u=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(D,A){return p?new OffscreenCanvas(D,A):Qs("canvas")}function _(D,A,H){let tt=1;const ut=ot(D);if((ut.width>H||ut.height>H)&&(tt=H/Math.max(ut.width,ut.height)),tt<1)if(typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&D instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&D instanceof ImageBitmap||typeof VideoFrame<"u"&&D instanceof VideoFrame){const st=Math.floor(tt*ut.width),At=Math.floor(tt*ut.height);h===void 0&&(h=f(st,At));const mt=A?f(st,At):h;return mt.width=st,mt.height=At,mt.getContext("2d").drawImage(D,0,0,st,At),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ut.width+"x"+ut.height+") to ("+st+"x"+At+")."),mt}else return"data"in D&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ut.width+"x"+ut.height+")."),D;return D}function g(D){return D.generateMipmaps}function m(D){n.generateMipmap(D)}function x(D){return D.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:D.isWebGL3DRenderTarget?n.TEXTURE_3D:D.isWebGLArrayRenderTarget||D.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(D,A,H,tt,ut=!1){if(D!==null){if(n[D]!==void 0)return n[D];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+D+"'")}let st=A;if(A===n.RED&&(H===n.FLOAT&&(st=n.R32F),H===n.HALF_FLOAT&&(st=n.R16F),H===n.UNSIGNED_BYTE&&(st=n.R8)),A===n.RED_INTEGER&&(H===n.UNSIGNED_BYTE&&(st=n.R8UI),H===n.UNSIGNED_SHORT&&(st=n.R16UI),H===n.UNSIGNED_INT&&(st=n.R32UI),H===n.BYTE&&(st=n.R8I),H===n.SHORT&&(st=n.R16I),H===n.INT&&(st=n.R32I)),A===n.RG&&(H===n.FLOAT&&(st=n.RG32F),H===n.HALF_FLOAT&&(st=n.RG16F),H===n.UNSIGNED_BYTE&&(st=n.RG8)),A===n.RG_INTEGER&&(H===n.UNSIGNED_BYTE&&(st=n.RG8UI),H===n.UNSIGNED_SHORT&&(st=n.RG16UI),H===n.UNSIGNED_INT&&(st=n.RG32UI),H===n.BYTE&&(st=n.RG8I),H===n.SHORT&&(st=n.RG16I),H===n.INT&&(st=n.RG32I)),A===n.RGB_INTEGER&&(H===n.UNSIGNED_BYTE&&(st=n.RGB8UI),H===n.UNSIGNED_SHORT&&(st=n.RGB16UI),H===n.UNSIGNED_INT&&(st=n.RGB32UI),H===n.BYTE&&(st=n.RGB8I),H===n.SHORT&&(st=n.RGB16I),H===n.INT&&(st=n.RGB32I)),A===n.RGBA_INTEGER&&(H===n.UNSIGNED_BYTE&&(st=n.RGBA8UI),H===n.UNSIGNED_SHORT&&(st=n.RGBA16UI),H===n.UNSIGNED_INT&&(st=n.RGBA32UI),H===n.BYTE&&(st=n.RGBA8I),H===n.SHORT&&(st=n.RGBA16I),H===n.INT&&(st=n.RGBA32I)),A===n.RGB&&H===n.UNSIGNED_INT_5_9_9_9_REV&&(st=n.RGB9_E5),A===n.RGBA){const At=ut?ma:oe.getTransfer(tt);H===n.FLOAT&&(st=n.RGBA32F),H===n.HALF_FLOAT&&(st=n.RGBA16F),H===n.UNSIGNED_BYTE&&(st=At===ue?n.SRGB8_ALPHA8:n.RGBA8),H===n.UNSIGNED_SHORT_4_4_4_4&&(st=n.RGBA4),H===n.UNSIGNED_SHORT_5_5_5_1&&(st=n.RGB5_A1)}return(st===n.R16F||st===n.R32F||st===n.RG16F||st===n.RG32F||st===n.RGBA16F||st===n.RGBA32F)&&t.get("EXT_color_buffer_float"),st}function v(D,A){let H;return D?A===null||A===to||A===Go?H=n.DEPTH24_STENCIL8:A===Nn?H=n.DEPTH32F_STENCIL8:A===Cr&&(H=n.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):A===null||A===to||A===Go?H=n.DEPTH_COMPONENT24:A===Nn?H=n.DEPTH_COMPONENT32F:A===Cr&&(H=n.DEPTH_COMPONENT16),H}function w(D,A){return g(D)===!0||D.isFramebufferTexture&&D.minFilter!==hn&&D.minFilter!==xn?Math.log2(Math.max(A.width,A.height))+1:D.mipmaps!==void 0&&D.mipmaps.length>0?D.mipmaps.length:D.isCompressedTexture&&Array.isArray(D.image)?A.mipmaps.length:1}function E(D){const A=D.target;A.removeEventListener("dispose",E),C(A),A.isVideoTexture&&d.delete(A)}function T(D){const A=D.target;A.removeEventListener("dispose",T),M(A)}function C(D){const A=i.get(D);if(A.__webglInit===void 0)return;const H=D.source,tt=u.get(H);if(tt){const ut=tt[A.__cacheKey];ut.usedTimes--,ut.usedTimes===0&&y(D),Object.keys(tt).length===0&&u.delete(H)}i.remove(D)}function y(D){const A=i.get(D);n.deleteTexture(A.__webglTexture);const H=D.source,tt=u.get(H);delete tt[A.__cacheKey],s.memory.textures--}function M(D){const A=i.get(D);if(D.depthTexture&&(D.depthTexture.dispose(),i.remove(D.depthTexture)),D.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(A.__webglFramebuffer[tt]))for(let ut=0;ut<A.__webglFramebuffer[tt].length;ut++)n.deleteFramebuffer(A.__webglFramebuffer[tt][ut]);else n.deleteFramebuffer(A.__webglFramebuffer[tt]);A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer[tt])}else{if(Array.isArray(A.__webglFramebuffer))for(let tt=0;tt<A.__webglFramebuffer.length;tt++)n.deleteFramebuffer(A.__webglFramebuffer[tt]);else n.deleteFramebuffer(A.__webglFramebuffer);if(A.__webglDepthbuffer&&n.deleteRenderbuffer(A.__webglDepthbuffer),A.__webglMultisampledFramebuffer&&n.deleteFramebuffer(A.__webglMultisampledFramebuffer),A.__webglColorRenderbuffer)for(let tt=0;tt<A.__webglColorRenderbuffer.length;tt++)A.__webglColorRenderbuffer[tt]&&n.deleteRenderbuffer(A.__webglColorRenderbuffer[tt]);A.__webglDepthRenderbuffer&&n.deleteRenderbuffer(A.__webglDepthRenderbuffer)}const H=D.textures;for(let tt=0,ut=H.length;tt<ut;tt++){const st=i.get(H[tt]);st.__webglTexture&&(n.deleteTexture(st.__webglTexture),s.memory.textures--),i.remove(H[tt])}i.remove(D)}let S=0;function P(){S=0}function I(){const D=S;return D>=o.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+D+" texture units while this GPU supports only "+o.maxTextures),S+=1,D}function N(D){const A=[];return A.push(D.wrapS),A.push(D.wrapT),A.push(D.wrapR||0),A.push(D.magFilter),A.push(D.minFilter),A.push(D.anisotropy),A.push(D.internalFormat),A.push(D.format),A.push(D.type),A.push(D.generateMipmaps),A.push(D.premultiplyAlpha),A.push(D.flipY),A.push(D.unpackAlignment),A.push(D.colorSpace),A.join()}function U(D,A){const H=i.get(D);if(D.isVideoTexture&&Mt(D),D.isRenderTargetTexture===!1&&D.version>0&&H.__version!==D.version){const tt=D.image;if(tt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{k(H,D,A);return}}e.bindTexture(n.TEXTURE_2D,H.__webglTexture,n.TEXTURE0+A)}function O(D,A){const H=i.get(D);if(D.version>0&&H.__version!==D.version){k(H,D,A);return}e.bindTexture(n.TEXTURE_2D_ARRAY,H.__webglTexture,n.TEXTURE0+A)}function z(D,A){const H=i.get(D);if(D.version>0&&H.__version!==D.version){k(H,D,A);return}e.bindTexture(n.TEXTURE_3D,H.__webglTexture,n.TEXTURE0+A)}function B(D,A){const H=i.get(D);if(D.version>0&&H.__version!==D.version){V(H,D,A);return}e.bindTexture(n.TEXTURE_CUBE_MAP,H.__webglTexture,n.TEXTURE0+A)}const Q={[Gl]:n.REPEAT,[Zn]:n.CLAMP_TO_EDGE,[Vl]:n.MIRRORED_REPEAT},J={[hn]:n.NEAREST,[B_]:n.NEAREST_MIPMAP_NEAREST,[jr]:n.NEAREST_MIPMAP_LINEAR,[xn]:n.LINEAR,[Da]:n.LINEAR_MIPMAP_NEAREST,[$i]:n.LINEAR_MIPMAP_LINEAR},ct={[V_]:n.NEVER,[Y_]:n.ALWAYS,[W_]:n.LESS,[Jf]:n.LEQUAL,[X_]:n.EQUAL,[$_]:n.GEQUAL,[j_]:n.GREATER,[q_]:n.NOTEQUAL};function at(D,A){if(A.type===Nn&&t.has("OES_texture_float_linear")===!1&&(A.magFilter===xn||A.magFilter===Da||A.magFilter===jr||A.magFilter===$i||A.minFilter===xn||A.minFilter===Da||A.minFilter===jr||A.minFilter===$i)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(D,n.TEXTURE_WRAP_S,Q[A.wrapS]),n.texParameteri(D,n.TEXTURE_WRAP_T,Q[A.wrapT]),(D===n.TEXTURE_3D||D===n.TEXTURE_2D_ARRAY)&&n.texParameteri(D,n.TEXTURE_WRAP_R,Q[A.wrapR]),n.texParameteri(D,n.TEXTURE_MAG_FILTER,J[A.magFilter]),n.texParameteri(D,n.TEXTURE_MIN_FILTER,J[A.minFilter]),A.compareFunction&&(n.texParameteri(D,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(D,n.TEXTURE_COMPARE_FUNC,ct[A.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(A.magFilter===hn||A.minFilter!==jr&&A.minFilter!==$i||A.type===Nn&&t.has("OES_texture_float_linear")===!1)return;if(A.anisotropy>1||i.get(A).__currentAnisotropy){const H=t.get("EXT_texture_filter_anisotropic");n.texParameterf(D,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,o.getMaxAnisotropy())),i.get(A).__currentAnisotropy=A.anisotropy}}}function ht(D,A){let H=!1;D.__webglInit===void 0&&(D.__webglInit=!0,A.addEventListener("dispose",E));const tt=A.source;let ut=u.get(tt);ut===void 0&&(ut={},u.set(tt,ut));const st=N(A);if(st!==D.__cacheKey){ut[st]===void 0&&(ut[st]={texture:n.createTexture(),usedTimes:0},s.memory.textures++,H=!0),ut[st].usedTimes++;const At=ut[D.__cacheKey];At!==void 0&&(ut[D.__cacheKey].usedTimes--,At.usedTimes===0&&y(A)),D.__cacheKey=st,D.__webglTexture=ut[st].texture}return H}function k(D,A,H){let tt=n.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(tt=n.TEXTURE_2D_ARRAY),A.isData3DTexture&&(tt=n.TEXTURE_3D);const ut=ht(D,A),st=A.source;e.bindTexture(tt,D.__webglTexture,n.TEXTURE0+H);const At=i.get(st);if(st.version!==At.__version||ut===!0){e.activeTexture(n.TEXTURE0+H);const mt=oe.getPrimaries(oe.workingColorSpace),St=A.colorSpace===Mi?null:oe.getPrimaries(A.colorSpace),kt=A.colorSpace===Mi||mt===St?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,kt);let rt=_(A.image,!1,o.maxTextureSize);rt=et(A,rt);const wt=r.convert(A.format,A.colorSpace),Ut=r.convert(A.type);let Ot=b(A.internalFormat,wt,Ut,A.colorSpace,A.isVideoTexture);at(tt,A);let Tt;const $t=A.mipmaps,Xt=A.isVideoTexture!==!0,se=At.__version===void 0||ut===!0,j=st.dataReady,Pt=w(A,rt);if(A.isDepthTexture)Ot=v(A.format===Vo,A.type),se&&(Xt?e.texStorage2D(n.TEXTURE_2D,1,Ot,rt.width,rt.height):e.texImage2D(n.TEXTURE_2D,0,Ot,rt.width,rt.height,0,wt,Ut,null));else if(A.isDataTexture)if($t.length>0){Xt&&se&&e.texStorage2D(n.TEXTURE_2D,Pt,Ot,$t[0].width,$t[0].height);for(let lt=0,ft=$t.length;lt<ft;lt++)Tt=$t[lt],Xt?j&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,Tt.width,Tt.height,wt,Ut,Tt.data):e.texImage2D(n.TEXTURE_2D,lt,Ot,Tt.width,Tt.height,0,wt,Ut,Tt.data);A.generateMipmaps=!1}else Xt?(se&&e.texStorage2D(n.TEXTURE_2D,Pt,Ot,rt.width,rt.height),j&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,rt.width,rt.height,wt,Ut,rt.data)):e.texImage2D(n.TEXTURE_2D,0,Ot,rt.width,rt.height,0,wt,Ut,rt.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){Xt&&se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Pt,Ot,$t[0].width,$t[0].height,rt.depth);for(let lt=0,ft=$t.length;lt<ft;lt++)if(Tt=$t[lt],A.format!==Mn)if(wt!==null)if(Xt){if(j)if(A.layerUpdates.size>0){const Nt=qh(Tt.width,Tt.height,A.format,A.type);for(const Dt of A.layerUpdates){const Yt=Tt.data.subarray(Dt*Nt/Tt.data.BYTES_PER_ELEMENT,(Dt+1)*Nt/Tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,Dt,Tt.width,Tt.height,1,wt,Yt)}A.clearLayerUpdates()}else e.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,0,Tt.width,Tt.height,rt.depth,wt,Tt.data)}else e.compressedTexImage3D(n.TEXTURE_2D_ARRAY,lt,Ot,Tt.width,Tt.height,rt.depth,0,Tt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Xt?j&&e.texSubImage3D(n.TEXTURE_2D_ARRAY,lt,0,0,0,Tt.width,Tt.height,rt.depth,wt,Ut,Tt.data):e.texImage3D(n.TEXTURE_2D_ARRAY,lt,Ot,Tt.width,Tt.height,rt.depth,0,wt,Ut,Tt.data)}else{Xt&&se&&e.texStorage2D(n.TEXTURE_2D,Pt,Ot,$t[0].width,$t[0].height);for(let lt=0,ft=$t.length;lt<ft;lt++)Tt=$t[lt],A.format!==Mn?wt!==null?Xt?j&&e.compressedTexSubImage2D(n.TEXTURE_2D,lt,0,0,Tt.width,Tt.height,wt,Tt.data):e.compressedTexImage2D(n.TEXTURE_2D,lt,Ot,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Xt?j&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,Tt.width,Tt.height,wt,Ut,Tt.data):e.texImage2D(n.TEXTURE_2D,lt,Ot,Tt.width,Tt.height,0,wt,Ut,Tt.data)}else if(A.isDataArrayTexture)if(Xt){if(se&&e.texStorage3D(n.TEXTURE_2D_ARRAY,Pt,Ot,rt.width,rt.height,rt.depth),j)if(A.layerUpdates.size>0){const lt=qh(rt.width,rt.height,A.format,A.type);for(const ft of A.layerUpdates){const Nt=rt.data.subarray(ft*lt/rt.data.BYTES_PER_ELEMENT,(ft+1)*lt/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,ft,rt.width,rt.height,1,wt,Ut,Nt)}A.clearLayerUpdates()}else e.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,wt,Ut,rt.data)}else e.texImage3D(n.TEXTURE_2D_ARRAY,0,Ot,rt.width,rt.height,rt.depth,0,wt,Ut,rt.data);else if(A.isData3DTexture)Xt?(se&&e.texStorage3D(n.TEXTURE_3D,Pt,Ot,rt.width,rt.height,rt.depth),j&&e.texSubImage3D(n.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,wt,Ut,rt.data)):e.texImage3D(n.TEXTURE_3D,0,Ot,rt.width,rt.height,rt.depth,0,wt,Ut,rt.data);else if(A.isFramebufferTexture){if(se)if(Xt)e.texStorage2D(n.TEXTURE_2D,Pt,Ot,rt.width,rt.height);else{let lt=rt.width,ft=rt.height;for(let Nt=0;Nt<Pt;Nt++)e.texImage2D(n.TEXTURE_2D,Nt,Ot,lt,ft,0,wt,Ut,null),lt>>=1,ft>>=1}}else if($t.length>0){if(Xt&&se){const lt=ot($t[0]);e.texStorage2D(n.TEXTURE_2D,Pt,Ot,lt.width,lt.height)}for(let lt=0,ft=$t.length;lt<ft;lt++)Tt=$t[lt],Xt?j&&e.texSubImage2D(n.TEXTURE_2D,lt,0,0,wt,Ut,Tt):e.texImage2D(n.TEXTURE_2D,lt,Ot,wt,Ut,Tt);A.generateMipmaps=!1}else if(Xt){if(se){const lt=ot(rt);e.texStorage2D(n.TEXTURE_2D,Pt,Ot,lt.width,lt.height)}j&&e.texSubImage2D(n.TEXTURE_2D,0,0,0,wt,Ut,rt)}else e.texImage2D(n.TEXTURE_2D,0,Ot,wt,Ut,rt);g(A)&&m(tt),At.__version=st.version,A.onUpdate&&A.onUpdate(A)}D.__version=A.version}function V(D,A,H){if(A.image.length!==6)return;const tt=ht(D,A),ut=A.source;e.bindTexture(n.TEXTURE_CUBE_MAP,D.__webglTexture,n.TEXTURE0+H);const st=i.get(ut);if(ut.version!==st.__version||tt===!0){e.activeTexture(n.TEXTURE0+H);const At=oe.getPrimaries(oe.workingColorSpace),mt=A.colorSpace===Mi?null:oe.getPrimaries(A.colorSpace),St=A.colorSpace===Mi||At===mt?n.NONE:n.BROWSER_DEFAULT_WEBGL;n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,A.flipY),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),n.pixelStorei(n.UNPACK_ALIGNMENT,A.unpackAlignment),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,St);const kt=A.isCompressedTexture||A.image[0].isCompressedTexture,rt=A.image[0]&&A.image[0].isDataTexture,wt=[];for(let ft=0;ft<6;ft++)!kt&&!rt?wt[ft]=_(A.image[ft],!0,o.maxCubemapSize):wt[ft]=rt?A.image[ft].image:A.image[ft],wt[ft]=et(A,wt[ft]);const Ut=wt[0],Ot=r.convert(A.format,A.colorSpace),Tt=r.convert(A.type),$t=b(A.internalFormat,Ot,Tt,A.colorSpace),Xt=A.isVideoTexture!==!0,se=st.__version===void 0||tt===!0,j=ut.dataReady;let Pt=w(A,Ut);at(n.TEXTURE_CUBE_MAP,A);let lt;if(kt){Xt&&se&&e.texStorage2D(n.TEXTURE_CUBE_MAP,Pt,$t,Ut.width,Ut.height);for(let ft=0;ft<6;ft++){lt=wt[ft].mipmaps;for(let Nt=0;Nt<lt.length;Nt++){const Dt=lt[Nt];A.format!==Mn?Ot!==null?Xt?j&&e.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt,0,0,Dt.width,Dt.height,Ot,Dt.data):e.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt,$t,Dt.width,Dt.height,0,Dt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Xt?j&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt,0,0,Dt.width,Dt.height,Ot,Tt,Dt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt,$t,Dt.width,Dt.height,0,Ot,Tt,Dt.data)}}}else{if(lt=A.mipmaps,Xt&&se){lt.length>0&&Pt++;const ft=ot(wt[0]);e.texStorage2D(n.TEXTURE_CUBE_MAP,Pt,$t,ft.width,ft.height)}for(let ft=0;ft<6;ft++)if(rt){Xt?j&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,wt[ft].width,wt[ft].height,Ot,Tt,wt[ft].data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,$t,wt[ft].width,wt[ft].height,0,Ot,Tt,wt[ft].data);for(let Nt=0;Nt<lt.length;Nt++){const Yt=lt[Nt].image[ft].image;Xt?j&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt+1,0,0,Yt.width,Yt.height,Ot,Tt,Yt.data):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt+1,$t,Yt.width,Yt.height,0,Ot,Tt,Yt.data)}}else{Xt?j&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,0,0,Ot,Tt,wt[ft]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0,$t,Ot,Tt,wt[ft]);for(let Nt=0;Nt<lt.length;Nt++){const Dt=lt[Nt];Xt?j&&e.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt+1,0,0,Ot,Tt,Dt.image[ft]):e.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+ft,Nt+1,$t,Ot,Tt,Dt.image[ft])}}}g(A)&&m(n.TEXTURE_CUBE_MAP),st.__version=ut.version,A.onUpdate&&A.onUpdate(A)}D.__version=A.version}function $(D,A,H,tt,ut,st){const At=r.convert(H.format,H.colorSpace),mt=r.convert(H.type),St=b(H.internalFormat,At,mt,H.colorSpace),kt=i.get(A),rt=i.get(H);if(rt.__renderTarget=A,!kt.__hasExternalTextures){const wt=Math.max(1,A.width>>st),Ut=Math.max(1,A.height>>st);ut===n.TEXTURE_3D||ut===n.TEXTURE_2D_ARRAY?e.texImage3D(ut,st,St,wt,Ut,A.depth,0,At,mt,null):e.texImage2D(ut,st,St,wt,Ut,0,At,mt,null)}e.bindFramebuffer(n.FRAMEBUFFER,D),xt(A)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,tt,ut,rt.__webglTexture,0,gt(A)):(ut===n.TEXTURE_2D||ut>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ut<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,tt,ut,rt.__webglTexture,st),e.bindFramebuffer(n.FRAMEBUFFER,null)}function q(D,A,H){if(n.bindRenderbuffer(n.RENDERBUFFER,D),A.depthBuffer){const tt=A.depthTexture,ut=tt&&tt.isDepthTexture?tt.type:null,st=v(A.stencilBuffer,ut),At=A.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,mt=gt(A);xt(A)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,mt,st,A.width,A.height):H?n.renderbufferStorageMultisample(n.RENDERBUFFER,mt,st,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,st,A.width,A.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,At,n.RENDERBUFFER,D)}else{const tt=A.textures;for(let ut=0;ut<tt.length;ut++){const st=tt[ut],At=r.convert(st.format,st.colorSpace),mt=r.convert(st.type),St=b(st.internalFormat,At,mt,st.colorSpace),kt=gt(A);H&&xt(A)===!1?n.renderbufferStorageMultisample(n.RENDERBUFFER,kt,St,A.width,A.height):xt(A)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,kt,St,A.width,A.height):n.renderbufferStorage(n.RENDERBUFFER,St,A.width,A.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function W(D,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(n.FRAMEBUFFER,D),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const tt=i.get(A.depthTexture);tt.__renderTarget=A,(!tt.__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),U(A.depthTexture,0);const ut=tt.__webglTexture,st=gt(A);if(A.depthTexture.format===No)xt(A)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ut,0,st):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.TEXTURE_2D,ut,0);else if(A.depthTexture.format===Vo)xt(A)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ut,0,st):n.framebufferTexture2D(n.FRAMEBUFFER,n.DEPTH_STENCIL_ATTACHMENT,n.TEXTURE_2D,ut,0);else throw new Error("Unknown depthTexture format")}function Z(D){const A=i.get(D),H=D.isWebGLCubeRenderTarget===!0;if(A.__boundDepthTexture!==D.depthTexture){const tt=D.depthTexture;if(A.__depthDisposeCallback&&A.__depthDisposeCallback(),tt){const ut=()=>{delete A.__boundDepthTexture,delete A.__depthDisposeCallback,tt.removeEventListener("dispose",ut)};tt.addEventListener("dispose",ut),A.__depthDisposeCallback=ut}A.__boundDepthTexture=tt}if(D.depthTexture&&!A.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");W(A.__webglFramebuffer,D)}else if(H){A.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer[tt]),A.__webglDepthbuffer[tt]===void 0)A.__webglDepthbuffer[tt]=n.createRenderbuffer(),q(A.__webglDepthbuffer[tt],D,!1);else{const ut=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,st=A.__webglDepthbuffer[tt];n.bindRenderbuffer(n.RENDERBUFFER,st),n.framebufferRenderbuffer(n.FRAMEBUFFER,ut,n.RENDERBUFFER,st)}}else if(e.bindFramebuffer(n.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer===void 0)A.__webglDepthbuffer=n.createRenderbuffer(),q(A.__webglDepthbuffer,D,!1);else{const tt=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ut=A.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ut),n.framebufferRenderbuffer(n.FRAMEBUFFER,tt,n.RENDERBUFFER,ut)}e.bindFramebuffer(n.FRAMEBUFFER,null)}function dt(D,A,H){const tt=i.get(D);A!==void 0&&$(tt.__webglFramebuffer,D,D.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),H!==void 0&&Z(D)}function yt(D){const A=D.texture,H=i.get(D),tt=i.get(A);D.addEventListener("dispose",T);const ut=D.textures,st=D.isWebGLCubeRenderTarget===!0,At=ut.length>1;if(At||(tt.__webglTexture===void 0&&(tt.__webglTexture=n.createTexture()),tt.__version=A.version,s.memory.textures++),st){H.__webglFramebuffer=[];for(let mt=0;mt<6;mt++)if(A.mipmaps&&A.mipmaps.length>0){H.__webglFramebuffer[mt]=[];for(let St=0;St<A.mipmaps.length;St++)H.__webglFramebuffer[mt][St]=n.createFramebuffer()}else H.__webglFramebuffer[mt]=n.createFramebuffer()}else{if(A.mipmaps&&A.mipmaps.length>0){H.__webglFramebuffer=[];for(let mt=0;mt<A.mipmaps.length;mt++)H.__webglFramebuffer[mt]=n.createFramebuffer()}else H.__webglFramebuffer=n.createFramebuffer();if(At)for(let mt=0,St=ut.length;mt<St;mt++){const kt=i.get(ut[mt]);kt.__webglTexture===void 0&&(kt.__webglTexture=n.createTexture(),s.memory.textures++)}if(D.samples>0&&xt(D)===!1){H.__webglMultisampledFramebuffer=n.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(n.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let mt=0;mt<ut.length;mt++){const St=ut[mt];H.__webglColorRenderbuffer[mt]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,H.__webglColorRenderbuffer[mt]);const kt=r.convert(St.format,St.colorSpace),rt=r.convert(St.type),wt=b(St.internalFormat,kt,rt,St.colorSpace,D.isXRRenderTarget===!0),Ut=gt(D);n.renderbufferStorageMultisample(n.RENDERBUFFER,Ut,wt,D.width,D.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+mt,n.RENDERBUFFER,H.__webglColorRenderbuffer[mt])}n.bindRenderbuffer(n.RENDERBUFFER,null),D.depthBuffer&&(H.__webglDepthRenderbuffer=n.createRenderbuffer(),q(H.__webglDepthRenderbuffer,D,!0)),e.bindFramebuffer(n.FRAMEBUFFER,null)}}if(st){e.bindTexture(n.TEXTURE_CUBE_MAP,tt.__webglTexture),at(n.TEXTURE_CUBE_MAP,A);for(let mt=0;mt<6;mt++)if(A.mipmaps&&A.mipmaps.length>0)for(let St=0;St<A.mipmaps.length;St++)$(H.__webglFramebuffer[mt][St],D,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+mt,St);else $(H.__webglFramebuffer[mt],D,A,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+mt,0);g(A)&&m(n.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(At){for(let mt=0,St=ut.length;mt<St;mt++){const kt=ut[mt],rt=i.get(kt);e.bindTexture(n.TEXTURE_2D,rt.__webglTexture),at(n.TEXTURE_2D,kt),$(H.__webglFramebuffer,D,kt,n.COLOR_ATTACHMENT0+mt,n.TEXTURE_2D,0),g(kt)&&m(n.TEXTURE_2D)}e.unbindTexture()}else{let mt=n.TEXTURE_2D;if((D.isWebGL3DRenderTarget||D.isWebGLArrayRenderTarget)&&(mt=D.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),e.bindTexture(mt,tt.__webglTexture),at(mt,A),A.mipmaps&&A.mipmaps.length>0)for(let St=0;St<A.mipmaps.length;St++)$(H.__webglFramebuffer[St],D,A,n.COLOR_ATTACHMENT0,mt,St);else $(H.__webglFramebuffer,D,A,n.COLOR_ATTACHMENT0,mt,0);g(A)&&m(mt),e.unbindTexture()}D.depthBuffer&&Z(D)}function _t(D){const A=D.textures;for(let H=0,tt=A.length;H<tt;H++){const ut=A[H];if(g(ut)){const st=x(D),At=i.get(ut).__webglTexture;e.bindTexture(st,At),m(st),e.unbindTexture()}}}const pt=[],F=[];function bt(D){if(D.samples>0){if(xt(D)===!1){const A=D.textures,H=D.width,tt=D.height;let ut=n.COLOR_BUFFER_BIT;const st=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,At=i.get(D),mt=A.length>1;if(mt)for(let St=0;St<A.length;St++)e.bindFramebuffer(n.FRAMEBUFFER,At.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+St,n.RENDERBUFFER,null),e.bindFramebuffer(n.FRAMEBUFFER,At.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+St,n.TEXTURE_2D,null,0);e.bindFramebuffer(n.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let St=0;St<A.length;St++){if(D.resolveDepthBuffer&&(D.depthBuffer&&(ut|=n.DEPTH_BUFFER_BIT),D.stencilBuffer&&D.resolveStencilBuffer&&(ut|=n.STENCIL_BUFFER_BIT)),mt){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,At.__webglColorRenderbuffer[St]);const kt=i.get(A[St]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,kt,0)}n.blitFramebuffer(0,0,H,tt,0,0,H,tt,ut,n.NEAREST),c===!0&&(pt.length=0,F.length=0,pt.push(n.COLOR_ATTACHMENT0+St),D.depthBuffer&&D.resolveDepthBuffer===!1&&(pt.push(st),F.push(st),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,F)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,pt))}if(e.bindFramebuffer(n.READ_FRAMEBUFFER,null),e.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),mt)for(let St=0;St<A.length;St++){e.bindFramebuffer(n.FRAMEBUFFER,At.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+St,n.RENDERBUFFER,At.__webglColorRenderbuffer[St]);const kt=i.get(A[St]).__webglTexture;e.bindFramebuffer(n.FRAMEBUFFER,At.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+St,n.TEXTURE_2D,kt,0)}e.bindFramebuffer(n.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(D.depthBuffer&&D.resolveDepthBuffer===!1&&c){const A=D.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[A])}}}function gt(D){return Math.min(o.maxSamples,D.samples)}function xt(D){const A=i.get(D);return D.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Mt(D){const A=s.render.frame;d.get(D)!==A&&(d.set(D,A),D.update())}function et(D,A){const H=D.colorSpace,tt=D.format,ut=D.type;return D.isCompressedTexture===!0||D.isVideoTexture===!0||H!==Yo&&H!==Mi&&(oe.getTransfer(H)===ue?(tt!==Mn||ut!==Fn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),A}function ot(D){return typeof HTMLImageElement<"u"&&D instanceof HTMLImageElement?(l.width=D.naturalWidth||D.width,l.height=D.naturalHeight||D.height):typeof VideoFrame<"u"&&D instanceof VideoFrame?(l.width=D.displayWidth,l.height=D.displayHeight):(l.width=D.width,l.height=D.height),l}this.allocateTextureUnit=I,this.resetTextureUnits=P,this.setTexture2D=U,this.setTexture2DArray=O,this.setTexture3D=z,this.setTextureCube=B,this.rebindTextures=dt,this.setupRenderTarget=yt,this.updateRenderTargetMipmap=_t,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=Z,this.setupFrameBufferTexture=$,this.useMultisampledRTT=xt}function eS(n,t){function e(i,o=Mi){let r;const s=oe.getTransfer(o);if(i===Fn)return n.UNSIGNED_BYTE;if(i===tu)return n.UNSIGNED_SHORT_4_4_4_4;if(i===eu)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Xf)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Vf)return n.BYTE;if(i===Wf)return n.SHORT;if(i===Cr)return n.UNSIGNED_SHORT;if(i===Qc)return n.INT;if(i===to)return n.UNSIGNED_INT;if(i===Nn)return n.FLOAT;if(i===Lr)return n.HALF_FLOAT;if(i===jf)return n.ALPHA;if(i===qf)return n.RGB;if(i===Mn)return n.RGBA;if(i===$f)return n.LUMINANCE;if(i===Yf)return n.LUMINANCE_ALPHA;if(i===No)return n.DEPTH_COMPONENT;if(i===Vo)return n.DEPTH_STENCIL;if(i===nu)return n.RED;if(i===iu)return n.RED_INTEGER;if(i===Kf)return n.RG;if(i===ou)return n.RG_INTEGER;if(i===ru)return n.RGBA_INTEGER;if(i===Ns||i===Us||i===Fs||i===Os)if(s===ue)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Ns)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Us)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Fs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===Os)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Ns)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Us)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Fs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===Os)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Wl||i===Xl||i===jl||i===ql)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Wl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Xl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===jl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===ql)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===$l||i===Yl||i===Kl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===$l||i===Yl)return s===ue?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Kl)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(i===Zl||i===Jl||i===Ql||i===tc||i===ec||i===nc||i===ic||i===oc||i===rc||i===sc||i===ac||i===lc||i===cc||i===uc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Zl)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Jl)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Ql)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===tc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ec)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===nc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===ic)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===oc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===rc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===sc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===ac)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===lc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===cc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===uc)return s===ue?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ks||i===hc||i===dc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===ks)return s===ue?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===hc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===dc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Zf||i===fc||i===pc||i===mc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===ks)return r.COMPRESSED_RED_RGTC1_EXT;if(i===fc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===pc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===mc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Go?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:e}}class nS extends vn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Ye extends Re{constructor(){super(),this.isGroup=!0,this.type="Group"}}const iS={type:"move"};class rl{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ye,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ye,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new X,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new X),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ye,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new X,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new X),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let o=null,r=null,s=null;const a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){s=!0;for(const _ of t.hand.values()){const g=e.getJointPose(_,i),m=this._getHandJoint(l,_);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}const d=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],u=d.position.distanceTo(h.position),p=.02,f=.005;l.inputState.pinching&&u>p+f?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=p-f&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(o=e.getPose(t.targetRaySpace,i),o===null&&r!==null&&(o=r),o!==null&&(a.matrix.fromArray(o.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,o.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(o.linearVelocity)):a.hasLinearVelocity=!1,o.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(o.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(iS)))}return a!==null&&(a.visible=o!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=s!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const i=new Ye;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}}const oS=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,rS=`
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

}`;class sS{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,i){if(this.texture===null){const o=new Je,r=t.properties.get(o);r.__webglTexture=e.texture,(e.depthNear!=i.depthNear||e.depthFar!=i.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=o}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,i=new On({vertexShader:oS,fragmentShader:rS,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Me(new ga(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class aS extends oo{constructor(t,e){super();const i=this;let o=null,r=1,s=null,a="local-floor",c=1,l=null,d=null,h=null,u=null,p=null,f=null;const _=new sS,g=e.getContextAttributes();let m=null,x=null;const b=[],v=[],w=new jt;let E=null;const T=new vn;T.viewport=new Ee;const C=new vn;C.viewport=new Ee;const y=[T,C],M=new nS;let S=null,P=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(k){let V=b[k];return V===void 0&&(V=new rl,b[k]=V),V.getTargetRaySpace()},this.getControllerGrip=function(k){let V=b[k];return V===void 0&&(V=new rl,b[k]=V),V.getGripSpace()},this.getHand=function(k){let V=b[k];return V===void 0&&(V=new rl,b[k]=V),V.getHandSpace()};function I(k){const V=v.indexOf(k.inputSource);if(V===-1)return;const $=b[V];$!==void 0&&($.update(k.inputSource,k.frame,l||s),$.dispatchEvent({type:k.type,data:k.inputSource}))}function N(){o.removeEventListener("select",I),o.removeEventListener("selectstart",I),o.removeEventListener("selectend",I),o.removeEventListener("squeeze",I),o.removeEventListener("squeezestart",I),o.removeEventListener("squeezeend",I),o.removeEventListener("end",N),o.removeEventListener("inputsourceschange",U);for(let k=0;k<b.length;k++){const V=v[k];V!==null&&(v[k]=null,b[k].disconnect(V))}S=null,P=null,_.reset(),t.setRenderTarget(m),p=null,u=null,h=null,o=null,x=null,ht.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(w.width,w.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(k){r=k,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(k){a=k,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||s},this.setReferenceSpace=function(k){l=k},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return h},this.getFrame=function(){return f},this.getSession=function(){return o},this.setSession=async function(k){if(o=k,o!==null){if(m=t.getRenderTarget(),o.addEventListener("select",I),o.addEventListener("selectstart",I),o.addEventListener("selectend",I),o.addEventListener("squeeze",I),o.addEventListener("squeezestart",I),o.addEventListener("squeezeend",I),o.addEventListener("end",N),o.addEventListener("inputsourceschange",U),g.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(w),o.renderState.layers===void 0){const V={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(o,e,V),o.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),x=new eo(p.framebufferWidth,p.framebufferHeight,{format:Mn,type:Fn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let V=null,$=null,q=null;g.depth&&(q=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,V=g.stencil?Vo:No,$=g.stencil?Go:to);const W={colorFormat:e.RGBA8,depthFormat:q,scaleFactor:r};h=new XRWebGLBinding(o,e),u=h.createProjectionLayer(W),o.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),x=new eo(u.textureWidth,u.textureHeight,{format:Mn,type:Fn,depthTexture:new up(u.textureWidth,u.textureHeight,$,void 0,void 0,void 0,void 0,void 0,void 0,V),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}x.isXRRenderTarget=!0,this.setFoveation(c),l=null,s=await o.requestReferenceSpace(a),ht.setContext(o),ht.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(o!==null)return o.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function U(k){for(let V=0;V<k.removed.length;V++){const $=k.removed[V],q=v.indexOf($);q>=0&&(v[q]=null,b[q].disconnect($))}for(let V=0;V<k.added.length;V++){const $=k.added[V];let q=v.indexOf($);if(q===-1){for(let Z=0;Z<b.length;Z++)if(Z>=v.length){v.push($),q=Z;break}else if(v[Z]===null){v[Z]=$,q=Z;break}if(q===-1)break}const W=b[q];W&&W.connect($)}}const O=new X,z=new X;function B(k,V,$){O.setFromMatrixPosition(V.matrixWorld),z.setFromMatrixPosition($.matrixWorld);const q=O.distanceTo(z),W=V.projectionMatrix.elements,Z=$.projectionMatrix.elements,dt=W[14]/(W[10]-1),yt=W[14]/(W[10]+1),_t=(W[9]+1)/W[5],pt=(W[9]-1)/W[5],F=(W[8]-1)/W[0],bt=(Z[8]+1)/Z[0],gt=dt*F,xt=dt*bt,Mt=q/(-F+bt),et=Mt*-F;if(V.matrixWorld.decompose(k.position,k.quaternion,k.scale),k.translateX(et),k.translateZ(Mt),k.matrixWorld.compose(k.position,k.quaternion,k.scale),k.matrixWorldInverse.copy(k.matrixWorld).invert(),W[10]===-1)k.projectionMatrix.copy(V.projectionMatrix),k.projectionMatrixInverse.copy(V.projectionMatrixInverse);else{const ot=dt+Mt,D=yt+Mt,A=gt-et,H=xt+(q-et),tt=_t*yt/D*ot,ut=pt*yt/D*ot;k.projectionMatrix.makePerspective(A,H,tt,ut,ot,D),k.projectionMatrixInverse.copy(k.projectionMatrix).invert()}}function Q(k,V){V===null?k.matrixWorld.copy(k.matrix):k.matrixWorld.multiplyMatrices(V.matrixWorld,k.matrix),k.matrixWorldInverse.copy(k.matrixWorld).invert()}this.updateCamera=function(k){if(o===null)return;let V=k.near,$=k.far;_.texture!==null&&(_.depthNear>0&&(V=_.depthNear),_.depthFar>0&&($=_.depthFar)),M.near=C.near=T.near=V,M.far=C.far=T.far=$,(S!==M.near||P!==M.far)&&(o.updateRenderState({depthNear:M.near,depthFar:M.far}),S=M.near,P=M.far),T.layers.mask=k.layers.mask|2,C.layers.mask=k.layers.mask|4,M.layers.mask=T.layers.mask|C.layers.mask;const q=k.parent,W=M.cameras;Q(M,q);for(let Z=0;Z<W.length;Z++)Q(W[Z],q);W.length===2?B(M,T,C):M.projectionMatrix.copy(T.projectionMatrix),J(k,M,q)};function J(k,V,$){$===null?k.matrix.copy(V.matrixWorld):(k.matrix.copy($.matrixWorld),k.matrix.invert(),k.matrix.multiply(V.matrixWorld)),k.matrix.decompose(k.position,k.quaternion,k.scale),k.updateMatrixWorld(!0),k.projectionMatrix.copy(V.projectionMatrix),k.projectionMatrixInverse.copy(V.projectionMatrixInverse),k.isPerspectiveCamera&&(k.fov=gc*2*Math.atan(1/k.projectionMatrix.elements[5]),k.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(u===null&&p===null))return c},this.setFoveation=function(k){c=k,u!==null&&(u.fixedFoveation=k),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=k)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)};let ct=null;function at(k,V){if(d=V.getViewerPose(l||s),f=V,d!==null){const $=d.views;p!==null&&(t.setRenderTargetFramebuffer(x,p.framebuffer),t.setRenderTarget(x));let q=!1;$.length!==M.cameras.length&&(M.cameras.length=0,q=!0);for(let Z=0;Z<$.length;Z++){const dt=$[Z];let yt=null;if(p!==null)yt=p.getViewport(dt);else{const pt=h.getViewSubImage(u,dt);yt=pt.viewport,Z===0&&(t.setRenderTargetTextures(x,pt.colorTexture,u.ignoreDepthValues?void 0:pt.depthStencilTexture),t.setRenderTarget(x))}let _t=y[Z];_t===void 0&&(_t=new vn,_t.layers.enable(Z),_t.viewport=new Ee,y[Z]=_t),_t.matrix.fromArray(dt.transform.matrix),_t.matrix.decompose(_t.position,_t.quaternion,_t.scale),_t.projectionMatrix.fromArray(dt.projectionMatrix),_t.projectionMatrixInverse.copy(_t.projectionMatrix).invert(),_t.viewport.set(yt.x,yt.y,yt.width,yt.height),Z===0&&(M.matrix.copy(_t.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),q===!0&&M.cameras.push(_t)}const W=o.enabledFeatures;if(W&&W.includes("depth-sensing")){const Z=h.getDepthInformation($[0]);Z&&Z.isValid&&Z.texture&&_.init(t,Z,o.renderState)}}for(let $=0;$<b.length;$++){const q=v[$],W=b[$];q!==null&&W!==void 0&&W.update(q,V,l||s)}ct&&ct(k,V),V.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:V}),f=null}const ht=new lp;ht.setAnimationLoop(at),this.setAnimationLoop=function(k){ct=k},this.dispose=function(){}}}const Bi=new Rn,lS=new fe;function cS(n,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function i(g,m){m.color.getRGB(g.fogColor.value,rp(n)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function o(g,m,x,b,v){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),d(g,m)):m.isMeshStandardMaterial?(r(g,m),u(g,m),m.isMeshPhysicalMaterial&&p(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),f(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),_(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(s(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?c(g,m,x,b):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Ze&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Ze&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);const x=t.get(m),b=x.envMap,v=x.envMapRotation;b&&(g.envMap.value=b,Bi.copy(v),Bi.x*=-1,Bi.y*=-1,Bi.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Bi.y*=-1,Bi.z*=-1),g.envMapRotation.value.setFromMatrix4(lS.makeRotationFromEuler(Bi)),g.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function s(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,x,b){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*x,g.scale.value=b*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function d(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function u(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function p(g,m,x){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Ze&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=x.texture,g.transmissionSamplerSize.value.set(x.width,x.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function f(g,m){m.matcap&&(g.matcap.value=m.matcap)}function _(g,m){const x=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(x.matrixWorld),g.nearDistance.value=x.shadow.camera.near,g.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:o}}function uS(n,t,e,i){let o={},r={},s=[];const a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function c(x,b){const v=b.program;i.uniformBlockBinding(x,v)}function l(x,b){let v=o[x.id];v===void 0&&(f(x),v=d(x),o[x.id]=v,x.addEventListener("dispose",g));const w=b.program;i.updateUBOMapping(x,w);const E=t.render.frame;r[x.id]!==E&&(u(x),r[x.id]=E)}function d(x){const b=h();x.__bindingPointIndex=b;const v=n.createBuffer(),w=x.__size,E=x.usage;return n.bindBuffer(n.UNIFORM_BUFFER,v),n.bufferData(n.UNIFORM_BUFFER,w,E),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,b,v),v}function h(){for(let x=0;x<a;x++)if(s.indexOf(x)===-1)return s.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(x){const b=o[x.id],v=x.uniforms,w=x.__cache;n.bindBuffer(n.UNIFORM_BUFFER,b);for(let E=0,T=v.length;E<T;E++){const C=Array.isArray(v[E])?v[E]:[v[E]];for(let y=0,M=C.length;y<M;y++){const S=C[y];if(p(S,E,y,w)===!0){const P=S.__offset,I=Array.isArray(S.value)?S.value:[S.value];let N=0;for(let U=0;U<I.length;U++){const O=I[U],z=_(O);typeof O=="number"||typeof O=="boolean"?(S.__data[0]=O,n.bufferSubData(n.UNIFORM_BUFFER,P+N,S.__data)):O.isMatrix3?(S.__data[0]=O.elements[0],S.__data[1]=O.elements[1],S.__data[2]=O.elements[2],S.__data[3]=0,S.__data[4]=O.elements[3],S.__data[5]=O.elements[4],S.__data[6]=O.elements[5],S.__data[7]=0,S.__data[8]=O.elements[6],S.__data[9]=O.elements[7],S.__data[10]=O.elements[8],S.__data[11]=0):(O.toArray(S.__data,N),N+=z.storage/Float32Array.BYTES_PER_ELEMENT)}n.bufferSubData(n.UNIFORM_BUFFER,P,S.__data)}}}n.bindBuffer(n.UNIFORM_BUFFER,null)}function p(x,b,v,w){const E=x.value,T=b+"_"+v;if(w[T]===void 0)return typeof E=="number"||typeof E=="boolean"?w[T]=E:w[T]=E.clone(),!0;{const C=w[T];if(typeof E=="number"||typeof E=="boolean"){if(C!==E)return w[T]=E,!0}else if(C.equals(E)===!1)return C.copy(E),!0}return!1}function f(x){const b=x.uniforms;let v=0;const w=16;for(let T=0,C=b.length;T<C;T++){const y=Array.isArray(b[T])?b[T]:[b[T]];for(let M=0,S=y.length;M<S;M++){const P=y[M],I=Array.isArray(P.value)?P.value:[P.value];for(let N=0,U=I.length;N<U;N++){const O=I[N],z=_(O),B=v%w,Q=B%z.boundary,J=B+Q;v+=Q,J!==0&&w-J<z.storage&&(v+=w-J),P.__data=new Float32Array(z.storage/Float32Array.BYTES_PER_ELEMENT),P.__offset=v,v+=z.storage}}}const E=v%w;return E>0&&(v+=w-E),x.__size=v,x.__cache={},this}function _(x){const b={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(b.boundary=4,b.storage=4):x.isVector2?(b.boundary=8,b.storage=8):x.isVector3||x.isColor?(b.boundary=16,b.storage=12):x.isVector4?(b.boundary=16,b.storage=16):x.isMatrix3?(b.boundary=48,b.storage=48):x.isMatrix4?(b.boundary=64,b.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),b}function g(x){const b=x.target;b.removeEventListener("dispose",g);const v=s.indexOf(b.__bindingPointIndex);s.splice(v,1),n.deleteBuffer(o[b.id]),delete o[b.id],delete r[b.id]}function m(){for(const x in o)n.deleteBuffer(o[x]);s=[],o={},r={}}return{bind:c,update:l,dispose:m}}class hS{constructor(t={}){const{canvas:e=Q_(),context:i=null,depth:o=!0,stencil:r=!1,alpha:s=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:d="default",failIfMajorPerformanceCaveat:h=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=s;const f=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const x=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=un,this.toneMapping=Ai,this.toneMappingExposure=1;const v=this;let w=!1,E=0,T=0,C=null,y=-1,M=null;const S=new Ee,P=new Ee;let I=null;const N=new Rt(0);let U=0,O=e.width,z=e.height,B=1,Q=null,J=null;const ct=new Ee(0,0,O,z),at=new Ee(0,0,O,z);let ht=!1;const k=new lu;let V=!1,$=!1;const q=new fe,W=new fe,Z=new X,dt=new Ee,yt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let _t=!1;function pt(){return C===null?B:1}let F=i;function bt(L,Y){return e.getContext(L,Y)}try{const L={alpha:!0,depth:o,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Zc}`),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",Nt,!1),e.addEventListener("webglcontextcreationerror",Dt,!1),F===null){const Y="webgl2";if(F=bt(Y,L),F===null)throw bt(Y)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}let gt,xt,Mt,et,ot,D,A,H,tt,ut,st,At,mt,St,kt,rt,wt,Ut,Ot,Tt,$t,Xt,se,j;function Pt(){gt=new gy(F),gt.init(),Xt=new eS(F,gt),xt=new uy(F,gt,t,Xt),Mt=new Jb(F,gt),xt.reverseDepthBuffer&&u&&Mt.buffers.depth.setReversed(!0),et=new xy(F),ot=new Ob,D=new tS(F,gt,Mt,ot,xt,Xt,et),A=new dy(v),H=new my(v),tt=new Av(F),se=new ly(F,tt),ut=new _y(F,tt,et,se),st=new yy(F,ut,tt,et),Ot=new My(F,xt,D),rt=new hy(ot),At=new Fb(v,A,H,gt,xt,se,rt),mt=new cS(v,ot),St=new Bb,kt=new Xb(gt),Ut=new ay(v,A,H,Mt,st,p,c),wt=new Kb(v,st,xt),j=new uS(F,et,xt,Mt),Tt=new cy(F,gt,et),$t=new vy(F,gt,et),et.programs=At.programs,v.capabilities=xt,v.extensions=gt,v.properties=ot,v.renderLists=St,v.shadowMap=wt,v.state=Mt,v.info=et}Pt();const lt=new aS(v,F);this.xr=lt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const L=gt.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){const L=gt.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return B},this.setPixelRatio=function(L){L!==void 0&&(B=L,this.setSize(O,z,!1))},this.getSize=function(L){return L.set(O,z)},this.setSize=function(L,Y,nt=!0){if(lt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}O=L,z=Y,e.width=Math.floor(L*B),e.height=Math.floor(Y*B),nt===!0&&(e.style.width=L+"px",e.style.height=Y+"px"),this.setViewport(0,0,L,Y)},this.getDrawingBufferSize=function(L){return L.set(O*B,z*B).floor()},this.setDrawingBufferSize=function(L,Y,nt){O=L,z=Y,B=nt,e.width=Math.floor(L*nt),e.height=Math.floor(Y*nt),this.setViewport(0,0,L,Y)},this.getCurrentViewport=function(L){return L.copy(S)},this.getViewport=function(L){return L.copy(ct)},this.setViewport=function(L,Y,nt,it){L.isVector4?ct.set(L.x,L.y,L.z,L.w):ct.set(L,Y,nt,it),Mt.viewport(S.copy(ct).multiplyScalar(B).round())},this.getScissor=function(L){return L.copy(at)},this.setScissor=function(L,Y,nt,it){L.isVector4?at.set(L.x,L.y,L.z,L.w):at.set(L,Y,nt,it),Mt.scissor(P.copy(at).multiplyScalar(B).round())},this.getScissorTest=function(){return ht},this.setScissorTest=function(L){Mt.setScissorTest(ht=L)},this.setOpaqueSort=function(L){Q=L},this.setTransparentSort=function(L){J=L},this.getClearColor=function(L){return L.copy(Ut.getClearColor())},this.setClearColor=function(){Ut.setClearColor.apply(Ut,arguments)},this.getClearAlpha=function(){return Ut.getClearAlpha()},this.setClearAlpha=function(){Ut.setClearAlpha.apply(Ut,arguments)},this.clear=function(L=!0,Y=!0,nt=!0){let it=0;if(L){let K=!1;if(C!==null){const Et=C.texture.format;K=Et===ru||Et===ou||Et===iu}if(K){const Et=C.texture.type,Lt=Et===Fn||Et===to||Et===Cr||Et===Go||Et===tu||Et===eu,zt=Ut.getClearColor(),Ht=Ut.getClearAlpha(),qt=zt.r,Kt=zt.g,Gt=zt.b;Lt?(f[0]=qt,f[1]=Kt,f[2]=Gt,f[3]=Ht,F.clearBufferuiv(F.COLOR,0,f)):(_[0]=qt,_[1]=Kt,_[2]=Gt,_[3]=Ht,F.clearBufferiv(F.COLOR,0,_))}else it|=F.COLOR_BUFFER_BIT}Y&&(it|=F.DEPTH_BUFFER_BIT),nt&&(it|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(it)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",Nt,!1),e.removeEventListener("webglcontextcreationerror",Dt,!1),St.dispose(),kt.dispose(),ot.dispose(),A.dispose(),H.dispose(),st.dispose(),se.dispose(),j.dispose(),At.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",mu),lt.removeEventListener("sessionend",gu),Di.stop()};function ft(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),w=!0}function Nt(){console.log("THREE.WebGLRenderer: Context Restored."),w=!1;const L=et.autoReset,Y=wt.enabled,nt=wt.autoUpdate,it=wt.needsUpdate,K=wt.type;Pt(),et.autoReset=L,wt.enabled=Y,wt.autoUpdate=nt,wt.needsUpdate=it,wt.type=K}function Dt(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function Yt(L){const Y=L.target;Y.removeEventListener("dispose",Yt),we(Y)}function we(L){ze(L),ot.remove(L)}function ze(L){const Y=ot.get(L).programs;Y!==void 0&&(Y.forEach(function(nt){At.releaseProgram(nt)}),L.isShaderMaterial&&At.releaseShaderCache(L))}this.renderBufferDirect=function(L,Y,nt,it,K,Et){Y===null&&(Y=yt);const Lt=K.isMesh&&K.matrixWorld.determinant()<0,zt=Xp(L,Y,nt,it,K);Mt.setMaterial(it,Lt);let Ht=nt.index,qt=1;if(it.wireframe===!0){if(Ht=ut.getWireframeAttribute(nt),Ht===void 0)return;qt=2}const Kt=nt.drawRange,Gt=nt.attributes.position;let re=Kt.start*qt,me=(Kt.start+Kt.count)*qt;Et!==null&&(re=Math.max(re,Et.start*qt),me=Math.min(me,(Et.start+Et.count)*qt)),Ht!==null?(re=Math.max(re,0),me=Math.min(me,Ht.count)):Gt!=null&&(re=Math.max(re,0),me=Math.min(me,Gt.count));const _e=me-re;if(_e<0||_e===1/0)return;se.setup(K,it,zt,nt,Ht);let Qe,ae=Tt;if(Ht!==null&&(Qe=tt.get(Ht),ae=$t,ae.setIndex(Qe)),K.isMesh)it.wireframe===!0?(Mt.setLineWidth(it.wireframeLinewidth*pt()),ae.setMode(F.LINES)):ae.setMode(F.TRIANGLES);else if(K.isLine){let Vt=it.linewidth;Vt===void 0&&(Vt=1),Mt.setLineWidth(Vt*pt()),K.isLineSegments?ae.setMode(F.LINES):K.isLineLoop?ae.setMode(F.LINE_LOOP):ae.setMode(F.LINE_STRIP)}else K.isPoints?ae.setMode(F.POINTS):K.isSprite&&ae.setMode(F.TRIANGLES);if(K.isBatchedMesh)if(K._multiDrawInstances!==null)ae.renderMultiDrawInstances(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount,K._multiDrawInstances);else if(gt.get("WEBGL_multi_draw"))ae.renderMultiDraw(K._multiDrawStarts,K._multiDrawCounts,K._multiDrawCount);else{const Vt=K._multiDrawStarts,zn=K._multiDrawCounts,le=K._multiDrawCount,bn=Ht?tt.get(Ht).bytesPerElement:1,ao=ot.get(it).currentProgram.getUniforms();for(let sn=0;sn<le;sn++)ao.setValue(F,"_gl_DrawID",sn),ae.render(Vt[sn]/bn,zn[sn])}else if(K.isInstancedMesh)ae.renderInstances(re,_e,K.count);else if(nt.isInstancedBufferGeometry){const Vt=nt._maxInstanceCount!==void 0?nt._maxInstanceCount:1/0,zn=Math.min(nt.instanceCount,Vt);ae.renderInstances(re,_e,zn)}else ae.render(re,_e)};function ce(L,Y,nt){L.transparent===!0&&L.side===rn&&L.forceSinglePass===!1?(L.side=Ze,L.needsUpdate=!0,Or(L,Y,nt),L.side=Pi,L.needsUpdate=!0,Or(L,Y,nt),L.side=rn):Or(L,Y,nt)}this.compile=function(L,Y,nt=null){nt===null&&(nt=L),m=kt.get(nt),m.init(Y),b.push(m),nt.traverseVisible(function(K){K.isLight&&K.layers.test(Y.layers)&&(m.pushLight(K),K.castShadow&&m.pushShadow(K))}),L!==nt&&L.traverseVisible(function(K){K.isLight&&K.layers.test(Y.layers)&&(m.pushLight(K),K.castShadow&&m.pushShadow(K))}),m.setupLights();const it=new Set;return L.traverse(function(K){if(!(K.isMesh||K.isPoints||K.isLine||K.isSprite))return;const Et=K.material;if(Et)if(Array.isArray(Et))for(let Lt=0;Lt<Et.length;Lt++){const zt=Et[Lt];ce(zt,nt,K),it.add(zt)}else ce(Et,nt,K),it.add(Et)}),b.pop(),m=null,it},this.compileAsync=function(L,Y,nt=null){const it=this.compile(L,Y,nt);return new Promise(K=>{function Et(){if(it.forEach(function(Lt){ot.get(Lt).currentProgram.isReady()&&it.delete(Lt)}),it.size===0){K(L);return}setTimeout(Et,10)}gt.get("KHR_parallel_shader_compile")!==null?Et():setTimeout(Et,10)})};let yn=null;function Bn(L){yn&&yn(L)}function mu(){Di.stop()}function gu(){Di.start()}const Di=new lp;Di.setAnimationLoop(Bn),typeof self<"u"&&Di.setContext(self),this.setAnimationLoop=function(L){yn=L,lt.setAnimationLoop(L),L===null?Di.stop():Di.start()},lt.addEventListener("sessionstart",mu),lt.addEventListener("sessionend",gu),this.render=function(L,Y){if(Y!==void 0&&Y.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(Y),Y=lt.getCamera()),L.isScene===!0&&L.onBeforeRender(v,L,Y,C),m=kt.get(L,b.length),m.init(Y),b.push(m),W.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),k.setFromProjectionMatrix(W),$=this.localClippingEnabled,V=rt.init(this.clippingPlanes,$),g=St.get(L,x.length),g.init(),x.push(g),lt.enabled===!0&&lt.isPresenting===!0){const Et=v.xr.getDepthSensingMesh();Et!==null&&xa(Et,Y,-1/0,v.sortObjects)}xa(L,Y,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort(Q,J),_t=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,_t&&Ut.addToRenderList(g,L),this.info.render.frame++,V===!0&&rt.beginShadows();const nt=m.state.shadowsArray;wt.render(nt,L,Y),V===!0&&rt.endShadows(),this.info.autoReset===!0&&this.info.reset();const it=g.opaque,K=g.transmissive;if(m.setupLights(),Y.isArrayCamera){const Et=Y.cameras;if(K.length>0)for(let Lt=0,zt=Et.length;Lt<zt;Lt++){const Ht=Et[Lt];vu(it,K,L,Ht)}_t&&Ut.render(L);for(let Lt=0,zt=Et.length;Lt<zt;Lt++){const Ht=Et[Lt];_u(g,L,Ht,Ht.viewport)}}else K.length>0&&vu(it,K,L,Y),_t&&Ut.render(L),_u(g,L,Y);C!==null&&(D.updateMultisampleRenderTarget(C),D.updateRenderTargetMipmap(C)),L.isScene===!0&&L.onAfterRender(v,L,Y),se.resetDefaultState(),y=-1,M=null,b.pop(),b.length>0?(m=b[b.length-1],V===!0&&rt.setGlobalState(v.clippingPlanes,m.state.camera)):m=null,x.pop(),x.length>0?g=x[x.length-1]:g=null};function xa(L,Y,nt,it){if(L.visible===!1)return;if(L.layers.test(Y.layers)){if(L.isGroup)nt=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(Y);else if(L.isLight)m.pushLight(L),L.castShadow&&m.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||k.intersectsSprite(L)){it&&dt.setFromMatrixPosition(L.matrixWorld).applyMatrix4(W);const Lt=st.update(L),zt=L.material;zt.visible&&g.push(L,Lt,zt,nt,dt.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||k.intersectsObject(L))){const Lt=st.update(L),zt=L.material;if(it&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),dt.copy(L.boundingSphere.center)):(Lt.boundingSphere===null&&Lt.computeBoundingSphere(),dt.copy(Lt.boundingSphere.center)),dt.applyMatrix4(L.matrixWorld).applyMatrix4(W)),Array.isArray(zt)){const Ht=Lt.groups;for(let qt=0,Kt=Ht.length;qt<Kt;qt++){const Gt=Ht[qt],re=zt[Gt.materialIndex];re&&re.visible&&g.push(L,Lt,re,nt,dt.z,Gt)}}else zt.visible&&g.push(L,Lt,zt,nt,dt.z,null)}}const Et=L.children;for(let Lt=0,zt=Et.length;Lt<zt;Lt++)xa(Et[Lt],Y,nt,it)}function _u(L,Y,nt,it){const K=L.opaque,Et=L.transmissive,Lt=L.transparent;m.setupLightsView(nt),V===!0&&rt.setGlobalState(v.clippingPlanes,nt),it&&Mt.viewport(S.copy(it)),K.length>0&&Fr(K,Y,nt),Et.length>0&&Fr(Et,Y,nt),Lt.length>0&&Fr(Lt,Y,nt),Mt.buffers.depth.setTest(!0),Mt.buffers.depth.setMask(!0),Mt.buffers.color.setMask(!0),Mt.setPolygonOffset(!1)}function vu(L,Y,nt,it){if((nt.isScene===!0?nt.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[it.id]===void 0&&(m.state.transmissionRenderTarget[it.id]=new eo(1,1,{generateMipmaps:!0,type:gt.has("EXT_color_buffer_half_float")||gt.has("EXT_color_buffer_float")?Lr:Fn,minFilter:$i,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));const Et=m.state.transmissionRenderTarget[it.id],Lt=it.viewport||S;Et.setSize(Lt.z,Lt.w);const zt=v.getRenderTarget();v.setRenderTarget(Et),v.getClearColor(N),U=v.getClearAlpha(),U<1&&v.setClearColor(16777215,.5),v.clear(),_t&&Ut.render(nt);const Ht=v.toneMapping;v.toneMapping=Ai;const qt=it.viewport;if(it.viewport!==void 0&&(it.viewport=void 0),m.setupLightsView(it),V===!0&&rt.setGlobalState(v.clippingPlanes,it),Fr(L,nt,it),D.updateMultisampleRenderTarget(Et),D.updateRenderTargetMipmap(Et),gt.has("WEBGL_multisampled_render_to_texture")===!1){let Kt=!1;for(let Gt=0,re=Y.length;Gt<re;Gt++){const me=Y[Gt],_e=me.object,Qe=me.geometry,ae=me.material,Vt=me.group;if(ae.side===rn&&_e.layers.test(it.layers)){const zn=ae.side;ae.side=Ze,ae.needsUpdate=!0,xu(_e,nt,it,Qe,ae,Vt),ae.side=zn,ae.needsUpdate=!0,Kt=!0}}Kt===!0&&(D.updateMultisampleRenderTarget(Et),D.updateRenderTargetMipmap(Et))}v.setRenderTarget(zt),v.setClearColor(N,U),qt!==void 0&&(it.viewport=qt),v.toneMapping=Ht}function Fr(L,Y,nt){const it=Y.isScene===!0?Y.overrideMaterial:null;for(let K=0,Et=L.length;K<Et;K++){const Lt=L[K],zt=Lt.object,Ht=Lt.geometry,qt=it===null?Lt.material:it,Kt=Lt.group;zt.layers.test(nt.layers)&&xu(zt,Y,nt,Ht,qt,Kt)}}function xu(L,Y,nt,it,K,Et){L.onBeforeRender(v,Y,nt,it,K,Et),L.modelViewMatrix.multiplyMatrices(nt.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),K.onBeforeRender(v,Y,nt,it,L,Et),K.transparent===!0&&K.side===rn&&K.forceSinglePass===!1?(K.side=Ze,K.needsUpdate=!0,v.renderBufferDirect(nt,Y,it,K,L,Et),K.side=Pi,K.needsUpdate=!0,v.renderBufferDirect(nt,Y,it,K,L,Et),K.side=rn):v.renderBufferDirect(nt,Y,it,K,L,Et),L.onAfterRender(v,Y,nt,it,K,Et)}function Or(L,Y,nt){Y.isScene!==!0&&(Y=yt);const it=ot.get(L),K=m.state.lights,Et=m.state.shadowsArray,Lt=K.state.version,zt=At.getParameters(L,K.state,Et,Y,nt),Ht=At.getProgramCacheKey(zt);let qt=it.programs;it.environment=L.isMeshStandardMaterial?Y.environment:null,it.fog=Y.fog,it.envMap=(L.isMeshStandardMaterial?H:A).get(L.envMap||it.environment),it.envMapRotation=it.environment!==null&&L.envMap===null?Y.environmentRotation:L.envMapRotation,qt===void 0&&(L.addEventListener("dispose",Yt),qt=new Map,it.programs=qt);let Kt=qt.get(Ht);if(Kt!==void 0){if(it.currentProgram===Kt&&it.lightsStateVersion===Lt)return yu(L,zt),Kt}else zt.uniforms=At.getUniforms(L),L.onBeforeCompile(zt,v),Kt=At.acquireProgram(zt,Ht),qt.set(Ht,Kt),it.uniforms=zt.uniforms;const Gt=it.uniforms;return(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(Gt.clippingPlanes=rt.uniform),yu(L,zt),it.needsLights=qp(L),it.lightsStateVersion=Lt,it.needsLights&&(Gt.ambientLightColor.value=K.state.ambient,Gt.lightProbe.value=K.state.probe,Gt.directionalLights.value=K.state.directional,Gt.directionalLightShadows.value=K.state.directionalShadow,Gt.spotLights.value=K.state.spot,Gt.spotLightShadows.value=K.state.spotShadow,Gt.rectAreaLights.value=K.state.rectArea,Gt.ltc_1.value=K.state.rectAreaLTC1,Gt.ltc_2.value=K.state.rectAreaLTC2,Gt.pointLights.value=K.state.point,Gt.pointLightShadows.value=K.state.pointShadow,Gt.hemisphereLights.value=K.state.hemi,Gt.directionalShadowMap.value=K.state.directionalShadowMap,Gt.directionalShadowMatrix.value=K.state.directionalShadowMatrix,Gt.spotShadowMap.value=K.state.spotShadowMap,Gt.spotLightMatrix.value=K.state.spotLightMatrix,Gt.spotLightMap.value=K.state.spotLightMap,Gt.pointShadowMap.value=K.state.pointShadowMap,Gt.pointShadowMatrix.value=K.state.pointShadowMatrix),it.currentProgram=Kt,it.uniformsList=null,Kt}function Mu(L){if(L.uniformsList===null){const Y=L.currentProgram.getUniforms();L.uniformsList=zs.seqWithValue(Y.seq,L.uniforms)}return L.uniformsList}function yu(L,Y){const nt=ot.get(L);nt.outputColorSpace=Y.outputColorSpace,nt.batching=Y.batching,nt.batchingColor=Y.batchingColor,nt.instancing=Y.instancing,nt.instancingColor=Y.instancingColor,nt.instancingMorph=Y.instancingMorph,nt.skinning=Y.skinning,nt.morphTargets=Y.morphTargets,nt.morphNormals=Y.morphNormals,nt.morphColors=Y.morphColors,nt.morphTargetsCount=Y.morphTargetsCount,nt.numClippingPlanes=Y.numClippingPlanes,nt.numIntersection=Y.numClipIntersection,nt.vertexAlphas=Y.vertexAlphas,nt.vertexTangents=Y.vertexTangents,nt.toneMapping=Y.toneMapping}function Xp(L,Y,nt,it,K){Y.isScene!==!0&&(Y=yt),D.resetTextureUnits();const Et=Y.fog,Lt=it.isMeshStandardMaterial?Y.environment:null,zt=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Yo,Ht=(it.isMeshStandardMaterial?H:A).get(it.envMap||Lt),qt=it.vertexColors===!0&&!!nt.attributes.color&&nt.attributes.color.itemSize===4,Kt=!!nt.attributes.tangent&&(!!it.normalMap||it.anisotropy>0),Gt=!!nt.morphAttributes.position,re=!!nt.morphAttributes.normal,me=!!nt.morphAttributes.color;let _e=Ai;it.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(_e=v.toneMapping);const Qe=nt.morphAttributes.position||nt.morphAttributes.normal||nt.morphAttributes.color,ae=Qe!==void 0?Qe.length:0,Vt=ot.get(it),zn=m.state.lights;if(V===!0&&($===!0||L!==M)){const fn=L===M&&it.id===y;rt.setState(it,L,fn)}let le=!1;it.version===Vt.__version?(Vt.needsLights&&Vt.lightsStateVersion!==zn.state.version||Vt.outputColorSpace!==zt||K.isBatchedMesh&&Vt.batching===!1||!K.isBatchedMesh&&Vt.batching===!0||K.isBatchedMesh&&Vt.batchingColor===!0&&K.colorTexture===null||K.isBatchedMesh&&Vt.batchingColor===!1&&K.colorTexture!==null||K.isInstancedMesh&&Vt.instancing===!1||!K.isInstancedMesh&&Vt.instancing===!0||K.isSkinnedMesh&&Vt.skinning===!1||!K.isSkinnedMesh&&Vt.skinning===!0||K.isInstancedMesh&&Vt.instancingColor===!0&&K.instanceColor===null||K.isInstancedMesh&&Vt.instancingColor===!1&&K.instanceColor!==null||K.isInstancedMesh&&Vt.instancingMorph===!0&&K.morphTexture===null||K.isInstancedMesh&&Vt.instancingMorph===!1&&K.morphTexture!==null||Vt.envMap!==Ht||it.fog===!0&&Vt.fog!==Et||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==rt.numPlanes||Vt.numIntersection!==rt.numIntersection)||Vt.vertexAlphas!==qt||Vt.vertexTangents!==Kt||Vt.morphTargets!==Gt||Vt.morphNormals!==re||Vt.morphColors!==me||Vt.toneMapping!==_e||Vt.morphTargetsCount!==ae)&&(le=!0):(le=!0,Vt.__version=it.version);let bn=Vt.currentProgram;le===!0&&(bn=Or(it,Y,K));let ao=!1,sn=!1,Jo=!1;const ve=bn.getUniforms(),Dn=Vt.uniforms;if(Mt.useProgram(bn.program)&&(ao=!0,sn=!0,Jo=!0),it.id!==y&&(y=it.id,sn=!0),ao||M!==L){Mt.buffers.depth.getReversed()?(q.copy(L.projectionMatrix),ev(q),nv(q),ve.setValue(F,"projectionMatrix",q)):ve.setValue(F,"projectionMatrix",L.projectionMatrix),ve.setValue(F,"viewMatrix",L.matrixWorldInverse);const ii=ve.map.cameraPosition;ii!==void 0&&ii.setValue(F,Z.setFromMatrixPosition(L.matrixWorld)),xt.logarithmicDepthBuffer&&ve.setValue(F,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(it.isMeshPhongMaterial||it.isMeshToonMaterial||it.isMeshLambertMaterial||it.isMeshBasicMaterial||it.isMeshStandardMaterial||it.isShaderMaterial)&&ve.setValue(F,"isOrthographic",L.isOrthographicCamera===!0),M!==L&&(M=L,sn=!0,Jo=!0)}if(K.isSkinnedMesh){ve.setOptional(F,K,"bindMatrix"),ve.setOptional(F,K,"bindMatrixInverse");const fn=K.skeleton;fn&&(fn.boneTexture===null&&fn.computeBoneTexture(),ve.setValue(F,"boneTexture",fn.boneTexture,D))}K.isBatchedMesh&&(ve.setOptional(F,K,"batchingTexture"),ve.setValue(F,"batchingTexture",K._matricesTexture,D),ve.setOptional(F,K,"batchingIdTexture"),ve.setValue(F,"batchingIdTexture",K._indirectTexture,D),ve.setOptional(F,K,"batchingColorTexture"),K._colorsTexture!==null&&ve.setValue(F,"batchingColorTexture",K._colorsTexture,D));const Qo=nt.morphAttributes;if((Qo.position!==void 0||Qo.normal!==void 0||Qo.color!==void 0)&&Ot.update(K,nt,bn),(sn||Vt.receiveShadow!==K.receiveShadow)&&(Vt.receiveShadow=K.receiveShadow,ve.setValue(F,"receiveShadow",K.receiveShadow)),it.isMeshGouraudMaterial&&it.envMap!==null&&(Dn.envMap.value=Ht,Dn.flipEnvMap.value=Ht.isCubeTexture&&Ht.isRenderTargetTexture===!1?-1:1),it.isMeshStandardMaterial&&it.envMap===null&&Y.environment!==null&&(Dn.envMapIntensity.value=Y.environmentIntensity),sn&&(ve.setValue(F,"toneMappingExposure",v.toneMappingExposure),Vt.needsLights&&jp(Dn,Jo),Et&&it.fog===!0&&mt.refreshFogUniforms(Dn,Et),mt.refreshMaterialUniforms(Dn,it,B,z,m.state.transmissionRenderTarget[L.id]),zs.upload(F,Mu(Vt),Dn,D)),it.isShaderMaterial&&it.uniformsNeedUpdate===!0&&(zs.upload(F,Mu(Vt),Dn,D),it.uniformsNeedUpdate=!1),it.isSpriteMaterial&&ve.setValue(F,"center",K.center),ve.setValue(F,"modelViewMatrix",K.modelViewMatrix),ve.setValue(F,"normalMatrix",K.normalMatrix),ve.setValue(F,"modelMatrix",K.matrixWorld),it.isShaderMaterial||it.isRawShaderMaterial){const fn=it.uniformsGroups;for(let ii=0,oi=fn.length;ii<oi;ii++){const bu=fn[ii];j.update(bu,bn),j.bind(bu,bn)}}return bn}function jp(L,Y){L.ambientLightColor.needsUpdate=Y,L.lightProbe.needsUpdate=Y,L.directionalLights.needsUpdate=Y,L.directionalLightShadows.needsUpdate=Y,L.pointLights.needsUpdate=Y,L.pointLightShadows.needsUpdate=Y,L.spotLights.needsUpdate=Y,L.spotLightShadows.needsUpdate=Y,L.rectAreaLights.needsUpdate=Y,L.hemisphereLights.needsUpdate=Y}function qp(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(L,Y,nt){ot.get(L.texture).__webglTexture=Y,ot.get(L.depthTexture).__webglTexture=nt;const it=ot.get(L);it.__hasExternalTextures=!0,it.__autoAllocateDepthBuffer=nt===void 0,it.__autoAllocateDepthBuffer||gt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),it.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(L,Y){const nt=ot.get(L);nt.__webglFramebuffer=Y,nt.__useDefaultFramebuffer=Y===void 0},this.setRenderTarget=function(L,Y=0,nt=0){C=L,E=Y,T=nt;let it=!0,K=null,Et=!1,Lt=!1;if(L){const Ht=ot.get(L);if(Ht.__useDefaultFramebuffer!==void 0)Mt.bindFramebuffer(F.FRAMEBUFFER,null),it=!1;else if(Ht.__webglFramebuffer===void 0)D.setupRenderTarget(L);else if(Ht.__hasExternalTextures)D.rebindTextures(L,ot.get(L.texture).__webglTexture,ot.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){const Gt=L.depthTexture;if(Ht.__boundDepthTexture!==Gt){if(Gt!==null&&ot.has(Gt)&&(L.width!==Gt.image.width||L.height!==Gt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");D.setupDepthRenderbuffer(L)}}const qt=L.texture;(qt.isData3DTexture||qt.isDataArrayTexture||qt.isCompressedArrayTexture)&&(Lt=!0);const Kt=ot.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(Kt[Y])?K=Kt[Y][nt]:K=Kt[Y],Et=!0):L.samples>0&&D.useMultisampledRTT(L)===!1?K=ot.get(L).__webglMultisampledFramebuffer:Array.isArray(Kt)?K=Kt[nt]:K=Kt,S.copy(L.viewport),P.copy(L.scissor),I=L.scissorTest}else S.copy(ct).multiplyScalar(B).floor(),P.copy(at).multiplyScalar(B).floor(),I=ht;if(Mt.bindFramebuffer(F.FRAMEBUFFER,K)&&it&&Mt.drawBuffers(L,K),Mt.viewport(S),Mt.scissor(P),Mt.setScissorTest(I),Et){const Ht=ot.get(L.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+Y,Ht.__webglTexture,nt)}else if(Lt){const Ht=ot.get(L.texture),qt=Y||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ht.__webglTexture,nt||0,qt)}y=-1},this.readRenderTargetPixels=function(L,Y,nt,it,K,Et,Lt){if(!(L&&L.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let zt=ot.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Lt!==void 0&&(zt=zt[Lt]),zt){Mt.bindFramebuffer(F.FRAMEBUFFER,zt);try{const Ht=L.texture,qt=Ht.format,Kt=Ht.type;if(!xt.textureFormatReadable(qt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!xt.textureTypeReadable(Kt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}Y>=0&&Y<=L.width-it&&nt>=0&&nt<=L.height-K&&F.readPixels(Y,nt,it,K,Xt.convert(qt),Xt.convert(Kt),Et)}finally{const Ht=C!==null?ot.get(C).__webglFramebuffer:null;Mt.bindFramebuffer(F.FRAMEBUFFER,Ht)}}},this.readRenderTargetPixelsAsync=async function(L,Y,nt,it,K,Et,Lt){if(!(L&&L.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let zt=ot.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Lt!==void 0&&(zt=zt[Lt]),zt){const Ht=L.texture,qt=Ht.format,Kt=Ht.type;if(!xt.textureFormatReadable(qt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!xt.textureTypeReadable(Kt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(Y>=0&&Y<=L.width-it&&nt>=0&&nt<=L.height-K){Mt.bindFramebuffer(F.FRAMEBUFFER,zt);const Gt=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Gt),F.bufferData(F.PIXEL_PACK_BUFFER,Et.byteLength,F.STREAM_READ),F.readPixels(Y,nt,it,K,Xt.convert(qt),Xt.convert(Kt),0);const re=C!==null?ot.get(C).__webglFramebuffer:null;Mt.bindFramebuffer(F.FRAMEBUFFER,re);const me=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await tv(F,me,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Gt),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,Et),F.deleteBuffer(Gt),F.deleteSync(me),Et}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(L,Y=null,nt=0){L.isTexture!==!0&&(_r("WebGLRenderer: copyFramebufferToTexture function signature has changed."),Y=arguments[0]||null,L=arguments[1]);const it=Math.pow(2,-nt),K=Math.floor(L.image.width*it),Et=Math.floor(L.image.height*it),Lt=Y!==null?Y.x:0,zt=Y!==null?Y.y:0;D.setTexture2D(L,0),F.copyTexSubImage2D(F.TEXTURE_2D,nt,0,0,Lt,zt,K,Et),Mt.unbindTexture()},this.copyTextureToTexture=function(L,Y,nt=null,it=null,K=0){L.isTexture!==!0&&(_r("WebGLRenderer: copyTextureToTexture function signature has changed."),it=arguments[0]||null,L=arguments[1],Y=arguments[2],K=arguments[3]||0,nt=null);let Et,Lt,zt,Ht,qt,Kt,Gt,re,me;const _e=L.isCompressedTexture?L.mipmaps[K]:L.image;nt!==null?(Et=nt.max.x-nt.min.x,Lt=nt.max.y-nt.min.y,zt=nt.isBox3?nt.max.z-nt.min.z:1,Ht=nt.min.x,qt=nt.min.y,Kt=nt.isBox3?nt.min.z:0):(Et=_e.width,Lt=_e.height,zt=_e.depth||1,Ht=0,qt=0,Kt=0),it!==null?(Gt=it.x,re=it.y,me=it.z):(Gt=0,re=0,me=0);const Qe=Xt.convert(Y.format),ae=Xt.convert(Y.type);let Vt;Y.isData3DTexture?(D.setTexture3D(Y,0),Vt=F.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(D.setTexture2DArray(Y,0),Vt=F.TEXTURE_2D_ARRAY):(D.setTexture2D(Y,0),Vt=F.TEXTURE_2D),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,Y.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,Y.unpackAlignment);const zn=F.getParameter(F.UNPACK_ROW_LENGTH),le=F.getParameter(F.UNPACK_IMAGE_HEIGHT),bn=F.getParameter(F.UNPACK_SKIP_PIXELS),ao=F.getParameter(F.UNPACK_SKIP_ROWS),sn=F.getParameter(F.UNPACK_SKIP_IMAGES);F.pixelStorei(F.UNPACK_ROW_LENGTH,_e.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,_e.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,Ht),F.pixelStorei(F.UNPACK_SKIP_ROWS,qt),F.pixelStorei(F.UNPACK_SKIP_IMAGES,Kt);const Jo=L.isDataArrayTexture||L.isData3DTexture,ve=Y.isDataArrayTexture||Y.isData3DTexture;if(L.isRenderTargetTexture||L.isDepthTexture){const Dn=ot.get(L),Qo=ot.get(Y),fn=ot.get(Dn.__renderTarget),ii=ot.get(Qo.__renderTarget);Mt.bindFramebuffer(F.READ_FRAMEBUFFER,fn.__webglFramebuffer),Mt.bindFramebuffer(F.DRAW_FRAMEBUFFER,ii.__webglFramebuffer);for(let oi=0;oi<zt;oi++)Jo&&F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ot.get(L).__webglTexture,K,Kt+oi),L.isDepthTexture?(ve&&F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ot.get(Y).__webglTexture,K,me+oi),F.blitFramebuffer(Ht,qt,Et,Lt,Gt,re,Et,Lt,F.DEPTH_BUFFER_BIT,F.NEAREST)):ve?F.copyTexSubImage3D(Vt,K,Gt,re,me+oi,Ht,qt,Et,Lt):F.copyTexSubImage2D(Vt,K,Gt,re,me+oi,Ht,qt,Et,Lt);Mt.bindFramebuffer(F.READ_FRAMEBUFFER,null),Mt.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else ve?L.isDataTexture||L.isData3DTexture?F.texSubImage3D(Vt,K,Gt,re,me,Et,Lt,zt,Qe,ae,_e.data):Y.isCompressedArrayTexture?F.compressedTexSubImage3D(Vt,K,Gt,re,me,Et,Lt,zt,Qe,_e.data):F.texSubImage3D(Vt,K,Gt,re,me,Et,Lt,zt,Qe,ae,_e):L.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,K,Gt,re,Et,Lt,Qe,ae,_e.data):L.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,K,Gt,re,_e.width,_e.height,Qe,_e.data):F.texSubImage2D(F.TEXTURE_2D,K,Gt,re,Et,Lt,Qe,ae,_e);F.pixelStorei(F.UNPACK_ROW_LENGTH,zn),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,le),F.pixelStorei(F.UNPACK_SKIP_PIXELS,bn),F.pixelStorei(F.UNPACK_SKIP_ROWS,ao),F.pixelStorei(F.UNPACK_SKIP_IMAGES,sn),K===0&&Y.generateMipmaps&&F.generateMipmap(Vt),Mt.unbindTexture()},this.copyTextureToTexture3D=function(L,Y,nt=null,it=null,K=0){return L.isTexture!==!0&&(_r("WebGLRenderer: copyTextureToTexture3D function signature has changed."),nt=arguments[0]||null,it=arguments[1]||null,L=arguments[2],Y=arguments[3],K=arguments[4]||0),_r('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(L,Y,nt,it,K)},this.initRenderTarget=function(L){ot.get(L).__webglFramebuffer===void 0&&D.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?D.setTextureCube(L,0):L.isData3DTexture?D.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?D.setTexture2DArray(L,0):D.setTexture2D(L,0),Mt.unbindTexture()},this.resetState=function(){E=0,T=0,C=null,Mt.reset(),se.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Jn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}}class uu{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Rt(t),this.density=e}clone(){return new uu(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}}class dS extends Re{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Rn,this.environmentIntensity=1,this.environmentRotation=new Rn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class mp extends Je{constructor(t=null,e=1,i=1,o,r,s,a,c,l=hn,d=hn,h,u){super(null,s,a,c,l,d,o,r,h,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class $h extends xe{constructor(t,e,i,o=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=o}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const So=new fe,Yh=new fe,fs=[],Kh=new ro,fS=new fe,sr=new Me,ar=new so;class gp extends Me{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new $h(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let o=0;o<i;o++)this.setMatrixAt(o,fS)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ro),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,So),Kh.copy(t.boundingBox).applyMatrix4(So),this.boundingBox.union(Kh)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new so),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,So),ar.copy(t.boundingSphere).applyMatrix4(So),this.boundingSphere.union(ar)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const i=e.morphTargetInfluences,o=this.morphTexture.source.data.data,r=i.length+1,s=t*r+1;for(let a=0;a<i.length;a++)i[a]=o[s+a]}raycast(t,e){const i=this.matrixWorld,o=this.count;if(sr.geometry=this.geometry,sr.material=this.material,sr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ar.copy(this.boundingSphere),ar.applyMatrix4(i),t.ray.intersectsSphere(ar)!==!1))for(let r=0;r<o;r++){this.getMatrixAt(r,So),Yh.multiplyMatrices(i,So),sr.matrixWorld=Yh,sr.raycast(t,fs);for(let s=0,a=fs.length;s<a;s++){const c=fs[s];c.instanceId=r,c.object=this,e.push(c)}fs.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new $h(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const i=e.morphTargetInfluences,o=i.length+1;this.morphTexture===null&&(this.morphTexture=new mp(new Float32Array(o*this.count),o,this.count,nu,Nn));const r=this.morphTexture.source.data.data;let s=0;for(let l=0;l<i.length;l++)s+=i[l];const a=this.geometry.morphTargetsRelative?1:1-s,c=o*t;r[c]=a,r.set(i,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class Xo extends ni{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new Rt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}}const ta=new X,ea=new X,Zh=new fe,lr=new Nr,ps=new so,sl=new X,Jh=new X;class na extends Re{constructor(t=new ye,e=new Xo){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[0];for(let o=1,r=e.count;o<r;o++)ta.fromBufferAttribute(e,o-1),ea.fromBufferAttribute(e,o),i[o]=i[o-1],i[o]+=ta.distanceTo(ea);t.setAttribute("lineDistance",new Ae(i,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){const i=this.geometry,o=this.matrixWorld,r=t.params.Line.threshold,s=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),ps.copy(i.boundingSphere),ps.applyMatrix4(o),ps.radius+=r,t.ray.intersectsSphere(ps)===!1)return;Zh.copy(o).invert(),lr.copy(t.ray).applyMatrix4(Zh);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,d=i.index,u=i.attributes.position;if(d!==null){const p=Math.max(0,s.start),f=Math.min(d.count,s.start+s.count);for(let _=p,g=f-1;_<g;_+=l){const m=d.getX(_),x=d.getX(_+1),b=ms(this,t,lr,c,m,x);b&&e.push(b)}if(this.isLineLoop){const _=d.getX(f-1),g=d.getX(p),m=ms(this,t,lr,c,_,g);m&&e.push(m)}}else{const p=Math.max(0,s.start),f=Math.min(u.count,s.start+s.count);for(let _=p,g=f-1;_<g;_+=l){const m=ms(this,t,lr,c,_,_+1);m&&e.push(m)}if(this.isLineLoop){const _=ms(this,t,lr,c,f-1,p);_&&e.push(_)}}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const o=e[i[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=o.length;r<s;r++){const a=o[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function ms(n,t,e,i,o,r){const s=n.geometry.attributes.position;if(ta.fromBufferAttribute(s,o),ea.fromBufferAttribute(s,r),e.distanceSqToSegment(ta,ea,sl,Jh)>i)return;sl.applyMatrix4(n.matrixWorld);const c=t.ray.origin.distanceTo(sl);if(!(c<t.near||c>t.far))return{distance:c,point:Jh.clone().applyMatrix4(n.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:n}}const Qh=new X,td=new X;class _p extends na{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const t=this.geometry;if(t.index===null){const e=t.attributes.position,i=[];for(let o=0,r=e.count;o<r;o+=2)Qh.fromBufferAttribute(e,o),td.fromBufferAttribute(e,o+1),i[o]=o===0?0:i[o-1],i[o+1]=i[o]+Qh.distanceTo(td);t.setAttribute("lineDistance",new Ae(i,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class vp extends ni{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Rt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}const ed=new fe,vc=new Nr,gs=new so,_s=new X;class pS extends Re{constructor(t=new ye,e=new vp){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){const i=this.geometry,o=this.matrixWorld,r=t.params.Points.threshold,s=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),gs.copy(i.boundingSphere),gs.applyMatrix4(o),gs.radius+=r,t.ray.intersectsSphere(gs)===!1)return;ed.copy(o).invert(),vc.copy(t.ray).applyMatrix4(ed);const a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=i.index,h=i.attributes.position;if(l!==null){const u=Math.max(0,s.start),p=Math.min(l.count,s.start+s.count);for(let f=u,_=p;f<_;f++){const g=l.getX(f);_s.fromBufferAttribute(h,g),nd(_s,g,c,o,t,e,this)}}else{const u=Math.max(0,s.start),p=Math.min(h.count,s.start+s.count);for(let f=u,_=p;f<_;f++)_s.fromBufferAttribute(h,f),nd(_s,f,c,o,t,e,this)}}updateMorphTargets(){const e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){const o=e[i[0]];if(o!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=o.length;r<s;r++){const a=o[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}}function nd(n,t,e,i,o,r,s){const a=vc.distanceSqToPoint(n);if(a<e){const c=new X;vc.closestPointToPoint(n,c),c.applyMatrix4(i);const l=o.ray.origin.distanceTo(c);if(l<o.near||l>o.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:s})}}class Zi extends ye{constructor(t=1,e=1,i=1,o=32,r=1,s=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:o,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:c};const l=this;o=Math.floor(o),r=Math.floor(r);const d=[],h=[],u=[],p=[];let f=0;const _=[],g=i/2;let m=0;x(),s===!1&&(t>0&&b(!0),e>0&&b(!1)),this.setIndex(d),this.setAttribute("position",new Ae(h,3)),this.setAttribute("normal",new Ae(u,3)),this.setAttribute("uv",new Ae(p,2));function x(){const v=new X,w=new X;let E=0;const T=(e-t)/i;for(let C=0;C<=r;C++){const y=[],M=C/r,S=M*(e-t)+t;for(let P=0;P<=o;P++){const I=P/o,N=I*c+a,U=Math.sin(N),O=Math.cos(N);w.x=S*U,w.y=-M*i+g,w.z=S*O,h.push(w.x,w.y,w.z),v.set(U,T,O).normalize(),u.push(v.x,v.y,v.z),p.push(I,1-M),y.push(f++)}_.push(y)}for(let C=0;C<o;C++)for(let y=0;y<r;y++){const M=_[y][C],S=_[y+1][C],P=_[y+1][C+1],I=_[y][C+1];(t>0||y!==0)&&(d.push(M,S,I),E+=3),(e>0||y!==r-1)&&(d.push(S,P,I),E+=3)}l.addGroup(m,E,0),m+=E}function b(v){const w=f,E=new jt,T=new X;let C=0;const y=v===!0?t:e,M=v===!0?1:-1;for(let P=1;P<=o;P++)h.push(0,g*M,0),u.push(0,M,0),p.push(.5,.5),f++;const S=f;for(let P=0;P<=o;P++){const N=P/o*c+a,U=Math.cos(N),O=Math.sin(N);T.x=y*O,T.y=g*M,T.z=y*U,h.push(T.x,T.y,T.z),u.push(0,M,0),E.x=U*.5+.5,E.y=O*.5*M+.5,p.push(E.x,E.y),f++}for(let P=0;P<o;P++){const I=w+P,N=S+P;v===!0?d.push(N,N+1,I):d.push(N+1,N,I),C+=3}l.addGroup(m,C,v===!0?1:2),m+=C}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Zi(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class Fo extends Zi{constructor(t=1,e=1,i=32,o=1,r=!1,s=0,a=Math.PI*2){super(0,t,e,i,o,r,s,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:o,openEnded:r,thetaStart:s,thetaLength:a}}static fromJSON(t){return new Fo(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}}class hu extends ye{constructor(t=.5,e=1,i=32,o=1,r=0,s=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:o,thetaStart:r,thetaLength:s},i=Math.max(3,i),o=Math.max(1,o);const a=[],c=[],l=[],d=[];let h=t;const u=(e-t)/o,p=new X,f=new jt;for(let _=0;_<=o;_++){for(let g=0;g<=i;g++){const m=r+g/i*s;p.x=h*Math.cos(m),p.y=h*Math.sin(m),c.push(p.x,p.y,p.z),l.push(0,0,1),f.x=(p.x/e+1)/2,f.y=(p.y/e+1)/2,d.push(f.x,f.y)}h+=u}for(let _=0;_<o;_++){const g=_*(i+1);for(let m=0;m<i;m++){const x=m+g,b=x,v=x+i+1,w=x+i+2,E=x+1;a.push(b,v,E),a.push(v,w,E)}}this.setIndex(a),this.setAttribute("position",new Ae(c,3)),this.setAttribute("normal",new Ae(l,3)),this.setAttribute("uv",new Ae(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new hu(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}}class jo extends ye{constructor(t=1,e=32,i=16,o=0,r=Math.PI*2,s=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:o,phiLength:r,thetaStart:s,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));const c=Math.min(s+a,Math.PI);let l=0;const d=[],h=new X,u=new X,p=[],f=[],_=[],g=[];for(let m=0;m<=i;m++){const x=[],b=m/i;let v=0;m===0&&s===0?v=.5/e:m===i&&c===Math.PI&&(v=-.5/e);for(let w=0;w<=e;w++){const E=w/e;h.x=-t*Math.cos(o+E*r)*Math.sin(s+b*a),h.y=t*Math.cos(s+b*a),h.z=t*Math.sin(o+E*r)*Math.sin(s+b*a),f.push(h.x,h.y,h.z),u.copy(h).normalize(),_.push(u.x,u.y,u.z),g.push(E+v,1-b),x.push(l++)}d.push(x)}for(let m=0;m<i;m++)for(let x=0;x<e;x++){const b=d[m][x+1],v=d[m][x],w=d[m+1][x],E=d[m+1][x+1];(m!==0||s>0)&&p.push(b,v,E),(m!==i-1||c<Math.PI)&&p.push(v,w,E)}this.setIndex(p),this.setAttribute("position",new Ae(f,3)),this.setAttribute("normal",new Ae(_,3)),this.setAttribute("uv",new Ae(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new jo(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class mS extends ni{static get type(){return"ShadowMaterial"}constructor(t){super(),this.isShadowMaterial=!0,this.color=new Rt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class qn extends ni{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Rt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=su,this.normalScale=new jt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class gS extends ni{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new Rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Rt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=su,this.normalScale=new jt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Rn,this.combine=Jc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class xp extends Re{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Rt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class _S extends xp{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Re.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Rt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const al=new fe,id=new X,od=new X;class vS{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new jt(512,512),this.map=null,this.mapPass=null,this.matrix=new fe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new lu,this._frameExtents=new jt(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,i=this.matrix;id.setFromMatrixPosition(t.matrixWorld),e.position.copy(id),od.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(od),e.updateMatrixWorld(),al.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(al),i.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),i.multiply(al)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class xS extends vS{constructor(){super(new cp(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class MS extends xp{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Re.DEFAULT_UP),this.updateMatrix(),this.target=new Re,this.shadow=new xS}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}const rd=new fe;class yS{constructor(t,e,i=0,o=1/0){this.ray=new Nr(t,e),this.near=i,this.far=o,this.camera=null,this.layers=new au,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return rd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(rd),this}intersectObject(t,e=!0,i=[]){return xc(t,this,i,e),i.sort(sd),i}intersectObjects(t,e=!0,i=[]){for(let o=0,r=t.length;o<r;o++)xc(t[o],this,i,e);return i.sort(sd),i}}function sd(n,t){return n.distance-t.distance}function xc(n,t,e,i){let o=!0;if(n.layers.test(t.layers)&&n.raycast(t,e)===!1&&(o=!1),o===!0&&i===!0){const r=n.children;for(let s=0,a=r.length;s<a;s++)xc(r[s],t,e,!0)}}class ad{constructor(t=1,e=0,i=0){return this.radius=t,this.phi=e,this.theta=i,this}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Ke(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}class bS extends oo{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Zc}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Zc);const ld={type:"change"},du={type:"start"},Mp={type:"end"},vs=new Nr,cd=new _i,SS=Math.cos(70*J_.DEG2RAD),Ie=new X,nn=2*Math.PI,de={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},ll=1e-6;class wS extends bS{constructor(t,e=null){super(t,e),this.state=de.NONE,this.enabled=!0,this.target=new X,this.cursor=new X,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ti.ROTATE,MIDDLE:ti.DOLLY,RIGHT:ti.PAN},this.touches={ONE:yi.ROTATE,TWO:yi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new X,this._lastQuaternion=new no,this._lastTargetPosition=new X,this._quat=new no().setFromUnitVectors(t.up,new X(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ad,this._sphericalDelta=new ad,this._scale=1,this._panOffset=new X,this._rotateStart=new jt,this._rotateEnd=new jt,this._rotateDelta=new jt,this._panStart=new jt,this._panEnd=new jt,this._panDelta=new jt,this._dollyStart=new jt,this._dollyEnd=new jt,this._dollyDelta=new jt,this._dollyDirection=new X,this._mouse=new jt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=AS.bind(this),this._onPointerDown=ES.bind(this),this._onPointerUp=TS.bind(this),this._onContextMenu=NS.bind(this),this._onMouseWheel=PS.bind(this),this._onKeyDown=DS.bind(this),this._onTouchStart=LS.bind(this),this._onTouchMove=IS.bind(this),this._onMouseDown=CS.bind(this),this._onMouseMove=RS.bind(this),this._interceptControlDown=US.bind(this),this._interceptControlUp=FS.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(ld),this.update(),this.state=de.NONE}update(t=null){const e=this.object.position;Ie.copy(e).sub(this.target),Ie.applyQuaternion(this._quat),this._spherical.setFromVector3(Ie),this.autoRotate&&this.state===de.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,o=this.maxAzimuthAngle;isFinite(i)&&isFinite(o)&&(i<-Math.PI?i+=nn:i>Math.PI&&(i-=nn),o<-Math.PI?o+=nn:o>Math.PI&&(o-=nn),i<=o?this._spherical.theta=Math.max(i,Math.min(o,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+o)/2?Math.max(i,this._spherical.theta):Math.min(o,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const s=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=s!=this._spherical.radius}if(Ie.setFromSpherical(this._spherical),Ie.applyQuaternion(this._quatInverse),e.copy(this.target).add(Ie),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let s=null;if(this.object.isPerspectiveCamera){const a=Ie.length();s=this._clampDistance(a*this._scale);const c=a-s;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),r=!!c}else if(this.object.isOrthographicCamera){const a=new X(this._mouse.x,this._mouse.y,0);a.unproject(this.object);const c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=c!==this.object.zoom;const l=new X(this._mouse.x,this._mouse.y,0);l.unproject(this.object),this.object.position.sub(l).add(a),this.object.updateMatrixWorld(),s=Ie.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;s!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position):(vs.origin.copy(this.object.position),vs.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(vs.direction))<SS?this.object.lookAt(this.target):(cd.setFromNormalAndCoplanarPoint(this.object.up,this.target),vs.intersectPlane(cd,this.target))))}else if(this.object.isOrthographicCamera){const s=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),s!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>ll||8*(1-this._lastQuaternion.dot(this.object.quaternion))>ll||this._lastTargetPosition.distanceToSquared(this.target)>ll?(this.dispatchEvent(ld),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?nn/60*this.autoRotateSpeed*t:nn/60/60*this.autoRotateSpeed}_getZoomScale(t){const e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Ie.setFromMatrixColumn(e,0),Ie.multiplyScalar(-t),this._panOffset.add(Ie)}_panUp(t,e){this.screenSpacePanning===!0?Ie.setFromMatrixColumn(e,1):(Ie.setFromMatrixColumn(e,0),Ie.crossVectors(this.object.up,Ie)),Ie.multiplyScalar(t),this._panOffset.add(Ie)}_pan(t,e){const i=this.domElement;if(this.object.isPerspectiveCamera){const o=this.object.position;Ie.copy(o).sub(this.target);let r=Ie.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const i=this.domElement.getBoundingClientRect(),o=t-i.left,r=e-i.top,s=i.width,a=i.height;this._mouse.x=o/s*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(nn*this._rotateDelta.x/e.clientHeight),this._rotateUp(nn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateUp(-nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this._rotateLeft(-nn*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),o=.5*(t.pageY+e.y);this._rotateStart.set(i,o)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),o=.5*(t.pageY+e.y);this._panStart.set(i,o)}}_handleTouchStartDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,o=t.pageY-e.y,r=Math.sqrt(i*i+o*o);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{const i=this._getSecondPointerPosition(t),o=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(o,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const e=this.domElement;this._rotateLeft(nn*this._rotateDelta.x/e.clientHeight),this._rotateUp(nn*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{const e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),o=.5*(t.pageY+e.y);this._panEnd.set(i,o)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){const e=this._getSecondPointerPosition(t),i=t.pageX-e.x,o=t.pageY-e.y,r=Math.sqrt(i*i+o*o);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const s=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(s,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new jt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){const e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){const e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}}function ES(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n)))}function AS(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function TS(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Mp),this.state=de.NONE;break;case 1:const t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function CS(n){let t;switch(n.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case ti.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=de.DOLLY;break;case ti.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=de.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=de.ROTATE}break;case ti.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=de.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=de.PAN}break;default:this.state=de.NONE}this.state!==de.NONE&&this.dispatchEvent(du)}function RS(n){switch(this.state){case de.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case de.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case de.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function PS(n){this.enabled===!1||this.enableZoom===!1||this.state!==de.NONE||(n.preventDefault(),this.dispatchEvent(du),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(Mp))}function DS(n){this.enabled===!1||this.enablePan===!1||this._handleKeyDown(n)}function LS(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case yi.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(n),this.state=de.TOUCH_ROTATE;break;case yi.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(n),this.state=de.TOUCH_PAN;break;default:this.state=de.NONE}break;case 2:switch(this.touches.TWO){case yi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=de.TOUCH_DOLLY_PAN;break;case yi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=de.TOUCH_DOLLY_ROTATE;break;default:this.state=de.NONE}break;default:this.state=de.NONE}this.state!==de.NONE&&this.dispatchEvent(du)}function IS(n){switch(this._trackPointer(n),this.state){case de.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case de.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case de.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case de.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=de.NONE}}function NS(n){this.enabled!==!1&&n.preventDefault()}function US(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function FS(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}const OS=`
attribute float aVeg;
attribute float aMoisture;
attribute float aHazard;
attribute float aDitch;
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
  vUv = vec2((position.x + 1.0) * 0.5, (-position.z + 1.0) * 0.5);
  vVeg = aVeg; vMoist = aMoisture; vHazard = aHazard;
  vInt = 0.0; vDitch = aDitch; vAccum = 0.0;
  vIsSkirt = step(aVeg, -0.5);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,kS=`
uniform sampler2D uOverlay;
uniform vec3 uSoil;
uniform vec3 uRock;
uniform float uMinY;
uniform float uMaxY;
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
    float d = clamp(-vWorld.y / 0.14, 0.0, 1.0);
    float lam = vnoise(vec2(vWorld.x + vWorld.z, vWorld.y * 160.0));
    vec3 soil = uSoil * 0.95;
    vec3 rock = mix(vec3(0.42, 0.41, 0.40), vec3(0.31, 0.31, 0.32), lam);
    col = mix(soil, rock, smoothstep(0.12, 0.85, d));
    float joint = smoothstep(0.46, 0.5, abs(fract(vWorld.y * 60.0 + n * 0.4) - 0.5));
    col *= 1.28 - joint * 0.10;
  } else {
    // 真实层：按高程的分层设色（低地绿 → 丘陵黄绿 → 中低山赭黄 → 中山棕 → 高山灰 → 峰顶浅灰白）。
    float t = clamp((vWorld.y - uMinY) / max(0.001, uMaxY - uMinY), 0.0, 1.0);
    col = mix(vec3(0.30, 0.52, 0.34), vec3(0.47, 0.63, 0.36), smoothstep(0.00, 0.16, t));
    col = mix(col, vec3(0.78, 0.76, 0.43), smoothstep(0.16, 0.36, t));
    col = mix(col, vec3(0.80, 0.63, 0.36), smoothstep(0.36, 0.56, t));
    col = mix(col, vec3(0.62, 0.43, 0.28), smoothstep(0.56, 0.74, t));
    col = mix(col, vec3(0.52, 0.45, 0.40), smoothstep(0.74, 0.88, t));
    col = mix(col, vec3(0.88, 0.86, 0.82), smoothstep(0.88, 1.00, t));
    col *= 0.94 + n * 0.08;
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
}`;function BS(n){const e=new Uint8Array(16),i=new mp(e,2,2,Mn,Fn);i.minFilter=xn,i.magFilter=xn,i.wrapS=Zn,i.wrapT=Zn,i.needsUpdate=!0;const o=new On({uniforms:{uOverlay:{value:i},uSoil:{value:new Rt("#8a6a4a")},uRock:{value:new Rt("#9a958c")},uMinY:{value:0},uMaxY:{value:1},uLayer:{value:0},uStorm:{value:0},uTime:{value:0},uSunDir:{value:new X(.45,.8,.35).normalize()},uFogColor:{value:new Rt("#dfe8ee")},uFogDensity:{value:.07},uOpacity:{value:1},uColorblind:{value:0},uContour:{value:0},uContourSpacing:{value:.05}},vertexShader:OS,fragmentShader:kS,transparent:!1,depthWrite:!0,side:rn});return o.userData.overlayTexture=i,o}function zS(n,t){const e=n.userData.overlayTexture;if(!e||e.image.width===t)return e;const i=new Uint8Array(t*t*4);return e.image.data=i,e.image.width=t,e.image.height=t,e.needsUpdate=!0,e}function hi(n,t,e){return n<t?t:n>e?e:n}function cr(n,t,e,i,o){const r=.5*(2*t+(-n+e)*o+(2*n-5*t+4*e-i)*o*o+(-n+3*t-3*e+i)*o*o*o),s=Math.min(n,t,e,i),a=Math.max(n,t,e,i);return r<s?s:r>a?a:r}function cl(n,t,e,i){const o=Math.floor(e),r=Math.floor(i),s=e-o,a=i-r;if(s<1e-6&&a<1e-6)return n[r*t+o];const c=hi(o-1,0,t-1),l=hi(o,0,t-1),d=hi(o+1,0,t-1),h=hi(o+2,0,t-1),u=hi(r-1,0,t-1),p=hi(r,0,t-1),f=hi(r+1,0,t-1),_=hi(r+2,0,t-1),g=cr(n[u*t+c],n[u*t+l],n[u*t+d],n[u*t+h],s),m=cr(n[p*t+c],n[p*t+l],n[p*t+d],n[p*t+h],s),x=cr(n[f*t+c],n[f*t+l],n[f*t+d],n[f*t+h],s),b=cr(n[_*t+c],n[_*t+l],n[_*t+d],n[_*t+h],s);return cr(g,m,x,b,a)}function HS(n,t,e,i,o,r){let s=n;for(let a=0;a<e;a++){for(let c=0;c<t;c++){const l=c*t;for(let d=0;d<t;d++){const h=d>0?d-1:0,u=d<t-1?d+1:t-1;r[l+d]=(s[l+h]+2*s[l+d]+s[l+u])*.25}}for(let c=0;c<t;c++){const l=c>0?c-1:0,d=c<t-1?c+1:t-1;for(let h=0;h<t;h++)o[c*t+h]=(r[l*t+h]+2*r[c*t+h]+r[d*t+h])*.25}s=o}if(i&&i.ditch&&i.ditchSide)for(let a=0;a<t*t;a++)(i.ditch[a]||i.ditchSide[a])&&(o[a]=n[a]);return o}const GS=2.5/2e3,mn=1,VS=-.14;function ke(n,t,e=1){return Math.max(0,(n-t)*GS*e)}function WS(n,t,e=1,i={}){const o=n.N,r=i.smoothPasses||8,s=o<=129?2*o-1:o,a=s*s,c=8*s,l=a+c,d=new Float32Array(l*3),h=new Float32Array(l*3),u=new Float32Array(l),p=new Float32Array(l),f=new Float32Array(l),_=new Float32Array(l),g=new Float32Array(l);f.fill(-1,a);const m=6*(s-1)*(s-1),x=new Uint32Array(m+24*(s-1)),b=n.min;let v=e;const w=new Int32Array(c).fill(-1);let E=0;const T=2/(s-1),C=(o-1)/(s-1),y=new Float32Array(o*o),M=new Float32Array(o*o);function S(et,ot){HS(et,o,r,ot,y,M)}S(n.data);for(let et=0;et<s;et++){const ot=et*C,D=-(-mn+et*T);for(let A=0;A<s;A++){const H=et*s+A,tt=s===o?y[et*o+A]:cl(y,o,A*C,ot);d[H*3]=-mn+A*T,d[H*3+1]=ke(tt,b,v),d[H*3+2]=D}}for(let et=0;et<s-1;et++)for(let ot=0;ot<s-1;ot++){const D=et*s+ot,A=D+1,H=D+s,tt=H+1;x[E++]=D,x[E++]=A,x[E++]=H,x[E++]=A,x[E++]=tt,x[E++]=H}const P=[{edge:et=>et,n:[0,0,1]},{edge:et=>(s-1)*s+et,n:[0,0,-1]},{edge:et=>et*s,n:[-1,0,0]},{edge:et=>et*s+s-1,n:[1,0,0]}];let I=a;for(const et of P){const ot=I;for(let D=0;D<s;D++){const A=et.edge(D),H=d[A*3],tt=d[A*3+1],ut=d[A*3+2];for(let st=0;st<2;st++){const At=ot+D*2+st;d[At*3]=H,d[At*3+1]=st===0?tt:VS,d[At*3+2]=ut,h[At*3]=et.n[0],h[At*3+1]=et.n[1],h[At*3+2]=et.n[2],w[At-a]=st===0?A:-1}}for(let D=0;D<s-1;D++){const A=ot+D*2,H=A+1,tt=A+2,ut=A+3;x[E++]=A,x[E++]=H,x[E++]=tt,x[E++]=tt,x[E++]=H,x[E++]=ut}I+=s*2}const N=new ye;N.setAttribute("position",new xe(d,3)),N.setAttribute("normal",new xe(h,3)),N.setAttribute("aMoisture",new xe(u,1)),N.setAttribute("aHazard",new xe(p,1)),N.setAttribute("aVeg",new xe(f,1)),N.setAttribute("aOverlay",new xe(_,1)),N.setAttribute("aDitch",new xe(g,1)),N.setIndex(new xe(x,1));const U=new Me(N,t);U.frustumCulled=!1;const O=new mS({opacity:.26,side:rn});O.polygonOffset=!0,O.polygonOffsetFactor=-1;const z=new Me(N,O);z.receiveShadow=!0,z.renderOrder=1,z.frustumCulled=!1,U.add(z);const B=new Float32Array(o*o*3),Q=new Uint32Array(6*(o-1)*(o-1));let J=0;for(let et=0;et<o-1;et++)for(let ot=0;ot<o-1;ot++){const D=et*o+ot,A=D+1,H=D+o,tt=H+1;Q[J++]=D,Q[J++]=H,Q[J++]=A,Q[J++]=A,Q[J++]=H,Q[J++]=tt}const ct=new ye;ct.setAttribute("position",new xe(B,3)),ct.setIndex(new xe(Q,1));const at=new on({color:1778475,wireframe:!0,transparent:!0,opacity:.32,depthWrite:!1}),ht=new Me(ct,at);ht.frustumCulled=!1,ht.visible=!1,ht.renderOrder=2,U.add(ht);function k(){for(let et=0;et<o;et++)for(let ot=0;ot<o;ot++){const D=et*o+ot,A=D*3;B[A]=-mn+ot*(2/(o-1)),B[A+1]=ke(y[D],b,v),B[A+2]=-(-mn+et*(2/(o-1)))}ct.attributes.position.needsUpdate=!0}function V(){for(let et=0;et<s;et++){const ot=et>0?et-1:0,D=et<s-1?et+1:s-1;for(let A=0;A<s;A++){const H=A>0?A-1:0,tt=A<s-1?A+1:s-1,ut=et*s+A,st=(d[(et*s+tt)*3+1]-d[(et*s+H)*3+1])/((tt-H)*T),At=(d[(D*s+A)*3+1]-d[(ot*s+A)*3+1])/((D-ot)*T),mt=Math.hypot(st,1,At)||1;h[ut*3]=-st/mt,h[ut*3+1]=1/mt,h[ut*3+2]=At/mt}}N.attributes.normal.needsUpdate=!0}function $(){for(let et=0;et<s;et++)if(s===o)for(let ot=0;ot<s;ot++)d[(et*s+ot)*3+1]=ke(y[et*o+ot],b,v);else{const ot=et*C;for(let D=0;D<s;D++){const A=cl(y,o,D*C,ot);d[(et*s+D)*3+1]=ke(A,b,v)}}}function q(){for(let et=0;et<c;et++){const ot=w[et];ot>=0&&(d[(a+et)*3+1]=d[ot*3+1])}}function W(et,ot,D){ot!=null&&(v=ot),S(et,D),$(),q(),N.attributes.position.needsUpdate=!0,V(),k()}function Z(et,ot){if(s===o){ot.set(et.subarray?et.subarray(0,a):et);return}for(let D=0;D<s;D++){const A=D*C,H=Math.min(o-2,Math.floor(A)),tt=A-H,ut=H*o,st=ut+o,At=D*s;for(let mt=0;mt<s;mt++){const St=mt*C,kt=Math.min(o-2,Math.floor(St)),rt=St-kt,wt=et[ut+kt]+(et[ut+kt+1]-et[ut+kt])*rt,Ut=et[st+kt]+(et[st+kt+1]-et[st+kt])*rt;ot[At+mt]=wt+(Ut-wt)*tt}}}function dt(et,ot,D){W(et,ot,D)}function yt(et){const{moisture:ot,hazard:D,veg:A,overlay:H,ditch:tt}=et;ot&&Z(ot,u),D&&Z(D,p),A&&Z(A,f),H&&Z(H,_),tt&&Z(tt,g);for(const ut of["aMoisture","aHazard","aVeg","aOverlay","aDitch"])N.attributes[ut].needsUpdate=!0}function _t(et){ht.visible=!!et}function pt(et){N.setDrawRange(0,et?1/0:m)}function F(et,ot){const D=Math.min(s-1,Math.round(et%o/C)),H=(Math.min(s-1,Math.round((et/o|0)/C))*s+D)*3;ot[0]=h[H],ot[1]=h[H+1],ot[2]=h[H+2]}function bt(et){const ot=Math.min(s-1,Math.round(et%o/C)),D=Math.min(s-1,Math.round((et/o|0)/C));return d[(D*s+ot)*3+1]}function gt(et,ot){const D=Math.max(0,Math.min(o-1,(et+mn)/(2*mn)*(o-1))),A=Math.max(0,Math.min(o-1,(ot+mn)/(2*mn)*(o-1)));return ke(cl(y,o,D,A),b,v)}function xt(et){const ot=Math.round((et.x+mn)/(2*mn)*(o-1)),D=-et.z,A=Math.round((D+mn)/(2*mn)*(o-1)),H=Math.max(0,Math.min(o-1,ot)),tt=Math.max(0,Math.min(o-1,A));return{k:tt*o+H,i:H,j:tt}}function Mt(){O.dispose(),ct.dispose(),at.dispose(),N.dispose()}return W(n.data,v),{mesh:U,geometry:N,N:o,R:s,datum:b,updateHeights:dt,updateAttributes:yt,setWireframe:_t,setSkirtVisible:pt,normalAt:F,heightAtCell:bt,heightAtWorld:gt,cellOfPoint:xt,dispose:Mt}}const ud=.135,XS=48,hd=.018,ul=.38;let dd="",hl=null;function ia(n,t){const e=n.N,i=`${e}|${t.join(",")}`;if(i===dd&&hl)return hl;const o=t.map(s=>{const a=s%e,c=s/e|0,[l,d]=n.toWorld(a,c);return{x:l,y:d,i:a,j:c,k:s,vx:l,vy:d,vk:s,ox:l,oy:d,vi:a,vj:c}}),r=o.length;for(let s=0;s<XS;s++){for(let a=0;a<r;a++)for(let c=a+1;c<r;c++){const l=o[a],d=o[c];let h=d.vx-l.vx,u=d.vy-l.vy,p=Math.hypot(h,u);if(p>=ud)continue;if(p<1e-5){const _=(a*7+c*13)%12*(Math.PI/6);h=Math.cos(_),u=Math.sin(_),l.vx-=h*.003,l.vy-=u*.003,d.vx+=h*.003,d.vy+=u*.003;continue}const f=(ud-p)*.52;h/=p,u/=p,l.vx-=h*f,l.vy-=u*f,d.vx+=h*f,d.vy+=u*f}for(const a of o){a.vx+=(a.ox-a.vx)*hd,a.vy+=(a.oy-a.vy)*hd;const c=a.vx-a.ox,l=a.vy-a.oy,d=Math.hypot(c,l);d>ul&&(a.vx=a.ox+c/d*ul,a.vy=a.oy+l/d*ul),a.vx=Math.max(-.96,Math.min(.96,a.vx)),a.vy=Math.max(-.96,Math.min(.96,a.vy))}}for(const s of o)s.vi=Math.max(0,Math.min(e-1,Math.round((s.vx+1)/2*(e-1)))),s.vj=Math.max(0,Math.min(e-1,Math.round((s.vy+1)/2*(e-1)))),s.vk=s.vj*e+s.vi;return dd=i,hl=o,o}const Mc=180/Math.PI;let dl={grid:null,acc:null},fd={grid:null,data:null};function yp(n,t,e){const i=n.N,o=t>0?t-1:0,r=t<i-1?t+1:i-1,s=e>0?e-1:0,a=e<i-1?e+1:i-1,c=e*i,l=(n.data[c+r]-n.data[c+o])/((r-o)*n.cellM),d=(n.data[a*i+t]-n.data[s*i+t])/((a-s)*n.cellM),h=Math.atan(Math.hypot(l,d))*Mc;let u=Math.atan2(-l,-d)*Mc;return u<0&&(u+=360),{slope:h,aspect:u}}const fl=[5,10,20,50,100,200];function va(n){const t=n.max-n.min;for(const e of fl)if(t/e<=18)return e;return fl[fl.length-1]}function bp(n){return dl.grid!==n&&(dl={grid:n,acc:la(n).acc}),dl.acc}function jS(n,t){return bp(n)[t]*n.cellM*n.cellM}function Sp(n,t,e){const i=Sr(n,t,e,96);let o=0;for(let c=1;c<i.n;c++){const l=i.dist[c]-i.dist[c-1],d=i.h[c]-i.h[c-1];o+=Math.hypot(l,d)}const r=Math.hypot(e[0]-t[0],e[1]-t[1])*(n.metersPerUnit||2e3),s=i.h[i.n-1]-i.h[0],a=r>0?Math.atan(s/r)*Mc:0;return{horizontal:r,surface:Math.max(o,r),dz:s,slopeDeg:a,slopePct:r>0?s/r*100:0}}function qS(n,t,e){const i=n.workGrid||n.grid,o=i.N,r=e*o+t,{slope:s,aspect:a}=yp(i,t,e),c=zc(n),l=wr(n.rain),d=n.soilZ;return{k:r,i:t,j:e,x:i.toWorld(t,e)[0],y:i.toWorld(t,e)[1],elev:i.data[r],slope:s,aspect:a,catchmentM2:jS(i,r),phiDeg:Dr(n.soil),cohesion:5+qs(n.baseVeg),rootCohesion:qs(n.baseVeg),fos:n.physics.fos[r],temp:c.temp[r],precip:c.precip[r],rain:n.rain,poreRatio:l,soilZ:d,waterDepthM:Math.max(0,d*(1-l))}}function $S(n){const t=n.workGrid||n.grid,e=t.N,i=e*e;let o=0,r=0;for(let c=0;c<i;c++){const l=n.physics.fos[c];l<1?o++:l<ef&&r++}const s=t.cellM*t.cellM*i,a={fos:{slidePct:o*t.cellM*t.cellM/s*100,warnPct:r*t.cellM*t.cellM/s*100,meanFos:n.physics.meanFos,poreRatio:wr(n.rain),rootMin:0,rootMax:qs(n.baseVeg)},debris:{applicable:!!n.scenario.debris},houses:n.houses.map((c,l)=>({n:l+1,i:c.i,j:c.j,relocated:!!c.relocated,damaged:!!c.damaged,cause:c.damageCause||"none",metric:c.damageMetric||0,deposit:c.deposit||0,minFos:Number.isFinite(c.minFos)?c.minFos:n.physics.fos[c.k]}))};if(n.scenario.debris){const c=Pc(t),l=da(t),d=Lo(n,c,n.rain),h=pf(n,c,Tn.sourceThreshold,Tn.rainMax),u=Dc(l,{rain:n.rain,dM:.05,C:.5,W:31.25,sourceOK:d>=Tn.sourceThreshold,sourceRain:h});let p=0,f=El(.05),_=0;for(let g=0;g<i;g++){if(!l.channel[g]||!(l.S[g]>0))continue;const m=Er(n.rain,l.A[g],.5),x=wl(m,l.S[g],31.25),b=rf(x,l.S[g]);m>_&&(_=m),b>p&&(p=b,f=El(.05))}a.debris={applicable:!0,sourceAmount:d,sourceThreshold:Tn.sourceThreshold,rainNow:n.rain,rainCrit:Number.isFinite(h)?h:null,tau:p,tauC:f,peakQ:_,startCount:u.counts.start,channelCount:u.counts.channel,status:u.counts.start>0?"start":"idle"}}return a}function YS(n){const t=n.workGrid||n.grid,e=zc(n);return{...V0(t,e),summitTemp:W0(t,n.weather.t0),t0:n.weather.t0,windDirDeg:n.weather.windDirDeg,windSpeed:n.weather.windSpeed}}function wp(n){const t=fd;if(t.grid===n.grid&&t.landformId===n.landformId&&t.seed===n.seed)return t.data;let e=[];try{e=Jm(n.landformId,n.grid,n.built)||[]}catch{e=[]}return fd={grid:n.grid,landformId:n.landformId,seed:n.seed,data:e},e}function KS(n,t){let e=null,i="",o=0,r=-1,s=-1,a=-1,c="",l=null,d="";const h={terrace:["#8a6a4a","#8e7c67"],alpine:["#7c6d5a","#8b8781"],karst:["#968f7e","#aaa69a"],volcano:["#5f574f","#4f4a46"],coast:["#b3a17d","#968f84"],plain:["#8f7b5c","#928a7e"],dune:["#c8b083","#b49e79"]},u={terrace:80},p={dune:.12,volcano:.34,alpine:.62,karst:.86,coast:.7,plain:1,terrace:1},f={dune:.12,volcano:.4,alpine:.62,coast:.85,karst:.8,plain:.95,terrace:.9};function _(w,E){const T=w.grid.N,C=T*T,y=`${w.version}|${w.baseVeg}|${w.rain}|${w.soil}|${T}|${w.landformId}`;if(y===d)return;d=y;const M=w.grid,S=M.max-M.min||1,P=p[w.landformId]==null?.7:p[w.landformId],I=f[w.landformId]==null?.75:f[w.landformId],N=new Float32Array(C),U=new Float32Array(C),O=new Float32Array(C),z=new Float32Array(C),B=Math.max(0,Math.min(1,w.rain/100));for(let Q=0;Q<T;Q++)for(let J=0;J<T;J++){const ct=Q*T+J,at=(M.data[ct]-M.min)/S,ht=M.slopeDeg(J,Q);N[ct]=Math.max(0,Math.min(1,I*(.35+.35*(1-at)+.3*B)));const k=w.physics.fos[ct]||0;U[ct]=Math.max(0,Math.min(1,(1.5-k)/.8)),O[ct]=Math.max(0,Math.min(1,w.baseVeg*P*(1-Math.min(.85,ht/55))+(w.int.treeCenter[ct]?.45:0))),z[ct]=w.int.ditch[ct]?1:0}E.updateAttributes({moisture:N,hazard:U,veg:O,ditch:z})}function g(){e&&(n.remove(e.mesh),e.dispose(),e=null)}function m(w,E){const T=w.grid.N,C=T*T,y=zS(t,T);(!l||l.length!==C*4)&&(l=new Uint8Array(C*4));const M=w.grid,S=E===6||E===7?zc(w):null;let P=0,I=1,N=0,U=1;if(S){P=1/0,I=-1/0,N=1/0,U=-1/0;for(let J=0;J<C;J++){const ct=S.temp[J],at=S.precip[J];ct<P&&(P=ct),ct>I&&(I=ct),at<N&&(N=at),at>U&&(U=at)}I-P<1e-6&&(I=P+1),U-N<1e-6&&(U=N+1)}const O=E===4?bp(M):null;let z=1;if(O)for(let J=0;J<C;J++)O[J]>z&&(z=O[J]);const B=Math.log1p(z),Q=M.max-M.min||1;for(let J=0;J<T;J++)for(let ct=0;ct<T;ct++){const at=J*T+ct;let ht=0;E===1?ht=Math.min(1,(w.physics.fos[at]||0)/3):E===2?ht=Math.min(1,M.slopeDeg(ct,J)/60):E===3?ht=yp(M,ct,J).aspect/360:E===4?ht=B>0?Math.log1p(O[at])/B:0:E===5?ht=(M.data[at]-M.min)/Q:E===6?ht=(S.temp[at]-P)/(I-P):E===7&&(ht=(S.precip[at]-N)/(U-N));const k=at*4;l[k]=Math.max(0,Math.min(255,Math.round(ht*255))),l[k+1]=l[k],l[k+2]=l[k],l[k+3]=255}y.image.data.length!==l.length&&(y.image.data=new Uint8Array(l.length)),y.image.data.set(l),y.needsUpdate=!0,o=T}function x(w,E,T,C){const y=`${w.grid.N}|${w.landformId}|${w.seed}|${w.duneKind}|${w.forbidSidePeak}`;let M=!1;y!==i&&(g(),e=WS(w.grid,t,w.ve,{smoothPasses:u[w.landformId]||8}),n.add(e.mesh),i=y,r=-1,s=-1,d="",M=!0);const S=w.version!==r||w.ve!==a;(S||M)&&e.updateHeights(w.grid.data,w.ve,w.int),_(w,e);const P=E.viewMode|0,I=`${w.weather.t0}|${w.rain}|${w.weather.windDirDeg}`;(P!==s||S||I!==c&&(P===6||P===7))&&(m(w,P),s=P,c=I),r=w.version,a=w.ve;const N=t.uniforms,U=h[w.landformId]||h.alpine;N.uSoil.value.set(U[0]),N.uRock.value.set(U[1]),N.uMinY.value=ke(w.grid.min,w.datum,w.ve),N.uMaxY.value=ke(w.grid.max,w.datum,w.ve),N.uLayer.value=P,N.uStorm.value=w.running?1:w.done?.35:0,N.uTime.value=C,N.uColorblind.value=E.colorblind?1:0,N.uContour.value=E.showContours?1:0,N.uContourSpacing.value=va(w.grid)*2.5/2e3*w.ve,e.setWireframe(E.wireMode===1||E.wireMode===2),e.setSkirtVisible(E.showBase!==!1);const O=E.wireMode===2;return t.transparent!==O&&(t.transparent=O,t.depthWrite=!O,t.needsUpdate=!0),N.uOpacity.value=O?.34:1,{rebuilt:M,terrain:e}}function b(){return e}function v(){g()}return{update:x,getTerrain:b,dispose:v,overlayN:()=>o}}function ZS(n,t,e=2.4){if(!t)return null;const i=n.grid.N,o=ia(n.grid,n.houses.map(l=>l.k));let r=-1,s=e;for(let l=0;l<n.houses.length;l++){const d=n.houses[l],h=o[l],u=h.vk%i,p=h.vk/i|0,f=Math.min(Math.hypot(d.i-t.i,d.j-t.j),Math.hypot(u-t.i,p-t.j));f<s&&(s=f,r=l)}if(r<0)return null;const a=n.houses[r],c=o[r];return{n:r+1,deposit:a.deposit||0,damaged:!!a.damaged,relocated:!!a.relocated,cause:a.damageCause||"none",metric:a.damageMetric||0,x:c.vx,y:c.vy}}const xs=28,ur=420,hr=280,Ms=220,JS=new Rt("#b23a2a"),QS=new Rt("#3b2a25"),t1=new Rt("#2f6b2c"),e1=new Rt("#4f8a36"),n1=new Rt("#6d9a3f");function qe(n,t,e){const i=new gp(n,t,e);return i.count=0,i.frustumCulled=!1,i}function pd(n){const t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)}function i1(n){const t=new Ye;n.add(t);const e=new Re,i=new qn({color:"#f0eadc",roughness:.92}),o=new qn({color:"#ffffff",roughness:.78}),r=new qn({color:"#8d8579",roughness:.95}),s=new on({color:"#5b7c99",transparent:!0,opacity:.3,depthWrite:!1}),a=new qn({color:"#ffffff",roughness:.88}),c=new qn({color:"#5a4632",roughness:.95}),l=new qn({color:"#cfc9bc",roughness:.9}),d=new qn({color:"#3f7fb5",roughness:.25,metalness:.1}),h=new qn({color:"#b79c74",roughness:.92}),u=new qn({color:"#9a835f",roughness:.9}),p=new We(.072,.044,.056);p.translate(0,.022,0);const f=new We(.088,.036,.07);f.translate(0,.062,0);const _=new We(.078,.062,.062);_.translate(0,-.016,0);const g=new We(.078,.072,.062);g.translate(0,.036,0);const m=qe(p,i,xs),x=qe(f,o,xs),b=qe(_,r,xs),v=qe(g,s,xs);t.add(m,x,b,v);const w=new Zi(.008,.012,.05,6);w.translate(0,.025,0);const E=new Fo(.05,.085,8);E.translate(0,.085,0);const T=new Fo(.038,.07,8);T.translate(0,.132,0);const C=new Fo(.026,.056,8);C.translate(0,.172,0);const y=qe(w,c,ur),M=qe(E,a,ur),S=qe(T,a,ur),P=qe(C,a,ur);t.add(y,M,S,P);const I=new We(.046,.01,.052);I.translate(0,.005,0);const N=new We(.046,.02,.008);N.translate(0,.016,.022);const U=new We(.046,.02,.008);U.translate(0,.016,-.022);const O=new We(.03,.004,.052);O.translate(0,.012,0);const z=qe(I,l,hr),B=qe(N,l,hr),Q=qe(U,l,hr),J=qe(O,d,hr);t.add(z,B,Q,J);const ct=new We(.058,.038,.026);ct.translate(0,.019,0);const at=new We(.064,.008,.032);at.translate(0,.042,0);const ht=new We(.018,.032,.04);ht.translate(0,.016,.026);const k=qe(ct,h,Ms),V=qe(at,u,Ms),$=qe(ht,h,Ms);t.add(k,V,$);const q=new Ye;t.add(q);let W="",Z="";function dt(F,bt,gt){const xt=F.N,Mt=bt>0?bt-1:bt,et=bt<xt-1?bt+1:bt,ot=gt>0?gt-1:gt,D=gt<xt-1?gt+1:gt,A=F.data[gt*xt+et]-F.data[gt*xt+Mt],H=F.data[D*xt+bt]-F.data[ot*xt+bt];return Math.atan2(-A,H)}function yt(F,bt,gt,xt,Mt,et){const ot=[];F.houses.forEach((A,H)=>{A.relocated&&ot.push(H)});const D=ot.map(A=>`${Mt[A].vk}>${xt[A].vk}`).join(";");if(D!==W){for(W=D;q.children.length;){const A=q.children.pop();A.geometry.dispose(),A.material.dispose()}for(const A of ot){const H=Mt[A].vx,tt=Mt[A].vy,ut=(et?et.heightAtWorld(H,tt):bt(Mt[A].vk))+.06,st=(et?et.heightAtWorld(xt[A].vx,xt[A].vy):bt(xt[A].vk))+.06,At=[];for(let kt=0;kt<=18;kt++){const rt=kt/18,wt=H+(xt[A].vx-H)*rt,Ut=tt+(xt[A].vy-tt)*rt,Ot=Math.sin(Math.PI*rt)*.3,Tt=ut+(st-ut)*rt+Ot;At.push(new X(wt,Tt,-Ut))}const mt=new ye().setFromPoints(At),St=new na(mt,new Xo({color:"#1d64d8",transparent:!0,opacity:.9}));q.add(St)}}}function _t(F,bt,gt,xt){const Mt=F.houses.map(rt=>(rt.damaged?1:0)+(rt.relocated?2:0)).join(""),et=`${F.version}|${F.ve}|${F.grid.N}|${Mt}|${bt.showBase}`;if(et===Z)return;Z=et;const ot=F.grid,D=ot.N,A=rt=>xt?xt.heightAtCell(rt):ke(ot.data[rt],F.datum,F.ve),H=(rt,wt,Ut)=>{let Ot=xt?xt.heightAtWorld(rt,wt):ke(ot.data[Ut],F.datum,F.ve);for(const[Tt,$t]of[[.028,0],[-.028,0],[0,.028],[0,-.028]]){const Xt=xt?xt.heightAtWorld(rt+Tt,wt+$t):Ot;Xt>Ot&&(Ot=Xt)}return Ot};let tt=0,ut=0;const st=ia(ot,F.houses.map(rt=>rt.k)),At=ia(ot,F.houses.map(rt=>rt.relocated?rt.origJ*D+rt.origI:rt.k));for(const rt of F.houses){const wt=st[tt],Ut=H(wt.vx,wt.vy,wt.vk);if(e.position.set(wt.vx,Ut,-wt.vy),e.rotation.set(0,rt.id%7*.12-.36,0),e.scale.set(1,1,1),e.updateMatrix(),m.setMatrixAt(tt,e.matrix),b.setMatrixAt(tt,e.matrix),rt.damaged&&(e.position.set(wt.vx+.006,Ut+.004,-wt.vy+.004),e.rotation.set(.16,e.rotation.y,.22),e.updateMatrix()),x.setMatrixAt(tt,e.matrix),x.setColorAt(tt,rt.damaged?QS:JS),tt++,rt.relocated){const Ot=At[tt-1],Tt=H(Ot.vx,Ot.vy,Ot.vk);e.position.set(Ot.vx,Tt,-Ot.vy),e.rotation.set(0,0,0),e.scale.set(1,1,1),e.updateMatrix(),v.setMatrixAt(ut++,e.matrix)}}m.count=tt,x.count=tt,b.count=tt,v.count=ut,m.instanceMatrix.needsUpdate=!0,x.instanceMatrix.needsUpdate=!0,b.instanceMatrix.needsUpdate=!0,v.instanceMatrix.needsUpdate=!0,x.instanceColor&&(x.instanceColor.needsUpdate=!0);let mt=0;for(let rt=0;rt<F.int.treeCenter.length&&mt<ur;rt++){if(!F.int.treeCenter[rt])continue;const wt=rt%D,Ut=rt/D|0,[Ot,Tt]=ot.toWorld(wt,Ut),$t=pd(rt),Xt=pd(rt+77),se=.82+$t*.42;e.position.set(Ot+($t-.5)*.03,A(rt),-Tt+(Xt-.5)*.03),e.rotation.set(0,$t*6.28,0),e.scale.set(se,se,se),e.updateMatrix(),y.setMatrixAt(mt,e.matrix),M.setMatrixAt(mt,e.matrix),S.setMatrixAt(mt,e.matrix),P.setMatrixAt(mt,e.matrix);const j=$t<.34?t1:$t<.68?e1:n1;M.setColorAt(mt,j),S.setColorAt(mt,j),P.setColorAt(mt,j),mt++}y.count=mt,M.count=mt,S.count=mt,P.count=mt,y.instanceMatrix.needsUpdate=!0,M.instanceMatrix.needsUpdate=!0,S.instanceMatrix.needsUpdate=!0,P.instanceMatrix.needsUpdate=!0,M.instanceColor&&(M.instanceColor.needsUpdate=!0),S.instanceColor&&(S.instanceColor.needsUpdate=!0),P.instanceColor&&(P.instanceColor.needsUpdate=!0);let St=0;for(let rt=0;rt<F.int.ditch.length&&St<hr;rt++){if(!F.int.ditch[rt])continue;const wt=rt%D,Ut=rt/D|0,[Ot,Tt]=ot.toWorld(wt,Ut);e.position.set(Ot,A(rt),-Tt),e.rotation.set(0,dt(ot,wt,Ut),0),e.scale.set(1,1,1),e.updateMatrix(),z.setMatrixAt(St,e.matrix),B.setMatrixAt(St,e.matrix),Q.setMatrixAt(St,e.matrix),J.setMatrixAt(St,e.matrix),St++}z.count=St,B.count=St,Q.count=St,J.count=St,z.instanceMatrix.needsUpdate=!0,B.instanceMatrix.needsUpdate=!0,Q.instanceMatrix.needsUpdate=!0,J.instanceMatrix.needsUpdate=!0;let kt=0;for(let rt=0;rt<F.int.wall.length&&kt<Ms;rt++){if(!F.int.wall[rt])continue;const wt=rt%D,Ut=rt/D|0,[Ot,Tt]=ot.toWorld(wt,Ut);e.position.set(Ot,A(rt),-Tt),e.rotation.set(0,dt(ot,wt,Ut),0),e.updateMatrix(),k.setMatrixAt(kt,e.matrix),V.setMatrixAt(kt,e.matrix),$.setMatrixAt(kt,e.matrix),kt++}k.count=kt,V.count=kt,$.count=kt,k.instanceMatrix.needsUpdate=!0,V.instanceMatrix.needsUpdate=!0,$.instanceMatrix.needsUpdate=!0,yt(F,A,ot,st,At,xt)}function pt(){n.remove(t);for(const F of[m,x,b,v,y,M,S,P,z,B,Q,J,k,V,$])F.geometry.dispose()}return{update:_t,dispose:pt,group:t}}function ys(n,t,e=1){const i=new ye;return i.setAttribute("position",new Ae(n,3)),new _p(i,new Xo({color:t,transparent:e<1,opacity:e}))}function o1(n){const t=new Ye;n.add(t);const e=new Ye,i=new Ye,o=new Ye,r=new Ye,s=new Ye;t.add(e,i,o,r,s);const a=new on({color:"#e23b2a"}),c=new on({color:"#2468e8"}),l=new Zi(.009,.009,.26,10),d=new jo(.022,12,10),h=new Zi(.042,.042,.006,18);function u(k){const V=new Ye,$=new Me(l,k);$.position.y=.13;const q=new Me(d,k);q.position.y=.26;const W=new Me(h,k);return W.position.y=.003,V.add($,q,W),V}const p=u(a),f=u(c);t.add(p,f);const _=new Ye,g=new Me(new ye,new on({color:"#161b20",side:rn,transparent:!0,opacity:.92})),m=new Me(new ye,new on({color:"#d6382b",side:rn}));g.frustumCulled=!1,m.frustumCulled=!1,g.renderOrder=3,m.renderOrder=4,_.add(g,m),t.add(_);const x=new na(new ye,new Xo({color:"#e6a100"})),b=u(new on({color:"#e6a100"})),v=u(new on({color:"#e6a100"}));b.scale.setScalar(.7),v.scale.setScalar(.7),t.add(x,b,v);const w=u(new on({color:"#7a2fa0"}));t.add(w);let E=null,T=-1,C=-1,y=-1,M="";function S(k){for(;k.children.length;){const V=k.children.pop();V.geometry&&V.geometry.dispose(),V.material&&V.material.dispose&&V.material.dispose()}}function P(k,V){const $=k.grid,q=va($),W=[],Z=[],dt=[];for(let F=Math.ceil(($.min+1e-6)/q);F<=Math.floor(($.max-1e-6)/q);F++){const bt=F*q,gt=Cc($,bt);if(!gt.length)continue;const xt=F%5===0?Z:W;for(let Mt=0;Mt<gt.length;Mt+=4){const et=gt[Mt],ot=gt[Mt+1],D=gt[Mt+2],A=gt[Mt+3];xt.push(et,O(k,et,ot,V)+.004,-ot,D,O(k,D,A,V)+.004,-A)}F%5===0&&dt.push({level:bt,segs:gt})}S(e),W.length&&e.add(ys(W,"#6b4a2e",.55)),Z.length&&e.add(ys(Z,"#3f2a18",.88)),S(i);const yt=[],_t=.02,pt=.022;for(const F of dt)for(let bt=0;bt<F.segs.length;bt+=16){const gt=(F.segs[bt]+F.segs[bt+2])/2,xt=(F.segs[bt+1]+F.segs[bt+3])/2,Mt=($.sample(gt+_t,xt)-$.sample(gt-_t,xt))/(2*_t),et=($.sample(gt,xt+_t)-$.sample(gt,xt-_t))/(2*_t),ot=Math.hypot(Mt,et);if(ot<1e-6)continue;const D=-Mt/ot,A=-et/ot,H=gt+D*pt,tt=xt+A*pt;if(yt.push(gt,O(k,gt,xt,V)+.006,-xt,H,O(k,H,tt,V)+.006,-tt),yt.length>3600)break}yt.length&&i.add(ys(yt,"#5c3b22",.8))}function I(k,V){S(o);const $=k.grid,q=$.N,W=$.cellM||2e3/(q-1),Z=k.built.kmStepM||1e3,dt=Math.max(1,Math.round(Z/W)),yt=[],_t=.004;for(let pt=dt;pt<q-1;pt+=dt)for(let F=0;F<q-1;F++){const[bt,gt]=$.toWorld(pt,F),[xt,Mt]=$.toWorld(pt,F+1);yt.push(bt,O(k,bt,gt,V)+_t,-gt,xt,O(k,xt,Mt,V)+_t,-Mt)}for(let pt=dt;pt<q-1;pt+=dt)for(let F=0;F<q-1;F++){const[bt,gt]=$.toWorld(F,pt),[xt,Mt]=$.toWorld(F+1,pt);yt.push(bt,O(k,bt,gt,V)+_t,-gt,xt,O(k,xt,Mt,V)+_t,-Mt)}yt.length&&o.add(ys(yt,"#3a4a56",.24))}function N(k,V,$){S(r);const q=(k.weather.windDirDeg||0)*Math.PI/180,W=Math.sin(q),Z=Math.cos(q),dt=.13,yt=new Fo(.016,.045,6),_t=new on({color:"#2e6f9e"});for(let pt=0;pt<4;pt++)for(let F=0;F<4;F++){const bt=-.72+pt*.48,gt=-.72+F*.48,xt=O(k,bt,gt,$)+.07,Mt=new ye;Mt.setAttribute("position",new Ae([bt-W*dt,xt,-(gt-Z*dt),bt+W*dt*.7,xt,-(gt+Z*dt*.7)],3)),r.add(new na(Mt,new Xo({color:"#2e6f9e",transparent:!0,opacity:.85})));const et=new Me(yt,_t);et.position.set(bt+W*dt*.8,xt,-(gt+Z*dt*.8)),et.rotation.set(Math.PI/2,0,0),et.lookAt(bt+W*(dt+.3),xt,-(gt+Z*(dt+.3))),r.add(et)}}function U(k,V){S(s);const $=wp(k)||[],q=new Zi(.004,.004,.09,6),W=new jo(.012,8,6),Z=new on({color:"#d97a1e"});for(const dt of $){const yt=dt.x!=null?[dt.x,dt.y]:dt.point||dt.xy||[0,0],_t=O(k,yt[0],yt[1],V),pt=new Me(q,Z);pt.position.set(yt[0],_t+.045,-yt[1]);const F=new Me(W,Z);F.position.set(yt[0],_t+.095,-yt[1]),s.add(pt,F)}}function O(k,V,$,q){return q?q.heightAtWorld(V,$):ke(k.grid.sample(V,$),k.datum,k.ve)}function z(k,V,$,q){k.position.set(V[0],O($,V[0],V[1],q),-V[1])}function B(k,V,$,q,W,Z){const dt=k.grid,yt=Sr(dt,V,$,96),_t=new Float32Array(yt.n*6),pt=new Uint16Array((yt.n-1)*6);for(let bt=0;bt<yt.n;bt++){const[gt,xt]=dt.toWorld(yt.i[bt],yt.j[bt]),[Mt,et]=dt.toWorld(yt.i[Math.max(0,bt-1)],yt.j[Math.max(0,bt-1)]),[ot,D]=dt.toWorld(yt.i[Math.min(yt.n-1,bt+1)],yt.j[Math.min(yt.n-1,bt+1)]);let A=ot-Mt,H=D-et;const tt=Math.hypot(A,H)||1;A/=tt,H/=tt;const ut=-H*W,st=A*W,At=O(k,gt,xt,q)+Z,mt=bt*6;if(_t[mt]=gt+ut,_t[mt+1]=At,_t[mt+2]=-(xt+st),_t[mt+3]=gt-ut,_t[mt+4]=At,_t[mt+5]=-(xt-st),bt<yt.n-1){const St=bt*6,kt=bt*2;pt[St]=kt,pt[St+1]=kt+1,pt[St+2]=kt+2,pt[St+3]=kt+1,pt[St+4]=kt+3,pt[St+5]=kt+2}}const F=new ye;return F.setAttribute("position",new Ae(_t,3)),F.setIndex(new xe(pt,1)),F}let Q="";function J(k,V,$,q){const W=`${V[0].toFixed(4)},${V[1].toFixed(4)}|${$[0].toFixed(4)},${$[1].toFixed(4)}|${k.version}|${k.ve}|${k.datum}`;W!==Q&&(Q=W,g.geometry.dispose(),m.geometry.dispose(),g.geometry=B(k,V,$,q,.031,.012),m.geometry=B(k,V,$,q,.021,.015))}function ct(k,V,$){const q=V.measureMode&&V.measureA&&V.measureB;if(x.visible=!!q,b.visible=!!(V.measureMode&&V.measureA),v.visible=!!q,!V.measureMode||!V.measureA||(z(b,V.measureA,k,$),!q))return;z(v,V.measureB,k,$);const W=new ye;W.setAttribute("position",new Ae([V.measureA[0],O(k,V.measureA[0],V.measureA[1],$)+.03,-V.measureA[1],V.measureB[0],O(k,V.measureB[0],V.measureB[1],$)+.03,-V.measureB[1]],3)),x.geometry.dispose(),x.geometry=W}function at(k,V,$,q,W){const Z=`${k.landformId}|${k.seed}|${k.ve}|${k.datum}|${V.viewMode}|${V.showWind}|${V.showParts}|${k.weather.windDirDeg}`;if(E!==k.grid||T!==k.ve||C!==k.datum?(E=k.grid,T=k.ve,C=k.datum,y=k.version,P(k,W),I(k,W),U(k,W),V.showWind&&N(k,V,W),M=Z):(k.version!==y&&(y=k.version,I(k,W)),Z!==M&&(V.showWind&&N(k,V,W),M=Z)),e.visible=!!V.showContours,i.visible=!!(V.showContours&&V.showHachure&&V.contourOpt.hachure),o.visible=V.showKmGrid!==!1,r.visible=!!V.showWind,s.visible=!!V.showParts,z(p,V.profile.a,k,W),z(f,V.profile.b,k,W),J(k,V.profile.a,V.profile.b,W),ct(k,V,W),V.borehole){const yt=k.grid,[_t,pt]=yt.toWorld(V.borehole.i,V.borehole.j);w.visible=!0,w.position.set(_t,O(k,_t,pt,W),-pt)}else w.visible=!1}function ht(){n.remove(t),S(e),S(i),S(o),S(r),S(s),g.geometry.dispose(),m.geometry.dispose(),x.geometry.dispose()}return{update:at,dispose:ht}}const zi=1800,pl=8,bs=7,dr=180,r1=1.6,s1=.018,a1=.095,l1=.012;function c1(){const n=new Ye;let t=1234567;const e=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),i=new Float32Array(zi*6),o=new Float32Array(zi),r=new Float32Array(zi),s=new Float32Array(zi),a=new Float32Array(zi);for(let S=0;S<zi;S++)o[S]=(e()*2-1)*1.08,r[S]=e()*1.8+.05,s[S]=(e()*2-1)*1.08,a[S]=.7+e()*.8;const c=new ye;c.setAttribute("position",new xe(i,3));const l=new Xo({color:12180984,transparent:!0,opacity:.42,depthWrite:!1}),d=new _p(c,l);d.frustumCulled=!1,d.visible=!1,n.add(d);const h=new jo(.036,10,8),u=new gS({color:6043682}),p=new gp(h,u,pl*bs);p.instanceMatrix.setUsage(K_),p.count=0,p.frustumCulled=!1,n.add(p);const f=new Float32Array(dr*3),_=new Float32Array(dr*3),g=new Float32Array(dr),m=new ye;m.setAttribute("position",new xe(f,3));const x=new vp({color:7030058,size:.018,transparent:!0,opacity:.85,depthWrite:!1}),b=new pS(m,x);b.frustumCulled=!1,b.visible=!1,n.add(b);const v=new Re;let w=0;function E(S,P){const I=!!S.running;if(d.visible=I,!I)return;const N=Math.max(0,Math.min(1,S.rain/100)),U=Math.floor(zi*(.25+.75*N)),O=2.4+1.8*N;for(let z=0;z<U;z++){let B=r[z]-O*a[z]*P;B<.02&&(B=1.8+a[z]*.3),r[z]=B;const Q=z*6;i[Q]=o[z],i[Q+1]=B,i[Q+2]=s[z],i[Q+3]=o[z]+s1,i[Q+4]=B+a1,i[Q+5]=s[z]+l1}c.setDrawRange(0,U*2),c.attributes.position.needsUpdate=!0}function T(S,P,I){let N=0;if(S.flow&&S.flow.paths){const U=S.grid.N,O=S.flow.h,z=S.datum!=null?S.datum:S.grid.min,B=S.ve||1;for(const Q of S.flow.paths){if(N>=pl*bs)break;const J=Math.min(Q.cells.length-1,Math.floor(Q.front)),ct=Math.max(0,J-(bs-1));for(let at=ct;at<=J&&!(N>=pl*bs);at++){const ht=Q.cells[at],k=ht%U,V=ht/U|0,[$,q]=S.grid.toWorld(k,V),W=Q.cells[Math.max(0,at-1)],Z=W%U,dt=W/U|0,[yt,_t]=S.grid.toWorld(Z,dt),pt=$-yt,F=-(q-_t),bt=Math.abs(pt)+Math.abs(F)>1e-6?Math.atan2(pt,F):0,xt=at===J?1+Math.sin(P*9+at)*.12:1,Mt=ke(O[ht],z,B);v.position.set($,(I?Math.max(Mt,I.heightAtCell(ht)):Mt)+.012,-q),v.rotation.set(0,bt,0),v.scale.set(1.25*xt,.28*xt,1.55*xt),v.updateMatrix(),p.setMatrixAt(N,v.matrix),N++}}}p.count=N,p.instanceMatrix.needsUpdate=!0}function C(S,P,I){let N=0;for(let U=0;U<dr;U++){if(g[U]<=0)continue;g[U]-=P;const O=U*3;_[O+1]-=r1*P,f[O]+=_[O]*P,f[O+1]+=_[O+1]*P,f[O+2]+=_[O+2]*P,g[U]>0&&N++}if(S.running&&S.flow&&S.flow.paths){const U=S.grid.N,O=S.datum!=null?S.datum:S.grid.min,z=S.ve||1;for(const B of S.flow.paths){const Q=Math.min(B.cells.length-1,Math.floor(B.front)),J=B.cells[Q],ct=J%U,at=J/U|0,[ht,k]=S.grid.toWorld(ct,at),V=ke(S.flow.h[J],O,z),$=(I?Math.max(V,I.heightAtCell(J)):V)+.03;for(let q=0;q<3;q++){const W=w;w=(w+1)%dr;const Z=W*3;f[Z]=ht,f[Z+1]=$,f[Z+2]=-k,_[Z]=(e()-.5)*.36,_[Z+1]=.22+e()*.22,_[Z+2]=(e()-.5)*.36,g[W]=.45,N++}}}b.visible=N>0,m.attributes.position.needsUpdate=!0}function y(S,P,I,N,U){E(S,I),T(S,N||0,U),C(S,I,U)}function M(){c.dispose(),l.dispose(),h.dispose(),u.dispose(),p.dispose(),m.dispose(),x.dispose()}return{group:n,update:y,dispose:M}}const md={forest:new Rt(6542449),ditch:new Rt(6011135),wall:new Rt(14278114),evacuate:new Rt(16757575),raise:new Rt(16762967),lower:new Rt(8031912),smooth:new Rt(12174543),trench:new Rt(10185539)},gd={safe:new Rt(3054935),warn:new Rt(14722346),danger:new Rt(14235689)},u1=2;function h1(){const n=new hu(.84,1,44),t=new on({color:16777215,transparent:!0,opacity:.8,side:rn,depthWrite:!1}),e=new Me(n,t);e.rotation.x=-Math.PI/2,e.visible=!1,e.renderOrder=5;function i(c,l,d){const h=c.grid.N;return l==="evacuate"?2.2:l==="forest"?Math.max(1,df(h)):l==="ditch"?1.6:Ic(l)?cf(h,d??1):1.1}function o(c,l,d,h,u,p,f){const _=c.grid.N,g=d*_+l,[m,x]=c.grid.toWorld(l,d),b=p?p.heightAtCell(g):.02,v=1+Math.sin((f||0)*5)*.06,w=h*u1/Math.max(1,_-1)*v;e.position.set(m,b+.012,-x),e.scale.set(Math.max(.01,w),Math.max(.01,w),1),t.color.copy(u),t.opacity=.78,e.visible=!0}function r(c,l,d,h,u,p,f){if(!c||l==null||l<0||!md[d]){e.visible=!1;return}const _=c.grid.N,g=l%_,m=l/_|0,x=md[d];d==="forest"&&c.budget<Qn.forest.cost&&x.set(9147548),o(c,g,m,i(c,d,p),x,f,h)}function s(c,l,d,h){if(!c||!l){e.visible=!1;return}o(c,l.i,l.j,2.2,gd[l.level]||gd.warn,h,d)}function a(){e.visible=!1}return{mesh:e,setCell:r,setSite:s,hide:a}}const d1=`
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,f1=`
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
}`,_d={atlas:{fog:new Rt("#dfe8ee"),stormFog:new Rt("#9aa6ae"),density:.065,stormDensity:.12,hemiSky:new Rt("#ffffff"),hemiGround:new Rt("#b8ae98"),hemiInt:.9,sun:new Rt("#fff2d8"),sunInt:1.55,low:[.88,.91,.92],mid:[.8,.86,.89],top:[.62,.74,.84]},night:{fog:new Rt("#1b2634"),stormFog:new Rt("#0e141c"),density:.07,stormDensity:.13,hemiSky:new Rt("#8fa6c4"),hemiGround:new Rt("#2a3039"),hemiInt:.55,sun:new Rt("#cfe0ff"),sunInt:.95,low:[.12,.17,.24],mid:[.07,.11,.18],top:[.03,.05,.1]},projector:{fog:new Rt("#f4f4f1"),stormFog:new Rt("#c9cdd0"),density:.02,stormDensity:.06,hemiSky:new Rt("#ffffff"),hemiGround:new Rt("#d8d6d0"),hemiInt:1.15,sun:new Rt("#ffffff"),sunInt:1.9,low:[.97,.97,.96],mid:[.95,.96,.96],top:[.86,.9,.93]}};function p1(n,t){const e=new On({uniforms:{uStorm:{value:0},uSunDir:{value:new X(.4,.8,.3)},uLow:{value:new X(.88,.91,.92)},uMid:{value:new X(.8,.86,.89)},uTop:{value:new X(.62,.74,.84)}},vertexShader:d1,fragmentShader:f1,side:Ze,depthWrite:!1}),i=new Me(new jo(40,24,16),e);i.frustumCulled=!1,n.add(i),n.fog=new uu("#dfe8ee",.065);const o=new Rt("#dfe8ee"),r=new Rt("#dfe8ee"),s=new X(.88,.91,.92),a=new X(.8,.86,.89),c=new X(.62,.74,.84),l=new X(.4,.8,.3),d=new Rt;let h=0,u=.065;function p(_,g,m,x,b){const v=_d[g.theme]||_d.atlas,w=1-Math.exp(-Math.max(.001,_)*5),E=m&&m.running?1:m&&m.done?.35:0;h+=(E-h)*w,r.copy(v.fog).lerp(v.stormFog,h),o.lerp(r,w),n.fog.color.copy(o);const T=v.density+(v.stormDensity-v.density)*h;u+=(T-u)*w,n.fog.density=u,s.set(v.low[0],v.low[1],v.low[2]),a.set(v.mid[0],v.mid[1],v.mid[2]),c.set(v.top[0],v.top[1],v.top[2]),e.uniforms.uLow.value.lerp(s,w),e.uniforms.uMid.value.lerp(a,w),e.uniforms.uTop.value.lerp(c,w),e.uniforms.uStorm.value=h;const y=((g.sunHour==null?12:g.sunHour)-6)/12*Math.PI;return l.set(Math.cos(y)*.85,Math.max(.18,Math.sin(y)),.42).normalize(),e.uniforms.uSunDir.value.copy(l),x&&(x.color.lerp(v.hemiSky,w),x.groundColor.lerp(v.hemiGround,w),x.intensity+=(v.hemiInt*(1-h*.25)-x.intensity)*w),b&&(b.color.lerp(v.sun,w),b.intensity+=(v.sunInt*(1-h*.45)-b.intensity)*w,b.position.copy(l).multiplyScalar(6)),t&&(d.copy(o),t.setClearColor(d,1)),l}function f(){n.remove(i),i.geometry.dispose(),e.dispose()}return{update:p,dispose:f,sunDir:l}}const vd={persp:{pos:[2.7,2.5,3.1],target:[0,.25,0]},top:{pos:[0,4.3,.02],target:[0,0,0]},low:{pos:[3,.85,1.5],target:[0,.3,0]}};function m1(n){return n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2}function Ro(n,t,e){return ke(n.grid.sample(t,e),n.datum,n.ve)}function g1(n,t,e,i=.6){const o=Ro(n,t.x,-t.z);t.y<o+i&&(t.y=o+i);for(const r of[.25,.5,.75]){const s=t.x+(e.x-t.x)*r,a=t.z+(e.z-t.z)*r,c=t.y+(e.y-t.y)*r,l=Ro(n,s,-a)+.1;c<l&&(t.y+=(l-c)/(1-r)+.04)}return t}function _1(n,t){let e=null;function i(c,l,d){let h,u;if(c==="persp"&&l&&l.houses.length){let p=0,f=0;for(const v of l.houses)p+=v.x,f+=v.y;const _=p/l.houses.length,g=f/l.houses.length,m=-g,x=ke(l.grid.sample(_,g),l.datum,l.ve),b=Math.min(1.3,Math.max(.1,x*.85));h=new X(_*2.2-.9,b+2.9,m*2.2+3),u=new X(_*.28,b,m*.22)}else if(c==="village"&&l&&l.houses.length){let p=0,f=0;for(const x of l.houses)p+=x.x,f+=x.y;const _=p/l.houses.length,g=f/l.houses.length,m=Ro(l,_,g);h=new X(_+.92,m+.7,-g+1.02),u=new X(_,m+.08,-g)}else if(c==="profile"&&l&&d&&d.profile){const p=d.profile.a,f=d.profile.b,_=(p[0]+f[0])/2,g=(p[1]+f[1])/2,m=f[0]-p[0],x=f[1]-p[1],b=Math.hypot(m,x)||1,v=-x/b,w=m/b,E=Ro(l,_,g);h=new X(_+v*2.75,E+.8,-(g+w*2.75)),u=new X(_,E+.12,-g)}else if(c==="low"&&l){const p=Ro(l,0,0);h=new X(3,p+.9,1.5),u=new X(0,p+.12,0)}else if(c==="top"&&l){const p=Math.max(4.3,ke(l.grid.max,l.datum,l.ve)+1.4);h=new X(0,p,.02),u=new X(0,0,0)}else{const p=vd[c]||vd.persp;h=new X(...p.pos),u=new X(...p.target)}return l&&(g1(l,h,u,c==="top"?1:.55),h.y<u.y+.25&&(h.y=u.y+.25)),{pos:h,target:u}}function o(c,l,d){const h=i(c,l,d);e={fromPos:n.position.clone(),toPos:h.pos,fromTgt:t.target.clone(),toTgt:h.target,t0:performance.now(),dur:650}}function r(){e=null}function s(c){t.autoRotate=!!c,t.autoRotateSpeed=.9}function a(c){if(!e)return!1;const l=Math.min(1,(performance.now()-e.t0)/e.dur),d=m1(l);if(n.position.lerpVectors(e.fromPos,e.toPos,d),t.target.lerpVectors(e.fromTgt,e.toTgt,d),c){const h=Ro(c,n.position.x,-n.position.z)+.22;n.position.y<h&&(n.position.y=h)}return l>=1&&(e=null),!0}return{flyTo:o,cancel:r,setOrbit:s,update:a,isAnimating:()=>!!e}}const bi={metersPerPx:1,azimuth:0,zoom:1,distance:4},Si={project:null,heightAt:null,getSize:()=>({W:1,H:1})};function v1(n){const t=new hS({canvas:n,antialias:!0,preserveDrawingBuffer:!0,powerPreference:"high-performance"});t.setPixelRatio(Math.min(2,window.devicePixelRatio||1)),t.shadowMap.enabled=!0,t.shadowMap.type=Hf,t.outputColorSpace=un;const e=new dS,i=new vn(38,1,.05,120);i.position.set(2.7,2.5,3.1);const o=new wS(i,n);o.enableDamping=!0,o.dampingFactor=.09,o.minDistance=.8,o.maxDistance=9.5,o.maxPolarAngle=Math.PI*.485,o.target.set(0,.25,0),o.update();const r=new _S(16777215,12103320,.9);e.add(r);const s=new MS(16773848,1.55);s.position.set(2.4,4.8,2),s.castShadow=!0,s.shadow.mapSize.set(1024,1024),s.shadow.camera.left=-1.7,s.shadow.camera.right=1.7,s.shadow.camera.top=1.7,s.shadow.camera.bottom=-1.7,s.shadow.camera.near=.5,s.shadow.camera.far=14,e.add(s);const a=BS(),c=KS(e,a),l=i1(e),d=o1(e),h=c1();e.add(h.group);const u=h1();e.add(u.mesh);const p=p1(e,t),f=_1(i,o);o.addEventListener("start",()=>f.cancel());const _=new yS,g=new jt,m=new X;let x=1,b=1,v=0,w=0,E=-1,T=!1,C=!1,y=null,M=null,S=-1,P=!1;function I(){const $=n.clientWidth||1,q=n.clientHeight||1;$===x&&q===b||(x=$,b=q,t.setSize(x,b,!1),i.aspect=x/b,i.updateProjectionMatrix())}function N($){const q=c.getTerrain();if(!q)return null;const W=n.getBoundingClientRect();g.x=($.clientX-W.left)/W.width*2-1,g.y=-(($.clientY-W.top)/W.height)*2+1,_.setFromCamera(g,i);const Z=_.ray.origin,dt=_.ray.direction;let yt=0,_t=60;for(const[bt,gt,xt,Mt]of[[Z.x,dt.x,-1,1],[Z.y,dt.y,0,4.5],[Z.z,dt.z,-1,1]]){if(Math.abs(gt)<1e-8){if(bt<xt||bt>Mt)return null;continue}let et=(xt-bt)/gt,ot=(Mt-bt)/gt;if(et>ot){const D=et;et=ot,ot=D}if(et>yt&&(yt=et),ot<_t&&(_t=ot),yt>_t)return null}const pt=bt=>{const gt=Z.x+dt.x*bt,xt=Z.y+dt.y*bt,Mt=Z.z+dt.z*bt;return{f:xt-q.heightAtWorld(gt,-Mt),pt:new X(gt,xt,Mt)}};let F=yt;if(pt(yt).f<=0)return{...q.cellOfPoint(pt(yt).pt),point:pt(yt).pt};for(let bt=1;bt<=48;bt++){const gt=yt+(_t-yt)*bt/48;if(pt(gt).f<=0){let Mt=F,et=gt;for(let A=0;A<14;A++){const H=(Mt+et)/2;pt(H).f>0?Mt=H:et=H}const ot=(Mt+et)/2,D=pt(ot);return{...q.cellOfPoint(D.pt),point:D.pt}}F=gt}return null}function U($,q,W,Z,dt){const yt=dt?dt.heightAtWorld(W[0],W[1]):ke(Z.grid.sample(W[0],W[1]),Z.datum,Z.ve),_t={x:0,y:0,visible:!1};for(const pt of[0,.13,.26])if(Si.project(W[0],yt+pt,-W[1],_t),_t.visible&&Math.hypot(_t.x-$,_t.y-q)<=28)return!0;return!1}function O($,q,W){const Z=N(q),dt=Z?[Z.point.x-W[0],-Z.point.z-W[1]]:[0,0];y={kind:"ab",which:$,off:dt},o.enabled=!1,n.style.cursor="crosshair";try{n.setPointerCapture(q.pointerId)}catch{}}function z($){const q=o.mouseButtons;q.LEFT=$?null:ti.PAN,q.MIDDLE=ti.DOLLY,q.RIGHT=ti.ROTATE,o.touches.ONE=$?null:yi.PAN,o.touches.TWO=yi.DOLLY_ROTATE}function B($){if($.button!==0||$.target!==n)return;const q=ne(),W=Wt();if(!q)return;const Z=n.getBoundingClientRect(),dt=$.clientX-Z.left,yt=$.clientY-Z.top,_t=c.getTerrain();if(!W.profilePick&&!W.measureMode&&!W.boreholePick){if(U(dt,yt,W.profile.a,q,_t)){$.stopPropagation(),O("a",$,W.profile.a);return}if(U(dt,yt,W.profile.b,q,_t)){$.stopPropagation(),O("b",$,W.profile.b);return}}const pt=N($);if(pt){if(W.profilePick){Pp(pt.i,pt.j);return}if(W.measureMode){Lp(pt.i,pt.j);return}if(W.boreholePick){Ip(pt.i,pt.j);return}if(!(!W.brush||q.running)){if(W.brush==="evacuate"){W.relocStage==="pick"?Xc(pt.k):ko(pt.k);return}Bp(),S=-1,y={kind:"brush"},ko(pt.k),S=pt.k}}}function Q($){const q=ne(),W=Wt();if(!q)return;const Z=N($);if(M=Z,y&&y.kind==="ab"&&Z){const dt=[Math.max(-1,Math.min(1,Z.point.x-y.off[0])),Math.max(-1,Math.min(1,-Z.point.z-y.off[1]))];y.which==="a"?Yi(dt,W.profile.b):Yi(W.profile.a,dt);return}if(y&&y.kind==="brush"&&Z){Z.k!==S&&(ko(Z.k),S=Z.k);return}W.relocStage==="pick"&&Z&&Df(Z),gl(Z?ZS(q,Z):null)}function J($){if(y&&y.kind==="brush"&&zp(),y&&y.kind==="ab"){n.style.cursor="";try{n.releasePointerCapture($.pointerId)}catch{}}y=null,S=-1,o.enabled=!0}function ct(){M=null,gl(null)}function at($){if(P)return;v=requestAnimationFrame(at);const q=Math.min(.1,Math.max(.001,($-w)/1e3||.016));w=$;const W=ne(),Z=Wt();if(!W)return;I(),Z.camSeq!==E&&(E=Z.camSeq,f.flyTo(Z.camPreset,W,Z)),f.setOrbit(!!Z.autoOrbit),f.update(W);const{terrain:dt}=c.update(W,Z,q,$/1e3);Si.heightAt=(gt,xt)=>dt.heightAtWorld(gt,xt);const yt=p.update(q,Z,W,r,s),_t=a.uniforms;if(_t.uSunDir.value.copy(yt),_t.uFogColor.value.copy(e.fog.color),_t.uFogDensity.value=e.fog.density,l.update(W,Z,$/1e3,dt),d.update(W,Z,q,$/1e3,dt),h.update(W,Z,q,$/1e3,dt),W.running&&!C)try{M1(n.toDataURL("image/jpeg",.72))}catch{}C=W.running;const pt=!!Z.brush&&!W.running;pt!==T&&(z(pt),T=pt),!W.running&&Z.relocStage==="pick"&&Z.relocPreview?u.setSite(W,Z.relocPreview,$/1e3,dt):!W.running&&M&&Z.brush&&!y&&Z.relocStage!=="pick"?u.setCell(W,M.k,Z.brush,$/1e3,null,Z.sculptRadius,dt):y||u.hide(),o.update();const F=i.position.distanceTo(o.target),bt=i.fov*Math.PI/180;bi.metersPerPx=W.grid.metersPerUnit*2*F*Math.tan(bt/2)/Math.max(1,b),bi.zoom=1/F,bi.distance=F,bi.azimuth=Math.atan2(i.position.x-o.target.x,i.position.z-o.target.z)*180/Math.PI,t.render(e,i)}Si.project=($,q,W,Z)=>(m.set($,q,W).project(i),Z.x=(m.x*.5+.5)*x,Z.y=(-m.y*.5+.5)*b,Z.visible=m.z>-1&&m.z<1&&Z.x>-60&&Z.x<x+60&&Z.y>-60&&Z.y<b+60,Z),Si.getSize=()=>({W:x,H:b});const ht=n.parentElement||n;ht.addEventListener("pointerdown",B,!0),n.addEventListener("pointermove",Q),n.addEventListener("pointerup",J),n.addEventListener("pointercancel",J),n.addEventListener("pointerleave",ct),window.addEventListener("resize",I);function k(){v||P||(w=performance.now(),v=requestAnimationFrame(at))}function V(){P=!0,v&&cancelAnimationFrame(v),v=0,ht.removeEventListener("pointerdown",B,!0),n.removeEventListener("pointermove",Q),n.removeEventListener("pointerup",J),n.removeEventListener("pointercancel",J),n.removeEventListener("pointerleave",ct),window.removeEventListener("resize",I),o.dispose(),c.dispose(),l.dispose(),d.dispose(),h.dispose(),p.dispose(),a.dispose(),t.dispose()}return{start:k,dispose:V,resize:I,controls:o,camera:i,renderer:t,scene:e}}let io=null;function x1(n){io=n}function mi(n){Wt().exportOpen=!!n,Ft()}function fu(n){const t=Wt();if(t.compareOpen=!!n,n&&io)try{t.afterShot=io.toDataURL("image/jpeg",.78)}catch{t.afterShot=null}Ft()}function M1(n){const t=Wt();n&&!t.beforeShot&&(t.beforeShot=n)}function xd(n){const t=Wt(),e=ne();if(!e||!t.result)return;const i=Gc(t.result,t.result.budgetLeft,t.result.budgetMax);t.plans={...t.plans,[n]:{snap:jc(e,t),metrics:Gg(e,t.result,i,t.baseline),at:Date.now()}},Le("snap.done"),Ft()}function Md(n){const t=Wt(),e=ne(),i=t.plans[n];!e||!i||(Ur(),qc(e,i.snap),i.snap.a&&(t.profile={a:i.snap.a,b:i.snap.b||t.profile.b}),t.result=null,Se(),Ft())}function yd(n){const t=Wt();t.plans={...t.plans,[n]:null},Ft()}function Ep(){const n=ne();if(!n||!io)return;const t=Bf(io,{title:G("app.title"),sub:`${G("landform."+n.landformId)} · ${n.rain} mm/d · seed ${n.seed}`,metersPerPx:bi.metersPerPx,azimuth:bi.azimuth});c_(`geo-survey-${n.landformId}.png`,t)}function y1(){const n=ne();n&&Kc(`geo-contours-${n.landformId}.svg`,kf(n,Wt()),"image/svg+xml;charset=utf-8")}function Ap(){const n=ne(),t=Wt();if(!n)return;const e=t.result||{houses:[],works:{forest:0,ditch:0,wall:0},budgetLeft:n.budget,total:n.houses.length,damaged:0,relocated:0,slideVolumeM3:0},i=t.result?Gc(t.result,t.result.budgetLeft,t.result.budgetMax):{grade:"-",stars:0},o=io?Bf(io,{title:G("app.title"),sub:"",metersPerPx:bi.metersPerPx,azimuth:bi.azimuth}):null,r=l_({title:G("report.title"),sub:`${G("landform."+n.landformId)} · ${n.rain} mm/d`,dateStr:new Date().toISOString().slice(0,10),result:e,grade:i,badges:t.badges,baseline:t.baseline,pngDataUrl:o,contourSvg:kf(n,t),profileSvg:a_(n,t.profile),causeName:s=>G("cause."+s),badgeName:s=>G("badge."+s),questions:[G("report.q1"),G("report.q2"),G("report.q3")],footer:G("report.footer")});Kc(`geo-report-${n.landformId}.html`,r,"text/html;charset=utf-8")}function b1(){const n=ne();n&&Kc("geo-project.json",JSON.stringify(jc(n,Wt()),null,2),"application/json;charset=utf-8")}function S1(n){if(!n)return;const t=new FileReader;t.onload=()=>{try{const e=JSON.parse(String(t.result)),i=ne();if(!i||!qc(i,e))throw new Error("bad");Ur(),e.a&&(Wt().profile={a:e.a,b:e.b||Wt().profile.b}),Le("hint.imported"),Se(),Ft()}catch{Le("hint.importFail"),Ft()}},t.readAsText(n)}function w1(){const n=ne();if(!n)return;const t=Bg(jc(n,Wt())),e=`${location.origin}${location.pathname}#s=${t}`;try{navigator.clipboard&&navigator.clipboard.writeText&&navigator.clipboard.writeText(e).catch(()=>{})}catch{}Le("hint.copied"),Ft()}function E1(){o_(),Ft()}const Tp=["atlas","night","projector"],Cp="geo_v5_theme",A1=new Set;function Rp(n){typeof document<"u"&&document.documentElement.setAttribute("data-theme",n)}function T1(){let n="atlas";try{const t=localStorage.getItem(Cp);Tp.includes(t)&&(n=t)}catch{}return Rp(n),n}function C1(n){if(Tp.includes(n)){try{localStorage.setItem(Cp,n)}catch{}Rp(n),Wt().theme=n;for(const t of A1)t(n);Ft()}}function R1(n){Zg(n),Wt().locale=Nf(),Ft()}function P1({getSim:n,stepSim:t,onTick:e}){let i=0,o=0,r=0;function s(){i&&typeof cancelAnimationFrame=="function"&&cancelAnimationFrame(i),i=0}function a(l){const d=n();if(!d||!d.running){i=0;return}const h=Math.min(.25,Math.max(0,(l-o)/1e3));o=l,r+=h*Oc;let u=0;for(;r>=1&&u<4&&d.running;)t(d),r-=1,u++;if((u>0||d.done)&&(e(),d.done)){i=0;return}i=requestAnimationFrame(a)}function c(){i||typeof requestAnimationFrame!="function"||(o=performance.now(),r=0,i=requestAnimationFrame(a))}return{start:c,stop:s}}function D1(n){const t=ne();!t||!t.scenario.free||Zo(n)}function L1(n){const t=ne();!t||!t.scenario.free||!n||Zo(n)}function I1(n){const t=ne();!t||!t.scenario.free||Zo("dune",t.seed,{duneKind:n})}function N1(){const n=ne();!n||!n.scenario.free||Zo("volcano",n.seed,{forbidSidePeak:n.forbidSidePeak===!1})}function U1(){const n=ne();!n||!n.scenario.free||Zo(n.landformId,1+Math.floor(Math.random()*999999))}function F1(n){const t=ne();t&&(Ys(t,n),Se(),Ft())}function O1(n){const t=ne();!t||!t.scenario.free||(Bc(t,n),Se(),Ft())}function k1(n){const t=ne();!t||!t.scenario.free||(Bc(t,null,n),Se(),Ft())}function B1(n){const t=ne();!t||!t.scenario.free||(yf(t,n),Se(),Ft())}function ml(n){const t=ne();!t||!t.scenario.free||(bf(t,n),Se(),Ft())}function z1(n){Wt().sunHour=Math.max(5,Math.min(20,Number(n)||12)),Ft()}function H1(n){Wt().sculptRadius=Math.max(0,Math.min(2,Number(n)|0)),Ft()}function G1(n){Wt().viewMode=n|0,Ft()}function Ss(n,t){Wt()[n]=t,Ft()}function bd(n){Wt().profileMode=n,Ft()}function Sd(n,t){const e=Wt();e.contourOpt={...e.contourOpt,[n]:t},Ft()}function Yi(n,t){const e=Wt();e.profile={a:n||e.profile.a,b:t||e.profile.b},Ft()}function V1(){const n=Wt();xi("profile"),n.profileOpen=!0,n.profilePick="a",n.brush=null,n.measureMode=!1,Ft()}function Pp(n,t){const e=ne(),i=Wt();if(!e||!i.profilePick)return;const o=e.grid.toWorld(n,t),r=i.profile;i.profilePick==="a"?(i.profile={a:o,b:r.b},i.profilePick="b"):(i.profile={a:r.a,b:o},i.profilePick=null),Ft()}function W1(){const n=Wt();n.profilePick&&(n.profilePick=null,Ft())}function Dp(){const n=Wt();n.measureMode=!n.measureMode,n.measureA=null,n.measureB=null,n.measureMode&&(n.brush=null,n.profilePick=null,n.boreholePick=!1),Ft()}function Lp(n,t){const e=ne(),i=Wt();if(!e||!i.measureMode)return;const o=e.grid.toWorld(n,t);i.measureA?i.measureB?(i.measureA=o,i.measureB=null):i.measureB=o:i.measureA=o,Ft()}function wd(){const n=Wt(),t=!n.boreholePick;n.boreholePick=t,t&&(n.brush=null,n.measureMode=!1,n.profilePick=null,xi("borehole")),Ft()}function Ip(n,t){const e=Wt();e.borehole={i:n,j:t},e.boreholePick=!1,Ft()}function gl(n){const t=Wt(),e=t.hoverHouse;!n&&!e||n&&e&&n.n===e.n&&Math.abs(n.deposit-e.deposit)<.005&&n.damaged===e.damaged&&n.relocated===e.relocated||(t.hoverHouse=n,Ft())}function qi(n){const t=Wt();t.camPreset=n,t.camSeq=(t.camSeq||0)+1,Ft()}function X1(){const n=Wt();n.autoOrbit=!n.autoOrbit,Ft()}function j1(){const n=Wt();n.lectureOpen=!0,n.lectureStep=0,Up(0),Ft()}function _l(n){const t=Wt();t.lectureStep=Math.max(0,Math.min(6,n)),Up(t.lectureStep),Ft()}function Np(){Wt().lectureOpen=!1,Ft()}function Up(n){const t=Wt(),e=ne();t.viewMode=0,t.showParts=!1,n===0?(qi("top"),e&&Ys(e,.35),xi("contour2d"),t.showContours=!0):n===1?(qi("persp"),e&&Ys(e,ua(e.landformId))):n===2?(t.viewMode=2,xi("inspector")):n===3?(t.viewMode=4,t.showHachure=!0,t.showParts=!0,xi("contour2d")):n===4?(xi("profile"),qi("profile")):n===5?(t.viewMode=1,xi("threshold"),qi("village")):n===6&&qi("persp"),Se()}function Ed(n){Wt().modal=n,Ft()}function Ti(){Wt().modal=null,Ft()}function q1(n){Wt().mode!=="lab"&&Hs("free_sandbox"),Zo(n),Wt().showParts=!0,Ti()}const yc=new Set,Fp=20,$1=2600;let vt=null,Cn=[],Ci=null,fr=0,oa="",Oo=0;const It={scenarioId:"zhejiang_hill",mode:"defense",theme:"atlas",landformId:"alpine",partId:"",duneKind:"barchan",singlePeak:!0,seed:0,ve:1,gridN:129,soil:"loam",soilZ:2,baseVeg:1,windDirDeg:45,windSpeed:6,seaTemp:20,sunHour:12,rain:85,budget:100,budgetMax:100,running:!1,done:!1,eroding:!1,brush:null,sculptRadius:1,viewMode:0,wireMode:0,showContours:!1,showHachure:!0,showKmGrid:!0,showBase:!0,showWind:!1,showParts:!1,colorblind:!1,profileOpen:!1,profilePick:null,profile:{a:[-.72,.42],b:[-.08,-.42]},profileMode:"abs",contourOpt:{hachure:!0,stream:!0},measureMode:!1,measureA:null,measureB:null,borehole:null,boreholePick:!1,relocStage:"idle",relocHouses:[],relocPreview:null,lectureOpen:!1,lectureStep:0,modal:null,exportOpen:!1,result:null,baseline:null,diagnosis:null,badges:[],badgeCount:0,newBadges:[],hint:null,hintVars:null,progress:0,remainingSec:0,readouts:null,houses:[],houseCounts:{total:0,origSafe:0,relocated:0,damaged:0},hoverHouse:null,undoDepth:0,version:0,locale:"zh-CN",camSeq:0,compareOpen:!1,beforeShot:null,afterShot:null,plans:{A:null,B:null},camPreset:"persp",autoOrbit:!1};function Ft(){for(const n of yc)n(It)}function Y1(n){return yc.add(n),()=>yc.delete(n)}function Wt(){return It}function ne(){return vt}function Le(n,t){fr&&(clearTimeout(fr),fr=0),It.hint=n,It.hintVars=t||null,n&&typeof setTimeout=="function"&&(fr=setTimeout(()=>{fr=0,It.hint=null,It.hintVars=null,Ft()},$1))}function Se(){if(!vt)return;const n=vt.houses.map(e=>({k:e.k,i:e.i,j:e.j,x:e.x,y:e.y,relocated:!!e.relocated,damaged:!!e.damaged,damageCause:e.damageCause||"none",damageMetric:e.damageMetric||0,deposit:e.deposit||0}));Object.assign(It,{scenarioId:vt.scenario.id,mode:vt.scenario.free?"lab":"defense",landformId:vt.landformId,partId:d0(vt.landformId)?vt.landformId:"",duneKind:vt.duneKind||"barchan",singlePeak:vt.forbidSidePeak!==!1,seed:vt.seed,ve:vt.ve,gridN:vt.grid.N,soil:vt.soil,soilZ:vt.soilZ,baseVeg:vt.baseVeg,windDirDeg:vt.weather.windDirDeg,windSpeed:vt.weather.windSpeed,seaTemp:vt.weather.t0,rain:vt.rain,budget:vt.budget,budgetMax:vt.scenario.budget,running:vt.running,done:vt.done,version:vt.version,progress:vt.totalSteps?Math.min(1,vt.steps/vt.totalSteps):0,remainingSec:Math.max(0,Math.ceil((vt.totalSteps-vt.steps)/Oc)),readouts:Rg(vt),houses:n,houseCounts:gg(vt.houses),undoDepth:Cn.length,diagnosis:vt.scenario.debris?Pg(vt):{applicable:!1},badges:$u()}),It.badgeCount=It.badges.length;const t=Tr(vt);It.baseline=Dg(vt),t!==oa&&(oa=t,Lg(vt,e=>{vt&&Tr(vt)===t&&(It.baseline=e,Ft())})),vt.done&&!It.result&&(It.result=vt.lastResult,It.newBadges=Ng(vt.lastResult,vt.budget,vt.scenario.budget,It.baseline),It.badges=$u(),It.badgeCount=It.badges.length)}const Op=P1({getSim:()=>vt,stepSim:Ef,onTick:()=>{Se(),vt.done&&(It.result=vt.lastResult,Zs(0)),Ft()}});function kp(){if(vt)return It;vt=kc(ha("zhejiang_hill")),It.locale=Nf(),It.theme=T1();const n=typeof location<"u"?Hg(location.hash):null;return n&&qc(vt,n)&&n.a&&(It.profile={a:n.a,b:n.b||It.profile.b}),Wc(vt.landformId),Se(),It}function Ur(){Op.stop(),Gp(),Ci=null,Cn=[],It.result=null,It.newBadges=[],It.relocStage="idle",It.relocHouses=[],It.relocPreview=null,It.eroding=!1,It.beforeShot=null,It.afterShot=null,Le(null),Zs(0)}function Hs(n){Ur(),vt=kc(ha(n)),Wc(vt.landformId),Object.assign(It,{brush:null,viewMode:0,hoverHouse:null,measureA:null,measureB:null,borehole:null}),Vp(),oa="",Se(),Ft()}function Ad(n){!vt||vt.running||(Mf(vt,Math.max(Wu,Math.min(u0,Number(n)||Wu))),Le(null),Se(),Ft())}function bc(n){const t=It.brush===n?null:n;It.brush=t,t&&(It.profilePick=null,It.measureMode=!1),t==="evacuate"?(It.relocStage="select",It.relocHouses=[],Le("hint.selectHouse")):(It.relocStage="idle",It.relocHouses=[]),It.relocPreview=null,Ft()}function Bp(){!vt||vt.running||!It.brush||(Ci=Ic(It.brush)?{kind:"sculpt",delta:vt.sculptDelta.slice(),erosion:vt.erosion.shown.slice(),changed:!1}:{kind:"sim",snap:fa(vt),changed:!1})}function zp(){if(!Ci)return;const n=Ci;Ci=null,n.changed&&(Cn.push(n.kind==="sculpt"?{kind:"sculpt",delta:n.delta,erosion:n.erosion}:{kind:"sim",snap:n.snap}),Cn.length>Fp&&Cn.shift(),Se(),Ft())}function ko(n){if(!vt||vt.running||!It.brush)return null;if(It.brush==="evacuate"){if(It.relocStage==="pick")return Xc(n);const o=vt.grid.N,r=n%o,s=n/o|0;let a=-1,c=3;return vt.houses.forEach((l,d)=>{if(l.relocated)return;const h=Math.hypot(l.i-r,l.j-s);h<c&&(c=h,a=d)}),a<0?(Le("hint.noHouse"),Ft(),{ok:!1,reason:"none"}):(It.relocHouses=[a],It.relocStage="pick",Le("hint.pickSite"),Ft(),{ok:!0,count:1})}const t=Ic(It.brush),e=Ci?null:t?{kind:"sculpt",delta:vt.sculptDelta.slice(),erosion:vt.erosion.shown.slice()}:{kind:"sim",snap:fa(vt)},i=t?bg(vt,It.brush,n,It.sculptRadius):Eg(vt,It.brush,n);return i.ok?(Ci?Ci.changed=!0:pu(e),t||Le(null),Se(),Ft(),i):(i.reason==="budget"&&Le("hint.budgetEmpty"),Ft(),i)}function pu(n){Cn.push(n),Cn.length>Fp&&Cn.shift()}function K1(){if(!vt||vt.running||!Cn.length)return;const n=Cn.pop();n.kind==="sculpt"?(vt.sculptDelta.set(n.delta),n.erosion&&vt.erosion.shown.set(n.erosion),Hc(vt)):Ag(vt,n.snap),Le(null),It.result=null,Se(),Ft()}function Z1(){if(vt){if(vt.running){Cg(vt),Zs(0),Se(),Ft();return}vt.done&&(vf(vt),Cn=[],It.result=null,It.newBadges=[]),It.beforeShot=null,Sf(vt),It.result=null,It.brush=null,It.relocStage="idle",Le(null),Zs(vt.rain),Se(),Ft(),Op.start()}}function Hp(){vt&&(Ur(),vf(vt),It.brush=null,It.hoverHouse=null,oa="",Se(),Ft())}function Ao(){It.result=null,Ft()}function Gp(){Oo&&typeof cancelAnimationFrame=="function"&&cancelAnimationFrame(Oo),Oo=0}function J1(){if(!vt||vt.running||!vt.scenario.free)return;const n=fa(vt),t=Sg(vt);if(!t.ok){Le(t.reason==="noop"?"hint.erosionNone":"hint.budgetEmpty"),Ft();return}pu({kind:"sim",snap:n}),Le("hint.erosionDone",{v:t.stepMax.toFixed(2)}),It.eroding=!0,Se(),Ft(),Gp();let e=performance.now();const i=o=>{if(!vt||!vt.erosion.animating){It.eroding=!1,Se(),Ft(),Oo=0;return}const r=Math.min(80,Math.max(8,o-e));e=o,wg(vt,r),Se(),Ft(),Oo=requestAnimationFrame(i)};Oo=requestAnimationFrame(i)}function Zo(n,t,e){!vt||!vt.scenario.free||(Ur(),xf(vt,n,t,e),Wc(vt.landformId),Object.assign(It,{brush:null,result:null,measureA:null,measureB:null}),Vp(),Se(),Ft())}function Vp(){It.camPreset="persp",It.camSeq=(It.camSeq||0)+1}function dn(){const[,n]=Rr(0);return kn(()=>Y1(()=>n(t=>(t+1)%1e5)),[]),Wt()}function Wp(){$o();const[,n]=Rr(0);return kn(()=>n_(()=>n(t=>(t+1)%1e5)),[]),e_()}function Q1(){const[,n]=Rr(0);kn(()=>{const t=()=>n(e=>(e+1)%1e5);return window.addEventListener("geo-locale",t),()=>window.removeEventListener("geo-locale",t)},[])}const tw=[["contour2d","top.winContour"],["profile","top.winProfile"],["threshold","top.winThreshold"],["borehole","top.winBorehole"],["inspector","top.winInspector"],["compare","top.winCompare"]],ew=[["persp","camera.persp"],["top","camera.top"],["low","camera.low"],["village","camera.village"],["profile","camera.profile"]],nw=[["atlas","theme.atlas"],["night","theme.night"],["projector","theme.projector"]],iw=[["zh-CN","简"],["zh-TW","繁"],["en","EN"]];function Ve({on:n,onClick:t,children:e,disabled:i,title:o,cls:r=""}){return R("button",{type:"button",class:`hud-btn${n?" is-on":""}${r?" "+r:""}`,"aria-pressed":n==null?void 0:!!n,disabled:i,title:o,onClick:t,children:e})}function ow(){const n=dn(),t=Wp(),e=wi(null),i=ha(n.scenarioId),o=n.mode==="lab",r=n.eroding?"status.eroding":n.running?"status.running":n.done?"status.done":"status.ready";return R("header",{class:"top-hud",children:[R("div",{class:"hud-row hud-main",children:[R("div",{class:"brand",children:[R("span",{class:"brand-mark","aria-hidden":"true",children:"◈"}),R("div",{children:[R("strong",{children:G("app.title")}),R("small",{children:[G(i.i18nKey)," · ",n.gridN,"×",n.gridN]})]}),R("span",{class:`status-pill${n.running?" is-live":n.done?" is-done":""}`,children:G(r)})]}),R("div",{class:"hud-modes",role:"group","aria-label":"mode",children:[R(Ve,{on:!o,cls:"is-mode",onClick:()=>Hs(n.scenarioId==="free_sandbox"?"zhejiang_hill":n.scenarioId),children:G("mode.defense")}),R(Ve,{on:o,cls:"is-mode",onClick:()=>Hs("free_sandbox"),children:G("mode.lab")})]}),R("span",{class:"hud-sep","aria-hidden":"true"}),R("div",{class:"hud-group hud-primary",children:[R(Ve,{on:n.lectureOpen,cls:"is-major",onClick:j1,children:G("top.lecture")}),R("div",{class:"export-wrap",children:[R(Ve,{on:n.exportOpen,cls:"is-major",onClick:()=>mi(!n.exportOpen),children:[G("top.export")," ▾"]}),n.exportOpen&&R("div",{class:"export-menu",role:"menu",children:[R("button",{type:"button",onClick:()=>{Ep(),mi(!1)},children:G("export.png")}),R("button",{type:"button",onClick:()=>{y1(),mi(!1)},children:G("export.svg")}),R("button",{type:"button",onClick:()=>{Ap(),mi(!1)},children:G("export.html")}),R("button",{type:"button",onClick:()=>{w1(),mi(!1)},children:G("export.link")}),R("button",{type:"button",onClick:()=>{b1(),mi(!1)},children:G("export.json")}),R("button",{type:"button",onClick:()=>e.current&&e.current.click(),children:G("export.import")}),R("button",{type:"button",onClick:()=>{E1(),mi(!1)},children:G("export.resetLayout")})]}),R("input",{ref:e,type:"file",accept:"application/json,.json",class:"visually-hidden",onChange:s=>{const a=s.target.files&&s.target.files[0];a&&S1(a),s.target.value=""}})]}),R(Ve,{cls:"is-soft",onClick:()=>Ed("misconceptions"),children:G("top.misconceptions")}),R(Ve,{cls:"is-soft",onClick:()=>Ed("citations"),children:G("top.citations")})]}),R("div",{class:"hud-spacer"}),R("div",{class:"hud-group hud-tools",children:[R(Ve,{on:n.measureMode,cls:"is-soft",onClick:Dp,children:G("top.measure")}),iw.map(([s,a])=>R(Ve,{on:n.locale===s,onClick:()=>R1(s),cls:"btn-locale is-mini",children:a},s)),nw.map(([s,a])=>R(Ve,{on:n.theme===s,onClick:()=>C1(s),cls:"is-mini",children:G(a)},s))]})]}),R("div",{class:"hud-row hud-sub",children:[R("div",{class:"hud-group hud-panels",role:"group","aria-label":"panels",children:tw.map(([s,a])=>R(Ve,{on:t[s]&&t[s].open,cls:"is-tab",onClick:()=>i_(s),children:G(a)},s))}),R("span",{class:"hud-sep","aria-hidden":"true"}),o?R(Ji,{children:[R("div",{class:"hud-group",children:Qd.map(s=>R(Ve,{on:n.landformId===s.id,cls:"is-soft",onClick:()=>D1(s.id),children:G(s.key)},s.id))}),R("label",{class:"hud-select",children:[R("span",{children:G("lab.partPreset")}),R("select",{value:n.partId||"",onChange:s=>{s.target.value&&L1(s.target.value)},children:[R("option",{value:"",children:"—"}),ca.map(s=>R("option",{value:s.id,children:G(s.key)},s.id))]})]}),n.landformId==="dune"&&R("div",{class:"hud-group",children:c0.map(s=>R(Ve,{on:n.duneKind===s.id,cls:"is-soft",onClick:()=>I1(s.id),children:G(s.key)},s.id))}),n.landformId==="volcano"&&R("label",{class:"chk hud-chk",children:[R("input",{type:"checkbox",checked:!!n.singlePeak,onChange:N1}),G("lab.singlePeak")]}),R("span",{class:"hud-seed",children:G("lab.seed",{n:n.seed})}),R(Ve,{cls:"is-soft",onClick:U1,children:G("lab.randomSeed")})]}):R(Ji,{children:[Sl.filter(s=>!s.free).map(s=>R(Ve,{on:n.scenarioId===s.id,cls:"is-soft",onClick:()=>Hs(s.id),children:G(s.i18nKey)},s.id)),R("span",{class:"hud-goal",children:G("hud.goal",{p:i.goalDamageMaxPct})}),R("span",{class:"hud-goal",children:G("hud.badges",{n:n.badgeCount||0})})]}),R("div",{class:"hud-spacer"}),R("div",{class:"hud-group",children:[ew.map(([s,a])=>R(Ve,{on:n.camPreset===s,cls:"is-tab",onClick:()=>qi(s),children:G(a)},s)),R(Ve,{on:n.autoOrbit,cls:"is-tab",onClick:X1,children:G("camera.orbit")})]})]})]})}const rw=["forest","ditch","wall","evacuate"],sw=["raise","lower","smooth","trench"],aw=[[25,"rain.mod"],[50,"rain.heavy"],[85,"rain.storm"],[100,"rain.extreme"]];function lw(){const n=dn(),t=n.mode==="lab",e=n.houseCounts||{total:0,origSafe:0,relocated:0,damaged:0},i=!Number.isFinite(n.budgetMax),o=i?100:Math.max(0,Math.min(100,n.budget/n.budgetMax*100)),r=n.brush==="evacuate"&&n.relocStage!=="idle",s=n.running?G("action.pause"):G("action.start");return R("footer",{class:"bottom-dock",children:[n.hint&&R("div",{class:"hint-toast",role:"status",children:G(n.hint,n.hintVars||{})}),R("div",{class:"dock-row dock-status",children:[R("span",{class:"house-tag",children:G("dock.houses",{n:e.total})}),R("span",{class:"state-chip is-orig",children:G("dock.origSafe",{n:e.origSafe})}),R("span",{class:"state-chip is-new",children:G("dock.relocated",{n:e.relocated})}),R("span",{class:"state-chip is-bad",children:G("dock.damaged",{n:e.damaged})}),R("div",{class:"budget",children:[R("div",{class:"budget-bar",children:R("span",{style:{width:`${o}%`}})}),R("em",{children:i?G("dock.budgetFree"):G("dock.budget",{left:n.budget,max:n.budgetMax})})]}),R("span",{class:"muted dock-note",children:t?"":G("dock.budgetHint")})]}),t&&R("div",{class:"dock-row dock-sculpt",children:[R("span",{class:"dock-label",children:"⛏"}),sw.map(a=>R("button",{type:"button",class:`tool-btn${n.brush===a?" is-on":""}`,"aria-pressed":n.brush===a,disabled:n.running,onClick:()=>bc(a),children:G(Lc[a].key)},a)),R("div",{class:"seg-row",children:Cl.map((a,c)=>R("button",{type:"button",class:`seg${n.sculptRadius===c?" is-on":""}`,onClick:()=>H1(c),children:G("brush.radius",{n:a})},a))}),R("span",{class:"muted",children:G("brush.free")}),R("button",{type:"button",class:"btn btn-mini",disabled:n.running||n.eroding,onClick:J1,children:G("dock.erosion")})]}),R("div",{class:"dock-row dock-main",children:[R("div",{class:"brush-group",children:rw.map(a=>R("button",{type:"button",class:`brush-btn${n.brush===a?" is-on":""}`,"aria-pressed":n.brush===a,disabled:n.running,onClick:()=>bc(a),children:[R("strong",{children:G("brush."+a)}),R("small",{children:G("brush.mech."+a)}),R("em",{children:a==="evacuate"?G("brush.costHouse",{n:Qn[a].cost}):G("brush.costGrid",{n:Qn[a].cost})})]},a))}),R("div",{class:"rain-group",children:[R("label",{class:"rain-slider",children:[R("span",{children:[G("rain.label")," ",R("b",{children:[n.rain," mm/d"]})]}),R("input",{type:"range",min:"10",max:"100",step:"5",value:n.rain,disabled:n.running,"aria-label":G("rain.label"),onInput:a=>Ad(Number(a.target.value))})]}),R("div",{class:"rain-presets",children:aw.map(([a,c])=>R("button",{type:"button",class:`seg${n.rain===a?" is-on":""}`,disabled:n.running,onClick:()=>Ad(a),children:G(c)},a))})]}),R("div",{class:"action-group",children:[R("button",{type:"button",class:"btn",disabled:n.running||!n.undoDepth,onClick:K1,children:n.undoDepth?G("action.undoN",{n:n.undoDepth}):G("action.undo")}),R("button",{type:"button",class:`btn btn-primary${n.running?" is-running":""}`,onClick:Z1,children:s}),R("button",{type:"button",class:"btn",disabled:n.running,onClick:Hp,children:G("action.reset")})]})]}),r&&R("div",{class:"dock-row dock-reloc",role:"status",children:[R("span",{children:G("dock.relocateStep")}),R("button",{type:"button",class:"btn btn-mini",onClick:Ug,children:G("dock.relocateAll")}),R("button",{type:"button",class:"btn btn-mini",onClick:Lf,children:G("dock.cancelPick")})]})]})}function wo({id:n,children:t}){Q1();const i=Wp()[n];if(!i||!i.open)return null;const o=Jg[n];return R("aside",{class:"side-panel","data-panel":n,style:{width:`${o.w}px`},role:"dialog","aria-label":G(o.key),children:[R("header",{class:"side-head",children:[R("h3",{children:G(o.key)}),R("button",{type:"button",class:"icon-btn",title:G("win.close"),"aria-label":G("win.close"),onClick:()=>Of(n),children:"×"})]}),R("div",{class:"side-body",children:t})]})}const Te=640,be=26;let ws={grid:null,step:0,minor:null,major:null,labels:[],streams:[],majorLevels:[]};function cw(n){if(ws.grid===n)return ws;const t=va(n),e=new Path2D,i=new Path2D,o=[],r=[];for(let h=Math.ceil((n.min+1e-6)/t);h<=Math.floor((n.max-1e-6)/t);h++){const u=h*t,p=Cc(n,u);if(!p.length)continue;const f=h%5===0,_=f?i:e;for(let g=0;g<p.length;g+=4)_.moveTo(p[g],p[g+1]),_.lineTo(p[g+2],p[g+3]);if(f){const g=Math.floor(p.length/8)*4;o.push({x:(p[g]+p[g+2])/2,y:(p[g+1]+p[g+3])/2,text:String(Math.round(u))}),r.push({y:u,segs:p})}}const s=la(n),a=n.N,c=[];let l=1;for(let h=0;h<s.acc.length;h++)s.acc[h]>l&&(l=s.acc[h]);const d=Math.max(40,l*.012);for(let h=0;h<a*a;h++){if(s.acc[h]<d||s.dir[h]<0)continue;const u=h%a,p=h/a|0,f=u+Un.dx[s.dir[h]],_=p+Un.dy[s.dir[h]];f<0||_<0||f>=a||_>=a||c.push({x1:n.toWorld(u,p)[0],y1:n.toWorld(u,p)[1],x2:n.toWorld(f,_)[0],y2:n.toWorld(f,_)[1],w:s.acc[h]>l*.08?2.4:1.3})}return ws={grid:n,step:t,minor:e,major:i,labels:o,streams:c,majorLevels:r},ws}function uw(){const n=dn(),t=wi(null),e=wi(null),i=wi(null),o=ne();kn(()=>{const h=t.current;if(!h||!o)return;const u=Math.min(2,window.devicePixelRatio||1),p=h.clientWidth||300;h.width!==Math.round(p*u)&&(h.width=Math.round(p*u),h.height=Math.round(p*u));const f=h.getContext("2d"),_=o.grid,g=cw(_),m=(Te-be*2)/2*(p*u/Te),x=(be+(Te-be*2)/2)*(p*u/Te),b=p*u/Te;f.setTransform(1,0,0,1,0,0),f.fillStyle=n.theme==="night"?"#141c26":"#fcfbf8",f.fillRect(0,0,h.width,h.height),f.setTransform(m,0,0,-m,x,x);const v=1/(m/b);if(f.lineCap="round",f.strokeStyle=n.theme==="night"?"#8a6b4a":"#8c5a32",f.globalAlpha=.72,f.lineWidth=v*.8,f.stroke(g.minor),f.globalAlpha=1,f.strokeStyle=n.theme==="night"?"#c9a97e":"#5c3b22",f.lineWidth=v*1.7,f.stroke(g.major),n.contourOpt.hachure){f.strokeStyle=n.theme==="night"?"#b8966c":"#5c3b22",f.lineWidth=v*.9;const P=.02,I=.024;f.beginPath();let N=0;for(const U of g.majorLevels)for(let O=0;O<U.segs.length&&!(N++>260);O+=16){const z=(U.segs[O]+U.segs[O+2])/2,B=(U.segs[O+1]+U.segs[O+3])/2,Q=(_.sample(z+P,B)-_.sample(z-P,B))/(2*P),J=(_.sample(z,B+P)-_.sample(z,B-P))/(2*P),ct=Math.hypot(Q,J);ct<1e-6||(f.moveTo(z,B),f.lineTo(z-Q/ct*I,B-J/ct*I))}f.stroke()}if(n.contourOpt.stream&&g.streams.length){f.strokeStyle="#2e6fa8";for(const P of g.streams)f.lineWidth=v*P.w,f.beginPath(),f.moveTo(P.x1,P.y1),f.lineTo(P.x2,P.y2),f.stroke()}const w=_.N,E=w*w;for(let P=0;P<E;P++){const I=o.dyn?o.dyn.h[P]-o.dyn.h0[P]:0,N=o.flow?o.flow.h[P]-o.flow.h0[P]:0;if(I<.06&&N<.04)continue;const U=P%w,O=P/w|0,[z,B]=_.toWorld(U,O),Q=2/(w-1);f.fillStyle=N>=.04?"rgba(150,92,52,0.55)":"rgba(140,104,66,0.45)",f.fillRect(z-Q/2,B-Q/2,Q*1.05,Q*1.05)}const T=o.int;f.fillStyle="#2f8f43";for(let P=0;P<E;P++){if(!T.treeCenter[P])continue;const[I,N]=_.toWorld(P%w,P/w|0);f.beginPath(),f.arc(I,N,.016,0,Math.PI*2),f.fill()}f.strokeStyle="#2b7fc4",f.lineWidth=v*1.6;for(let P=0;P<E;P++){if(!T.ditch[P])continue;const I=P%w,N=P/w|0,[U,O]=_.toWorld(I,N);f.strokeRect(U-.012,O-.012,.024,.024)}f.strokeStyle="#7a5a2e",f.lineWidth=v*2.2;for(let P=0;P<E;P++){if(!T.wall[P])continue;const[I,N]=_.toWorld(P%w,P/w|0);f.beginPath(),f.moveTo(I-.014,N-.014),f.lineTo(I+.014,N+.014),f.stroke()}const C=ia(_,o.houses.map(P=>P.k));o.houses.forEach((P,I)=>{const N=C[I],U=.022;f.fillStyle=P.damaged?"#c22e24":P.relocated?"#1d64d8":"#ffffff",f.strokeStyle="#1a2228",f.lineWidth=v*1.1,f.beginPath(),f.rect(N.vx-U,N.vy-U,U*2,U*2),f.fill(),f.stroke()});const y=n.profile.a,M=n.profile.b;f.setLineDash([.045,.028]),f.strokeStyle="#161b20",f.lineWidth=v*4.6,f.beginPath(),f.moveTo(y[0],y[1]),f.lineTo(M[0],M[1]),f.stroke(),f.strokeStyle="#e23b2a",f.lineWidth=v*2.6,f.beginPath(),f.moveTo(y[0],y[1]),f.lineTo(M[0],M[1]),f.stroke(),f.setLineDash([]);const S=(P,I,N)=>{f.fillStyle=I,f.beginPath(),f.arc(P[0],P[1],.058,0,Math.PI*2),f.fill(),f.strokeStyle="#ffffff",f.lineWidth=v*1.4,f.stroke(),f.fillStyle="#ffffff",f.font=`700 ${v*12}px sans-serif`,f.save(),f.translate(P[0],P[1]),f.scale(1,-1),f.textAlign="center",f.textBaseline="middle",f.fillText(N,0,0),f.restore()};if(S(y,"#d93829","A"),S(M,"#1d64d8","B"),n.relocStage==="pick"&&n.relocPreview){const P=n.relocPreview,[I,N]=_.toWorld(P.i,P.j);f.strokeStyle=P.level==="safe"?"#2e9d57":P.level==="warn"?"#e0a52a":"#d93829",f.lineWidth=v*2.4,f.beginPath(),f.arc(I,N,.055,0,Math.PI*2),f.stroke()}if(n.measureMode&&n.measureA&&n.measureB&&(f.strokeStyle="#e6a100",f.lineWidth=v*2,f.beginPath(),f.moveTo(n.measureA[0],n.measureA[1]),f.lineTo(n.measureB[0],n.measureB[1]),f.stroke()),n.borehole){const[P,I]=_.toWorld(n.borehole.i,n.borehole.j);f.fillStyle="#7a2fa0",f.beginPath(),f.arc(P,I,.03,0,Math.PI*2),f.fill()}f.setTransform(b,0,0,b,0,0),f.fillStyle=n.theme==="night"?"#d7c4a6":"#3b2010",f.font="600 10px ui-monospace, monospace",f.textAlign="left",f.textBaseline="middle";for(const P of g.labels){const I=be+(P.x+1)/2*(Te-be*2),N=be+(1-(P.y+1)/2)*(Te-be*2);f.fillText(P.text,I+3,N-3)}if(i.current){const P=be+(i.current.x+1)/2*(Te-be*2),I=be+(1-(i.current.y+1)/2)*(Te-be*2);f.strokeStyle=n.theme==="night"?"#9fb3c8":"#57606a",f.lineWidth=1,f.beginPath(),f.moveTo(P-8,I),f.lineTo(P+8,I),f.moveTo(P,I-8),f.lineTo(P,I+8),f.stroke(),f.fillStyle=n.theme==="night"?"#e8eef4":"#182026",f.font="600 10px ui-monospace, monospace",f.fillText(`${Math.round(i.current.h)} m`,P+10,I-8)}f.strokeStyle=n.theme==="night"?"#3a4757":"#b9b1a0",f.lineWidth=1,f.strokeRect(be,be,Te-be*2,Te-be*2)});function r(h){const p=t.current.getBoundingClientRect(),f=(h.clientX-p.left)/p.width*Te,_=(h.clientY-p.top)/p.height*Te,g=(f-be)/(Te-be*2)*2-1,m=1-(_-be)/(Te-be*2)*2;return[Math.max(-1,Math.min(1,g)),Math.max(-1,Math.min(1,m))]}function s(h){const[u,p]=r(h),f=o.grid,_=Math.round((u+1)/2*(f.N-1)),g=Math.round((p+1)/2*(f.N-1));return{i:_,j:g,k:g*f.N+_,x:u,y:p}}function a(h){if(!o)return;const[u]=r(h),f=t.current.getBoundingClientRect(),_=(h.clientX-f.left)/f.width*Te,g=(h.clientY-f.top)/f.height*Te,m=w=>[be+(w[0]+1)/2*(Te-be*2),be+(1-(w[1]+1)/2)*(Te-be*2)],x=m(n.profile.a),b=m(n.profile.b);if(Math.hypot(x[0]-_,x[1]-g)<=36){e.current={kind:"ab",which:"a"};return}if(Math.hypot(b[0]-_,b[1]-g)<=36){e.current={kind:"ab",which:"b"};return}const v=s(h);if(n.relocStage==="pick"){Xc(v.k);return}if(n.profilePick){Pp(v.i,v.j);return}if(n.measureMode){Lp(v.i,v.j);return}if(n.boreholePick){Ip(v.i,v.j);return}if(n.brush&&!o.running){if(n.brush==="evacuate"){ko(v.k);return}e.current={kind:"brush",lastK:v.k},Bp(),ko(v.k)}u!=null&&(i.current=null)}function c(h){if(!o)return;const u=s(h);i.current={x:u.x,y:u.y,h:o.grid.sample(u.x,u.y)};const p=e.current;if(p&&p.kind==="ab"){const f=[u.x,u.y];p.which==="a"?Yi(f,n.profile.b):Yi(n.profile.a,f)}else p&&p.kind==="brush"?u.k!==p.lastK&&(ko(u.k),p.lastK=u.k):n.relocStage==="pick"&&Df(u)}function l(){e.current&&e.current.kind==="brush"&&zp(),e.current=null}function d(h){if(!o)return;const u={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[h.key];if(!u)return;h.preventDefault();const p=o.grid,f=h.altKey?"b":"a",_=n.profile[f],g=v=>Math.max(0,Math.min(p.N-1,v)),m=g(Math.round((_[0]+1)/2*(p.N-1))+u[0]),x=g(Math.round((_[1]+1)/2*(p.N-1))-u[1]),b=p.toWorld(m,x);f==="a"?Yi(b,n.profile.b):Yi(n.profile.a,b)}return o?R("div",{class:"contour-wrap",children:[R("canvas",{ref:t,class:"contour-canvas",width:Te,height:Te,tabIndex:0,"aria-label":G("win.contour"),onPointerDown:a,onPointerMove:c,onPointerUp:l,onPointerLeave:l,onKeyDown:d}),R("div",{class:"contour-foot",children:[R("label",{class:"chk",children:[R("input",{type:"checkbox",checked:n.contourOpt.hachure,onChange:h=>Sd("hachure",h.target.checked)}),G("contour.hachure")]}),R("label",{class:"chk",children:[R("input",{type:"checkbox",checked:n.contourOpt.stream,onChange:h=>Sd("stream",h.target.checked)}),G("contour.stream")]}),R("span",{class:"muted",children:G("geo.contourStep",{v:va(o.grid)})})]}),R("p",{class:"win-hint",children:G("contour.hint")})]}):null}const Ln=640,gn=300,di=46,pr=14,Es=16,fi=34;function hw(){const n=dn(),t=wi(null),[e,i]=Rr(-1),o=ne();if(kn(()=>{const h=t.current;if(!h||!o)return;const u=Math.min(2,window.devicePixelRatio||1),p=h.clientWidth||320,f=Math.round(p*gn/Ln);(h.width!==Math.round(p*u)||h.height!==Math.round(f*u))&&(h.width=Math.round(p*u),h.height=Math.round(f*u));const _=h.getContext("2d"),g=h.width/Ln,m=h.height/gn;_.setTransform(g,0,0,m,0,0),_.clearRect(0,0,Ln,gn);const x=n.theme==="night";_.fillStyle=x?"#141c26":"#fcfbf8",_.fillRect(0,0,Ln,gn);const b=o.grid,v=Sr(b,n.profile.a,n.profile.b,128);let w=1/0,E=-1/0;for(let U=0;U<v.n;U++)v.h[U]<w&&(w=v.h[U]),v.h[U]>E&&(E=v.h[U]);const T=n.profileMode==="abs"?0:w,C=Math.max(1,E-w),y=n.profileMode==="abs"?w-C*.08:0,M=n.profileMode==="abs"?E+C*.08:C*1.08,S=U=>di+(Ln-di-pr)*U/(v.n-1),P=U=>gn-fi-(U-T-y)/(M-y)*(gn-Es-fi);_.strokeStyle=x?"#2c3948":"#d8d2c4",_.fillStyle=x?"#93a3b5":"#5d6974",_.font="11px ui-monospace, monospace",_.lineWidth=1;for(let U=0;U<=4;U++){const O=y+(M-y)*U/4,z=P(O+T);_.beginPath(),_.moveTo(di,z),_.lineTo(Ln-pr,z),_.stroke(),_.textAlign="right",_.textBaseline="middle",_.fillText(`${Math.round(O+T)}`,di-5,z)}_.beginPath(),_.moveTo(S(0),gn-fi);for(let U=0;U<v.n;U++)_.lineTo(S(U),P(v.h[U]));_.lineTo(S(v.n-1),gn-fi),_.closePath(),_.fillStyle=x?"rgba(72,120,156,0.32)":"rgba(64,124,164,0.18)",_.fill(),_.beginPath();for(let U=0;U<v.n;U++){const O=S(U),z=P(v.h[U]);U===0?_.moveTo(O,z):_.lineTo(O,z)}_.strokeStyle="#0e5a78",_.lineWidth=2.2,_.stroke();const I=b.N,N=gn-fi+8;for(let U=0;U<v.n-1;U++){const O=v.j[U]*I+v.i[U],z=o.physics&&o.physics.fos?o.physics.fos[O]:99;_.fillStyle=z<1?"#c22e24":z<1.3?"#d99a1e":"#2e8b57",_.fillRect(S(U),N,S(U+1)-S(U)+.6,7)}if(_.fillStyle=x?"#93a3b5":"#5d6974",_.textAlign="left",_.textBaseline="top",_.font="700 12px sans-serif",_.fillStyle="#d93829",_.fillText("A",di-4,gn-fi+18),_.fillStyle="#1d64d8",_.textAlign="right",_.fillText("B",Ln-pr+2,gn-fi+18),e>=0&&e<v.n){const U=S(e);_.strokeStyle=x?"#c9d6e4":"#182026",_.lineWidth=1,_.beginPath(),_.moveTo(U,Es),_.lineTo(U,gn-fi),_.stroke();const O=`${Math.round(v.h[e])} m · ${Math.round(v.dist[e])} m`;_.font="600 11px ui-monospace, monospace";const z=_.measureText(O).width+10,B=Math.max(di,Math.min(Ln-pr-z,U+6));_.fillStyle=x?"#e8eef4":"#182026",_.fillRect(B,Es,z,18),_.fillStyle=x?"#141c26":"#fcfbf8",_.textAlign="left",_.textBaseline="middle",_.fillText(O,B+5,Es+9)}}),!o)return null;const r=Sr(o.grid,n.profile.a,n.profile.b,128),s=Sp(o.grid,n.profile.a,n.profile.b);let a=0,c=1/0,l=-1/0;for(let h=0;h<r.n;h++)r.h[h]<c&&(c=r.h[h]),r.h[h]>l&&(l=r.h[h]);return a=l-c,R("div",{class:"profile-wrap",children:[R("canvas",{ref:t,class:"profile-canvas",onPointerMove:h=>{const u=t.current.getBoundingClientRect(),p=(h.clientX-u.left)/u.width*Ln,f=Math.round((p-di)/(Ln-di-pr)*(r.n-1));i(f>=0&&f<r.n?f:-1)},onPointerLeave:()=>i(-1),"aria-label":G("win.profile")}),R("div",{class:"stat-row",children:[R("span",{children:G("profile.dist",{v:Math.round(s.horizontal)})}),R("span",{children:G("profile.delta",{v:Math.round(a)})}),R("span",{children:G("profile.slope",{v:s.slopeDeg.toFixed(1)})}),R("span",{children:G("profile.ve",{v:o.ve.toFixed(2)})})]}),R("div",{class:"seg-row",children:[R("button",{type:"button",class:`seg${n.profileMode==="abs"?" is-on":""}`,onClick:()=>bd("abs"),children:G("profile.abs")}),R("button",{type:"button",class:`seg${n.profileMode==="rel"?" is-on":""}`,onClick:()=>bd("rel"),children:G("profile.rel")})]}),R("div",{class:"btn-row",children:[R("button",{type:"button",class:"btn btn-mini",onClick:V1,children:G("profile.pickA")}),R("button",{type:"button",class:"btn btn-mini",onClick:()=>Yi([-.72,.42],[-.08,-.42]),children:G("profile.reset")})]}),n.profilePick&&R("p",{class:"win-hint",children:n.profilePick==="a"?G("profile.pickA"):G("profile.pickB")})]})}let vl={key:"",data:null};function dw(n){const t=`${n.version}|${n.rain}|${n.steps}|${n.houses.filter(e=>e.damaged).length}`;return vl.key!==t&&(vl={key:t,data:$S(n)}),vl.data}function As({pct:n,tone:t}){return R("div",{class:"meter",children:R("span",{class:`meter-fill tone-${t}`,style:{width:`${Math.max(0,Math.min(100,n))}%`}})})}function fw(){dn();const n=ne();if(!n)return null;const t=dw(n),e=t.fos,i=t.debris;return R("div",{class:"threshold",children:[R("section",{children:[R("h4",{children:G("threshold.fos")}),R("p",{class:"win-hint",children:G("threshold.fosRule")}),R("div",{class:"kv",children:[R("span",{children:G("threshold.slideArea",{v:e.slidePct.toFixed(1)})}),R("span",{children:["FoS ",e.meanFos.toFixed(2)]})]}),R(As,{pct:e.slidePct+e.warnPct,tone:"warn"}),R(As,{pct:e.slidePct,tone:"bad"}),R("div",{class:"kv",children:R("span",{children:G("threshold.pore",{v:e.poreRatio.toFixed(2)})})}),R("div",{class:"kv",children:R("span",{children:G("threshold.root",{lo:e.rootMin,hi:e.rootMax.toFixed(0)})})})]}),R("section",{children:[R("h4",{children:G("threshold.debris")}),i.applicable?R(Ji,{children:[R("div",{class:"kv",children:[R("span",{children:G("threshold.rainNow",{v:i.rainNow})}),R("span",{children:i.rainCrit!=null?G("threshold.rainCrit",{v:Math.round(i.rainCrit)}):"—"})]}),R(As,{pct:i.rainCrit?i.rainNow/i.rainCrit*100:0,tone:i.rainCrit&&i.rainNow>=i.rainCrit?"bad":"ok"}),R("div",{class:"kv",children:[R("span",{children:G("threshold.supply",{v:(i.sourceAmount/i.sourceThreshold*100).toFixed(0)})}),R("span",{children:G("threshold.start",{n:i.startCount})})]}),R("div",{class:"kv",children:R("span",{children:G("threshold.shear",{a:i.tau.toFixed(1),b:i.tauC.toFixed(1)})})}),R(As,{pct:i.tauC>0?i.tau/i.tauC*100:0,tone:i.tau>=i.tauC?"bad":"ok"})]}):R("p",{class:"win-hint",children:G("threshold.noDebris")})]}),R("section",{children:[R("h4",{children:G("threshold.damage")}),R("p",{class:"win-hint",children:G("threshold.damageRule")}),R("ul",{class:"house-list",children:t.houses.map(o=>R("li",{class:o.damaged?"is-bad":o.relocated?"is-moved":"",children:G("threshold.houseLine",{n:o.n,pos:o.relocated?G("pos.new"):G("pos.orig"),cause:G("cause."+o.cause),metric:Number(o.damaged?o.metric:o.deposit||0).toFixed(2)})},o.n))})]})]})}function pw(){const n=dn(),t=ne();if(!t)return null;if(!n.borehole)return R("div",{class:"borehole-empty",children:[R("p",{class:"win-hint",children:G("borehole.noPick")}),R("button",{type:"button",class:"btn btn-mini",onClick:wd,children:G("top.winBorehole")})]});const e=qS(t,n.borehole.i,n.borehole.j),i=Math.max(.5,e.soilZ),o=i+1.6,r=22,s=200,a=h=>r+h/o*s,c=Math.min(.35,i*.3),l=Math.min(i,e.waterDepthM),d=[["borehole.elev",`${e.elev.toFixed(0)} m`],["borehole.slope",`${e.slope.toFixed(1)}°`],["borehole.aspect",`${e.aspect.toFixed(0)}°`],["borehole.catchment",`${Math.round(e.catchmentM2).toLocaleString()} m²`],["borehole.phi",`${e.phiDeg.toFixed(0)}°`],["borehole.cohesion",`${e.cohesion.toFixed(1)} kPa`],["borehole.fos",e.fos.toFixed(2)],["borehole.temp",`${e.temp.toFixed(1)} ℃`],["borehole.precip",`${e.precip.toFixed(0)} mm/d`],["borehole.depth",`${i.toFixed(1)} m`]];return R("div",{class:"borehole",children:[R("svg",{viewBox:"0 0 320 244",class:"borehole-svg",role:"img","aria-label":G("win.borehole"),children:[R("rect",{x:"22",y:r,width:"54",height:s,fill:"#d9d0bd",stroke:"#3b3a36",strokeWidth:"1.2"}),R("rect",{x:"22",y:r,width:"54",height:a(c)-r,fill:"#5d7f3c",stroke:"#3b3a36",strokeWidth:"0.8"}),R("rect",{x:"22",y:a(c),width:"54",height:a(i)-a(c),fill:"#b08b5f",stroke:"#3b3a36",strokeWidth:"0.8"}),R("rect",{x:"22",y:a(i),width:"54",height:s-(a(i)-r),fill:"#7c7f86",stroke:"#3b3a36",strokeWidth:"0.8"}),R("line",{x1:"12",y1:a(l),x2:"86",y2:a(l),stroke:"#1d64d8",strokeWidth:"1.6",strokeDasharray:"5 3"}),R("text",{x:"90",y:a(l)+4,fontSize:"10",fill:"#1d64d8",fontFamily:"sans-serif",children:G("borehole.water")}),R("text",{x:"28",y:r+14,fontSize:"10",fill:"#f4f4ee",fontFamily:"sans-serif",children:G("borehole.veg")}),R("text",{x:"28",y:a(c)+14,fontSize:"10",fill:"#2b2012",fontFamily:"sans-serif",children:G("borehole.weathered")}),R("text",{x:"28",y:a(i)+14,fontSize:"10",fill:"#f2f2f2",fontFamily:"sans-serif",children:G("borehole.bedrock")}),R("text",{x:"10",y:r-6,fontSize:"9",fill:"currentColor",fontFamily:"monospace",children:"0 m"}),R("text",{x:"10",y:r+s+10,fontSize:"9",fill:"currentColor",fontFamily:"monospace",children:["-",o.toFixed(1)," m"]})]}),R("dl",{class:"bore-list",children:d.map(([h,u])=>R("div",{children:[R("dt",{children:G(h,{v:""}).replace(/\s*$/,"").split(" ")[0]}),R("dd",{children:u})]},h))}),R("button",{type:"button",class:"btn btn-mini",onClick:wd,children:G("borehole.noPick")})]})}const mw=["real","fos","slope","aspect","flow","elev","temp","precip"],gw=[["showContours","view.contours"],["showHachure","view.hachure"],["showKmGrid","view.kmGrid"],["showBase","view.base"],["showWind","view.windArrows"],["showParts","view.parts"],["colorblind","view.colorblind"]],_w=[["sand","soil.sand"],["loam","soil.loam"],["clay","soil.clay"]];function Hi({label:n,value:t,min:e,max:i,step:o,onChange:r,unit:s}){return R("label",{class:"slider-row",children:[R("span",{children:n}),R("input",{type:"range",min:e,max:i,step:o,value:t,onInput:a=>r(Number(a.target.value))}),R("em",{children:[t,s||""]})]})}function vw(){const n=dn(),t=ne();if(!t)return null;const e=!!t.scenario.free,i=YS(t);return R("div",{class:"inspector",children:[R("section",{children:[R("h4",{children:G("inspector.layers")}),R("div",{class:"chip-grid",children:mw.map((o,r)=>R("button",{type:"button",class:`chip${n.viewMode===r?" is-on":""}`,"aria-pressed":n.viewMode===r,onClick:()=>G1(r),children:G("view."+o)},o))})]}),R("section",{children:[R("h4",{children:G("inspector.display")}),R("div",{class:"chk-grid",children:gw.map(([o,r])=>R("label",{class:"chk",children:[R("input",{type:"checkbox",checked:!!n[o],onChange:s=>Ss(o,s.target.checked)}),G(r)]},o))}),R("div",{class:"seg-row",children:[R("button",{type:"button",class:`seg${n.wireMode===0?" is-on":""}`,onClick:()=>Ss("wireMode",0),children:G("view.base")}),R("button",{type:"button",class:`seg${n.wireMode===1?" is-on":""}`,onClick:()=>Ss("wireMode",1),children:G("view.wire")}),R("button",{type:"button",class:`seg${n.wireMode===2?" is-on":""}`,onClick:()=>Ss("wireMode",2),children:G("view.xray")})]})]}),R("section",{children:[R("h4",{children:G("inspector.weather")}),R(Hi,{label:G("weather.windDir",{n:""}),value:Math.round(n.windDirDeg),min:0,max:360,step:5,unit:"°",onChange:o=>e&&ml({windDirDeg:o})}),R(Hi,{label:G("weather.windSpeed",{n:""}),value:Math.round(n.windSpeed),min:0,max:20,step:1,unit:" m/s",onChange:o=>e&&ml({windSpeed:o})}),R(Hi,{label:G("weather.t0",{n:""}),value:Math.round(n.seaTemp),min:0,max:38,step:1,unit:" ℃",onChange:o=>e&&ml({t0:o})}),R(Hi,{label:"☀",value:Math.round(n.sunHour),min:5,max:20,step:1,unit:" h",onChange:z1}),R("div",{class:"kv",children:R("span",{children:G("weather.summitTemp",{v:i.summitTemp.toFixed(1)})})}),R("div",{class:"kv",children:R("span",{children:G("weather.windward",{v:i.meanPrecipWindward.toFixed(0)})})}),R("div",{class:"kv",children:R("span",{children:G("weather.leeward",{v:i.meanPrecipLeeward.toFixed(0)})})}),R("div",{class:"kv",children:R("span",{children:G("weather.foehn",{v:i.maxDelta.toFixed(1)})})})]}),R("section",{children:[R("h4",{children:[G("inspector.geo")," ",e?"":`· ${G("geo.labOnly")}`]}),R("div",{class:"seg-row",children:_w.map(([o,r])=>R("button",{type:"button",class:`seg${n.soil===o?" is-on":""}`,disabled:!e,onClick:()=>O1(o),children:G(r)},o))}),R(Hi,{label:G("geo.soilZ",{n:""}),value:n.soilZ,min:.5,max:5,step:.1,unit:" m",onChange:o=>e&&k1(o)}),R(Hi,{label:G("geo.veg",{n:""}),value:Math.round(n.baseVeg*100),min:0,max:100,step:5,unit:"%",onChange:o=>e&&B1(o/100)}),R(Hi,{label:G("geo.ve",{n:""}),value:n.ve.toFixed(2),min:.5,max:5,step:.05,unit:"×",onChange:o=>F1(o)})]})]})}function xw(n){if(!n)return"—";const t=n.works||{forest:0,ditch:0,wall:0};return`${t.forest} / ${t.ditch} / ${t.wall}`}function Mw(n,t,e){return n==null||t==null||n===t?"":(e?n<t:n>t)?"is-better":"is-worse"}function yw(){const n=dn(),t=n.plans.A,e=n.plans.B,i=!!n.result,o=[["compare.budget",s=>s?String(s.budgetLeft):"—",!0],["compare.works",s=>xw(s),null],["compare.damaged",s=>s?String(s.damaged):"—",!0],["compare.stars",s=>s?"★".repeat(s.stars)||"0":"—",!1],["compare.volume",s=>s?`${Math.round(s.slideVolumeM3||0)} m³`:"—",!0]],r=(s,a)=>s?a===0?s.budgetLeft:a===2?s.damaged:a===3?s.stars:a===4?s.slideVolumeM3:null:null;return R("div",{class:"plans",children:[R("div",{class:"btn-row",children:[R("button",{type:"button",class:"btn btn-mini",disabled:!i,onClick:()=>xd("A"),children:G("compare.saveA")}),R("button",{type:"button",class:"btn btn-mini",disabled:!i,onClick:()=>xd("B"),children:G("compare.saveB")})]}),!t&&!e?R("p",{class:"win-hint",children:G("compare.empty")}):R("table",{class:"plan-table",children:[R("thead",{children:R("tr",{children:[R("th",{}),R("th",{children:G("compare.planA")}),R("th",{children:G("compare.planB")})]})}),R("tbody",{children:o.map(([s,a,c],l)=>{const d=r(t&&t.metrics,l),h=r(e&&e.metrics,l),u=c==null?"":Mw(d,h,c);return R("tr",{children:[R("td",{children:G(s)}),R("td",{class:u,children:a(t&&t.metrics)}),R("td",{class:u,children:a(e&&e.metrics)})]},s)})})]}),R("div",{class:"btn-row",children:[t&&R("button",{type:"button",class:"btn btn-mini",onClick:()=>Md("A"),children:[G("compare.planA")," ↺"]}),t&&R("button",{type:"button",class:"btn btn-mini",onClick:()=>yd("A"),children:["× ",G("compare.planA")]}),e&&R("button",{type:"button",class:"btn btn-mini",onClick:()=>Md("B"),children:[G("compare.planB")," ↺"]}),e&&R("button",{type:"button",class:"btn btn-mini",onClick:()=>yd("B"),children:["× ",G("compare.planB")]})]})]})}function bw(){const n=wi(null);return kn(()=>{const t=n.current;if(!t)return;const e=new Map;let i=0;const o=(l,d)=>{let h=e.get(l);return h||(h=document.createElement("div"),h.className=d,t.appendChild(h),e.set(l,h)),h},r=new Set,s={x:0,y:0,visible:!1},a=(l,d,h,u,p,f,_=0)=>{const g=o(l,d);if(Si.project(u,p,f,s),!s.visible){g.style.display="none";return}g.style.display="",g.textContent!==h&&(g.textContent=h),g.style.transform=`translate(${Math.round(s.x)}px, ${Math.round(s.y-_)}px)`,r.add(l)},c=()=>{i=requestAnimationFrame(c);const l=ne(),d=Wt();if(!l||!Si.project)return;r.clear();const h=l.grid,u=d,p=(E,T)=>Si.heightAt?Si.heightAt(E,T):ke(h.sample(E,T),l.datum,l.ve),f=h.sample(u.profile.a[0],u.profile.a[1]),_=h.sample(u.profile.b[0],u.profile.b[1]);a("ab-a","scene-tag tag-a",`A · ${Math.round(f)} m`,u.profile.a[0],p(u.profile.a[0],u.profile.a[1])+.28,-u.profile.a[1],6),a("ab-b","scene-tag tag-b",`B · ${Math.round(_)} m`,u.profile.b[0],p(u.profile.b[0],u.profile.b[1])+.28,-u.profile.b[1],6);let g=0,m=0,x=0,b=0,v=0,w=0;for(const E of l.houses)E.relocated?(b+=E.x,v+=E.y,w++):(g+=E.x,m+=E.y,x++);if(x>0){const E=g/x,T=m/x;a("village","scene-tag tag-village",G("label.village",{n:x}),E,p(E,T)+.24,-T,4)}if(w>0){const E=b/w,T=v/w;a("village-new","scene-tag tag-new",G("label.villageNew",{n:w}),E,p(E,T)+.24,-T,4)}if(u.showParts){const E=wp(l)||[];for(let T=0;T<E.length;T++){const C=E[T];a(`part-${T}`,"scene-tag tag-part",C.text||C.kind,C.x,p(C.x,C.y)+.11,-C.y,4)}}if(u.measureMode&&u.measureA&&u.measureB){const E=Sp(h,u.measureA,u.measureB),T=(u.measureA[0]+u.measureB[0])/2,C=(u.measureA[1]+u.measureB[1])/2;a("measure","scene-tag tag-measure",G("label.dist",{dh:Math.round(E.horizontal),ds:Math.round(E.surface),dz:Math.round(E.dz)}),T,p(T,C)+.08,-C,4)}else u.measureMode&&u.measureA&&a("measure","scene-tag tag-measure",G("measure.hint"),u.measureA[0],p(u.measureA[0],u.measureA[1])+.16,-u.measureA[1],4);if(u.hoverHouse){const E=u.hoverHouse,T=p(E.x,E.y)+.12,C=G("hover.house",{n:E.n,d:(E.deposit||0).toFixed(2),op:E.damaged?"≥":"<",t:"0.30"});a("hover","scene-tag tag-hover",C,E.x,T,-E.y,4)}for(const[E,T]of e)r.has(E)||(T.style.display="none")};return i=requestAnimationFrame(c),()=>{cancelAnimationFrame(i);for(const l of e.values())l.remove();e.clear()}},[]),R("div",{class:"label-layer",ref:n,"aria-hidden":"true"})}function Sw(){const n=dn();if(!n.lectureOpen)return null;const t=Uf().steps||[],e=Math.max(0,Math.min(t.length-1,n.lectureStep)),i=t[e];return i?R("aside",{class:"lecture-bar",role:"region","aria-label":G("lecture.title"),children:[R("div",{class:"lecture-top",children:[R("span",{class:"lecture-tag",children:[G("lecture.title")," · ",G("lecture.step",{n:e+1})]}),R("button",{type:"button",class:"ghost-btn",onClick:Np,children:G("lecture.exit")})]}),R("h3",{children:i.title}),R("p",{children:i.body}),R("div",{class:"lecture-actions",children:[R("button",{type:"button",class:"btn",disabled:e===0,onClick:()=>_l(e-1),children:G("lecture.prev")}),R("div",{class:"lecture-dots",role:"tablist","aria-label":G("lecture.title"),children:t.map((o,r)=>R("button",{type:"button",class:`dot${r===e?" is-on":""}`,"aria-label":`${r+1}`,"aria-current":r===e?"step":void 0,onClick:()=>_l(r)},o.id))}),R("button",{type:"button",class:"btn btn-primary",disabled:e===t.length-1,onClick:()=>_l(e+1),children:G("lecture.next")})]})]}):null}function ww(){const n=dn();if(kn(()=>{if(n.modal!=="misconceptions")return;const e=i=>{i.key==="Escape"&&Ti()};return window.addEventListener("keydown",e),()=>window.removeEventListener("keydown",e)},[n.modal]),n.modal!=="misconceptions")return null;const t=Uf().cards||[];return R("div",{class:"modal-mask",role:"dialog","aria-modal":"true","aria-label":G("misc.title"),onClick:e=>{e.target===e.currentTarget&&Ti()},children:R("div",{class:"modal-card modal-wide",children:[R("header",{class:"modal-head",children:[R("h2",{children:G("misc.title")}),R("button",{type:"button",class:"icon-btn","aria-label":G("win.close"),onClick:Ti,children:"×"})]}),R("div",{class:"misc-grid",children:t.map((e,i)=>R("article",{class:"misc-card",children:[R("div",{class:"misc-idx",children:String(i+1).padStart(2,"0")}),R("h4",{children:e.title}),R("p",{children:e.body}),R("button",{type:"button",class:"btn btn-mini",onClick:()=>q1(e.demo),children:G("misc.demo")})]},e.id))})]})})}const ra={yu2025:{authors:"Yu Bin, Peng Qiujian, Chen Long, Yang Zhiyi",year:2025,journal:"地球科学",title:"底床失稳形成泥石流的起动临界条件实验",url:"https://doi.org/10.3799/dqkx.2025.139"},yu2016:{authors:"余斌等",year:2016,journal:"水科学进展",title:"浅层滑坡诱发沟谷泥石流的地形和降雨条件",url:"https://doi.org/10.14042/j.cnki.32.1309.2016.04.008"},du2021:{authors:"Du Jun, Fan Zhongjie, Xu Wentao, Dong Linyao",year:2021,journal:"Frontiers in Earth Science",title:"Research Progress of Initial Mechanism on Debris Flow and Related Discrimination Methods: A Review",url:"https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2021.629567/full"},chow1959:{authors:"Chow V.T.",year:1959,journal:"Open-Channel Hydraulics, McGraw-Hill",title:"Open-Channel Hydraulics",url:"https://swatplus.gitbook.io/io-docs/introduction-1/channels/hyd-sed-lte.cha/mann"},wittler1993:{authors:"Wittler R.J. & Abt S.R.",year:1993,journal:"International Riprap Workshop, USBR PAP-638",title:"Shields Parameter in Low Submergence or Steep Flows",url:"https://usbr.gov/tsc/techreferences/hydraulics_lab/pubs/PAP/PAP-0638.pdf"},ocallaghan1984:{authors:"O'Callaghan J.F. & Mark D.M.",year:1984,journal:"Computer Vision, Graphics, and Image Processing",title:"The extraction of drainage networks from digital elevation data",url:"https://saga-gis.sourceforge.io/saga_tool_doc/9.8.1/ta_hydrology_1.html"},skempton1957:{authors:"Skempton A.W. & De Lory F.A.",year:1957,journal:"Proceedings of the 4th International Conference on Soil Mechanics and Foundation Engineering",title:"Stability of natural slopes in London clay",url:"http://www.cv.ic.ac.uk/intranet/Skempton/HDMS/Civils/Skempton/Web/SKEMS014.htm"},jin2003:{authors:"靳德武, 牛富俊, 陈志新, 倪万魁",year:2003,journal:"地质灾害与环境保护",title:"不同渗流条件下无限斜坡稳定性分析方法探讨",url:"https://dzhb.cdut.edu.cn/cn/article/pdf/preview/3d950369-a1ac-4f59-89af-2987d0d73863.pdf"},liu2024:{authors:"刘谢攀, 殷坤龙, 肖常贵, 陈丽霞, 曾韬睿 等",year:2024,journal:"地球科学",title:"基于 I-D-R 阈值模型的滑坡气象预警",url:"https://doi.org/10.3799/dqkx.2022.233"},huang2022:{authors:"Huang Faming, Chen Jiawu, Fan Xuanmei, Huang Jinsong, Zhou Chuangbing",year:2022,journal:"地球科学",title:"降雨型滑坡时间概率的逻辑回归拟合及连续概率滑坡危险性建模",url:"https://doi.org/10.3799/dqkx.2021.164"},koenker2001:{authors:"Koenker R. & Hallock K.F.",year:2001,journal:"Journal of Economic Perspectives",title:"Quantile Regression",url:"https://www.aeaweb.org/articles?id=10.1257/jep.15.4.143"},whipple1999:{authors:"Whipple & Tucker",year:1999,journal:"Journal of Geophysical Research",title:"Dynamics of the stream-power river incision model: Implications for height limits of mountain ranges, landscape response timescales, and research needs",url:"https://www.public.asu.edu/~kwhipple/papers/Whipple_Tucker_1999_JGR.pdf"},cao2017:{authors:"曹畅, 李旭辉, 张弥, 刘寿东, 徐家平",year:2017,journal:"环境科学",title:"中国城市热岛时空特征及其影响因子的分析",url:"https://www.hjkx.ac.cn/hjkx/ch/html/20171001.htm"}};function Ew(n){const t=ra[n];if(!t)throw new Error(`citations.js 里没有登记的出处：${n}`);return`${t.authors}（${t.year}）${t.journal}`}Object.keys(ra).map(n=>Ew(n));const Aw=[["citations.group.debris",["yu2025","yu2016","du2021","chow1959"]],["citations.group.slope",["wittler1993","ocallaghan1984","skempton1957","jin2003"]],["citations.group.erosion",["liu2024","huang2022","koenker2001","whipple1999","cao2017"]]];function Tw(){const n=dn();if(kn(()=>{if(n.modal!=="citations")return;const o=r=>{r.key==="Escape"&&Ti()};return window.addEventListener("keydown",o),()=>window.removeEventListener("keydown",o)},[n.modal]),n.modal!=="citations")return null;const t=new Set,e=Aw.map(([o,r])=>({key:o,items:r.map(s=>ra[s]).filter(Boolean).map(s=>(t.add(s.url),s))})),i=Object.values(ra).filter(o=>!t.has(o.url));return i.length&&e.push({key:"citations.group.erosion",items:i}),R("div",{class:"modal-mask",role:"dialog","aria-modal":"true","aria-label":G("citations.title"),onClick:o=>{o.target===o.currentTarget&&Ti()},children:R("div",{class:"modal-card modal-narrow",children:[R("header",{class:"modal-head",children:[R("h2",{children:G("citations.title")}),R("button",{type:"button",class:"icon-btn","aria-label":G("win.close"),onClick:Ti,children:"×"})]}),R("p",{class:"modal-note",children:G("citations.note")}),R("div",{class:"citations",children:e.map(o=>R("section",{children:[R("h3",{children:G(o.key)}),R("ul",{children:o.items.map(r=>R("li",{children:[R("strong",{children:[r.authors,"（",r.year,"）",r.journal]}),R("a",{href:r.url,target:"_blank",rel:"noreferrer",children:r.title})]},r.url))})]},o.key))})]})})}function Cw(){const n=dn(),[t,e]=Rr(50);if(!n.compareOpen)return null;const i=n.beforeShot,o=n.afterShot,r=t<=0?1e4:1e4/t;return R("div",{class:"compare-overlay",role:"dialog","aria-label":G("result.compare"),children:[i&&o?R("div",{class:"compare-stage",children:[R("img",{class:"compare-img",src:o,alt:G("compare.after")}),R("div",{class:"compare-before",style:{width:`${t}%`},children:R("img",{class:"compare-img",src:i,alt:G("compare.before"),style:{width:`${r}%`}})}),R("div",{class:"compare-handle",style:{left:`${t}%`},"aria-hidden":"true"}),R("span",{class:"compare-tag is-left",children:G("compare.before")}),R("span",{class:"compare-tag is-right",children:G("compare.after")})]}):R("p",{class:"compare-empty",children:G("compare.empty")}),R("div",{class:"compare-bar",children:[R("label",{children:[G("result.compare"),R("input",{type:"range",min:"0",max:"100",value:t,"aria-label":G("result.compare"),onInput:s=>e(Number(s.target.value))})]}),R("button",{type:"button",class:"btn",onClick:()=>fu(!1),children:G("win.close")})]})]})}function Rw(){const n=dn();kn(()=>{if(!n.result)return;const s=a=>{a.key==="Escape"&&Ao()};return window.addEventListener("keydown",s),()=>window.removeEventListener("keydown",s)},[!!n.result]);const t=n.result;if(!t)return null;const e=ha(n.scenarioId),i=Gc(t,t.budgetLeft,t.budgetMax),o=t.works||{forest:0,ditch:0,wall:0},r=(t.houses||[]).filter(s=>s.damaged||s.relocated);return R("div",{class:"modal-mask",role:"dialog","aria-modal":"true","aria-label":G("result.title"),onClick:s=>{s.target===s.currentTarget&&Ao()},children:R("div",{class:"modal-card modal-result",children:[R("header",{class:"modal-head",children:[R("h2",{children:[G("result.title")," · ",G(e.i18nKey)]}),R("button",{type:"button",class:"icon-btn","aria-label":G("win.close"),onClick:Ao,children:"×"})]}),R("div",{class:"result-hero",children:[R("div",{class:`grade grade-${i.grade}`,children:[R("strong",{children:i.grade}),R("span",{children:G("result.grade."+i.grade)}),R("em",{children:["★".repeat(i.stars),"☆".repeat(3-i.stars)]})]}),R("div",{class:"result-kpis",children:[R("div",{children:[R("b",{children:t.damaged})," / ",t.total,R("span",{children:G("dock.damaged",{n:""})})]}),R("div",{children:[R("b",{children:t.relocated||0}),R("span",{children:G("dock.relocated",{n:""})})]}),R("div",{children:[R("b",{children:Math.round(t.slideVolumeM3||0)})," m³",R("span",{children:G("compare.volume")})]}),R("div",{children:[R("b",{children:o.forest})," / ",o.ditch," / ",o.wall,R("span",{children:G("compare.works")})]})]})]}),R("p",{class:"result-goal",children:t.goalPass===!0?G("result.goalPass",{p:e.goalDamageMaxPct}):t.goalPass===!1?G("result.goalFail",{p:e.goalDamageMaxPct}):""}),R("p",{class:"result-base",children:n.baseline?G("result.baseline",{d:n.baseline.damaged,v:Math.round(n.baseline.slideVolumeM3||0)}):G("result.baselinePending")}),R("p",{class:"result-conclusion",children:G(e.conclusionKey)}),r.length>0&&R("div",{class:"result-houses",children:[R("h3",{children:G("result.houses")}),R("ul",{children:r.map(s=>R("li",{children:["#",s.n," ",s.relocated?G("pos.new"):G("pos.orig")," · ",G("cause."+s.damageCause),s.damaged?` · ${Number(s.damageMetric||0).toFixed(2)} m`:""]},s.n))})]}),R("div",{class:"result-badges",children:[R("h3",{children:G("result.badges")}),R("div",{class:"badge-row",children:[(n.badges||[]).map(s=>R("span",{class:"badge",children:G("badge."+s)},s)),(n.badges||[]).length===0&&R("span",{class:"muted",children:"—"})]}),(n.newBadges||[]).length>0&&R("p",{class:"result-new",children:G("result.newBadges",{list:n.newBadges.map(s=>G("badge."+s)).join(" / ")})})]}),R("footer",{class:"modal-actions",children:[R("button",{type:"button",class:"btn",onClick:()=>{Ao(),fu(!0)},children:G("result.compare")}),R("button",{type:"button",class:"btn",onClick:()=>Ep(),children:G("result.exportPng")}),R("button",{type:"button",class:"btn",onClick:()=>Ap(),children:G("result.exportHtml")}),R("button",{type:"button",class:"btn btn-primary",onClick:()=>{Ao(),Hp()},children:G("result.again")})]})]})})}function Pw(n){const t=n.target&&n.target.tagName;return t==="INPUT"||t==="SELECT"||t==="TEXTAREA"||n.target&&n.target.isContentEditable}function Dw(){const n=wi(null),t=wi(null);return kn(()=>{kp(),$o();const e=n.current;if(!e)return;x1(e);const i=v1(e);t.current=i,i.start();const o=document.querySelector(".top-hud"),r=document.querySelector(".bottom-dock"),s=()=>{const d=document.documentElement;o&&d.style.setProperty("--hud-h",`${o.offsetHeight}px`),r&&d.style.setProperty("--dock-h",`${r.offsetHeight}px`)};s();const a=typeof ResizeObserver<"u"?new ResizeObserver(s):null;a&&(o&&a.observe(o),r&&a.observe(r));const c=()=>{i.resize(),s()};window.addEventListener("resize",c);const l=d=>{if(Pw(d))return;const h=Wt();if(d.key==="Escape"){if(h.modal){Ti();return}if(h.compareOpen){fu(!1);return}if(h.lectureOpen){Np();return}if(h.exportOpen){mi(!1);return}if(h.relocStage!=="idle"){Lf();return}if(h.brush){bc(null);return}if(h.measureMode){Dp();return}if(h.profilePick){W1();return}if(h.result){Ao();return}return}if(!ne())return;const p=i.controls,f=i.camera,_=.08;if(d.key==="0"){qi("persp");return}if(d.key==="+"||d.key==="="||d.key==="-"||d.key==="_"){const x=d.key==="+"||d.key==="="?.9:1.1,b=f.position.clone().sub(p.target).multiplyScalar(x),v=b.length();v>=p.minDistance&&v<=p.maxDistance&&(f.position.copy(p.target).add(b),p.update()),d.preventDefault();return}const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[d.key];if(m&&!(d.target&&d.target.classList&&d.target.classList.contains("contour-canvas")))if(d.preventDefault(),d.shiftKey){const x=f.position.clone().sub(p.target),b=m[0]*.09,v=m[1]*.06,w=Math.hypot(x.x,x.z),E=Math.atan2(x.x,x.z)+b;let T=Math.max(.12,x.y-v*w);x.set(Math.sin(E)*w,T,Math.cos(E)*w),f.position.copy(p.target).add(x),p.update()}else{const x=p.target.clone().sub(f.position);x.y=0,x.normalize();const b={x:-x.z,z:x.x},v=(b.x*m[0]+x.x*-m[1])*_,w=(b.z*m[0]+x.z*-m[1])*_;p.target.x+=v,p.target.z+=w,f.position.x+=v,f.position.z+=w,p.update()}};return window.addEventListener("keydown",l),()=>{window.removeEventListener("resize",c),window.removeEventListener("keydown",l),a&&a.disconnect(),i.dispose(),t.current=null}},[]),R("div",{class:"app-shell",children:[R("div",{class:"stage",children:[R("canvas",{ref:n,class:"scene-canvas","aria-label":"3D 地形沙盘"}),R(bw,{}),R(Cw,{}),R(Sw,{})]}),R(ow,{}),R(lw,{}),R(wo,{id:"contour2d",children:R(uw,{})}),R(wo,{id:"profile",children:R(hw,{})}),R(wo,{id:"threshold",children:R(fw,{})}),R(wo,{id:"borehole",children:R(pw,{})}),R(wo,{id:"inspector",children:R(vw,{})}),R(wo,{id:"compare",children:R(yw,{})}),R(ww,{}),R(Tw,{}),R(Rw,{})]})}kp();$o();em(R(Dw,{}),document.getElementById("app"));
