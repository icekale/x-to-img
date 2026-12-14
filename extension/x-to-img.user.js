// ==UserScript==
// @name         Xink · X 增强助手
// @name:en      Xink · X Assistant
// @name:zh-CN   Xink · X 增强助手
// @namespace    https://github.com/icekale/x-to-img
// @version      0.36.1
// @description  贴文导出、时间线规则与作者标签、AI 总结与回复、图片识别、线程分析、划词和草稿翻译、贴文转图卡、批量媒体下载与聚光阅读。
// @description:en Draft AI replies, export posts, label authors, highlight keywords, analyze images and threads, translate posts and drafts, create cards and batch download media.
// @description:zh-CN 贴文导出、时间线规则与作者标签、AI 总结与回复、图片识别、线程分析、划词和草稿翻译、贴文转图卡、批量媒体下载与聚光阅读。
// @author       Kale
// @homepageURL  https://github.com/icekale/x-to-img
// @supportURL   https://github.com/icekale/x-to-img/issues
// @license      MIT
// @compatible   chrome
// @compatible   firefox
// @compatible   edge
// @match        https://x.com/*
// @match        https://twitter.com/*
// @match        https://mobile.x.com/*
// @match        https://mobile.twitter.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=x.com
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_addValueChangeListener
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @connect      pbs.twimg.com
// @connect      video.twimg.com
// @connect      abs.twimg.com
// @connect      abs-0.twimg.com
// @connect      ton.twitter.com
// @connect      *.twimg.com
// @connect      edge.microsoft.com
// @connect      api.siliconflow.cn
// @connect      api.openai.com
// @connect      localhost
// @connect      127.0.0.1
// @connect      *
// @run-at       document-idle
// ==/UserScript==

/* bundled html-to-image@1.11.13 (MIT, https://github.com/bubkoo/html-to-image) */
!function(t,e){"object"==typeof exports&&"undefined"!=typeof module?e(exports):"function"==typeof define&&define.amd?define(["exports"],e):e((t="undefined"!=typeof globalThis?globalThis:t||self).htmlToImage={})}(this,(function(t){"use strict";function e(t,e,n,r){return new(n||(n=Promise))((function(i,o){function u(t){try{a(r.next(t))}catch(t){o(t)}}function c(t){try{a(r.throw(t))}catch(t){o(t)}}function a(t){var e;t.done?i(t.value):(e=t.value,e instanceof n?e:new n((function(t){t(e)}))).then(u,c)}a((r=r.apply(t,e||[])).next())}))}function n(t,e){var n,r,i,o,u={label:0,sent:function(){if(1&i[0])throw i[1];return i[1]},trys:[],ops:[]};return o={next:c(0),throw:c(1),return:c(2)},"function"==typeof Symbol&&(o[Symbol.iterator]=function(){return this}),o;function c(c){return function(a){return function(c){if(n)throw new TypeError("Generator is already executing.");for(;o&&(o=0,c[0]&&(u=0)),u;)try{if(n=1,r&&(i=2&c[0]?r.return:c[0]?r.throw||((i=r.return)&&i.call(r),0):r.next)&&!(i=i.call(r,c[1])).done)return i;switch(r=0,i&&(c=[2&c[0],i.value]),c[0]){case 0:case 1:i=c;break;case 4:return u.label++,{value:c[1],done:!1};case 5:u.label++,r=c[1],c=[0];continue;case 7:c=u.ops.pop(),u.trys.pop();continue;default:if(!(i=u.trys,(i=i.length>0&&i[i.length-1])||6!==c[0]&&2!==c[0])){u=0;continue}if(3===c[0]&&(!i||c[1]>i[0]&&c[1]<i[3])){u.label=c[1];break}if(6===c[0]&&u.label<i[1]){u.label=i[1],i=c;break}if(i&&u.label<i[2]){u.label=i[2],u.ops.push(c);break}i[2]&&u.ops.pop(),u.trys.pop();continue}c=e.call(t,u)}catch(t){c=[6,t],r=0}finally{n=i=0}if(5&c[0])throw c[1];return{value:c[0]?c[1]:void 0,done:!0}}([c,a])}}}var r,i=(r=0,function(){return r+=1,"u".concat("0000".concat((Math.random()*Math.pow(36,4)<<0).toString(36)).slice(-4)).concat(r)});function o(t){for(var e=[],n=0,r=t.length;n<r;n++)e.push(t[n]);return e}var u=null;function c(t){return void 0===t&&(t={}),u||(u=t.includeStyleProperties?t.includeStyleProperties:o(window.getComputedStyle(document.documentElement)))}function a(t,e){var n=(t.ownerDocument.defaultView||window).getComputedStyle(t).getPropertyValue(e);return n?parseFloat(n.replace("px","")):0}function s(t,e){void 0===e&&(e={});var n,r,i,o=e.width||(r=a(n=t,"border-left-width"),i=a(n,"border-right-width"),n.clientWidth+r+i),u=e.height||function(t){var e=a(t,"border-top-width"),n=a(t,"border-bottom-width");return t.clientHeight+e+n}(t);return{width:o,height:u}}var l=16384;function f(t,e){return void 0===e&&(e={}),t.toBlob?new Promise((function(n){t.toBlob(n,e.type?e.type:"image/png",e.quality?e.quality:1)})):new Promise((function(n){for(var r=window.atob(t.toDataURL(e.type?e.type:void 0,e.quality?e.quality:void 0).split(",")[1]),i=r.length,o=new Uint8Array(i),u=0;u<i;u+=1)o[u]=r.charCodeAt(u);n(new Blob([o],{type:e.type?e.type:"image/png"}))}))}function h(t){return new Promise((function(e,n){var r=new Image;r.onload=function(){r.decode().then((function(){requestAnimationFrame((function(){return e(r)}))}))},r.onerror=n,r.crossOrigin="anonymous",r.decoding="async",r.src=t}))}function d(t){return e(this,void 0,void 0,(function(){return n(this,(function(e){return[2,Promise.resolve().then((function(){return(new XMLSerializer).serializeToString(t)})).then(encodeURIComponent).then((function(t){return"data:image/svg+xml;charset=utf-8,".concat(t)}))]}))}))}function v(t,r,i){return e(this,void 0,void 0,(function(){var e,o,u;return n(this,(function(n){return e="http://www.w3.org/2000/svg",o=document.createElementNS(e,"svg"),u=document.createElementNS(e,"foreignObject"),o.setAttribute("width","".concat(r)),o.setAttribute("height","".concat(i)),o.setAttribute("viewBox","0 0 ".concat(r," ").concat(i)),u.setAttribute("width","100%"),u.setAttribute("height","100%"),u.setAttribute("x","0"),u.setAttribute("y","0"),u.setAttribute("externalResourcesRequired","true"),o.appendChild(u),u.appendChild(t),[2,d(o)]}))}))}var p=function(t,e){if(t instanceof e)return!0;var n=Object.getPrototypeOf(t);return null!==n&&(n.constructor.name===e.name||p(n,e))};function g(t,e,n,r){var i=".".concat(t,":").concat(e),o=n.cssText?function(t){var e=t.getPropertyValue("content");return"".concat(t.cssText," content: '").concat(e.replace(/'|"/g,""),"';")}(n):function(t,e){return c(e).map((function(e){var n=t.getPropertyValue(e),r=t.getPropertyPriority(e);return"".concat(e,": ").concat(n).concat(r?" !important":"",";")})).join(" ")}(n,r);return document.createTextNode("".concat(i,"{").concat(o,"}"))}function m(t,e,n,r){var o=window.getComputedStyle(t,n),u=o.getPropertyValue("content");if(""!==u&&"none"!==u){var c=i();try{e.className="".concat(e.className," ").concat(c)}catch(t){return}var a=document.createElement("style");a.appendChild(g(c,n,o,r)),e.appendChild(a)}}var w="application/font-woff",y="image/jpeg",b={woff:w,woff2:w,ttf:"application/font-truetype",eot:"application/vnd.ms-fontobject",png:"image/png",jpg:y,jpeg:y,gif:"image/gif",tiff:"image/tiff",svg:"image/svg+xml",webp:"image/webp"};function S(t){var e=function(t){var e=/\.([^./]*?)$/g.exec(t);return e?e[1]:""}(t).toLowerCase();return b[e]||""}function E(t){return-1!==t.search(/^(data:)/)}function x(t,e){return"data:".concat(e,";base64,").concat(t)}function C(t,r,i){return e(this,void 0,void 0,(function(){var e,o;return n(this,(function(n){switch(n.label){case 0:return[4,fetch(t,r)];case 1:if(404===(e=n.sent()).status)throw new Error('Resource "'.concat(e.url,'" not found'));return[4,e.blob()];case 2:return o=n.sent(),[2,new Promise((function(t,n){var r=new FileReader;r.onerror=n,r.onloadend=function(){try{t(i({res:e,result:r.result}))}catch(t){n(t)}},r.readAsDataURL(o)}))]}}))}))}var P={};function R(t,r,i){return e(this,void 0,void 0,(function(){var e,o,u,c,a;return n(this,(function(n){switch(n.label){case 0:if(e=function(t,e,n){var r=t.replace(/\?.*/,"");return n&&(r=t),/ttf|otf|eot|woff2?/i.test(r)&&(r=r.replace(/.*\//,"")),e?"[".concat(e,"]").concat(r):r}(t,r,i.includeQueryParams),null!=P[e])return[2,P[e]];i.cacheBust&&(t+=(/\?/.test(t)?"&":"?")+(new Date).getTime()),n.label=1;case 1:return n.trys.push([1,3,,4]),[4,C(t,i.fetchRequestInit,(function(t){var e=t.res,n=t.result;return r||(r=e.headers.get("Content-Type")||""),function(t){return t.split(/,/)[1]}(n)}))];case 2:return u=n.sent(),o=x(u,r),[3,4];case 3:return c=n.sent(),o=i.imagePlaceholder||"",a="Failed to fetch resource: ".concat(t),c&&(a="string"==typeof c?c:c.message),a&&console.warn(a),[3,4];case 4:return P[e]=o,[2,o]}}))}))}function T(t){return e(this,void 0,void 0,(function(){var e;return n(this,(function(n){return"data:,"===(e=t.toDataURL())?[2,t.cloneNode(!1)]:[2,h(e)]}))}))}function A(t,r){return e(this,void 0,void 0,(function(){var e,i,o,u;return n(this,(function(n){switch(n.label){case 0:return t.currentSrc?(e=document.createElement("canvas"),i=e.getContext("2d"),e.width=t.clientWidth,e.height=t.clientHeight,null==i||i.drawImage(t,0,0,e.width,e.height),[2,h(e.toDataURL())]):(o=t.poster,u=S(o),[4,R(o,u,r)]);case 1:return[2,h(n.sent())]}}))}))}function k(t,r){var i;return e(this,void 0,void 0,(function(){return n(this,(function(e){switch(e.label){case 0:return e.trys.push([0,3,,4]),(null===(i=null==t?void 0:t.contentDocument)||void 0===i?void 0:i.body)?[4,I(t.contentDocument.body,r,!0)]:[3,2];case 1:return[2,e.sent()];case 2:return[3,4];case 3:return e.sent(),[3,4];case 4:return[2,t.cloneNode(!1)]}}))}))}var L=function(t){return null!=t.tagName&&"SVG"===t.tagName.toUpperCase()};function N(t,e,n){return p(e,Element)&&(function(t,e,n){var r=e.style;if(r){var i=window.getComputedStyle(t);i.cssText?(r.cssText=i.cssText,r.transformOrigin=i.transformOrigin):c(n).forEach((function(n){var o=i.getPropertyValue(n);if("font-size"===n&&o.endsWith("px")){var u=Math.floor(parseFloat(o.substring(0,o.length-2)))-.1;o="".concat(u,"px")}p(t,HTMLIFrameElement)&&"display"===n&&"inline"===o&&(o="block"),"d"===n&&e.getAttribute("d")&&(o="path(".concat(e.getAttribute("d"),")")),r.setProperty(n,o,i.getPropertyPriority(n))}))}}(t,e,n),function(t,e,n){m(t,e,":before",n),m(t,e,":after",n)}(t,e,n),function(t,e){p(t,HTMLTextAreaElement)&&(e.innerHTML=t.value),p(t,HTMLInputElement)&&e.setAttribute("value",t.value)}(t,e),function(t,e){if(p(t,HTMLSelectElement)){var n=e,r=Array.from(n.children).find((function(e){return t.value===e.getAttribute("value")}));r&&r.setAttribute("selected","")}}(t,e)),e}function I(t,r,i){return e(this,void 0,void 0,(function(){return n(this,(function(u){return i||!r.filter||r.filter(t)?[2,Promise.resolve(t).then((function(t){return function(t,r){return e(this,void 0,void 0,(function(){return n(this,(function(e){return p(t,HTMLCanvasElement)?[2,T(t)]:p(t,HTMLVideoElement)?[2,A(t,r)]:p(t,HTMLIFrameElement)?[2,k(t,r)]:[2,t.cloneNode(L(t))]}))}))}(t,r)})).then((function(i){return function(t,r,i){var u,c;return e(this,void 0,void 0,(function(){var e;return n(this,(function(n){switch(n.label){case 0:return L(r)?[2,r]:(e=[],0===(e=null!=(a=t).tagName&&"SLOT"===a.tagName.toUpperCase()&&t.assignedNodes?o(t.assignedNodes()):p(t,HTMLIFrameElement)&&(null===(u=t.contentDocument)||void 0===u?void 0:u.body)?o(t.contentDocument.body.childNodes):o((null!==(c=t.shadowRoot)&&void 0!==c?c:t).childNodes)).length||p(t,HTMLVideoElement)?[2,r]:[4,e.reduce((function(t,e){return t.then((function(){return I(e,i)})).then((function(t){t&&r.appendChild(t)}))}),Promise.resolve())]);case 1:return n.sent(),[2,r]}var a}))}))}(t,i,r)})).then((function(e){return N(t,e,r)})).then((function(t){return function(t,r){return e(this,void 0,void 0,(function(){var e,i,o,u,c,a,s,l,f,h,d,v,p;return n(this,(function(n){switch(n.label){case 0:if(0===(e=t.querySelectorAll?t.querySelectorAll("use"):[]).length)return[2,t];i={},p=0,n.label=1;case 1:return p<e.length?(o=e[p],(u=o.getAttribute("xlink:href"))?(c=t.querySelector(u),a=document.querySelector(u),c||!a||i[u]?[3,3]:(s=i,l=u,[4,I(a,r,!0)])):[3,3]):[3,4];case 2:s[l]=n.sent(),n.label=3;case 3:return p++,[3,1];case 4:if((f=Object.values(i)).length){for(h="http://www.w3.org/1999/xhtml",(d=document.createElementNS(h,"svg")).setAttribute("xmlns",h),d.style.position="absolute",d.style.width="0",d.style.height="0",d.style.overflow="hidden",d.style.display="none",v=document.createElementNS(h,"defs"),d.appendChild(v),p=0;p<f.length;p++)v.appendChild(f[p]);t.appendChild(d)}return[2,t]}}))}))}(t,r)}))]:[2,null]}))}))}var D=/url\((['"]?)([^'"]+?)\1\)/g,H=/url\([^)]+\)\s*format\((["']?)([^"']+)\1\)/g,M=/src:\s*(?:url\([^)]+\)\s*format\([^)]+\)[,;]\s*)+/g;function F(t,r,i,o,u){return e(this,void 0,void 0,(function(){var e,c,a,s;return n(this,(function(n){switch(n.label){case 0:return n.trys.push([0,5,,6]),e=i?function(t,e){if(t.match(/^[a-z]+:\/\//i))return t;if(t.match(/^\/\//))return window.location.protocol+t;if(t.match(/^[a-z]+:/i))return t;var n=document.implementation.createHTMLDocument(),r=n.createElement("base"),i=n.createElement("a");return n.head.appendChild(r),n.body.appendChild(i),e&&(r.href=e),i.href=t,i.href}(r,i):r,c=S(r),a=void 0,u?[4,u(e)]:[3,2];case 1:return s=n.sent(),a=x(s,c),[3,4];case 2:return[4,R(e,c,o)];case 3:a=n.sent(),n.label=4;case 4:return[2,t.replace((l=r,f=l.replace(/([.*+?^${}()|\[\]\/\\])/g,"\\$1"),new RegExp("(url\\(['\"]?)(".concat(f,")(['\"]?\\))"),"g")),"$1".concat(a,"$3"))];case 5:return n.sent(),[3,6];case 6:return[2,t]}var l,f}))}))}function V(t){return-1!==t.search(D)}function q(t,r,i){return e(this,void 0,void 0,(function(){var e,o;return n(this,(function(n){return V(t)?(e=function(t,e){var n=e.preferredFontFormat;return n?t.replace(M,(function(t){for(;;){var e=H.exec(t)||[],r=e[0],i=e[2];if(!i)return"";if(i===n)return"src: ".concat(r,";")}})):t}(t,i),o=function(t){var e=[];return t.replace(D,(function(t,n,r){return e.push(r),t})),e.filter((function(t){return!E(t)}))}(e),[2,o.reduce((function(t,e){return t.then((function(t){return F(t,e,r,i)}))}),Promise.resolve(e))]):[2,t]}))}))}function U(t,r,i){var o;return e(this,void 0,void 0,(function(){var e,u;return n(this,(function(n){switch(n.label){case 0:return(e=null===(o=r.style)||void 0===o?void 0:o.getPropertyValue(t))?[4,q(e,null,i)]:[3,2];case 1:return u=n.sent(),r.style.setProperty(t,u,r.style.getPropertyPriority(t)),[2,!0];case 2:return[2,!1]}}))}))}function j(t,r){return e(this,void 0,void 0,(function(){var e,i;return n(this,(function(n){switch(n.label){case 0:return[4,U("background",t,r)];case 1:return n.sent()?[3,3]:[4,U("background-image",t,r)];case 2:n.sent(),n.label=3;case 3:return[4,U("mask",t,r)];case 4:return(i=n.sent())?[3,6]:[4,U("-webkit-mask",t,r)];case 5:i=n.sent(),n.label=6;case 6:return(e=i)?[3,8]:[4,U("mask-image",t,r)];case 7:e=n.sent(),n.label=8;case 8:return e?[3,10]:[4,U("-webkit-mask-image",t,r)];case 9:n.sent(),n.label=10;case 10:return[2]}}))}))}function O(t,r){return e(this,void 0,void 0,(function(){var e,i,o;return n(this,(function(n){switch(n.label){case 0:return(e=p(t,HTMLImageElement))&&!E(t.src)||p(t,SVGImageElement)&&!E(t.href.baseVal)?[4,R(i=e?t.src:t.href.baseVal,S(i),r)]:[2];case 1:return o=n.sent(),[4,new Promise((function(n,i){t.onload=n,t.onerror=r.onImageErrorHandler?function(){for(var t=[],e=0;e<arguments.length;e++)t[e]=arguments[e];try{n(r.onImageErrorHandler.apply(r,t))}catch(t){i(t)}}:i;var u=t;u.decode&&(u.decode=n),"lazy"===u.loading&&(u.loading="eager"),e?(t.srcset="",t.src=o):t.href.baseVal=o}))];case 2:return n.sent(),[2]}}))}))}function B(t,r){return e(this,void 0,void 0,(function(){var e,i;return n(this,(function(n){switch(n.label){case 0:return e=o(t.childNodes),i=e.map((function(t){return z(t,r)})),[4,Promise.all(i).then((function(){return t}))];case 1:return n.sent(),[2]}}))}))}function z(t,r){return e(this,void 0,void 0,(function(){return n(this,(function(e){switch(e.label){case 0:return p(t,Element)?[4,j(t,r)]:[3,4];case 1:return e.sent(),[4,O(t,r)];case 2:return e.sent(),[4,B(t,r)];case 3:e.sent(),e.label=4;case 4:return[2]}}))}))}var W={};function $(t){return e(this,void 0,void 0,(function(){var e,r;return n(this,(function(n){switch(n.label){case 0:return null!=(e=W[t])?[2,e]:[4,fetch(t)];case 1:return[4,n.sent().text()];case 2:return r=n.sent(),e={url:t,cssText:r},W[t]=e,[2,e]}}))}))}function G(t,r){return e(this,void 0,void 0,(function(){var i,o,u,c,a=this;return n(this,(function(s){return i=t.cssText,o=/url\(["']?([^"')]+)["']?\)/g,u=i.match(/url\([^)]+\)/g)||[],c=u.map((function(u){return e(a,void 0,void 0,(function(){var e;return n(this,(function(n){return(e=u.replace(o,"$1")).startsWith("https://")||(e=new URL(e,t.url).href),[2,C(e,r.fetchRequestInit,(function(t){var e=t.result;return i=i.replace(u,"url(".concat(e,")")),[u,e]}))]}))}))})),[2,Promise.all(c).then((function(){return i}))]}))}))}function _(t){if(null==t)return[];for(var e=[],n=t.replace(/(\/\*[\s\S]*?\*\/)/gi,""),r=new RegExp("((@.*?keyframes [\\s\\S]*?){([\\s\\S]*?}\\s*?)})","gi");;){if(null===(u=r.exec(n)))break;e.push(u[0])}n=n.replace(r,"");for(var i=/@import[\s\S]*?url\([^)]*\)[\s\S]*?;/gi,o=new RegExp("((\\s*?(?:\\/\\*[\\s\\S]*?\\*\\/)?\\s*?@media[\\s\\S]*?){([\\s\\S]*?)}\\s*?})|(([\\s\\S]*?){([\\s\\S]*?)})","gi");;){var u;if(null===(u=i.exec(n))){if(null===(u=o.exec(n)))break;i.lastIndex=o.lastIndex}else o.lastIndex=i.lastIndex;e.push(u[0])}return e}function J(t,r){return e(this,void 0,void 0,(function(){var e,i;return n(this,(function(n){return e=[],i=[],t.forEach((function(e){if("cssRules"in e)try{o(e.cssRules||[]).forEach((function(t,n){if(t.type===CSSRule.IMPORT_RULE){var o=n+1,u=$(t.href).then((function(t){return G(t,r)})).then((function(t){return _(t).forEach((function(t){try{e.insertRule(t,t.startsWith("@import")?o+=1:e.cssRules.length)}catch(e){console.error("Error inserting rule from remote css",{rule:t,error:e})}}))})).catch((function(t){console.error("Error loading remote css",t.toString())}));i.push(u)}}))}catch(o){var n=t.find((function(t){return null==t.href}))||document.styleSheets[0];null!=e.href&&i.push($(e.href).then((function(t){return G(t,r)})).then((function(t){return _(t).forEach((function(t){n.insertRule(t,n.cssRules.length)}))})).catch((function(t){console.error("Error loading remote stylesheet",t)}))),console.error("Error inlining remote css file",o)}})),[2,Promise.all(i).then((function(){return t.forEach((function(t){if("cssRules"in t)try{o(t.cssRules||[]).forEach((function(t){e.push(t)}))}catch(e){console.error("Error while reading CSS rules from ".concat(t.href),e)}})),e}))]}))}))}function Q(t){return t.filter((function(t){return t.type===CSSRule.FONT_FACE_RULE})).filter((function(t){return V(t.style.getPropertyValue("src"))}))}function X(t,r){return e(this,void 0,void 0,(function(){return n(this,(function(e){switch(e.label){case 0:if(null==t.ownerDocument)throw new Error("Provided element is not within a Document");return[4,J(o(t.ownerDocument.styleSheets),r)];case 1:return[2,Q(e.sent())]}}))}))}function K(t){return t.trim().replace(/["']/g,"")}function Y(t,r){return e(this,void 0,void 0,(function(){var e,i;return n(this,(function(n){switch(n.label){case 0:return[4,X(t,r)];case 1:return e=n.sent(),i=function(t){var e=new Set;return function t(n){(n.style.fontFamily||getComputedStyle(n).fontFamily).split(",").forEach((function(t){e.add(K(t))})),Array.from(n.children).forEach((function(e){e instanceof HTMLElement&&t(e)}))}(t),e}(t),[4,Promise.all(e.filter((function(t){return i.has(K(t.style.fontFamily))})).map((function(t){var e=t.parentStyleSheet?t.parentStyleSheet.href:null;return q(t.cssText,e,r)})))];case 2:return[2,n.sent().join("\n")]}}))}))}function Z(t,r){return e(this,void 0,void 0,(function(){var e,i,o,u,c;return n(this,(function(n){switch(n.label){case 0:return null==r.fontEmbedCSS?[3,1]:(i=r.fontEmbedCSS,[3,5]);case 1:return r.skipFonts?(o=null,[3,4]):[3,2];case 2:return[4,Y(t,r)];case 3:o=n.sent(),n.label=4;case 4:i=o,n.label=5;case 5:return(e=i)&&(u=document.createElement("style"),c=document.createTextNode(e),u.appendChild(c),t.firstChild?t.insertBefore(u,t.firstChild):t.appendChild(u)),[2]}}))}))}function tt(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){var e,i,o,u;return n(this,(function(n){switch(n.label){case 0:return e=s(t,r),i=e.width,o=e.height,[4,I(t,r,!0)];case 1:return[4,Z(u=n.sent(),r)];case 2:return n.sent(),[4,z(u,r)];case 3:return n.sent(),function(t,e){var n=t.style;e.backgroundColor&&(n.backgroundColor=e.backgroundColor),e.width&&(n.width="".concat(e.width,"px")),e.height&&(n.height="".concat(e.height,"px"));var r=e.style;null!=r&&Object.keys(r).forEach((function(t){n[t]=r[t]}))}(u,r),[4,v(u,i,o)];case 4:return[2,n.sent()]}}))}))}function et(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){var e,i,o,u,c,a,f,d,v;return n(this,(function(n){switch(n.label){case 0:return e=s(t,r),i=e.width,o=e.height,[4,tt(t,r)];case 1:return[4,h(n.sent())];case 2:return u=n.sent(),c=document.createElement("canvas"),a=c.getContext("2d"),f=r.pixelRatio||function(){var t,e;try{e=process}catch(t){}var n=e&&e.env?e.env.devicePixelRatio:null;return n&&(t=parseInt(n,10),Number.isNaN(t)&&(t=1)),t||window.devicePixelRatio||1}(),d=r.canvasWidth||i,v=r.canvasHeight||o,c.width=d*f,c.height=v*f,r.skipAutoScale||function(t){(t.width>l||t.height>l)&&(t.width>l&&t.height>l?t.width>t.height?(t.height*=l/t.width,t.width=l):(t.width*=l/t.height,t.height=l):t.width>l?(t.height*=l/t.width,t.width=l):(t.width*=l/t.height,t.height=l))}(c),c.style.width="".concat(d),c.style.height="".concat(v),r.backgroundColor&&(a.fillStyle=r.backgroundColor,a.fillRect(0,0,c.width,c.height)),a.drawImage(u,0,0,c.width,c.height),[2,c]}}))}))}t.getFontEmbedCSS=function(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){return n(this,(function(e){return[2,Y(t,r)]}))}))},t.toBlob=function(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){return n(this,(function(e){switch(e.label){case 0:return[4,et(t,r)];case 1:return[4,f(e.sent())];case 2:return[2,e.sent()]}}))}))},t.toCanvas=et,t.toJpeg=function(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){return n(this,(function(e){switch(e.label){case 0:return[4,et(t,r)];case 1:return[2,e.sent().toDataURL("image/jpeg",r.quality||1)]}}))}))},t.toPixelData=function(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){var e,i,o,u;return n(this,(function(n){switch(n.label){case 0:return e=s(t,r),i=e.width,o=e.height,[4,et(t,r)];case 1:return u=n.sent(),[2,u.getContext("2d").getImageData(0,0,i,o).data]}}))}))},t.toPng=function(t,r){return void 0===r&&(r={}),e(this,void 0,void 0,(function(){return n(this,(function(e){switch(e.label){case 0:return[4,et(t,r)];case 1:return[2,e.sent().toDataURL()]}}))}))},t.toSvg=tt}));
/* /bundled */

/* bundled qrcode-generator@1.4.4 (MIT, https://github.com/kazuhikoarase/qrcode-generator) */
(function (root) {
  var define, module, exports;
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}((function(){return qrcode}));
  root.qrcode = qrcode;
})(typeof globalThis !== "undefined" ? globalThis : this);
/* /qrcode */


(function () {
  "use strict";

  const HOST_ID = "x2img-host";
  const CARD_WIDTH = 600;
  const EXPORT_SCALE = 2;
  const CARD_TEMPLATES = {
    classic: ["经典", "Classic"], native: ["X 原生", "X style"], minimal: ["极简", "Minimal"],
    gradient: ["渐变", "Gradient"], reading: ["阅读", "Reading"], text: ["纯文字", "Text only"],
  };
  const JPEG_QUALITY = 0.95;
  const PHOTO_MAX = 2048;
  const AVATAR_MAX = 400;
  const FETCH_MAX = 8 * 1024 * 1024;
  const IMAGE_HOSTS = [/(^|\.)twimg\.com$/i, /^ton\.twitter\.com$/i];
  const PREVIEW_IMAGE_HOSTS = [/(^|\.)unsplash\.com$/i, /(^|\.)primefaces\.org$/i];
  const SHOW_MORE_RE =
    /^(Show more|Show More|显示更多|顯示更多|展開|展开|もっと見る|더 보기|Mostrar más|Mostrar mais|Afficher plus|Mehr anzeigen)$/i;

  const OPTIONS = {
    showAvatar: true,
    showTime: true,
    showStats: true,
    verified: false,
  };

  const ICONS = {
    translate: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 8 6 6m-7 0 6-6 2-3M2 5h12M7 2h1m14 20-5-10-5 10M14 18h6"/></svg>`,
    draft: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H7a5 5 0 0 0-5 5v4a5 5 0 0 0 3 4.58V22l5-4h6a5 5 0 0 0 5-5v-1"/><path class="spark" d="M17.5 1.5c.6 3.3 1.2 3.9 4.5 4.5-3.3.6-3.9 1.2-4.5 4.5C16.9 7.2 16.3 6.6 13 6c3.3-.6 3.9-1.2 4.5-4.5Z"/></svg>`,
    summary: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.937A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.582a.5.5 0 0 1 0 .962L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0zM20 3v4m2-2h-4M4 17v2m1-1H3"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/></svg>`,
    card: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-13A2.5 2.5 0 0 1 5.5 3zm.5 12.05 3.22-3.22a1.4 1.4 0 0 1 1.98 0L13.4 14.53l2.42-2.42a1.4 1.4 0 0 1 1.98 0L19 13.3V5.5a.5.5 0 0 0-.5-.5h-13a.5.5 0 0 0-.5.5v9.55zM8.75 9.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5z"/></svg>`,
    spin: `<svg class="x2img-spin" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.25a8.75 8.75 0 1 1-8.75 8.75h2.1A6.65 6.65 0 1 0 12 5.35V3.25z"/></svg>`,
    like: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.7 4.8c-1.5 0-2.8.8-3.5 2-.7-1.2-2-2-3.5-2C7.2 4.8 5.2 6.9 5.2 9.4c0 4.4 6.2 8.6 6.8 9 .6-.4 6.8-4.6 6.8-9 0-2.5-2-4.6-4.1-4.6z" fill="currentColor"/></svg>`,
    retweet: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 9.2l3.2-3.2v2.1c5.1 0 7.6 1.7 8.7 5.1-.9-1.4-2.6-2.2-5.2-2.2H7.7v2.1L4.5 9.2zm15 5.6l-3.2 3.2v-2.1c-5.1 0-7.6-1.7-8.7-5.1.9 1.4 2.6 2.2 5.2 2.2h3.5v-2.1l3.2 3.9z" fill="currentColor"/></svg>`,
    reply: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.8c-5 0-8.8 3.4-8.8 7.4 0 2.3 1.3 4.4 3.4 5.7v2.7l2.5-1.4c.9.2 1.9.4 2.9.4 5 0 8.8-3.4 8.8-7.4S17 4.8 12 4.8z" fill="currentColor"/></svg>`,
    bookmark: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 4.6h9.6c.8 0 1.4.6 1.4 1.4v13.2l-6.2-3.4-6.2 3.4V6c0-.8.6-1.4 1.4-1.4z" fill="currentColor"/></svg>`,
    views: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 18.2V13h2.4v5.2H4.5zm6.3 0V6h2.4v12.2h-2.4zm6.3 0v-8h2.4v8h-2.4z" fill="currentColor"/></svg>`,
    verified: `<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 1.6l2.1 1.5 2.5-.4 1.2 2.3 2.3 1.2-.4 2.5L20.2 11l-1.5 2.1.4 2.5-2.3 1.2-1.2 2.3-2.5-.4L11 20.4l-2.1-1.5-2.5.4-1.2-2.3-2.3-1.2.4-2.5L1.8 11l1.5-2.1L2.9 6.4l2.3-1.2 1.2-2.3 2.5.4L11 1.6z" fill="#60a5fa"/><path d="M9.4 11.6l-1.5-1.5-1.1 1.1 2.6 2.6 5.1-5.1-1.1-1.1-4 4z" fill="#fff"/></svg>`,
    xlogo: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 10.3L22 2h-2.2l-6 6.9L8.8 2H2l7.7 10.9L2 22h2.2l6.6-7.6L15.2 22H22l-7.3-11.7zm-2.3 2.7l-.8-1.1L4.8 3.5h2.6l5.1 7.3.8 1.1 6.7 9.6h-2.6l-5.4-7.5z" fill="currentColor"/></svg>`,
    download: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21.41 6.3 15.7l1.41-1.42L11 17.59V8h2v9.59l3.29-3.3 1.42 1.42L12 21.41zM3 9l.02-3.51C3.02 4.11 4.14 3 5.52 3H18.5C19.88 3 21 4.12 21 5.5V9h-2V5.5c0-.28-.22-.5-.5-.5H5.52c-.28 0-.5.22-.5.5L5 9H3z"/></svg>`,
    navSpot: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 4.75h18v2.5H3v-2.5zm0 12h18v2.5H3v-2.5zM3.5 9.25h17A1.5 1.5 0 0 1 22 10.75v2.5a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 13.25v-2.5A1.5 1.5 0 0 1 3.5 9.25z"/></svg>`,
  };

  const dialogIds = ["xink-card-editor", "xink-author-prefs", "xink-analysis", "xink-media", "xink-export"];
  const dialogs = `:is(${dialogIds.map(id => `#${id}`).join(",")})`;
  const surfaces = `:is(#x2img-panel,#x2img-filter-menu,[data-xink-selection],${dialogs} > [data-theme])`;
  const PAGE_CSS = `
    html[data-xink-page=light]{--xink-link:#006bb3;--xink-muted:#536471;--xink-ink:#0f1419;--xink-paper:#fff;}
    html:is([data-xink-page=dim],[data-xink-page=black]){--xink-link:#62bfff;--xink-muted:#a7b6c2;--xink-ink:#f7f9f9;--xink-paper:#15202b;}
    html[data-xink-page=black]{--xink-paper:#000;--xink-muted:#a3a9ae;}
    /* Panel tokens cross the shadow boundary, including isolated extension dialogs. */
    ${surfaces}{
      --paper:#fff;--ink:#0f1419;--muted:#536471;--line:#e1e8ed;--edge:#adbec9;--blue:#006bb3;--hover:#eff3f4;--canvas:#eff3f4;
      color-scheme:light;color:var(--ink);background:var(--paper);font:15px/1.5 TwitterChirp,-apple-system,"PingFang SC",sans-serif;
      letter-spacing:normal;accent-color:var(--blue);
    }
    ${surfaces}:is([data-theme=dim],[data-theme=black]){
      --paper:#15202b;--ink:#f7f9f9;--muted:#a7b6c2;--line:#38444d;--edge:#596d7b;--blue:#62bfff;--hover:#ffffff14;--canvas:#0e1720;color-scheme:dark;
    }
    ${surfaces}[data-theme=black]{--paper:#000;--line:#2f3336;--edge:#536471;--muted:#a3a9ae;--canvas:#15181c;}
    ${dialogs}{border:0;background:transparent;padding:0;margin:auto;border-radius:18px;max-width:100vw;max-height:100dvh;overflow:hidden;}
    ${dialogs}::backdrop,#x2img-panel::backdrop{background:rgba(15,20,25,.48);}
    #xink-card-editor{width:min(1040px,96vw);}
    @media(max-width:520px){${dialogs}{border-radius:0;}#xink-card-editor{width:100vw;}}
    @media(prefers-reduced-motion:reduce){
      #x2img-toast,#x2img-spot,#x2img-spot .bandbox,#x2img-spot .grip{transition:none!important;}
      [data-x2img-tools] button svg,[data-xink-reply] .spark{animation:none!important;}
    }
    [data-x2img-tools]{display:inline-flex;align-items:center;align-self:center;vertical-align:middle;flex:0 0 auto;line-height:0;}
    [data-x2img-action],[data-x2img-download]{display:flex;align-items:center;justify-content:center;width:34.75px;height:34.75px;margin:0;line-height:0;flex:0 0 auto;}
    [data-x2img-tools] button,button[data-x2img-filter]{box-sizing:border-box;flex:none;width:34.75px;height:34.75px;margin:0;border:0;padding:0;background:transparent;border-radius:999px;color:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;}
    [data-x2img-tools] button svg{width:18.75px;height:18.75px;display:block;}
    @media(max-width:600px){
      [role=group]:has(> [data-x2img-tools]){flex-wrap:wrap;}
      [role=group] > [data-x2img-tools]{max-width:100%;flex-wrap:wrap;justify-content:flex-end;}
    }
    @media(max-width:480px){
      [data-x2img-tools] :is([data-x2img-action],[data-x2img-download],button),button[data-x2img-filter]{width:27px;height:34px;}
      [data-x2img-tools] button svg{width:17px;height:17px;}
      [data-x2img-tools]{max-width:42vw;flex-wrap:wrap;justify-content:flex-end;row-gap:2px}
      [role=group] > [data-x2img-tools]{flex-grow:1;column-gap:5px;}
    }
    [data-x2img-tools] button:hover{background:rgba(29,155,240,.1);color:rgb(29,155,240);}
    [data-x2img-tools] button:focus-visible,button[data-x2img-filter]:focus-visible{outline:2px solid rgba(29,155,240,.6);outline-offset:0;}
    [data-x2img-tools] button[data-busy="1"]{cursor:wait;opacity:.75;}
    [data-x2img-tools] .x2img-spin{transform-origin:center;animation:x2img-rot .7s linear infinite;}
    html:not([data-x2img-summaries]) :is([data-x2img-summary],[data-xink-reply],[data-xink-thread]){display:none;}
    html:not([data-xink-manual]) [data-x2img-tools] [data-xink-translate]{display:none;}
    [data-x2img-tools] [data-xink-translate]{order:2;}
    [data-xink-translate][aria-busy="true"]{color:#1d9bf0!important;}
    [data-xink-translate][aria-busy="true"] svg{animation:x2img-rot .85s linear infinite;}
    [data-x2img-tools] [data-x2img-summary]{order:3;}
    [data-x2img-tools] [data-xink-reply]{order:4;}
    [data-x2img-tools] [data-xink-thread]{order:5;width:auto;padding:0 6px;gap:3px;font:600 13px/1 TwitterChirp,sans-serif;white-space:nowrap;}
    :is([data-x2img-summary],[data-xink-reply]):is([aria-expanded="true"],[aria-busy="true"]){color:#1d9bf0!important;}
    [data-x2img-summary][aria-busy="true"] svg{animation:x2img-rot .85s linear infinite;}
    [data-xink-reply][aria-busy="true"] .spark{animation:x2img-rot 1.5s linear infinite;transform-box:fill-box;transform-origin:center;}
    @keyframes x2img-rot{to{transform:rotate(360deg);}}
    #x2img-toast,[data-x2img-notice]{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;box-sizing:border-box;width:max-content;max-width:min(460px,calc(100vw - 24px));overflow-wrap:anywhere;padding:10px 16px;border-radius:16px;background:var(--xink-ink,#0f1419);color:var(--xink-paper,#fff);font:600 14px/1.45 TwitterChirp,-apple-system,"PingFang SC",sans-serif;box-shadow:0 3px 16px #0002;}
    #x2img-toast{transform:translate(-50%,12px);opacity:0;pointer-events:none;transition:opacity .18s,transform .18s;}
    #x2img-toast[data-show="1"]{opacity:1;transform:translate(-50%,0);}
    #x2img-toast[data-kind="err"]{background:#9f1239;color:white;}
    [data-x2img-notice] button{cursor:pointer;border:0;padding:4px 0 4px 12px;color:inherit;background:transparent;font:inherit;text-decoration:underline;}
    [data-xink-translation] :focus-visible{outline:2px solid var(--xink-link);outline-offset:1px;}
    [data-x2img-hide="1"]{display:none !important;}
    html[data-xink-trends] [data-testid="sidebarColumn"] :is([data-testid="trend"],section:has([data-testid="trend"])),
    html[data-xink-suggestions] [data-testid="sidebarColumn"] :is(aside:has([data-testid="UserCell"]),[data-testid="UserCell"]),
    html[data-xink-grok] :is(nav a[href^="/i/grok"],[data-testid="GrokDrawer"],[data-testid="GrokButton"],[data-testid="GrokDrawerHeader"]),
    html[data-xink-premium] :is(nav a[href^="/i/premium"],[data-testid="sidebarColumn"] aside:has(a[href*="/i/premium"])){display:none!important;}
    article[data-xink-read]:not([data-x2img-folded]) [data-x2img-tools]::before{content:"已读";font:12px/1.3 TwitterChirp,-apple-system,sans-serif;white-space:nowrap;color:var(--xink-muted,#536471);margin-right:3px;}
    article[data-xink-lang=en][data-xink-read] [data-x2img-tools]::before{content:"Read";}
    @media(max-width:480px){article[data-xink-read] [data-x2img-tools]::before{content:"✓"!important;margin:0;}}
    [data-xink-full]{white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;}
    [data-xink-replaced],[data-xink-original-hidden]{display:none!important;}
    article[data-x2img-folded] > :not([data-x2img-filter-bar]){display:none!important;}
    [data-x2img-filter-bar]{display:flex;align-items:center;gap:8px;min-width:0;padding:6px 12px;color:#8b98a5;font:14px/1.4 TwitterChirp,-apple-system,"PingFang SC",sans-serif;}
    [data-x2img-filter-bar][data-light]{color:#536471;}
    [data-x2img-filter-bar] span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    [data-x2img-filter-bar] button{border:0;background:transparent;cursor:pointer;color:inherit;font:inherit;font-weight:600;padding:8px 4px;flex:none;}
    [data-x2img-filter-bar] button:last-child{color:var(--xink-link,#1d9bf0);}
    [data-x2img-filter-bar] button:hover{text-decoration:underline;}
    button[data-x2img-filter]{align-self:center;color:var(--xink-muted,#536471);}
    /* Match X's 20px author row while keeping the full hit area beside the caret. */
    :not([data-x2img-tools]) > button[data-x2img-filter]{height:34px;margin-block:-7px;}
    button[data-x2img-filter] svg{width:18px;height:18px;}
    button[data-x2img-filter]:is(:hover,[aria-expanded="true"]){background:rgba(29,155,240,.1);color:#1d9bf0;}
    #x2img-filter-menu{position:fixed;z-index:2147483647;box-sizing:border-box;width:min(300px,calc(100vw - 16px));overflow:auto;overscroll-behavior:contain;border-radius:16px;padding:4px 0;box-shadow:0 3px 16px #0004,0 1px 5px #53647155;}
    #x2img-filter-menu button{display:flex;align-items:center;gap:12px;min-height:44px;box-sizing:border-box;color:inherit;font:inherit;font-weight:600;border:0;background:transparent;cursor:pointer;padding:9px 16px;text-align:start;width:100%;overflow-wrap:anywhere;}
    #x2img-filter-menu button svg{width:19px;height:19px;flex:none;}
    #x2img-filter-menu button:hover{background:var(--hover);}
    #x2img-filter-menu :focus-visible{outline:2px solid var(--blue);outline-offset:-3px;}
    #x2img-filter-menu [data-group-start]{border-top:1px solid var(--line);}
    #x2img-filter-menu form{display:flex;align-items:center;gap:8px;padding:8px 16px;}
    #x2img-filter-menu input{min-width:0;flex:1;padding:9px 10px;border:1px solid var(--edge);border-radius:10px;color:inherit;font:inherit;background:transparent;}
    :is(#x2img-filter-menu,#x2img-panel) ::placeholder{color:var(--muted);opacity:1;}
    #x2img-filter-menu form button{width:auto;padding:8px;color:var(--blue);}
    #x2img-filter-menu label,#x2img-panel .temporary{display:flex;align-items:center;justify-content:space-between;gap:8px;overflow-wrap:anywhere;}
    #x2img-filter-menu label{padding:8px 16px;font-size:14px;}
    #x2img-filter-menu select{padding:6px 10px;min-height:40px;border-radius:10px;border:1px solid var(--edge);font:inherit;color:inherit;background:var(--paper);}
    #x2img-panel .temporary button{flex:none;padding:8px 0;}
    #x2img-panel [data-stats]{margin:8px 0;line-height:1.7;font-variant-numeric:tabular-nums;}
    html[data-x2img-grid="1"] article[data-x2img-grid] nav[role="navigation"]{overflow:visible !important;}
    html[data-x2img-grid="1"] article[data-x2img-grid] [data-testid="ScrollSnap-List"]{display:grid !important;gap:2px;transform:none !important;width:100% !important;}
    html[data-x2img-grid="1"] article[data-x2img-grid="2"] [data-testid="ScrollSnap-List"]{grid-template-columns:1fr 1fr;}
    html[data-x2img-grid="1"] article[data-x2img-grid="3"] [data-testid="ScrollSnap-List"]{grid-template-columns:1.15fr 1fr;grid-template-rows:1fr 1fr;}
    html[data-x2img-grid="1"] article[data-x2img-grid="3"] [data-testid="ScrollSnap-List"] > :first-child{grid-row:1 / span 2;}
    html[data-x2img-grid="1"] article[data-x2img-grid="4"] [data-testid="ScrollSnap-List"]{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;}
    html[data-x2img-grid="1"] article[data-x2img-grid] [data-testid="ScrollSnap-List"] > [role="presentation"]{width:auto !important;min-width:0 !important;}
    .x2img-age-cover{display:none !important;}
    article[data-x2img-unmask="1"] [data-testid="previewInterstitial"] [style*="blur"]{filter:none !important;}
    #x2img-panel{position:fixed;inset:0;margin:auto;z-index:2147483646;width:min(860px,94vw);height:min(650px,90dvh);box-sizing:border-box;display:grid;grid-template-columns:226px minmax(0,1fr);grid-template-rows:66px minmax(0,1fr);overflow:hidden;border-radius:18px;box-shadow:0 12px 50px #0003;}
    #x2img-panel{border:0;padding:0;max-width:none;max-height:none;}
    #x2img-panel *{box-sizing:border-box;letter-spacing:0;}
    #x2img-panel [hidden]{display:none!important;}
    #x2img-panel :is(button,select,input,textarea){font:inherit;color:inherit;}
    #x2img-panel button{background:none;border:0;cursor:pointer;display:inline-flex;align-items:center;gap:10px;}
    #x2img-panel svg{width:20px;height:20px;flex:none;}
    #x2img-panel :focus-visible{outline:2px solid var(--blue);outline-offset:2px;}
    #x2img-panel .brand,#x2img-panel .head{display:flex;align-items:center;gap:10px;padding:0 24px;}
    #x2img-panel .brand{font-size:23px;font-weight:800;border-right:1px solid var(--line);}
    #x2img-panel small,#x2img-panel output,#x2img-panel .hint{font-size:14px;color:var(--muted);font-weight:400;}
    #x2img-panel .head{border-bottom:1px solid var(--line);}
    #x2img-panel .head output{overflow-wrap:anywhere;text-align:end;max-height:100%;overflow:auto;line-height:1.35;}
    #x2img-panel h2{margin:0 auto 0 0;font-size:20px;font-weight:750;line-height:1.2;flex:none;}
    #x2img-panel .x{width:44px;height:44px;flex:none;justify-content:center;border-radius:50%;padding:0;margin-inline-start:-10px;}
    #x2img-panel .x:hover,#x2img-panel [data-tab]:hover{background:var(--hover);}
    #x2img-panel [role=tablist]{border-right:1px solid var(--line);overflow:auto;padding:8px 0;}
    #x2img-panel [data-tab]{width:100%;min-height:52px;gap:14px;padding:0 24px;border-right:3px solid transparent;white-space:nowrap;font-size:16px;}
    #x2img-panel [data-tab][aria-selected=true]{font-weight:700;border-color:#1d9bf0;background:#1d9bf014;color:var(--blue);}
    #x2img-panel .body{overflow:auto;overscroll-behavior:contain;padding:0 26px 28px;}
    #x2img-panel h3{margin:18px 0 6px;padding-top:18px;border-top:1px solid var(--line);font-size:17px;font-weight:700;}
    #x2img-panel section>h3:first-child{margin-top:0;border:0;}
    #x2img-panel .row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px;padding:6px 0;}
    #x2img-panel label.row{cursor:pointer;}
    #x2img-panel .zones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:26px;overflow-wrap:anywhere;}
    #x2img-panel input[type=checkbox]{appearance:none;width:38px;height:22px;flex:none;border:0;margin:0;padding:3px;border-radius:16px;background:#788895;cursor:pointer;}
    #x2img-panel input[type=checkbox]::before{content:'';display:block;width:16px;height:16px;border-radius:50%;background:white;}
    #x2img-panel input:checked{background:#1d9bf0;}
    #x2img-panel input:checked::before{transform:translateX(16px);}
    #x2img-panel select,#x2img-panel input[type=text],#x2img-panel textarea{width:100%;min-height:44px;margin:6px 0 10px;padding:9px 12px;border:1px solid var(--edge);border-radius:10px;background:var(--paper);}
    #x2img-panel .row select{margin:0;width:auto;max-width:60%;}
    #x2img-panel textarea{min-height:85px;resize:vertical;}
    #x2img-panel .themes{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0;}
    #x2img-panel .themes button{flex-direction:column;gap:8px;padding:0;font-size:14px;}
    #x2img-panel .themes i{width:100%;height:65px;background:var(--swatch);border:1px solid var(--line);border-radius:8px;display:grid;place-items:center;color:var(--sample);}
    #x2img-panel .themes [aria-pressed=true] i{outline:2px solid #1d9bf0;outline-offset:2px;}
    #x2img-panel .themes [aria-pressed=true]{font-weight:700;color:var(--blue);}
    #x2img-panel .papers,#x2img-spot .papers{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
    #x2img-panel .papers{margin:8px 0 12px;}
    #x2img-panel .pchip,#x2img-spot .pchip{width:22px;height:22px;padding:0;border:0;border-radius:50%;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(15,20,25,.16);}
    #x2img-panel .pchip[aria-pressed="true"],#x2img-spot .pchip[aria-pressed="true"]{box-shadow:0 0 0 2px #1d9bf0;transform:scale(1.12);}
    #x2img-panel .pchip[data-mix="1"],#x2img-spot .pchip[data-mix="1"]{box-shadow:0 0 0 2px #c6a48f;}
    #x2img-panel .pchip[aria-pressed="true"][data-mix="1"],#x2img-spot .pchip[aria-pressed="true"][data-mix="1"]{box-shadow:0 0 0 2px #1d9bf0,0 0 0 4px #c6a48f;}
    #x2img-panel .slide{display:flex;align-items:center;gap:10px;margin:8px 0 12px;}
    #x2img-panel input[type="range"]{flex:1;accent-color:#1d9bf0;}
    #x2img-panel .slide b{min-width:3.6em;text-align:right;color:var(--muted);font-weight:650;}
    #x2img-panel .link{color:var(--blue);padding:10px 0;font-weight:600;min-height:44px;text-align:start;}
    #x2img-panel .link:hover{text-decoration:underline;}
    #x2img-panel .tools{display:flex;flex-direction:column;align-items:flex-start;gap:4px;}
    #x2img-panel .hint{margin:4px 0 10px;}
    #x2img-panel .status{color:var(--muted);font-size:14px;text-align:end;overflow-wrap:anywhere;}
    @media(max-width:680px){
      #x2img-panel{width:100%;height:100dvh;border-radius:0;grid-template-columns:minmax(0,1fr);grid-template-rows:56px 48px minmax(0,1fr);}
      #x2img-panel .brand{display:none;}
      #x2img-panel .head{padding:0 16px;}
      #x2img-panel [role=tablist]{display:flex;border:0;border-bottom:1px solid var(--line);padding:0;scrollbar-width:none;}
      #x2img-panel [data-tab]{width:auto;flex:none;gap:6px;font-size:14px;min-height:0;padding:0 14px;border:0;border-bottom:3px solid transparent;}
      #x2img-panel [data-tab][aria-selected=true]{border-bottom-color:#1d9bf0;}
      #x2img-panel .body{padding:0 16px 32px;}
      #x2img-panel .themes{gap:9px;}
      #x2img-panel .themes button{font-size:14px;}
      #x2img-panel .zones{column-gap:16px;}
    }
    @media(max-width:400px){#x2img-panel:lang(en) .zones{grid-template-columns:minmax(0,1fr);}}
    #x2img-panel:is([data-current=ai],[data-current=translate]) .body{padding-bottom:0;scroll-padding-bottom:80px;}
    #x2img-panel [data-service]>h3:first-child{margin-top:0;border:0;}
    #x2img-panel [data-tab]:focus-visible{outline-offset:-3px;}
    @media(forced-colors:active){
      #x2img-panel input[type=checkbox]{appearance:auto;}
      #x2img-panel input[type=checkbox]::before{display:none;}
      #x2img-panel [aria-selected=true],#x2img-panel .themes [aria-pressed=true] i{border-color:Highlight;}
    }
    @property --x2img-t{syntax:"<length>";inherits:true;initial-value:0px;}
    @property --x2img-b{syntax:"<length>";inherits:true;initial-value:112px;}
    #x2img-spot{position:fixed;inset:0;z-index:2147483644;pointer-events:none;color:#8b98a5;--pf:0,0,0;--dim:.86;--f:130px;--band:rgba(255,255,255,.075);--snap:.18s;--x2img-gl:0px;--x2img-gr:10px;}
    #x2img-spot[data-light="1"]{color:#536471;}
    #x2img-spot .veil{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(to bottom,rgba(var(--pf),var(--dim)) 0,rgba(var(--pf),var(--dim)) max(0px,calc(var(--x2img-t) - var(--f))),rgba(var(--pf),0) var(--x2img-t),rgba(var(--pf),0) var(--x2img-b),rgba(var(--pf),var(--dim)) calc(var(--x2img-b) + var(--f)),rgba(var(--pf),var(--dim)) 100%);}
    #x2img-spot .bandbox{position:absolute;left:var(--x2img-gl);right:var(--x2img-gr);top:var(--x2img-t);height:calc(var(--x2img-b) - var(--x2img-t));z-index:1;background:var(--band);border-radius:12px;pointer-events:none;-webkit-mask-image:linear-gradient(transparent 0,#000 8px,#000 calc(100% - 8px),transparent 100%);mask-image:linear-gradient(transparent 0,#000 8px,#000 calc(100% - 8px),transparent 100%);}
    #x2img-spot .grip{position:absolute;right:var(--x2img-gr);top:var(--x2img-t);height:calc(var(--x2img-b) - var(--x2img-t));width:30px;z-index:3;display:flex;align-items:center;justify-content:center;pointer-events:auto;cursor:grab;touch-action:none;}
    #x2img-spot .grip::before{content:"";width:4px;height:34px;border-radius:99px;background:currentColor;opacity:.4;}
    #x2img-spot .grip:active{cursor:grabbing;}
    #x2img-spot .grip:active::before{opacity:.75;}
    #x2img-spot.is-follow .grip{opacity:0;pointer-events:none;}
    #x2img-spot.is-snap{transition:--x2img-t var(--snap) ease-out,--x2img-b var(--snap) ease-out;}
    #x2img-spot.is-snap .bandbox,#x2img-spot.is-snap .grip{transition:top var(--snap) ease-out,height var(--snap) ease-out,right var(--snap) ease-out;}
    #x2img-spot.is-drag,#x2img-spot.is-drag .bandbox,#x2img-spot.is-drag .grip{transition:none;}
    #x2img-spot .dock{position:absolute;right:16px;bottom:max(12px,env(safe-area-inset-bottom));z-index:4;display:flex;pointer-events:auto;}
    #x2img-spot .dock button.tbtn{border:0;border-radius:999px;padding:7px 14px;background:rgba(var(--pf),.92);color:inherit;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(139,152,165,.35);font:650 12px/1 TwitterChirp,"PingFang SC",sans-serif;}
    #x2img-spot[data-light="1"] .dock button.tbtn{box-shadow:inset 0 0 0 1px rgba(15,20,25,.12);}
    [data-x2img-nav-spot]{cursor:pointer;}
    [data-xink-watched][data-dark-watch] ::highlight(xink-words){background:#e9c966;color:#191100;}
    [data-xink-watched]{box-shadow:inset 3px 0 #1d9bf0;}
    ::highlight(xink-words){background:#ffe28c;color:#302200;}
    #x2img-panel [data-rules]>div{padding:10px 0;overflow-wrap:anywhere;border-top:1px solid var(--line)}
    #x2img-panel :is([data-rules],[data-rule-form]) button{min-height:44px;margin-right:18px;}
    #x2img-panel [data-rule-form]{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));column-gap:12px;align-items:end;}
    #x2img-panel [data-rule-form] label{min-width:0;}
    #x2img-panel [data-rule-form]>div{grid-column:1/-1;}
    #x2img-panel [data-rule-preview]{max-height:200px;overflow:auto;overflow-wrap:anywhere;line-height:1.5;}
    #x2img-panel [data-rule-preview]>div{border-top:1px solid var(--line);padding:8px 0;}
    #x2img-panel [data-rule-stats]{display:block;color:var(--muted);font-size:14px;margin-top:4px;}
    #x2img-panel [data-rule-form] button[type=submit]{padding:0 18px;border-radius:24px;background:var(--ink);color:var(--paper);font-weight:700;}
    #xink-queue-progress{position:fixed;right:18px;bottom:24px;background:#006cb5;color:white;font:600 15px/1.4 TwitterChirp,sans-serif;border:0;cursor:pointer;padding:12px 18px;border-radius:30px;z-index:2147483645;}
    [data-x2img-nav-spot] a,[data-x2img-nav-spot] button{color:inherit;text-decoration:none;}
    [data-x2img-nav-spot][data-on="1"],[data-x2img-nav-spot][data-on="1"] span{font-weight:700;}
  `;

  const CARD_CSS = `
    :host{all:initial;}
    *{box-sizing:border-box;}
    .stage{width:${CARD_WIDTH}px;font:16px/normal Outfit,TwitterChirp,Chirp,-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei",sans-serif;color:initial;}
    .card{width:${CARD_WIDTH}px;background:#fff;color:#0e1c71;overflow:hidden;}
    .card.is-dark{background:#15202b;color:#e7e9ea;}
    .main{display:flex;gap:16px;padding:32px;}
    .avatar{width:56px;height:56px;border-radius:12px;overflow:hidden;flex-shrink:0;background:#e5e7eb;}
    .avatar img{width:100%;height:100%;object-fit:cover;display:block;}
    .avatar-fallback{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:20px;background:#d6c7f0;color:#3d2a6b;}
    .card.is-dark .avatar-fallback{background:#31404e;color:#e7e9ea;}
    .col{flex:1;min-width:0;display:flex;flex-direction:column;}
    .head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;}
    .who{display:block;min-width:0;flex:1;}
    .name-row{display:block;line-height:28px;min-width:0;}
    .name{display:inline;font-size:18px;line-height:28px;font-weight:700;color:#0e1c71;}
    .handle{display:inline;font-size:14px;line-height:20px;color:#94a3b8;white-space:nowrap;margin-left:6px;}
    .time{display:block;margin-top:2px;font-size:14px;line-height:20px;color:#94a3b8;white-space:nowrap;}
    .badge{display:inline-block;width:20px;height:20px;vertical-align:middle;margin:0 4px;}
    .badge svg{width:20px;height:20px;display:block;}
    .xmark{width:24px;height:24px;color:#9ca3af;flex-shrink:0;}
    .xmark svg{width:24px;height:24px;display:block;}
    .text{margin-top:12px;font-size:16px;line-height:24px;color:#0f172a;white-space:pre-wrap;word-break:break-word;}
    .entity{color:#1d9bf0;}
    .media{margin-top:16px;display:grid;gap:2px;border-radius:12px;overflow:hidden;background:#f3f4f6;}
    .media img,.media .poster{width:100%;height:100%;object-fit:cover;display:block;background:#f3f4f6;}
    .media.n1{grid-template-columns:1fr;}
    .media.n1 img,.media.n1 .poster{max-height:480px;object-fit:contain;height:auto;}
    .media.n2{grid-template-columns:1fr 1fr;min-height:200px;}
    .media.n2 > *{min-height:200px;}
    .media.n3{grid-template-columns:1.15fr 1fr;grid-template-rows:1fr 1fr;min-height:248px;}
    .media.n3 > :first-child{grid-row:1 / span 2;min-height:248px;}
    .media.n3 > :not(:first-child){min-height:123px;}
    .media.n4{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;min-height:248px;}
    .media.n4 > *{min-height:123px;}
    .poster{position:relative;}
    .poster img{width:100%;height:100%;object-fit:cover;}
    .play{position:absolute;inset:0;margin:auto;width:48px;height:48px;border-radius:999px;background:rgba(15,23,42,.62);color:#fff;display:flex;align-items:center;justify-content:center;}
    .play::after{content:"";width:0;height:0;border-left:14px solid #fff;border-top:9px solid transparent;border-bottom:9px solid transparent;margin-left:4px;}
    .quote{margin-top:16px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;}
    .quote-pad{padding:12px 14px;}
    .quote-name{font-size:13px;font-weight:700;color:#0e1c71;}
    .quote-handle{font-weight:400;color:#94a3b8;margin-left:6px;}
    .quote-text{margin-top:6px;font-size:14px;line-height:20px;color:#334155;}
    .quote-media{margin-top:8px;border-radius:8px;overflow:hidden;background:#f3f4f6;}
    .quote-media img{width:100%;max-height:180px;object-fit:cover;display:block;}
    .linkcard{margin-top:16px;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;}
    .linkcard-img{width:100%;max-height:220px;object-fit:cover;display:block;background:#f3f4f6;}
    .linkcard-meta{padding:10px 12px;}
    .linkcard-domain{font-size:12px;line-height:16px;color:#94a3b8;}
    .linkcard-title{margin-top:2px;font-size:14px;line-height:20px;font-weight:650;color:#0e1c71;}
    .poll{margin-top:16px;display:flex;flex-direction:column;gap:8px;}
    .poll-row{position:relative;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;min-height:36px;}
    .poll-bar{position:absolute;inset:0 auto 0 0;background:#e8f4fd;}
    .poll-row.is-win .poll-bar{background:#cde8fb;}
    .poll-inner{position:relative;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 12px;font-size:14px;line-height:20px;color:#0f172a;}
    .poll-pct{font-weight:700;color:#0e1c71;flex-shrink:0;}
    .poll-foot{font-size:13px;line-height:18px;color:#94a3b8;}
    .foot{margin-top:20px;display:flex;align-items:flex-end;justify-content:space-between;gap:16px;}
    .stats{margin-top:20px;display:flex;align-items:center;flex-wrap:wrap;gap:24px;color:#64748b;}
    .foot .stats{margin-top:0;flex:1;min-width:0;}
    .stat{display:flex;align-items:center;gap:6px;flex-shrink:0;white-space:nowrap;}
    .stat svg{width:20px;height:20px;display:block;}
    .stat b{font-size:14px;line-height:20px;font-weight:500;white-space:nowrap;word-break:keep-all;}
    .qr{width:60px;height:60px;padding:5px;box-sizing:border-box;flex-shrink:0;margin-left:auto;background:#fff;border:1px solid #e2e8f0;border-radius:10px;}
    .qr svg,.qr img{width:100%;height:100%;display:block;shape-rendering:crispEdges;}
    .card.is-dark .name,.card.is-dark .quote-name,.card.is-dark .linkcard-title,.card.is-dark .poll-pct{color:#e7e9ea;}
    .card.is-dark .text,.card.is-dark .poll-inner{color:#e7e9ea;}
    .card.is-dark .handle,.card.is-dark .time{color:#8b98a5;}
    .card.is-dark .stats,.card.is-dark .xmark{color:#8b98a5;}
    .card.is-dark .media,.card.is-dark .media img,.card.is-dark .media .poster,.card.is-dark .quote-media,.card.is-dark .linkcard-img{background:#273340;}
    .card.is-dark .quote,.card.is-dark .linkcard,.card.is-dark .poll-row,.card.is-dark .qr{border-color:#38444d;}
    .card.is-dark .quote-text{color:#c8d0d8;}
    .card.is-dark .linkcard-domain,.card.is-dark .poll-foot{color:#8b98a5;}
    .card.is-dark .poll-bar{background:#1e3a4c;}
    .card.is-dark .poll-row.is-win .poll-bar{background:#1d4f6e;}
    .card{background:var(--paper-color);padding:var(--frame);overflow-wrap:anywhere}
    .card.is-dark{background:var(--paper-color)}
    .card .main{padding:var(--inset);border-radius:var(--round);background:var(--paper-color);overflow:hidden}
    .card .text{font-size:var(--body-size);line-height:1.5;white-space:pre-wrap}
    .card .handle,.card .time{white-space:normal}
    .card .name-row:empty,.card .text:empty{display:none}
    .card .caption{margin-top:18px;color:#1682c6;font-size:14px;font-weight:700}
    .is-dark .caption{color:#67c4ff}
    .card .caption+.text{margin-top:6px}
    .card.native .avatar{border-radius:50%;height:44px;width:44px}
    .card.native .main{gap:12px}
    .card.native .name-row,.card.native .name{font:700 16px/22px TwitterChirp,sans-serif}
    .card.native:not(.is-dark) :is(.name,.xmark){color:#0f1419}
    .card.native .text{line-height:1.38}
    .card.minimal .avatar,.card.reading .avatar{width:40px;height:40px;border-radius:50%}
    .card.minimal .xmark,.card.text-only .xmark,.card.reading .xmark{display:none}
    .card.minimal .main,.card.reading .main{display:block}
    .card.minimal .avatar,.card.reading .avatar{float:left;margin-right:12px}
    .card.minimal .col,.card.reading .col{display:block}
    .card.minimal .text,.card.reading .text{clear:both;padding-top:12px}
    .card.reading .text{font-family:Georgia,"Songti SC",serif;line-height:1.85}
    .card.text-only .main{border-left:5px solid #1d9bf0}
    .card.gradient{background:linear-gradient(135deg,var(--gradient-start),var(--gradient-end))}
    .card.framed:not(.gradient){background:#e1e8ef}
    .card.framed.is-dark:not(.gradient){background:#344453}
    .card.gradient .main{box-shadow:0 8px 18px #15192a22}
    .card-page{width:${CARD_WIDTH}px;overflow:hidden}
    .card-page .card+.card{border-top:1px solid #8997aa55}
    .media:not(.n1){height:340px;grid-auto-rows:minmax(0,1fr)}
    .media:not(.n1) img{min-width:0;min-height:0}
  `;

  function injectPageStyle(css, id) {
    if (id && document.getElementById(id)) return;
    const style = document.createElement("style");
    if (id) style.id = id;
    style.textContent = css;
    document.documentElement.appendChild(style);
    if (typeof GM_addStyle === "function" && !id) GM_addStyle(css);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatCount(n) {
    const num = Number(n) || 0;
    if (num <= 0) return "";
    if (num < 10000) return String(num);
    const v = num / 10000;
    if (num < 100000000) return (v >= 100 ? Math.round(v) : v.toFixed(1).replace(/\.0$/, "")) + "万";
    return (num / 100000000).toFixed(1).replace(/\.0$/, "") + "亿";
  }

  function parseCompactNumber(raw) {
    if (raw == null) return 0;
    const text = String(raw).replace(/,/g, "").trim();
    if (!text) return 0;
    const zh = text.match(/([\d.]+)\s*万/);
    if (zh) return Math.round(parseFloat(zh[1]) * 10000);
    const yi = text.match(/([\d.]+)\s*亿/);
    if (yi) return Math.round(parseFloat(yi[1]) * 1e8);
    const k = text.match(/([\d.]+)\s*[Kk]/);
    if (k) return Math.round(parseFloat(k[1]) * 1000);
    const m = text.match(/([\d.]+)\s*[Mm]/);
    if (m) return Math.round(parseFloat(m[1]) * 1e6);
    const digits = text.match(/(\d+)/);
    return digits ? parseInt(digits[1], 10) : 0;
  }

  function pagePaperRGB() {
    const nodes = [
      document.querySelector('[data-testid="primaryColumn"]'),
      document.querySelector(".rail"),
      document.body,
      document.documentElement,
    ].filter(Boolean);
    for (const el of nodes) {
      const bg = getComputedStyle(el).backgroundColor || "";
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(bg);
      if (!m) continue;
      if (m[4] != null && Number(m[4]) < 0.5) continue;
      return [Number(m[1]), Number(m[2]), Number(m[3])];
    }
    return pageIsDark() ? [0, 0, 0] : [255, 255, 255];
  }

  function pageIsDark() {
    const scheme = `${getComputedStyle(document.documentElement).colorScheme} ${document.documentElement.style.colorScheme}`;
    if (/\bdark\b/i.test(scheme) && !/\blight\b/i.test(scheme)) return true;
    if (/\blight\b/i.test(scheme) && !/\bdark\b/i.test(scheme)) return false;
    for (const el of [document.body, document.documentElement]) {
      if (!el) continue;
      const bg = getComputedStyle(el).backgroundColor || "";
      const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(bg);
      if (!m || (m[4] != null && Number(m[4]) === 0)) continue;
      return Number(m[1]) * 299 + Number(m[2]) * 587 + Number(m[3]) * 114 < 128000;
    }
    return false;
  }

  function normalizeCardTheme(value) {
    return value === "light" || value === "dark" ? value : "auto";
  }

  function wantsDarkCard(options) {
    if (options && options.darkCard != null) return Boolean(options.darkCard);
    if (settings.cardTheme === "light") return false;
    if (settings.cardTheme === "dark") return true;
    return pageIsDark();
  }

  function cardRenderOptions(options = {}) {
    const template = options.template || settings.cardTemplate;
    const darkCard = wantsDarkCard(options);
    return {
      ...OPTIONS,
      template,
      showName: true,
      showAvatar: template !== "text",
      showMedia: template !== "text",
      showStats: settings.showStats !== false && !["minimal", "text"].includes(template),
      showQr: settings.showQr !== false,
      fontSize: template === "reading" ? 20 : template === "text" ? 19 : template === "minimal" ? 18 : 16,
      inset: template === "native" ? 20 : template === "reading" ? 40 : 32,
      radius: template === "gradient" ? 18 : 0,
      paper: darkCard ? "#15202b" : "#ffffff",
      gradientStart: "#a5caff", gradientEnd: "#e9b5ed",
      scale: EXPORT_SCALE,
      darkCard,
      ...options,
    };
  }

  function formatStamp(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return String(iso);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}, ${hours}:${minutes} ${ampm}`;
  }

  function biggerAvatar(url) {
    if (!url) return "";
    return url.replace(/_(normal|x96|bigger)\.(jpg|png|webp)/, "_400x400.$2");
  }

  function tweetIdFromHref(href) {
    const match = String(href || "").match(/status\/(\d+)/);
    return match ? match[1] : "";
  }

  function tweetPermalink(tweet) {
    const handle = String(tweet?.handle || "").replace(/^@/, "");
    const id = String(tweet?.id || tweetIdFromHref(tweet?.url) || "");
    if (/^\w{1,15}$/.test(handle) && /^\d+$/.test(id)) return `https://x.com/${handle}/status/${id}`;
    const raw = String(tweet?.url || "").split(/[?#]/)[0];
    if (/^https?:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com\//i.test(raw)) {
      return raw.replace(/^https?:\/\/(?:(?:www|mobile)\.)?(?:x|twitter)\.com/i, "https://x.com");
    }
    return "";
  }

  function makeQr(text) {
    if (!text || typeof globalThis.qrcode !== "function") return "";
    try {
      const qr = globalThis.qrcode(0, "M");
      qr.addData(text);
      qr.make();
      return qr.createSvgTag({ cellSize: 2, margin: 0, scalable: true });
    } catch {
      return "";
    }
  }

  function qrHtml(tweet, options) {
    if (options && options.showQr === false) return "";
    const url = tweetPermalink(tweet);
    const svg = makeQr(url);
    if (!url || !svg.startsWith("<svg")) return "";
    return `<div class="qr">${svg}</div>`;
  }

  async function ensureLibs() {
    if (globalThis.htmlToImage?.toCanvas) return;
    throw new Error("导出库未内置，请重新安装脚本");
  }

  function isPrivateHost(host) {
    const name = String(host || "").toLowerCase();
    if (name === "localhost" || name.endsWith(".localhost") || name === "127.0.0.1" || name === "0.0.0.0" || name === "::1") {
      return true;
    }
    const ip = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(name);
    if (!ip) return false;
    const a = Number(ip[1]);
    const b = Number(ip[2]);
    return a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  }

  function isAllowedImageUrl(url) {
    if (typeof url !== "string" || !url) return false;
    if (url.startsWith("data:")) return url.length <= FETCH_MAX * 4 / 3 + 64 && /^data:image\/(jpeg|jpg|png|webp|gif)[;,]/i.test(url);
    if (url.length > 8192 || url.startsWith("blob:")) return false;
    let parsed;
    try {
      parsed = new URL(url, location.href);
    } catch {
      return false;
    }
    if (parsed.protocol !== "https:" || parsed.port || parsed.username || parsed.password) return false;
    if (isPrivateHost(parsed.hostname)) return false;
    if (IMAGE_HOSTS.some((re) => re.test(parsed.hostname))) return true;
    return preview && PREVIEW_IMAGE_HOSTS.some((re) => re.test(parsed.hostname));
  }

  async function blobLooksLikeImage(blob) {
    const type = String(blob.type || "").toLowerCase();
    if (/^image\/(jpeg|jpg|png|webp|gif)$/.test(type)) return true;
    const bytes = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true;
    if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true;
    if (bytes.length >= 3 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return true;
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return true;
    }
    return false;
  }

  function gmRequest(url, limit, timeout, signal) {
    let abort;
    return new Promise((resolve, reject) => {
      let request;
      let oversized = false;
      abort = () => {
        reject(signal.reason);
        request?.abort?.();
      };
      signal?.addEventListener("abort", abort, { once: true });
      request = GM_xmlhttpRequest({
        method: "GET", url, responseType: "blob", anonymous: true, redirect: "error", timeout, xinkLimit: limit,
        onprogress(event) {
          if (event.loaded > limit || event.total > limit) {
            oversized = true;
            reject(new Error("too-large"));
            request?.abort?.();
          }
        },
        onload(res) {
          if (res.finalUrl && res.finalUrl !== url) return reject(new Error("blocked-redirect"));
          if (res.status < 200 || res.status >= 300 || !res.response) return reject(new Error(String(res.status)));
          if (res.response.size > limit) return reject(new Error("too-large"));
          resolve(res.response);
        },
        onerror(error) {
          const detail = error?.error || error?.message || error?.statusText || error;
          const denied = typeof detail === "string" && /@connect\b|(?:URL|domain) is not permitted|request was blocked by the user/i.test(detail);
          if (denied) return reject(new Error("blocked-url"));
          const known = ["too-large", "blocked-redirect", "blocked-url", "timeout", "aborted", "busy"];
          reject(new Error(known.includes(error) ? error : "network"));
        },
        ontimeout: () => reject(new Error("timeout")),
        onabort: () => reject(new Error("aborted")),
      });
      if (oversized || signal?.aborted) request?.abort?.();
    }).finally(() => signal?.removeEventListener("abort", abort));
  }

  async function fetchMediaBlob(raw, signal, limit = MEDIA_FETCH_MAX) {
    signal?.throwIfAborted();
    if (!isAllowedImageUrl(raw)) throw new Error("blocked-url");
    const parsed = new URL(raw, location.href);
    parsed.hash = "";
    const url = parsed.href;
    const timeout = limit === FETCH_MAX ? 15000 : 60000;
    if (typeof GM_xmlhttpRequest === "function" && parsed.protocol === "https:") {
      try { return await gmRequest(url, limit, timeout, signal); }
      catch (error) {
        // A normal CORS request can still recover a card if the manager is unavailable.
        if (limit !== FETCH_MAX || error.message !== "network") throw error;
      }
    }
    signal?.throwIfAborted();
    const controller = new AbortController();
    const abort = () => controller.abort();
    const timer = setTimeout(abort, timeout);
    signal?.addEventListener("abort", abort, { once: true });
    try {
      const response = await fetch(url, {
        mode: "cors", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal: controller.signal,
      });
      if (response.redirected || (response.url && response.url !== url)) throw new Error("blocked-redirect");
      if (!response.ok || !response.body) throw new Error(String(response.status));
      if (Number(response.headers.get("content-length")) > limit) throw new Error("too-large");
      const reader = response.body.getReader();
      const chunks = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.byteLength;
        if (received > limit) throw new Error("too-large");
        chunks.push(value);
      }
      return new Blob(chunks, { type: response.headers.get("content-type") || "" });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      controller.abort();
    }
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function toDataUrl(url, signal) {
    if (url.startsWith("data:")) return isAllowedImageUrl(url) ? url : "";
    const blob = await fetchMediaBlob(url, signal, FETCH_MAX);
    return await blobLooksLikeImage(blob) ? blobToDataUrl(blob) : "";
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("图片无法解码"));
      img.src = src;
    });
  }

  async function fitImage(url, maxEdge, signal) {
    const upgraded = upgradePbsUrl(url);
    let src;
    for (const candidate of new Set([upgraded, url])) {
      signal?.throwIfAborted();
      try { src = await toDataUrl(candidate, signal); }
      catch (error) {
        signal?.throwIfAborted();
        if (["blocked-redirect", "blocked-url", "too-large", "busy"].includes(error.message)) return "";
      }
      if (src) break;
    }
    if (!src) return "";
    signal?.throwIfAborted();
    try {
      const img = await loadImage(src);
      signal?.throwIfAborted();
      const longest = Math.max(img.naturalWidth, img.naturalHeight);
      if (!longest || longest <= maxEdge) return src;
      const scale = maxEdge / longest;
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);
      return src.startsWith("data:image/png")
        ? canvas.toDataURL("image/png")
        : canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    } catch {
      signal?.throwIfAborted();
      return "";
    }
  }

  function isShowMoreLabel(value) {
    return SHOW_MORE_RE.test(String(value || "").replace(/\s+/g, " ").trim());
  }

  function extractRichText(el) {
    if (!el) return { html: "", text: "" };
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[data-testid="tweet-text-show-more-link"]').forEach((node) => node.remove());
    clone.querySelectorAll("a, button, [role='button']").forEach((node) => {
      if (isShowMoreLabel(node.textContent)) node.remove();
    });
    clone.querySelectorAll("img").forEach((img) => {
      const span = document.createElement("span");
      span.textContent = img.alt || "";
      img.replaceWith(span);
    });
    clone.querySelectorAll("a").forEach((a) => {
      const span = document.createElement("span");
      span.className = "entity";
      span.textContent = a.textContent || "";
      a.replaceWith(span);
    });
    const html = [...clone.childNodes]
      .map((node) => {
        if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.textContent);
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.classList.contains("entity")) {
            return `<span class="entity">${escapeHtml(node.textContent)}</span>`;
          }
          return escapeHtml(node.textContent);
        }
        return "";
      })
      .join("");
    return { html, text: clone.textContent || "" };
  }

  function decoratePlainText(text) {
    return escapeHtml(text).replace(
      /(https?:\/\/[^\s]+|@[\w_]+|#[^\s#@]+)/g,
      (m) => `<span class="entity">${m}</span>`
    );
  }

  function cardTextHtml(tweet) {
    const html = tweet?.textHtml;
    if (html && /^(?:[^<]|<span class="entity">[^<]*<\/span>)*$/.test(html)) return html;
    return decoratePlainText(tweet?.text || "");
  }

  function pickStat(article, ...testIds) {
    const el = ownedElement(article, testIds.map((id) => `[data-testid="${id}"]`).join(","));
    if (!el) return 0;
    const label = el.getAttribute("aria-label") || "";
    return parseCompactNumber(label) || parseCompactNumber((el.textContent || "").trim());
  }

  function unique(list) {
    return [...new Set(list.filter(Boolean))];
  }

  function closestOwned(el, article, selector) {
    const hit = el?.closest?.(selector);
    return hit && hit !== article && article.contains(hit) ? hit : null;
  }

  function isQuoteLink(node) {
    if (node.closest('[data-testid="card.wrapper"], [data-testid="cardPoll"]')) return false;
    return Boolean(node.querySelector('[data-testid="User-Name"]') && node.querySelector('[data-testid="tweetText"]'));
  }

  function isInsideQuote(el, article) {
    if (closestOwned(el, article, '[data-testid="quoteTweet"], article[data-testid="tweet"]')) return true;
    for (let link = closestOwned(el, article, 'div[role="link"]'); link; link = closestOwned(link.parentElement, article, 'div[role="link"]')) {
      if (isQuoteLink(link)) return true;
    }
    return false;
  }

  function isInsideCardOrPoll(el, article) {
    return Boolean(closestOwned(el, article, '[data-testid="card.wrapper"], [data-testid="cardPoll"], [data-testid="pollResults"]'));
  }

  function imageSource(img) {
    if (!img) return "";
    const listed = unique([
      ...(img.getAttribute("srcset") || img.srcset || "")
        .split(",")
        .map((part) => part.trim().split(/\s+/)[0]),
      img.currentSrc,
      img.src,
    ]);
    return (
      listed.find((src) => /(?:[?&]name=|:)(large|orig)\b/i.test(src)) ||
      listed[0] ||
      ""
    );
  }

  function upgradePbsUrl(url) {
    if (!url) return "";
    const raw = String(url);
    if (raw.startsWith("data:")) return raw;
    if (raw.startsWith("blob:")) return "";
    try {
      const parsed = new URL(raw, location.href);
      if (!/(^|\.)twimg\.com$/i.test(parsed.hostname)) return raw;
      parsed.pathname = parsed.pathname.replace(/:(tiny|thumb|small|medium|large|orig|\d+x\d+)$/i, "");
      const name = parsed.searchParams.get("name") || "";
      if (!/^(large|orig)$/i.test(name)) parsed.searchParams.set("name", "large");
      return parsed.toString();
    } catch {
      return raw;
    }
  }

  function hostnameOf(href) {
    try {
      return new URL(href, location.href).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  }

  function escapeRegExp(value) {
    return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function normalizePersonName(raw, handle) {
    let name = String(raw || "").replace(/\s+/g, " ").trim();
    if (!name) return "";
    if (handle && name.includes("@")) {
      name = name.replace(new RegExp(`(?:^|\\s)@${escapeRegExp(handle)}\\b.*$`, "i"), "").trim();
    }
    name = name.replace(/\s*[·•|].*$/, "").trim();
    name = name.replace(/[.…]+$/u, "").trim();
    return name;
  }

  function profileNameLinks(nameRoot) {
    return [...(nameRoot?.querySelectorAll('a[href^="/"]') || [])].filter((a) => {
      const href = a.getAttribute("href") || "";
      return !/\/status\//.test(href) && !a.querySelector("time");
    });
  }

  function displayNameFrom(nameRoot, handle) {
    const links = profileNameLinks(nameRoot);
    const nameLink =
      links.find((a) => !/^@/.test((a.textContent || "").trim())) ||
      links[0] ||
      nameRoot?.querySelector('a[role="link"]');
    const aria = normalizePersonName(nameLink?.getAttribute("aria-label") || "", handle);
    const candidates = [];
    if (nameLink) {
      for (const node of [nameLink, ...nameLink.querySelectorAll("span")]) {
        const text = normalizePersonName(node.textContent, handle);
        if (text && text.length < 80 && !/^@/.test(text) && text.toLowerCase() !== String(handle || "").toLowerCase()) {
          candidates.push(text);
        }
      }
    }
    const uniqueNames = [...new Set(candidates)].sort((a, b) => a.length - b.length);
    const shortest = uniqueNames[0] || "";
    if (aria && shortest && aria.length > shortest.length && aria.toLowerCase().startsWith(shortest.toLowerCase())) {
      return aria;
    }
    return shortest || aria || normalizePersonName(nameRoot?.querySelector("span")?.textContent || nameLink?.textContent, handle);
  }

  function parseAuthor(nameRoot) {
    const href = (nameRoot?.querySelector('a[href^="/"]')?.getAttribute("href") || "")
      .replace(/^\//, "")
      .split("/")[0];
    const handleMatch = (nameRoot?.textContent || "").match(/@([A-Za-z0-9_]+)/);
    const handle = href || (handleMatch ? handleMatch[1] : "");
    return { name: displayNameFrom(nameRoot, handle), handle };
  }

  function authorFromBlock(root) {
    return parseAuthor(root.querySelector('[data-testid="User-Name"]') || root);
  }

  function quoteElement(article) {
    return article.querySelector('[data-testid="quoteTweet"]') || article.querySelector('article[data-testid="tweet"]') ||
      [...article.querySelectorAll('div[role="link"]')].find(isQuoteLink);
  }

  function parseQuote(article) {
    const nested = quoteElement(article);
    if (!nested || !article.contains(nested) || nested === article) return null;
    const { name, handle } = authorFromBlock(nested);
    const textEl = nested.querySelector('[data-testid="tweetText"]');
    const photos = unique(
      [...nested.querySelectorAll('[data-testid="tweetPhoto"] img')]
        .filter((img) => !img.closest("video"))
        .map((img) => upgradePbsUrl(imageSource(img)))
    ).slice(0, 1);
    const text = textEl ? textEl.innerText.trim() : "";
    if (!name && !handle && !text && !photos.length) return null;
    return { name, handle, text, photos };
  }

  function parseLinkCard(article) {
    const wrap = [...article.querySelectorAll('[data-testid="card.wrapper"]')].find((node) => {
      if (isInsideQuote(node, article)) return false;
      return !node.querySelector('[data-testid="cardPoll"], [data-testid="pollResults"], [role="radio"]');
    });
    if (!wrap) return null;
    const img = wrap.querySelector(
      '[data-testid="card.layoutLarge.media"] img, [data-testid="card.layoutSmall.media"] img, [data-testid$=".media"] img, img'
    );
    const anchor = wrap.querySelector("a[href]") || wrap.closest("a[href]");
    const href = anchor?.href || "";
    const detail =
      wrap.querySelector(
        '[data-testid="card.layoutLarge.detail"], [data-testid="card.layoutSmall.detail"], [data-testid$=".detail"]'
      ) || wrap;
    const lines = [];
    for (const span of detail.querySelectorAll("span")) {
      const line = (span.textContent || "").trim();
      if (line.length < 2) continue;
      if (lines.some((existing) => existing === line || existing.includes(line))) continue;
      lines.push(line);
    }
    const domainGuess = hostnameOf(href);
    const domainLine = lines.find((line) => /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(line) || line === domainGuess);
    const domain = (domainGuess || domainLine || "").replace(/^www\./, "");
    const title =
      lines.find((line) => line !== domainLine && line !== domain && line.length > 6) ||
      lines.find((line) => line !== domainLine && line !== domain) ||
      "";
    const image = upgradePbsUrl(imageSource(img));
    if (!title && !image && !domain) return null;
    return { title, domain, url: href, image };
  }

  function parsePoll(article) {
    const root =
      [...article.querySelectorAll('[data-testid="cardPoll"], [data-testid="pollResults"]')].find(
        (node) => !isInsideQuote(node, article)
      ) ||
      [...article.querySelectorAll('[role="radiogroup"]')].find((node) => !isInsideQuote(node, article));
    if (!root) return null;

    const options = [];
    const pushOpt = (label, percent) => {
      const clean = String(label || "").replace(/\s+/g, " ").trim();
      if (!clean || options.some((item) => item.label === clean)) return;
      const value = percent == null || Number.isNaN(Number(percent)) ? null : Number(percent);
      options.push({ label: clean, percent: value });
    };

    const rows = [...root.querySelectorAll('[role="radio"], [data-testid^="pollChoice"]')];
    if (rows.length >= 2) {
      for (const row of rows) {
        const aria = row.getAttribute("aria-label") || "";
        const ariaPct = aria.match(/(\d+(?:\.\d+)?)\s*%/);
        const ariaName = aria
          .replace(/[,.]?\s*\d+(?:\.\d+)?\s*%.*$/u, "")
          .replace(/^(Choice\s*\d+:|选项\s*\d+[：:])\s*/i, "")
          .trim();
        const pctEl = row.querySelector('[data-testid="pollPercentage"]');
        const textPct = (row.textContent || "").match(/(\d+(?:\.\d+)?)\s*%/);
        const percent = pctEl
          ? parseFloat((pctEl.textContent || "").replace("%", ""))
          : ariaPct
            ? parseFloat(ariaPct[1])
            : textPct
              ? parseFloat(textPct[1])
              : null;
        const label =
          ariaName ||
          (row.querySelector("span")?.textContent || "").trim() ||
          (row.textContent || "").replace(/(\d+(?:\.\d+)?)\s*%/g, "").trim();
        pushOpt(label, percent);
      }
    } else {
      const leaves = [...root.querySelectorAll("div")].filter((el) => {
        const text = (el.textContent || "").trim();
        if (!/\d+\s*%/.test(text)) return false;
        return ![...el.querySelectorAll("div")].some((child) => {
          const childText = (child.textContent || "").trim();
          return childText && childText !== text && /\d+\s*%/.test(childText);
        });
      });
      for (const row of leaves) {
        const match = (row.textContent || "").match(/(\d+(?:\.\d+)?)\s*%/);
        pushOpt((row.textContent || "").replace(/(\d+(?:\.\d+)?)\s*%/g, "").trim(), match ? parseFloat(match[1]) : null);
      }
    }

    if (options.length < 2) return null;
    const votes =
      root.querySelector('[data-testid="pollTotalVotes"]')?.textContent?.trim() ||
      ((root.textContent || "").match(/([\d,.]+)\s*(votes?|票|人投票)/i) || [])[0] ||
      "";
    const remain =
      root.querySelector('[data-testid="pollTimeRemaining"]')?.textContent?.trim() ||
      ((root.textContent || "").match(/(\d+\s*(?:hours?|days?|minutes?|小时|天|分钟).*|Final results|已结束)/i) ||
        [])[0] ||
      "";
    return { options: options.slice(0, 4), footer: [votes, remain].filter(Boolean).join(" · ") };
  }

  function parseVideoPoster(article) {
    const players = [
      ...article.querySelectorAll(
        '[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="previewInterstitial"]'
      ),
    ].filter((node) => !isInsideQuote(node, article) && !isInsideCardOrPoll(node, article));
    const sources = [];
    for (const player of players) {
      const video = player.querySelector("video");
      const img = player.querySelector("img");
      const styled = [...player.querySelectorAll("[style]")].find((el) =>
        /background-image/i.test(el.getAttribute("style") || "")
      );
      const bg = (styled?.getAttribute("style") || "").match(/url\((['"]?)([^"')]+)\1\)/);
      sources.push(video?.poster, imageSource(img), bg?.[2]);
    }
    for (const video of article.querySelectorAll("video")) {
      if (isInsideQuote(video, article) || isInsideCardOrPoll(video, article)) continue;
      sources.push(video.poster);
    }
    return upgradePbsUrl(sources.find((src) => src && !String(src).startsWith("blob:")) || "");
  }

  function collectPhotos(article) {
    return unique(
      [...article.querySelectorAll('[data-testid="tweetPhoto"]')]
        .filter((box) => !isInsideQuote(box, article) && !isInsideCardOrPoll(box, article) && !box.querySelector("video"))
        .flatMap((box) =>
          [...box.querySelectorAll("img")].map((img) => upgradePbsUrl(imageSource(img)))
        )
    ).slice(0, 4);
  }

  const articleExtras = "[data-xink-tags], [data-x2img-unlocked], [data-x2img-filter-bar], [data-x2img-result], [data-xink-translation]";

  function ownedByArticle(el, article) {
    return Boolean(el && article.contains(el) && !el.closest(articleExtras) && !isInsideQuote(el, article) && !isInsideCardOrPoll(el, article));
  }

  function ownedElement(article, selector) {
    const first = article.querySelector(selector);
    if (!first || ownedByArticle(first, article)) return first;
    for (const el of article.querySelectorAll(selector)) {
      if (el !== first && ownedByArticle(el, article)) return el;
    }
    return null;
  }

  function findShowMoreControl(article, source) {
    const byTestId = ownedElement(article, '[data-testid="tweet-text-show-more-link"]');
    if (byTestId) return byTestId;
    const textEl = source === undefined ? ownedElement(article, '[data-testid="tweetText"]') : source;
    const scope = textEl?.parentElement || article;
    for (const el of scope.querySelectorAll("a, button, [role='button'], span")) {
      const label = el.textContent.trim();
      if (label && label.length <= 16 && isShowMoreLabel(label) && ownedByArticle(el, article)) return el;
    }
    return null;
  }

  function isTruncated(article) {
    return Boolean(findShowMoreControl(article));
  }

  function showMoreNavigates(el) {
    if (!el) return false;
    const link = el.closest?.("a[href]") || (el.tagName === "A" ? el : null);
    if (!link) return false;
    const raw = link.getAttribute("href") || "";
    if (!raw || raw === "#" || /^javascript:/i.test(raw)) return false;
    const id = tweetIdFromHref(link.href || raw);
    const here = tweetIdFromHref(location.href);
    if (id && here && id === here) return false;
    return Boolean(id) || /\/status\//.test(raw);
  }

  function expandTarget(el) {
    if (!el || showMoreNavigates(el)) return null;
    const button = el.closest?.("button");
    if (button && !showMoreNavigates(button)) return button;
    const roleButton = el.closest?.("[role='button']");
    if (roleButton && !showMoreNavigates(roleButton)) return roleButton;
    const link = el.closest?.("a[href]") || (el.tagName === "A" ? el : null);
    if (link && !showMoreNavigates(link)) return link;
    return el;
  }

  function canExpandInPlace(article) {
    return Boolean(expandTarget(findShowMoreControl(article)));
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function expandTweetText(article) {
    const target = expandTarget(findShowMoreControl(article));
    if (!target) return false;
    const before = [...article.querySelectorAll('[data-testid="tweetText"]')].find((el) =>
      ownedByArticle(el, article)
    )?.innerText || "";
    target.click();
    const start = Date.now();
    while (Date.now() - start < 900) {
      if (!isTruncated(article)) return true;
      const after = [...article.querySelectorAll('[data-testid="tweetText"]')].find((el) =>
        ownedByArticle(el, article)
      )?.innerText || "";
      if (after.length > before.length + 8) return true;
      await sleep(50);
    }
    return !isTruncated(article);
  }

  function readNoteTextRaw(article, wantId) {
    wantId = String(wantId || "");
    if (!article || !wantId) return "";

    function fiberOf(node) {
      if (!node) return null;
      let names = [];
      try {
        names = Object.getOwnPropertyNames(node);
      } catch {
        names = [];
      }
      for (const key of names) {
        if (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$")) {
          try {
            return node[key];
          } catch {
            /* xray */
          }
        }
      }
      try {
        for (const key in node) {
          if (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$")) return node[key];
        }
      } catch {
        /* xray */
      }
      return null;
    }

    function isNode(value) {
      return Boolean(value && (value.nodeType === 1 || value.nodeType === 3 || value.nodeType === 9 || value.nodeType === 11));
    }

    function tweetIdOf(value) {
      if (!value || typeof value !== "object") return "";
      if (value.rest_id) return String(value.rest_id);
      if (value.restId) return String(value.restId);
      if (value.legacy?.id_str) return String(value.legacy.id_str);
      if (value.legacy?.idStr) return String(value.legacy.idStr);
      return "";
    }

    function noteFrom(value) {
      if (!value || typeof value !== "object") return null;
      const block = value.note_tweet || value.noteTweet;
      if (!block) return null;
      const results = block.note_tweet_results || block.noteTweetResults;
      return results?.result || null;
    }

    function unwrapTweet(value, depth) {
      if (!value || typeof value !== "object" || isNode(value) || depth > 6) return null;
      if (noteFrom(value)) return value;
      return (
        unwrapTweet(value.result, depth + 1) ||
        unwrapTweet(value.tweet, depth + 1) ||
        unwrapTweet(value.tweetResult, depth + 1) ||
        unwrapTweet(value.tweet_results, depth + 1) ||
        unwrapTweet(value.tweetResults, depth + 1) ||
        null
      );
    }

    function textOf(value) {
      const tweet = unwrapTweet(value, 0);
      if (!tweet) return "";
      const id = tweetIdOf(tweet);
      if (id !== wantId) return "";
      return String(noteFrom(tweet)?.text || "").trim();
    }

    function search(root) {
      const seen = new Set();
      const queue = [[root, 0]];
      const limit = 100;
      for (let cursor = 0; cursor < queue.length; cursor++) {
        const [value, depth] = queue[cursor];
        if (!value || typeof value !== "object" || isNode(value) || seen.has(value)) continue;
        seen.add(value);
        const text = textOf(value);
        if (text) return text;
        if (depth >= 5 || queue.length >= limit) continue;
        let kids = [];
        try {
          kids = Array.isArray(value) ? value.slice(0, Math.min(16, limit - queue.length))
            : Object.values(value).slice(0, Math.min(28, limit - queue.length));
        } catch {
          kids = [];
        }
        for (const kid of kids) queue.push([kid, depth + 1]);
      }
      return "";
    }

    let fiber = fiberOf(article);
    for (let hop = 0; hop < 60 && fiber; hop += 1) {
      const text = search(fiber.memoizedProps || fiber.pendingProps);
      if (text) return text;
      fiber = fiber.return;
    }
    return "";
  }

  // Some userscript managers only expose React properties in the page realm.
  // Compile each built-in reader at most once. Post data is passed as arguments.
  const fiberReaders = new Map();
  function readersFor(reader) {
    if (fiberReaders.has(reader)) return fiberReaders.get(reader);
    const runners = [reader];
    try {
      if (typeof unsafeWindow !== "undefined" && unsafeWindow !== window && typeof unsafeWindow.Function === "function") {
        runners.unshift(unsafeWindow.Function("return (" + reader.toString() + ").apply(null, arguments)"));
      }
    } catch {
      /* sandbox */
    }
    fiberReaders.set(reader, runners);
    return runners;
  }

  function fullTextFromPage(article, wantId) {
    const nodes = unique([article, article?.wrappedJSObject]);
    const runners = readersFor(readNoteTextRaw);
    for (const node of nodes) {
      for (const run of runners) {
        try {
          const text = String(run(node, wantId || "") || "").trim();
          if (text) return text;
        } catch {
          /* fiber shape drifted */
        }
      }
    }
    return "";
  }

  function shouldUseFullText(full, current) {
    const a = String(full || "").replace(/\s+/g, " ").trim();
    const b = String(current || "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.…]+$/u, "")
      .trim();
    if (a.length <= b.length + 8) return false;
    if (!b) return a.length > 0;
    return a.startsWith(b.slice(0, Math.min(32, b.length))) || a.length >= b.length * 1.25;
  }

  function hydrateTweet(article) {
    const tweet = parseTweet(article);
    const full = fullTextFromPage(article, tweet.id);
    if (!shouldUseFullText(full, tweet.text)) return tweet;
    return {
      ...tweet,
      text: full,
      textHtml: decoratePlainText(full),
      truncated: false,
    };
  }

  async function completeTweet(article) {
    let tweet = hydrateTweet(article);
    if (!tweet.truncated || !canExpandInPlace(article)) return tweet;
    await expandTweetText(article);
    return hydrateTweet(article);
  }

  function copiedMessage(tweet, downloaded) {
    if (tweet.truncated) {
      return downloaded
        ? "已下载。正文可能不完整，打开贴文详情再复制"
        : "已复制。正文可能被截断，打开贴文详情可复制全文";
    }
    return downloaded ? "无法复制，已改为下载" : "已复制，去微信粘贴即可";
  }

  // Timeline filters need plain text, not a serialized and cloned card body.
  // Keep native textContent for ordinary posts, including links and hashtags.
  function timelineText(node) {
    if (!node) return "";
    if (node.querySelector('[data-testid="tweet-text-show-more-link"]')) return extractRichText(node).text;
    for (const control of node.querySelectorAll('a, button, [role="button"]')) {
      if (isShowMoreLabel(control.textContent)) return extractRichText(node).text;
    }
    if (!node.querySelector("img")) return node.textContent;
    let text = "";
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) {
      const part = walker.currentNode;
      if (part.nodeType === Node.TEXT_NODE) text += part.data;
      else if (part.tagName === "IMG") text += part.alt;
    }
    return text;
  }

  function postIdentity(article) {
    const nameRoot = ownedElement(article, '[data-testid="User-Name"]');
    const { name: displayName, handle } = parseAuthor(nameRoot);
    const time = ownedElement(article, "time");
    const createdAt = time?.getAttribute("datetime") || "";
    const statusAnchor = time?.closest("a") || ownedElement(article, 'a[href*="/status/"]') ||
      profileNameLinks(nameRoot)[0] || nameRoot?.querySelector('a[role="link"]');
    const url = statusAnchor?.href || (handle ? `https://x.com/${handle}` : location.href);
    return { id: tweetIdFromHref(url), url: url.split("?")[0], name: displayName, handle, createdAt, nameRoot };
  }

  function timelinePost(article) {
    const post = postIdentity(article);
    // Without a status ID, manual folds use a key containing the photo and poster.
    if (!post.id) return parseTweet(article);
    // Reuse nodes only within this pass. X may recycle the whole row between frames.
    post.source = ownedElement(article, '[data-testid="tweetText"]');
    post.text = timelineText(post.source);
    post.truncated = Boolean(findShowMoreControl(article, post.source));
    if (settings.hideDuplicates) post.quote = Boolean(quoteElement(article));
    return post;
  }

  function parseTweet(article) {
    const { nameRoot, ...post } = postIdentity(article);
    const rich = extractRichText(ownedElement(article, '[data-testid="tweetText"]'));
    const avatarEl = ownedElement(article, '[data-testid="Tweet-User-Avatar"] img, img[src*="profile_images"]');
    const photos = collectPhotos(article);
    const poll = parsePoll(article);
    const viewsEl = ownedElement(article, 'a[href$="/analytics"]');
    return {
      ...post,
      verified: Boolean(
        nameRoot?.querySelector('[data-testid="icon-verified"], svg[aria-label*="Verified"], svg[aria-label*="认证"]')
      ),
      text: rich.text,
      textHtml: rich.html,
      avatar: biggerAvatar(avatarEl?.currentSrc || avatarEl?.src || ""),
      photos,
      videoPoster: parseVideoPoster(article),
      likes: pickStat(article, "like", "unlike"),
      retweets: pickStat(article, "retweet", "unretweet"),
      replies: pickStat(article, "reply"),
      bookmarks: pickStat(article, "bookmark", "removeBookmark", "unbookmark"),
      views: parseCompactNumber(viewsEl?.getAttribute("aria-label") || viewsEl?.textContent || ""),
      quote: parseQuote(article),
      linkCard: poll ? null : parseLinkCard(article),
      poll,
      truncated: isTruncated(article),
    };
  }

  function sampleTweet() {
    return {
      id: "1802505706295455785",
      url: "https://x.com/shunyadezain/status/1802505706295455785",
      name: "Heisenberg",
      handle: "heisenberg",
      verified: true,
      createdAt: "2021-11-11T21:38:00",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Elementum praesent commodo cum at ipsum magna conubia faucibus dignissim in dictumst conubia. Lorem taciti vel cras felis ligula ipsum erat sem enim risus pharetra egestas.",
      textHtml: "",
      avatar: "https://primefaces.org/cdn/primevue/images/organization/walter.jpg",
      photos: ["https://images.unsplash.com/photo-1718040506078-5a7b90746511?q=80&w=1777&auto=format&fit=crop"],
      videoPoster: "",
      likes: 14,
      retweets: 77,
      replies: 988,
      bookmarks: 0,
      views: 0,
      quote: null,
      linkCard: null,
      poll: null,
      truncated: false,
    };
  }

  function mediaHtml(tweet) {
    const shots = (tweet.photos || []).filter(Boolean).slice(0, 4);
    if (!shots.length && tweet.videoPoster) {
      return `<div class="media n1"><div class="poster"><img alt="" src="${escapeHtml(tweet.videoPoster)}"><div class="play"></div></div></div>`;
    }
    if (!shots.length) return "";
    const n = Math.min(4, shots.length);
    return `<div class="media n${n}">${shots.map((src) => `<img alt="" src="${escapeHtml(src)}">`).join("")}</div>`;
  }

  function statsHtml(tweet, options) {
    if (!options.showStats) return "";
    const items = [
      [ICONS.like, tweet.likes],
      [ICONS.retweet, tweet.retweets],
      [ICONS.reply, tweet.replies],
      [ICONS.bookmark, tweet.bookmarks],
      [ICONS.views, tweet.views],
    ]
      .map(([icon, count]) => {
        const label = formatCount(count);
        return label ? `<div class="stat">${icon}<b>${escapeHtml(label)}</b></div>` : "";
      })
      .filter(Boolean)
      .join("");
    return items ? `<div class="stats">${items}</div>` : "";
  }

  function quoteHtml(quote) {
    if (!quote || (!quote.text && !quote.photos?.length && !quote.name && !quote.handle)) return "";
    const photo = quote.photos?.[0]
      ? `<div class="quote-media"><img alt="" src="${escapeHtml(quote.photos[0])}"></div>`
      : "";
    return `<div class="quote"><div class="quote-pad"><div class="quote-name">${escapeHtml(quote.name || "")}<span class="quote-handle">${quote.handle ? "@" + escapeHtml(quote.handle) : ""}</span></div>${quote.text ? `<div class="quote-text">${escapeHtml(quote.text)}</div>` : ""}${photo}</div></div>`;
  }

  function linkCardHtml(card) {
    if (!card || (!card.title && !card.image && !card.domain)) return "";
    return `<div class="linkcard">${card.image ? `<img class="linkcard-img" alt="" src="${escapeHtml(card.image)}">` : ""}<div class="linkcard-meta">${card.domain ? `<div class="linkcard-domain">${escapeHtml(card.domain)}</div>` : ""}${card.title ? `<div class="linkcard-title">${escapeHtml(card.title)}</div>` : ""}</div></div>`;
  }

  function pollHtml(poll) {
    if (!poll?.options?.length) return "";
    const scored = poll.options.filter((item) => item.percent != null);
    const top = scored.length ? Math.max(...scored.map((item) => item.percent)) : -1;
    const rows = poll.options
      .map((item) => {
        const win = item.percent != null && item.percent === top && top >= 0;
        const width = item.percent == null ? 0 : Math.max(0, Math.min(100, item.percent));
        const pct = item.percent == null ? "" : `<span class="poll-pct">${escapeHtml(String(Math.round(item.percent)))}%</span>`;
        return `<div class="poll-row${win ? " is-win" : ""}">${width ? `<div class="poll-bar" style="width:${width}%"></div>` : ""}<div class="poll-inner"><span>${escapeHtml(item.label)}</span>${pct}</div></div>`;
      })
      .join("");
    return `<div class="poll">${rows}${poll.footer ? `<div class="poll-foot">${escapeHtml(poll.footer)}</div>` : ""}</div>`;
  }

  function renderCard(tweet, options) {
    const opts = { ...cardRenderOptions(options), verified: options?.verified ?? tweet.verified };
    const frame = opts.template === "gradient" ? 24 : opts.radius ? 12 : 0;
    const vars = `--paper-color:${opts.paper};--frame:${frame}px;--inset:${opts.inset}px;--round:${opts.radius}px;--body-size:${opts.fontSize}px;--gradient-start:${opts.gradientStart};--gradient-end:${opts.gradientEnd}`;
    const initial = (tweet.name || tweet.handle || "X").slice(0, 1).toUpperCase();
    const avatar = opts.showAvatar
      ? `<div class="avatar">${tweet.avatar ? `<img alt="" src="${escapeHtml(tweet.avatar)}">` : `<div class="avatar-fallback">${escapeHtml(initial)}</div>`}</div>`
      : "";
    const body = cardTextHtml(tweet);
    return `
      <div class="card ${opts.template === "text" ? "text-only" : escapeHtml(opts.template)}${opts.darkCard ? " is-dark" : ""}${frame ? " framed" : ""}" style="${escapeHtml(vars)}" data-card-root>
        <div class="main">
          ${avatar}
          <div class="col">
            <div class="head">
              <div class="who">
                ${opts.showName ? `<div class="name-row">
                  <div class="name">${escapeHtml(tweet.name || "")}</div>
                  ${opts.verified ? `<span class="badge">${ICONS.verified}</span>` : ""}
                  <div class="handle">${tweet.handle ? "@" + escapeHtml(tweet.handle) : ""}</div>
                </div>` : ""}
                ${opts.showTime ? `<div class="time">${escapeHtml(formatStamp(tweet.createdAt))}</div>` : ""}
              </div>
              <div class="xmark">${ICONS.xlogo}</div>
            </div>
            ${tweet.caption ? `<div class="caption">${escapeHtml(tweet.caption)}</div>` : ""}
            <div class="text" dir="auto">${body}</div>
            ${tweet.translation ? `<div class="caption">${ui("译文", "Translation")}</div><div class="text" dir="auto">${decoratePlainText(tweet.translation)}</div>` : ""}
            ${opts.showMedia ? mediaHtml(tweet) : ""}
            ${quoteHtml(tweet.quote)}
            ${linkCardHtml(tweet.linkCard)}
            ${pollHtml(tweet.poll)}
            ${cardFootHtml(tweet, opts)}
          </div>
        </div>
      </div>
    `;
  }

  function cardFootHtml(tweet, options) {
    const stats = statsHtml(tweet, options);
    const qr = qrHtml(tweet, options);
    if (!stats && !qr) return "";
    return `<div class="foot">${stats || "<div></div>"}${qr}</div>`;
  }

  function toast(message, kind) {
    let el = document.getElementById("x2img-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "x2img-toast";
      el.setAttribute("role", "status");
      document.documentElement.appendChild(el);
    }
    el.textContent = message;
    el.dataset.kind = kind || "ok";
    el.dataset.show = "1";
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      el.dataset.show = "0";
    }, kind === "err" || message.length > 16 ? 3600 : 2400);
  }

  function renderer() {
    let host = document.getElementById(HOST_ID);
    if (host) return host.shadowRoot;
    host = document.createElement("div");
    host.id = HOST_ID;
    host.style.cssText = "position:fixed;left:-12000px;top:0;width:600px;pointer-events:none;";
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `<style>${CARD_CSS}</style>`;
    document.documentElement.appendChild(host);
    return shadow;
  }

  function waitForImages(root) {
    return Promise.all(
      [...root.querySelectorAll("img")].map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.onload = img.onerror = () => resolve();
            })
      )
    );
  }

  // Share decoded assets between thread posts and template changes. The map
  // belongs to this editor or quick copy and is released on close.
  function cardImages(signal) {
    const images = new Map();
    return (url, maxEdge = PHOTO_MAX) => {
      if (!url) return "";
      const key = `${maxEdge}:${url}`;
      if (!images.has(key)) {
        const result = fitImage(url, maxEdge, signal).then(value => {
          if (!value) images.delete(key);
          return value;
        });
        images.set(key, result);
      }
      return images.get(key);
    };
  }

  async function resolveTweet(tweet, image) {
    const [avatar, photos, videoPoster, quotePhotos, linkImage] = await Promise.all([
      image(tweet.avatar, AVATAR_MAX),
      Promise.all((tweet.photos || []).map(src => image(src))),
      image(tweet.videoPoster),
      Promise.all((tweet.quote?.photos || []).map(src => image(src))),
      image(tweet.linkCard?.image),
    ]);
    return {
      ...tweet,
      avatar,
      photos: photos.filter(Boolean),
      videoPoster,
      quote: tweet.quote ? { ...tweet.quote, photos: quotePhotos.filter(Boolean) } : null,
      linkCard: tweet.linkCard ? { ...tweet.linkCard, image: linkImage } : null,
      textHtml: cardTextHtml(tweet),
    };
  }

  function hasCardContent(tweet) {
    return Boolean(
      tweet.text ||
        tweet.photos?.length ||
        tweet.videoPoster ||
        tweet.quote ||
        tweet.linkCard ||
        tweet.poll
    );
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("导出失败"))),
        type,
        quality
      );
    }).finally(() => { canvas.width = canvas.height = 0; });
  }

  async function prepareCardTweet(original, opts, image, editing = false) {
    const tweet = { ...original };
    if (!opts.showAvatar) tweet.avatar = "";
    if (!opts.showMedia) {
      tweet.photos = [];
      tweet.videoPoster = "";
      if (tweet.quote) tweet.quote = { ...tweet.quote, photos: [] };
      if (tweet.linkCard) tweet.linkCard = { ...tweet.linkCard, image: "" };
    }
    if (!hasCardContent(tweet)) {
      throw new Error(editing ? ui("当前贴文仅含媒体，请勾选「配图」", "Enable Media to show this post.")
        : ui("当前贴文仅含媒体，请右键或长按图卡按钮，在编辑器中开启配图", "Right-click or hold the card button and enable Media in the editor."));
    }
    const resolved = await resolveTweet(tweet, image);
    const missing = (tweet.photos?.length || 0) - resolved.photos.length
      + (tweet.quote?.photos?.length || 0) - (resolved.quote?.photos.length || 0)
      + Number(Boolean(tweet.videoPoster && !resolved.videoPoster && !tweet.photos?.length))
      + Number(Boolean(tweet.linkCard?.image && !resolved.linkCard?.image));
    if (missing) {
      const error = new Error(editing ? ui(`${missing} 张图片加载失败`, `${missing} images failed to load`)
        : ui(`${missing} 张图片加载失败，请点击图卡重试`, "Unable to load images. Click the card button to retry."));
      error.retryImages = true;
      throw error;
    }
    if (!hasCardContent(resolved)) throw new Error("没有读到贴文内容");
    return resolved;
  }

  async function rasterizeCard(node, opts) {
    await ensureLibs();
    await waitForImages(node);
    const height = Math.ceil(node.getBoundingClientRect().height);
    if (!height || height * opts.scale > 16000) throw new Error(ui("内容过长，请在编辑器中分页导出", "Open the editor to export this post as multiple pages."));
    return globalThis.htmlToImage.toCanvas(node, {
      pixelRatio: opts.scale, skipFonts: true, width: CARD_WIDTH, height,
      backgroundColor: opts.paper,
      fetchRequestInit: { mode: "cors", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer" },
    });
  }

  async function renderCanvas(tweet, options, signal) {
    const opts = cardRenderOptions(options);
    const resolved = await prepareCardTweet(tweet, opts, cardImages(signal));
    signal?.throwIfAborted();
    const stage = document.createElement("div");
    stage.className = "stage";
    stage.innerHTML = renderCard(resolved, { ...opts, verified: resolved.verified });
    renderer().appendChild(stage);
    try {
      return await rasterizeCard(stage.querySelector("[data-card-root]"), opts);
    } finally {
      stage.remove();
    }
  }

  function downloadBlob(blob, filename) {
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 2000);
  }

  function pageClipboard() {
    const root = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
    return {
      clipboard: root.navigator?.clipboard,
      ClipboardItem: root.ClipboardItem || window.ClipboardItem,
    };
  }

  async function copyPng(pngPromise) {
    const { clipboard, ClipboardItem: Item } = pageClipboard();
    if (!clipboard?.write || !Item) throw new Error("clipboard-unavailable");
    await clipboard.write([new Item({ "image/png": pngPromise })]);
  }

  let latestCopy;
  function beginCopy() {
    latestCopy?.abort();
    latestCopy = new AbortController();
    return latestCopy.signal;
  }

  async function generateCard(tweet, options, signal = beginCopy()) {
    if (signal.aborted) return;
    const png = renderCanvas(tweet, options, signal).then(canvas => canvasToBlob(canvas, "image/png")).then(blob => {
      signal.throwIfAborted();
      return blob;
    });
    const [image, copy] = await Promise.allSettled([png, copyPng(png)]);
    if (signal.aborted) return;
    if (image.status === "rejected") throw image.reason;
    const blob = image.value;
    if (copy.status === "fulfilled") {
      toast(copiedMessage(tweet, false));
    } else {
      downloadBlob(blob, `${expandFileName("{handle}-{id}", tweet, 0, 1)}.png`);
      toast(copiedMessage(tweet, true));
    }
    return blob;
  }

  const EDITOR_CSS = `
    :host{display:block}
    .editor{height:min(850px,92dvh);display:grid;grid-template-rows:auto minmax(0,1fr) auto}
    .bar,.actions,.control{display:flex;align-items:center;gap:10px}
    .bar{padding:8px 20px;border-bottom:1px solid var(--line)}
    .actions{padding:12px 20px;border-top:1px solid var(--line);justify-content:flex-end;flex-wrap:wrap}
    .editor h2{font-size:20px;margin:0;flex:1}
    .workspace{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 320px}
    .preview,.controls{overflow:auto;overscroll-behavior:contain}
    .preview{background:var(--canvas);padding:24px;display:flex;flex-direction:column;align-items:center;gap:20px}
    .sheet{flex:none;position:relative;overflow:hidden;box-shadow:0 3px 18px #0f141915}
    .sheet .stage{position:absolute;left:0;top:0;transform-origin:top left}
    .controls{padding:0 20px 16px;border-left:1px solid var(--line)}
    .editor section{padding:16px 0;border-bottom:1px solid var(--line)}
    .editor section:last-child{border:0}
    .editor h3{font-size:16px;margin:0 0 10px}
    .editor button,.editor select{background:var(--paper);color:inherit;font:inherit;min-height:44px;border:1px solid var(--edge);padding:7px 14px;border-radius:10px;cursor:pointer}
    .editor button{font-weight:650;border-radius:999px}.editor button:enabled:hover{background:var(--hover)}
    .editor button.primary{background:var(--ink);color:var(--paper);border-color:transparent}
    .editor button.primary:enabled:hover{background:var(--ink);opacity:.86}
    .editor button:disabled{opacity:.45;cursor:default}.editor [hidden]{display:none!important}
    .editor :focus-visible{outline:2px solid var(--blue);outline-offset:2px}
    .editor button[data-close]{border:0;padding:0;width:44px;height:44px;display:grid;place-items:center;margin-left:-10px}
    .bar svg{width:20px;height:20px}
    .choices,.checks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .choices button{border-radius:10px;font-size:14px;padding:9px 4px;font-weight:500}
    .choices button[aria-pressed=true]{background:#1d9bf015;border-color:#1d9bf0;color:var(--blue);font-weight:700}
    .editor input{accent-color:#1d9bf0;font:inherit;min-width:0;margin:0;cursor:pointer}
    .editor input[type=checkbox]{flex:none;width:18px;height:18px}
    .editor input[type=color]{border:0;background:none;padding:0;width:42px;height:30px}
    .editor input[type=range]{flex:1}
    .editor label{display:flex;align-items:center;gap:8px;font-size:14px;min-height:44px;cursor:pointer}
    .control{justify-content:space-between;margin-top:8px}.control span{min-width:54px}
    .control output{min-width:38px;text-align:right;font-variant-numeric:tabular-nums}
    .editor .post-list{max-height:160px;overflow:auto}
    .post-list span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
    .editor p,.editor output,.editor .size{font-size:14px;color:var(--muted);margin:0}
    .editor p{margin:10px 0 6px}.editor .status{flex:1;overflow-wrap:anywhere}
    .editor [data-card-generate]{width:100%;color:var(--blue);border-color:var(--blue)}
    @media(max-width:760px){
      .editor{height:96dvh}.workspace{grid-template-columns:minmax(0,1fr);grid-template-rows:40% minmax(0,1fr)}
      .controls{border:0;border-top:1px solid var(--line)}.preview{padding:14px}
      .actions,.bar{padding:8px 14px;gap:6px}.actions .status:not(:empty){flex-basis:100%}
      .actions .status:empty{display:none}
      .actions select,.actions button{padding:7px 10px;font-size:14px}.editor h2{font-size:18px}
    }
    @media(max-width:520px){.editor{height:100dvh}.actions{padding-bottom:max(8px,env(safe-area-inset-bottom))}}
    @media(max-width:359px){.actions select,.actions button{padding:7px 6px}.actions{padding-inline:8px;gap:4px}}
  `;

  function editorMarkup(posts, selectedId) {
    const choices = (key, items) => `<div class="choices">${Object.entries(items).map(([id, names]) =>
      `<button type="button" data-${key}="${id}">${ui(...names)}</button>`).join("")}</div>`;
    const range = (name, title, min, max) => `<label class="control"><span>${title}</span><input type="range" name="${name}" min="${min}" max="${max}"><output></output></label>`;
    const colors = (name, title) => `<label class="control"><span>${title}</span><input type="color" name="${name}"></label>`;
    const checks = {
      showAvatar: ["头像", "Avatar"], showName: ["作者与账号", "Author & @ID"], showTime: ["发布时间", "Time"],
      showMedia: ["配图", "Media"], showStats: ["互动数据", "Engagement"], showQr: ["原帖二维码", "Post QR"],
    };
    return `<div class="editor">
      <div class="bar"><button type="button" data-close aria-label="${ui("关闭", "Close")}">${panelIcon("close")}</button>
        <h2>${ui("编辑图卡", "Edit card")}</h2><span class="size"></span></div>
      <div class="workspace">
        <div class="preview" aria-label="${ui("图卡预览", "Card preview")}"></div>
        <div class="controls">
          <section ${posts.length < 2 ? "hidden" : ""}>
            <div class="control"><h3>${ui("作者线程", "Author thread")}</h3><button type="button" data-all>${ui("全选", "Select all")}</button></div>
            <div class="post-list">${posts.map(post => `<label><input type="checkbox" data-card-post value="${escapeHtml(post.id)}" ${post.id === selectedId ? "checked" : ""}>
              <span>${escapeHtml(post.text.slice(0, 90) || ui("媒体贴文", "Media post"))}</span></label>`).join("")}</div>
          </section>
          <section><h3>${ui("内容", "Content")}</h3>
            ${choices("content", { original: ["原文", "Original"], translation: ["译文", "Translation"], bilingual: ["双语对照", "Bilingual"], summary: ["AI 摘要", "AI summary"] })}
            <div data-generate-panel hidden><p></p><button type="button" data-card-generate></button></div>
          </section>
          <section><h3>${ui("模板", "Template")}</h3>${choices("template", CARD_TEMPLATES)}</section>
          <section><h3>${ui("排版", "Layout")}</h3>
            ${range("fontSize", ui("字号", "Text"), 14, 30)}${range("inset", ui("边距", "Padding"), 12, 56)}${range("radius", ui("圆角", "Radius"), 0, 40)}
            ${colors("paper", ui("背景颜色", "Background"))}
            <div data-gradient>${colors("gradientStart", ui("渐变起点", "Start color"))}${colors("gradientEnd", ui("渐变终点", "End color"))}</div>
          </section>
          <section><h3>${ui("显示", "Show")}</h3><div class="checks">${Object.entries(checks).map(([key, names]) =>
            `<label><input type="checkbox" name="${key}">${ui(...names)}</label>`).join("")}</div></section>
        </div>
      </div>
      <div class="actions"><output class="status" role="status"></output>
        <button type="button" data-retry-images hidden>${ui("重试图片", "Retry images")}</button>
        <select name="format" aria-label="${ui("图片格式", "Format")}"><option>PNG</option><option>JPEG</option></select>
        <select name="scale" aria-label="${ui("清晰度", "Scale")}"><option value="1">1×</option><option value="2" selected>2×</option><option value="3">3×</option></select>
        <button type="button" data-copy>${ui("复制", "Copy")}</button>
        <button type="button" class="primary" data-download>${ui("下载", "Download")}</button>
      </div>
    </div>`;
  }

  // Measure at export width, before any preview scaling. Split unusually tall
  // posts at grapheme boundaries, keeping media and the permalink on the last part.
  async function cardPages(posts, opts, signal) {
    const stage = document.createElement("div");
    stage.className = "stage";
    renderer().append(stage);
    const limit = 3600;
    const pages = [];
    let height = 0;
    function append(html, size) {
      if (!height || height + size > limit) {
        pages.push([]);
        height = 0;
      }
      pages.at(-1).push(html);
      height += size + 1;
    }
    function draw(post, last = true) {
      stage.innerHTML = renderCard(post, {
        ...opts, verified: post.verified, showStats: last && opts.showStats, showQr: last && opts.showQr,
      });
      return stage.offsetHeight;
    }
    try {
      for (const post of posts) {
        signal.throwIfAborted();
        draw(post);
        await waitForImages(stage);
        if (stage.offsetHeight <= limit) {
          append(stage.innerHTML, stage.offsetHeight);
          continue;
        }
        const sections = [{ text: post.text, caption: post.caption }];
        if (post.translation) sections.push({ text: post.translation, caption: ui("译文", "Translation") });
        const tail = { ...post, text: "", textHtml: "", translation: "", caption: "" };
        const plain = { ...tail, photos: [], videoPoster: "", quote: null, poll: null, linkCard: null };
        if (post.quote?.text) {
          const name = post.quote.name || post.quote.handle;
          sections.push({ text: post.quote.text, caption: `${ui("引用", "Quoted post")} · ${name || "X"}` });
          tail.quote = post.quote.photos?.length ? { ...post.quote, text: "" } : null;
        }
        if (!sections.some(section => section.text)) throw new Error(ui("配图或投票过长，请调整图卡内容", "Media or poll is too tall. Adjust card content."));
        for (const section of sections) {
          const segments = typeof Intl.Segmenter === "function"
            ? Array.from(new Intl.Segmenter().segment(section.text), item => item.segment) : Array.from(section.text);
          let offset = 0;
          while (offset < segments.length) {
            signal.throwIfAborted();
            let low = 1, high = Math.min(segments.length - offset, 14000);
            const part = count => ({ ...plain, caption: section.caption, text: segments.slice(offset, offset + count).join("") });
            while (low < high) {
              const mid = Math.ceil((low + high) / 2);
              if (draw(part(mid), false) <= limit - 120) low = mid;
              else high = mid - 1;
            }
            const last = section === sections.at(-1) && offset + low === segments.length;
            const current = part(low);
            if (last) {
              draw({ ...tail, text: current.text, caption: current.caption });
              await waitForImages(stage);
              if (stage.offsetHeight > limit && low > 1) {
                low = Math.ceil(low / 2);
                draw(part(low), false);
              }
            } else draw(current, false);
            if (stage.offsetHeight > limit) throw new Error(ui("引用内容过长，请减小字号", "Quote too long. Reduce text size."));
            append(stage.innerHTML, stage.offsetHeight);
            offset += low;
            if (offset < segments.length) await new Promise(resolve => requestAnimationFrame(resolve));
          }
        }
      }
      return pages.map(parts => `<div class="card-page">${parts.join("")}</div>`);
    } finally { stage.remove(); }
  }

  function openCardEditor(article) {
    if (document.getElementById("xink-card-editor")) return;
    const dialog = document.createElement("dialog");
    dialog.id = "xink-card-editor";
    dialog.lang = ui("zh-CN", "en");
    dialog.setAttribute("aria-label", ui("编辑图卡", "Edit card"));
    const host = document.createElement("div");
    host.dataset.theme = panelTheme();
    const root = host.attachShadow({ mode: "open" });
    dialog.append(host);
    document.documentElement.append(dialog);
    dialog.addEventListener("keydown", event => event.stopPropagation());
    dialog.addEventListener("close", () => { dialog.remove(); checkReadingArea(); }, { once: true });
    const selectedId = article.dataset.xinkPost;
    const rows = [...document.querySelectorAll("article[data-xink-post]")].filter(isRootTweet);
    const mainId = tweetIdFromHref(location.pathname);
    const thread = mainId ? threadRows(rows, rows.find(row => row.dataset.xinkPost === mainId), false) : [];
    const sources = thread.includes(article) ? thread : [article];
    const posts = sources.map(row => parseTweet(row));
    root.innerHTML = `<style>${CARD_CSS}${EDITOR_CSS}</style>${editorMarkup(posts, selectedId)}`;
    dialog.showModal();
    checkReadingArea();
    const find = selector => root.querySelector(selector);
    const all = selector => [...root.querySelectorAll(selector)];
    const preview = find(".preview");
    const status = find(".status");
    const copy = find("[data-copy]");
    const download = find("[data-download]");
    const generate = find("[data-card-generate]");
    const retryImages = find("[data-retry-images]");
    const checks = all("[data-card-post]");
    const selection = () => posts.filter((_, i) => checks[i].checked);
    let options = cardRenderOptions();
    let mode = "original";
    let result, task, pages = [], generating = false, exporting = false;
    const prepared = new Map();
    const failedImages = new Map();
    let refreshTimer;
    const complete = new Set();
    const customVisibility = {};
    let contentError = "";
    function fitPreview() {
      const width = Math.min(CARD_WIDTH, Math.max(1, preview.clientWidth - (innerWidth <= 760 ? 28 : 48)));
      const scale = width / CARD_WIDTH;
      const sheets = [...preview.children];
      const heights = sheets.map(sheet => Math.ceil(sheet.firstElementChild.offsetHeight * scale));
      sheets.forEach((sheet, index) => {
        sheet.style.width = `${width}px`;
        sheet.style.height = `${heights[index]}px`;
        sheet.firstElementChild.style.transform = `scale(${scale})`;
      });
    }
    const resize = new ResizeObserver(fitPreview);
    resize.observe(preview);
    const lifetime = new AbortController();
    const image = cardImages(lifetime.signal);
    dialog.addEventListener("close", () => {
      lifetime.abort();
      resize.disconnect();
      clearTimeout(refreshTimer);
      task?.abort();
      prepared.clear();
      failedImages.clear();
    }, { once: true });
    find("[data-close]").onclick = () => dialog.close();
    function controls() {
      for (const button of all("[data-template]")) button.setAttribute("aria-pressed", String(button.dataset.template === options.template));
      for (const field of all("input[name]")) {
        if (field.type === "checkbox") field.checked = options[field.name];
        else field.value = options[field.name];
        if (field.type === "range") field.nextElementSibling.textContent = `${field.value}px`;
      }
      find("[data-gradient]").hidden = options.template !== "gradient";
    }
    function updateActions() {
      const jpeg = find("[name=format]").value === "JPEG";
      copy.hidden = jpeg || pages.length > 1;
      copy.disabled = download.disabled = !pages.length || exporting || generating;
      download.textContent = pages.length > 1 ? ui("下载 ZIP", "Save ZIP") : ui("下载", "Download");
      find(".size").textContent = pages.length ? `${CARD_WIDTH * options.scale}px · ${pages.length} ${ui("页", pages.length === 1 ? "page" : "pages")}` : "";
    }
    async function prepare(post, signal, includeMedia) {
      if (!complete.has(post)) {
        const source = sources[posts.indexOf(post)];
        if (source.dataset.xinkPost !== post.id) throw new Error("贴文已更新，请重新打开图卡");
        const full = await cardPost(source);
        signal.throwIfAborted();
        if (full.id !== post.id) throw new Error("贴文已更新，请重新打开图卡");
        Object.assign(post, full);
        complete.add(post);
      }
      const showMedia = includeMedia && options.showMedia;
      const key = JSON.stringify([post.id, options.showAvatar, showMedia]);
      if (showMedia && failedImages.has(post)) throw failedImages.get(post);
      if (!prepared.has(key)) {
        prepared.set(key, prepareCardTweet(post, { ...options, showMedia }, image, true).catch(error => {
          prepared.delete(key);
          if (error.retryImages) failedImages.set(post, error);
          throw error;
        }));
      }
      return prepared.get(key);
    }
    async function refresh() {
      clearTimeout(refreshTimer);
      if (!dialog.open) return;
      retryImages.hidden = true;
      task?.abort();
      task = new AbortController();
      const { signal } = task;
      const chosen = selection();
      const kind = mode === "bilingual" ? "translation" : mode;
      const ready = mode === "original" || result?.mode === kind;
      pages = [];
      updateActions();
      for (const button of all("[data-content]")) button.setAttribute("aria-pressed", String(button.dataset.content === mode));
      find("[data-generate-panel]").hidden = ready || !chosen.length;
      generate.dataset.cardGenerate = kind;
      generate.disabled = true;
      generate.textContent = generating ? ui("生成中…", "Generating…") : kind === "summary" ? ui("生成摘要", "Summarize") : ui("生成译文", "Translate");
      find("[data-generate-panel] p").textContent = kind === "summary"
        ? ui("复用已有摘要，缺失时合并发送选中正文。", "Reuse a summary or send the selected texts together.")
        : ui("复用已有译文，缺失时按阅读语言逐条翻译。", "Reuse translations or translate each post into your reading language.");
      status.textContent = chosen.length ? "" : ui("请选择贴文", "Select a post");
      if (!chosen.length) return preview.replaceChildren();
      try {
        const cards = [];
        for (const post of chosen) {
          signal.throwIfAborted();
          cards.push(await prepare(post, signal, kind !== "summary"));
        }
        signal.throwIfAborted();
        if (ready && mode !== "original") {
          if (chosen.some((post, i) => result.ids[i] !== post.id || result.texts[i] !== post.text.trim())) throw new Error("正文已变化，请重新打开编辑器");
          if (kind === "summary") {
            cards.splice(0, cards.length, { ...cards[0], text: result.results[0], textHtml: "", caption: ui("AI 摘要", "AI summary"),
              quote: null, poll: null, linkCard: null, videoPoster: "", photos: [] });
          } else {
            cards.forEach((card, i) => {
              cards[i] = mode === "translation" ? { ...card, text: result.results[i], textHtml: "", caption: ui("译文", "Translation") }
                : { ...card, translation: result.results[i] };
            });
          }
        }
        await new Promise(resolve => requestAnimationFrame(resolve));
        signal.throwIfAborted();
        const rendered = await cardPages(cards, options, signal);
        signal.throwIfAborted();
        preview.innerHTML = rendered.map(html => `<div class="sheet"><div class="stage">${html}</div></div>`).join("");
        await waitForImages(preview);
        signal.throwIfAborted();
        fitPreview();
        if (ready) pages = rendered;
        else {
          const valid = chosen.every(post => post.id && post.text.trim());
          generate.disabled = generating || !valid;
          status.textContent = !valid ? ui("请选择含正文的贴文", "Select posts with text") : contentError || ui("正在预览原文", "Previewing original");
        }
        updateActions();
      } catch (error) {
        if (signal.aborted) return;
        preview.replaceChildren();
        retryImages.hidden = !error.retryImages;
        status.textContent = error.message;
      }
    }
    retryImages.onclick = event => {
      if (!event.isTrusted) return;
      failedImages.clear();
      refresh();
    };
    function resetContent() {
      dialog.dispatchEvent(new Event("xink-cancel-card"));
      result = null;
      contentError = "";
      generating = false;
      refresh();
    }
    generate.addEventListener("xink-check-selection", event => {
      const texts = JSON.parse(event.detail);
      const chosen = selection();
      if (!generating || !dialog.open || chosen.length !== texts.length ||
          chosen.some((post, index) => post.id !== texts[index].id || post.text.trim() !== texts[index].text)) return;
      event.preventDefault();
    });
    dialog.addEventListener("xink-card-config", resetContent);
    generate.addEventListener("xink-card-result", event => {
      const data = JSON.parse(event.detail);
      generating = Boolean(data.busy);
      contentError = data.error || "";
      if (data.results) result = data;
      refresh();
    });
    for (const check of checks) check.onchange = resetContent;
    find("[data-all]").onclick = () => {
      for (const check of checks) check.checked = true;
      resetContent();
    };
    for (const button of all("[data-content]")) button.onclick = () => {
      if (mode === button.dataset.content) return;
      dialog.dispatchEvent(new Event("xink-cancel-card"));
      contentError = "";
      mode = button.dataset.content;
      refresh();
    };
    for (const button of all("[data-template]")) button.onclick = () => {
      const template = button.dataset.template;
      options = cardRenderOptions({ template, scale: options.scale, ...customVisibility });
      if (template === "text") options.showMedia = false;
      controls();
      refresh();
    };
    for (const input of all("input[name]")) input.oninput = () => {
      options[input.name] = input.type === "checkbox" ? input.checked : input.type === "range" ? input.valueAsNumber : input.value;
      if (input.type === "checkbox") customVisibility[input.name] = input.checked;
      if (input.name === "paper") {
        const [r, g, b] = input.value.slice(1).match(/../g).map(hex => parseInt(hex, 16));
        options.darkCard = r * 299 + g * 587 + b * 114 < 145000;
      }
      controls();
      if (input.type === "checkbox") return refresh();
      clearTimeout(refreshTimer);
      task?.abort();
      pages = [];
      generate.disabled = true;
      updateActions();
      refreshTimer = setTimeout(refresh, 140);
    };
    find("[name=format]").onchange = updateActions;
    find("[name=scale]").onchange = event => {
      options.scale = Number(event.target.value);
      updateActions();
    };
    async function saveImage(toClipboard) {
      if (!pages.length || exporting) return;
      exporting = true;
      updateActions();
      const snapshot = pages;
      const opts = { ...options };
      const jpeg = find("[name=format]").value === "JPEG";
      const format = jpeg ? "jpg" : "png";
      const filename = `xink-${selection()[0].id || "card"}`;
      const stage = document.createElement("div");
      stage.className = "stage";
      renderer().append(stage);
      async function render(html) {
        stage.innerHTML = html;
        const canvas = await rasterizeCard(stage.firstElementChild, opts);
        return canvasToBlob(canvas, jpeg ? "image/jpeg" : "image/png", JPEG_QUALITY);
      }
      try {
        if (snapshot.length === 1) {
          const image = render(snapshot[0]);
          const [blob, copied] = await Promise.allSettled([image, toClipboard && copyPng(image)]);
          if (blob.status === "rejected") throw blob.reason;
          if (dialog.open && (!toClipboard || copied.status === "rejected")) downloadBlob(blob.value, `${filename}.${format}`);
          status.textContent = toClipboard && copied.status === "fulfilled" ? ui("已复制", "Copied") : ui("已下载", "Downloaded");
        } else {
          const files = [];
          for (const [index, html] of snapshot.entries()) {
            if (!dialog.open) return;
            status.textContent = `${index + 1} / ${snapshot.length}`;
            const blob = await render(html);
            files.push(await zipEntry(`${filename}-${String(index + 1).padStart(3, "0")}.${format}`, blob, lifetime.signal));
          }
          if (dialog.open) downloadBlob(zipStore(files), `${filename}.zip`);
          status.textContent = ui("已下载", "Downloaded");
        }
      } catch (error) { status.textContent = error.message || ui("导出失败", "Export failed"); }
      finally {
        stage.remove();
        exporting = false;
        updateActions();
      }
    }
    download.onclick = event => { if (event.isTrusted) saveImage(false); };
    copy.onclick = event => { if (event.isTrusted) saveImage(true); };
    controls();
    refresh();
  }

  function findShareButton(article) {
    const byId = ownedElement(article, '[data-testid="share"]');
    if (byId) return byId;
    return [...article.querySelectorAll("button, [role='button']")].find((el) => {
      const label = `${el.getAttribute("aria-label") || ""} ${el.getAttribute("title") || ""}`;
      return /分享帖子|^分享$|Share post|^Share$/i.test(label.trim()) && ownedByArticle(el, article);
    });
  }

  function wrappingCell(el) {
    if (!el) return null;
    let cell = el;
    for (let i = 0; i < 8 && cell.parentElement; i += 1) {
      const parent = cell.parentElement;
      if (parent.matches?.('article, [data-testid="tweet"]')) break;
      if (parent.children.length > 1) return cell;
      cell = parent;
    }
    return el;
  }

  function findMountAnchor(article) {
    const share = findShareButton(article);
    if (share) return wrappingCell(share);
    const bookmark = ownedElement(article, '[data-testid="bookmark"], [data-testid="removeBookmark"]');
    if (bookmark) return wrappingCell(bookmark);
    const reply = ownedElement(article, '[data-testid="reply"]');
    return reply?.closest('[role="group"]') || null;
  }

  // Read native colors together after the batch has mounted. Reading between
  // insertions forces a style recalculation for every single button.
  const pendingColors = new Map();
  function scheduleColor(target, source) {
    if (!source) return;
    if (!pendingColors.size) queueMicrotask(syncColors);
    pendingColors.set(target, source);
  }

  function syncColors() {
    const colors = [];
    for (const [target, source] of pendingColors) {
      if (target.isConnected && source.isConnected) colors.push([target, getComputedStyle(source).color]);
    }
    pendingColors.clear();
    for (const [target, color] of colors) target.style.color = color;
  }

  // Build new toolbars off the page. X and the isolated scripts then observe
  // one insertion instead of a separate mutation for every button and icon.
  function mountTools(article, tweet, anchor) {
    const existing = [...article.querySelectorAll("[data-x2img-tools]")].filter(node => ownedByArticle(node, article));
    let tools = existing.shift();
    for (const duplicate of existing) duplicate.remove();
    if (!tools) {
      tools = document.createElement("div");
      tools.dataset.x2imgTools = "1";
    }
    mountButton(article, tweet, tools);
    mountDownload(article, tweet, tools);
    mountSummary(article, tweet, tools);
    mountQuickFilter(article, tools);
    // Share and Bookmark may occupy a single cell. Append to the action row.
    const group = anchor.closest('[role="group"]');
    const inside = group && article.contains(group);
    if (inside ? tools.parentElement === group : tools.previousElementSibling === anchor) return;
    scheduleColor(tools, anchor.querySelector("svg"));
    if (inside) group.appendChild(tools);
    else anchor.after(tools);
  }

  const toolTemplates = new Map();
  const toolOwners = new WeakMap();
  function createTool(article, marker, id, title, icon) {
    let template = toolTemplates.get(marker);
    if (!template || template.title !== title) {
      const button = document.createElement("button");
      button.type = "button";
      button.title = title;
      button.setAttribute("aria-label", title);
      button.innerHTML = icon;
      if (marker === "xinkReply" || marker === "x2imgFilter") button.setAttribute("aria-expanded", "false");
      const wrapped = marker === "x2imgAction" || marker === "x2imgDownload";
      const node = wrapped ? document.createElement("div") : button;
      if (wrapped) node.append(button);
      node.dataset[marker] = "1";
      template = { node, title };
      toolTemplates.set(marker, template);
    }
    const control = template.node.cloneNode(true);
    if (id !== undefined) control.dataset.tweetId = id;
    toolOwners.set(control, article);
    return control;
  }

  async function cardPost(article) {
    const id = article.dataset.xinkPost;
    const body = articleBody(article);
    const tweet = body ? parseTweet(article) : await completeTweet(article);
    if (!article.isConnected || (id && tweet.id !== id) || article.hasAttribute("data-x2img-folded")) throw new Error("贴文已更新，请重试");
    if (body) {
      tweet.text = readArticleText(article, body);
      tweet.textHtml = "";
      tweet.truncated = false;
    }
    if (tweet.truncated) throw new Error("正文折叠了，点进帖再出");
    if (!hasCardContent(tweet)) throw new Error("没有读到贴文内容");
    return tweet;
  }

  async function startCopyFromClick(article, button) {
    if (button?.dataset.busy === "1") return;
    const signal = beginCopy();
    if (button) {
      button.dataset.busy = "1";
      button.innerHTML = ICONS.spin;
    }
    try {
      const tweet = await cardPost(article);
      await generateCard(tweet, undefined, signal);
    } catch (err) {
      if (!signal.aborted) toast(err.message || ui("生成失败，请再试一次", "Could not create the card. Try again."), "err");
    } finally {
      if (button) {
        button.dataset.busy = "0";
        button.innerHTML = ICONS.card;
      }
    }
  }

  function mountButton(article, tweet, tools) {
    const id = tweet.id || tweet.createdAt || "x";
    const wrap = tools.querySelector("[data-x2img-action]");
    if (wrap?.dataset.tweetId === id && toolOwners.get(wrap) === article) return;
    wrap?.remove();
    const hint = ui("复制图卡 · 右键或长按编辑", "Copy card · Right-click or hold to edit");
    tools.prepend(createTool(article, "x2imgAction", id, hint, ICONS.card));
  }

  // Delegate through controls we created. A matching attribute alone must
  // never turn an arbitrary page element into an Xink action.
  function toolOwner(control) {
    const article = toolOwners.get(control);
    return article?.contains(control) ? article : null;
  }

  function bindTimelineTools() {
    const pressed = new WeakSet();
    document.addEventListener("pointerdown", event => {
      if (!event.isTrusted) return;
      const wrap = event.target.closest?.("[data-x2img-action]");
      const article = toolOwner(wrap);
      if (!article) return;
      pressed.delete(wrap);
      if (event.button !== 0) return;
      const end = new AbortController();
      const timer = setTimeout(() => {
        end.abort();
        if (!wrap.isConnected || toolOwner(wrap) !== article) return;
        pressed.add(wrap);
        openCardEditor(article);
      }, 550);
      const cancel = () => { clearTimeout(timer); end.abort(); };
      for (const type of ["pointerleave", "pointerup", "pointercancel"]) {
        wrap.addEventListener(type, cancel, { signal: end.signal });
      }
    }, true);
    document.addEventListener("contextmenu", event => {
      if (!event.isTrusted) return;
      const wrap = event.target.closest?.("[data-x2img-action]");
      const article = toolOwner(wrap);
      if (!article) return;
      event.preventDefault();
      event.stopPropagation();
      if (!pressed.has(wrap)) openCardEditor(article);
    }, true);
    document.addEventListener("mousedown", event => {
      // Preserve selected text for the quick filter.
      if (toolOwner(event.target.closest?.("[data-x2img-filter]"))) event.preventDefault();
    }, true);
    document.addEventListener("click", event => {
      const control = event.target.closest?.("[data-x2img-action], [data-x2img-download], [data-x2img-filter]");
      const article = toolOwner(control);
      if (!article) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.isTrusted || (pressed.has(control) && event.detail)) return;
      if (control.hasAttribute("data-x2img-filter")) return openFilterMenu(article, control);
      const button = control.querySelector("button");
      if (!button) return;
      if (control.hasAttribute("data-x2img-download")) return startDownload(article, control, button);
      if (event.shiftKey) openCardEditor(article);
      else startCopyFromClick(article, button);
    }, true);
    document.addEventListener("x2img-read-post", readPostForTools, true);
  }

  function articleBody(article) {
    return ownedElement(article, '[data-testid="twitterArticleRichTextView"], .x-article-body') ||
      ownedElement(article, '[data-testid="twitterArticleReadView"] .public-DraftEditor-content[contenteditable="false"]');
  }

  function readArticleText(article, body) {
    const title = ownedElement(article, '[data-testid="twitter-article-title"], h1');
    const copy = body.cloneNode(true);
    // Keep paragraph breaks across both Draft.js blocks and regular article HTML.
    copy.querySelectorAll('article, [data-testid="quoteTweet"], [data-testid="tweetText"], [data-testid="card.wrapper"], [data-x2img-tools], [role="group"], button, [role="button"], [hidden], [aria-hidden="true"], script, style').forEach((node) => node.remove());
    copy.querySelectorAll('img[alt]').forEach((image) => image.replaceWith(image.alt));
    copy.querySelectorAll('br, p, div, li, blockquote, pre, h1, h2, h3, h4, h5, h6').forEach((node) => node.after("\n"));
    const text = copy.textContent.split(/\n+/).map((line) => line.trim()).filter(Boolean).join("\n\n");
    const heading = title?.textContent.trim();
    return text && heading && !body.contains(title) ? `${heading}\n\n${text}` : text;
  }

  function mountSummary(article, tweet, tools) {
    const summary = tools.querySelector("[data-x2img-summary]");
    const translation = tools.querySelector("[data-xink-translate]");
    const reply = tools.querySelector("[data-xink-reply]");
    if (!tweet.text.trim() && !tweet.truncated && !articleBody(article)) {
      summary?.remove();
      translation?.remove();
      reply?.remove();
      return;
    }
    if (translation?.dataset.tweetId !== tweet.id) {
      translation?.remove();
      tools.append(createTool(article, "xinkTranslate", tweet.id, ui("翻译贴文", "Translate post"), ICONS.translate));
    }
    if (summary?.dataset.tweetId !== tweet.id || toolOwners.get(summary) !== article) {
      summary?.remove();
      const hint = ui("AI 总结 · 右键追问或拟回复", "Summarize · Right-click to ask or draft a reply");
      tools.append(createTool(article, "x2imgSummary", tweet.id, hint, ICONS.summary));
    }
    if (reply?.dataset.tweetId !== tweet.id) {
      reply?.remove();
      tools.append(createTool(article, "xinkReply", tweet.id, ui("AI 回复", "Draft AI reply"), ICONS.draft));
    }
  }

  // The isolated script handles requests. Only the page world can read X's full note text.
  async function readPostForTools(event) {
    const button = event.target;
    const article = toolOwner(button);
    const requestId = event.detail;
    if (!article || !button.hasAttribute("data-x2img-summary") || typeof requestId !== "string") return;
    let result;
    try {
      const body = articleBody(article);
      const post = body ? parseTweet(article) : await completeTweet(article);
      const source = body || ownedElement(article, '[data-testid="tweetText"]');
      if (post.id === button.dataset.tweetId && source) {
        article.querySelector('[data-x2img-source]')?.removeAttribute('data-x2img-source');
        source.dataset.x2imgSource = body ? "article" : "tweet";
        result = { id: post.id, author: post.name, handle: post.handle, date: post.createdAt,
          text: body ? readArticleText(article, body) : post.text, truncated: !body && post.truncated };
      }
    } catch {
      // The timeline may have replaced this post while it was expanding.
    }
    button.dispatchEvent(new CustomEvent(`x2img-post-text-${requestId}`, { detail: JSON.stringify(result || {}) }));
  }

  function threadRows(rows, anchor, requireText) {
    const index = rows.indexOf(anchor);
    const author = anchor?.dataset.xinkAuthor;
    const posts = new Map();
    if (author) {
      const eligible = (row) => row?.dataset.xinkAuthor === author && !row.hasAttribute("data-x2img-folded") &&
        row.dataset.xinkPost && (!requireText || row.querySelector('[data-x2img-summary]'));
      let start = index;
      while (start > 0 && eligible(rows[start - 1])) start--;
      for (let i = start; i < rows.length && eligible(rows[i]); i++) {
        posts.set(rows[i].dataset.xinkPost, rows[i]);
      }
    }
    return [...posts.values()];
  }

  let hadThread = false;
  function syncThreadButton() {
    const id = tweetIdFromHref(location.pathname);
    if (!id && !hadThread) return;
    hadThread = Boolean(id);
    const previous = document.querySelector("[data-xink-thread]");
    const rows = id ? [...document.querySelectorAll('article[data-xink-post]')].filter(isRootTweet) : [];
    const anchor = rows.find(row => row.dataset.xinkPost === id);
    const posts = threadRows(rows, anchor, true).map(row => row.dataset.xinkPost);
    const ids = posts.join(",");
    if (previous && previous.dataset.xinkThread === ids && anchor?.contains(previous)) return;
    previous?.remove();
    if (posts.length < 2 || !posts.includes(id)) return;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.xinkThread = ids;
    button.dataset.tweetId = id;
    button.title = ui(`总结作者线程（${posts.length} 条）`, `Summarize thread (${posts.length} posts)`);
    button.setAttribute("aria-label", button.title);
    // Lucide list-collapse.
    button.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 4 3 3-3 3m0 4 3 3-3 3M11 5h9m-9 4h5m-5 6h9m-9 4h5"/></svg>${posts.length}`;
    anchor.querySelector("[data-x2img-tools]").append(button);
  }

  function injectAll(articles = document.querySelectorAll('article[data-testid="tweet"]')) {
    applyTimelineExtras(articles);
    refreshNavigation();
  }

  function refreshNavigation() {
    document.querySelectorAll("[data-x2img-nav-settings]").forEach((el) => el.remove());
    mountNavSpot();
    if (spot.root && !focusBounds(spot.sourceEl)) {
      const tweet = firstVisibleTweet();
      if (tweet) applyTweetBand(tweet, { snap: false });
      else paintSpot();
    }
  }

  const SETTINGS_KEY = "x2img-settings-v1";
  const FILTER_ZONES = {
    home: "首页推荐", following: "正在关注", search: "搜索", profile: "个人主页",
    detail: "详情主帖", replies: "回复区", other: "其他页面",
  };
  const ENGLISH_ZONES = {
    home: "For you", following: "Following", search: "Search", profile: "Profiles",
    detail: "Main post", replies: "Replies", other: "Other",
  };
  const foldedPosts = new Set();
  const revealedPosts = new Map();
  const readingOptions = {
    autoExpand: "自动展开长帖", markRead: "标记已读贴文", resumeReading: "返回时间线时恢复位置",
    trends: "隐藏趋势", suggestions: "隐藏推荐关注", grok: "隐藏 Grok", premium: "隐藏 Premium",
  };
  const MEDIA_FETCH_MAX = 80 * 1024 * 1024;
  const DEFAULT_SETTINGS = {
    uiLanguage: "zh", panelTheme: "auto", spotShortcut: "S", settingsShortcut: "",
    ...Object.fromEntries(Object.keys(readingOptions).map((key) => [key, false])),
    hideAdult: true,
    hideAds: true,
    hideDuplicates: false,
    duplicateLevel: "balanced",
    hideWeakReplies: false,
    languageMode: "off",
    filterLanguages: [],
    temporary: [],
    exceptions: [],
    adultLevel: "balanced",
    skipFollowing: true,
    customWords: [],
    whitelist: [],
    blockedHandles: [],
    filterZones: {},
    rules: [],
    mediaDownload: true,
    zipMulti: true,
    fileName: "{handle}_{id}",
    mediaGrid: true,
    unmaskAge: true,
    cardTheme: "auto",
    cardTemplate: "classic",
    showQr: true,
    showStats: true,
    readingBand: true,
    spotPaperLight: "moss",
    spotPaperDark: "night",
    spotHeight: 112,
    spotFollow: false,
    spotMix: [],
  };
  const SPOT_PAPERS = [
    { id: "butter", name: "米黄", pf: "247,241,227", paper: "#F7F1E3", ink2: "#6E695E", band: "rgba(226,190,110,.30)", dim: ".84" },
    { id: "rose", name: "晨粉", pf: "249,240,238", paper: "#F9F0EE", ink2: "#736765", band: "rgba(226,164,158,.26)", dim: ".84" },
    { id: "lilac", name: "淡紫", pf: "244,241,247", paper: "#F4F1F7", ink2: "#6C6672", band: "rgba(180,164,214,.26)", dim: ".84" },
    { id: "mist", name: "雾蓝", pf: "240,243,246", paper: "#F0F3F6", ink2: "#666E73", band: "rgba(150,186,219,.28)", dim: ".84" },
    { id: "moss", name: "苔绿", pf: "236,243,235", paper: "#ECF3EB", ink2: "#5F6B5E", band: "rgba(140,182,140,.32)", dim: ".84" },
    { id: "ash", name: "雾灰", pf: "242,242,241", paper: "#F2F2F1", ink2: "#6B6B6A", band: "rgba(120,120,118,.14)", dim: ".84" },
    { id: "night", name: "夜色", pf: "24,23,22", paper: "#181716", ink2: "#948D85", band: "rgba(255,255,255,.14)", dim: ".68" },
  ];
  const SPOT_PAPER_IDS = SPOT_PAPERS.map((item) => item.id);
  const filterLanguages = {
    zh: ["中文", "Chinese"], en: ["英语", "English"], ja: ["日语", "Japanese"], ko: ["韩语", "Korean"],
    fr: ["法语", "French"], es: ["西班牙语", "Spanish"], de: ["德语", "German"], pt: ["葡萄牙语", "Portuguese"],
    ru: ["俄语", "Russian"], ar: ["阿拉伯语", "Arabic"], hi: ["印地语", "Hindi"], id: ["印尼语", "Indonesian"],
    it: ["意大利语", "Italian"], tr: ["土耳其语", "Turkish"], th: ["泰语", "Thai"], vi: ["越南语", "Vietnamese"],
  };
  const settingChoices = {
    duplicateLevel: ["exact", "balanced", "broad"], languageMode: ["off", "hide", "only"],
    cardTemplate: Object.keys(CARD_TEMPLATES),
    uiLanguage: ["zh", "en"], panelTheme: ["auto", "light", "dim", "black"],
    adultLevel: ["balanced", "conservative"], cardTheme: ["auto", "light", "dark"],
    spotPaperLight: SPOT_PAPER_IDS, spotPaperDark: SPOT_PAPER_IDS,
  };
  const backupKeys = Object.keys(DEFAULT_SETTINGS).filter(key => !["temporary", "exceptions", "spotFollow"].includes(key));

  function validPreference(key, value) {
    if (Object.hasOwn(settingChoices, key)) return settingChoices[key].includes(value);
    if (key.endsWith("Shortcut")) return typeof value === "string" && /^[A-Z]?$/.test(value);
    if (key === "spotHeight") return Number.isInteger(value) && value === clampSpotHeight(value);
    if (key === "fileName") return typeof value === "string" && value.length > 0 && value.length <= 180;
    if (key === "spotMix") return Array.isArray(value) && value.length <= 3 && value.every(id => SPOT_PAPER_IDS.includes(id));
    if (key === "filterLanguages") return Array.isArray(value) && value.length <= Object.keys(filterLanguages).length &&
      value.every(code => typeof code === "string" && Object.hasOwn(filterLanguages, code));
    if (key === "rules") return Array.isArray(value) && value.length <= 80 && value.every(validRule);
    if (key === "filterZones") return value && typeof value === "object" && !Array.isArray(value) &&
      Object.keys(value).length === Object.keys(FILTER_ZONES).length && Object.keys(FILTER_ZONES).every(zone => typeof value[zone] === "boolean");
    if (Array.isArray(DEFAULT_SETTINGS[key])) return Array.isArray(value) && value.length <= 80 && value.every(item => typeof item === "string");
    return typeof value === "boolean";
  }

  function parseBackup(text) {
    const backup = JSON.parse(text);
    const values = backup?.settings;
    if (values && typeof values === "object" && !Array.isArray(values)) {
      for (const key of ["cardTemplate", "rules", "duplicateLevel", "hideWeakReplies", "languageMode", "filterLanguages"]) {
        if (!Object.hasOwn(values, key)) values[key] = structuredClone(DEFAULT_SETTINGS[key]);
      }
    }
    // Older backups can contain only the locations available at export time.
    const zones = values?.filterZones;
    if (zones && typeof zones === "object" && !Array.isArray(zones) && Object.keys(zones).every(key => Object.hasOwn(FILTER_ZONES, key))) {
      for (const key of Object.keys(FILTER_ZONES)) if (!Object.hasOwn(zones, key)) zones[key] = true;
    }
    if (backup?.format !== "xink-settings" || backup.version !== 1 || !values ||
        Object.keys(values).length !== backupKeys.length || !backupKeys.every(key => validPreference(key, values[key])) ||
        (values.settingsShortcut && values.settingsShortcut === values.spotShortcut)) throw new Error("Invalid Xink backup");
    return values;
  }
  const ADULT_STRONG = [
    "onlyfans", "fansly", "fanvue", "justforfans", "porn", "nudes", "nudeleak",
    "约炮", "约啪", "援交", "裸聊", "福利姬", "黄片", "外围", "包夜", "无套",
    "裸照", "成人视频", "成人影片", "sex video",
  ].map(compactText);
  const ADULT_BAIT = ["看置顶", "看主页", "进裙", "加我", "私信看", "免费看", "福利来了", "dm me", "link in bio"].map(compactText);
  const ADULT_CONTACT = ["telegram", "t.me/", "whatsapp", "飞机号", "vx:", "微信", "wechat"];
  const ADULT_SOFT = ["反差", "黑丝", "白丝", "巨乳", "少妇", "学生妹", "涩涩", "纯欲", "调教", "炮友"];
  const AD_LABELS = new Set(["廣告", "广告", "Promoted", "Ad", "プロモーション", "Promoted by"]);
  const AD_TEXT = new RegExp([...AD_LABELS].map(escapeRegExp).join("|"));
  const AGE_WARN_RE =
    /年龄限制|年齡限制|成人内容|成人內容|敏感内容|敏感內容|敏感媒体|敏感媒體|可能不适合|可能不適合|验证.{0,6}年龄|驗證.{0,6}年齡|age[- ]?restricted|adult content|sensitive (?:media|content)|might not be suitable|verify your age|潛在的敏感/i;
  const PROFILE_GATE_BTN_RE =
    /^(?:是[，,]\s*查看(?:個人|个人)(?:資料|资料)|Yes,?\s*view profile|はい[、,]?\s*プロフィールを(?:表示|見る))$/i;
  const AGE_VIEW_BTN_RE =
    /^(?:查看|查看内容|查看內容|查看媒體|查看媒体|查看圖片|查看图片|显示|顯示|View|View media|View image|View photo|View content|Show|Show media)$/i;
  const AGE_MEDIA_RE = '[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetPhoto"], video';
  let settings = { ...DEFAULT_SETTINGS };

  function readStore(key, fallback) {
    try {
      if (typeof GM_getValue === "function") {
        const value = GM_getValue(key, null);
        if (value != null) return value;
      }
    } catch {
      /* grant missing */
    }
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : raw;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      if (typeof GM_setValue === "function") GM_setValue(key, value);
    } catch {
      /* grant missing */
    }
    try {
      localStorage.setItem(key, value);
    } catch {
      /* private mode */
    }
  }

  function normalizeList(value) {
    return unique(
      (Array.isArray(value) ? value : typeof value === "string" ? value.split(/[\n,]+/) : [])
        .filter(item => typeof item === "string")
        .map(item => item.trim().replace(/^@/, "").trim())
        .filter(Boolean)
    ).slice(0, 80);
  }

  function filterSettings(values) {
    const handles = (list) => unique(normalizeList(list).map((item) => item.toLowerCase()));
    const temporary = Array.isArray(values.temporary) ? values.temporary.filter((item) =>
      ["blockedHandles", "customWords"].includes(item?.list) && typeof item.value === "string" &&
      item.value.trim() && Number.isFinite(item.until) && item.until > Date.now()) : [];
    return {
      rules: Array.isArray(values.rules) ? values.rules.slice(0, 80).filter(validRule) : [],
      duplicateLevel: validPreference("duplicateLevel", values.duplicateLevel) ? values.duplicateLevel : "balanced",
      languageMode: validPreference("languageMode", values.languageMode) ? values.languageMode : "off",
      filterLanguages: validPreference("filterLanguages", values.filterLanguages) ? unique(values.filterLanguages) : [],
      temporary,
      exceptions: Array.isArray(values.exceptions) ? values.exceptions.filter(id => typeof id === "string" && /^\d+$/.test(id)).slice(-500) : [],
      customWords: normalizeList(values.customWords),
      whitelist: handles(values.whitelist),
      blockedHandles: handles(values.blockedHandles),
      filterZones: Object.fromEntries(Object.keys(FILTER_ZONES).map((key) => [key, values.filterZones?.[key] !== false])),
    };
  }

  function normalizeSettings(parsed) {
    // Ordinary preferences can come from site storage. Read only known keys
    // and require real booleans for switches such as automatic reading.
    const preferences = { ...DEFAULT_SETTINGS };
    for (const key of Object.keys(preferences)) {
      if (typeof preferences[key] === "boolean" && typeof parsed[key] === "boolean") preferences[key] = parsed[key];
    }
    const normalized = {
      ...preferences,
      uiLanguage: parsed.uiLanguage === "en" ? "en" : "zh",
      panelTheme: validPreference("panelTheme", parsed.panelTheme) ? parsed.panelTheme : "auto",
      spotShortcut: validPreference("spotShortcut", parsed.spotShortcut) ? parsed.spotShortcut : "S",
      settingsShortcut: validPreference("settingsShortcut", parsed.settingsShortcut) ? parsed.settingsShortcut : "",
      adultLevel: parsed.adultLevel === "conservative" ? "conservative" : "balanced",
      ...filterSettings(parsed),
      fileName: typeof parsed.fileName === "string" && parsed.fileName ? parsed.fileName.slice(0, 180) : DEFAULT_SETTINGS.fileName,
      cardTheme: normalizeCardTheme(parsed.cardTheme),
      cardTemplate: validPreference("cardTemplate", parsed.cardTemplate) ? parsed.cardTemplate : "classic",
      spotPaperLight: SPOT_PAPER_IDS.includes(parsed.spotPaperLight) ? parsed.spotPaperLight : DEFAULT_SETTINGS.spotPaperLight,
      spotPaperDark: SPOT_PAPER_IDS.includes(parsed.spotPaperDark) ? parsed.spotPaperDark : DEFAULT_SETTINGS.spotPaperDark,
      spotHeight: clampSpotHeight(parsed.spotHeight),
      spotFollow: false,
      spotMix: normalizeList(parsed.spotMix).filter((id) => SPOT_PAPER_IDS.includes(id)).slice(0, 3),
    };
    if (normalized.settingsShortcut === normalized.spotShortcut) normalized.settingsShortcut = "";
    return normalized;
  }

  function loadSettings() {
    let parsed;
    try {
      parsed = JSON.parse(readStore(SETTINGS_KEY, "") || "{}");
    } catch {
      parsed = null;
    }
    settings = normalizeSettings(parsed || {});
    return settings;
  }

  function clampSpotHeight(value) {
    if (typeof value !== "number" && typeof value !== "string") return DEFAULT_SETTINGS.spotHeight;
    const n = Math.round(Number(value));
    if (!Number.isFinite(n)) return DEFAULT_SETTINGS.spotHeight;
    return Math.max(56, Math.min(260, n));
  }

  function saveSettings(next) {
    const previous = settings;
    settings = normalizeSettings({ ...loadSettings(), ...next });
    writeStore(SETTINGS_KEY, JSON.stringify(settings));
    applySettingChanges(previous);
    return settings;
  }

  function applySettingChanges(previous) {
    scheduleExpiry();
    if (previous.panelTheme !== settings.panelTheme || previous.uiLanguage !== settings.uiLanguage) syncAppearance();
    if (previous.hideDuplicates !== settings.hideDuplicates || previous.duplicateLevel !== settings.duplicateLevel) recentPosts.clear();
    const changed = ["uiLanguage", "duplicateLevel", "hideWeakReplies", "languageMode", "filterLanguages", "rules", "hideAdult", "hideAds", "hideDuplicates", "temporary", "exceptions", "adultLevel", "skipFollowing", "customWords", "whitelist", "blockedHandles", "filterZones", "mediaDownload", "mediaGrid", "unmaskAge"]
      .some((key) => JSON.stringify(previous[key]) !== JSON.stringify(settings[key]));
    if (changed || Object.keys(readingOptions).some((key) => previous[key] !== settings[key])) refreshTimeline();
    else if (!document.hidden && previous.readingBand !== settings.readingBand) mountNavSpot();
  }

  function compactText(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/\s+/g, "");
  }

  function countTerms(hay, terms) {
    return terms.reduce((sum, term) => (hay.includes(term) ? sum + 1 : sum), 0);
  }

  function fiberFollowing(article, handle) {
    const want = String(handle || "").toLowerCase();
    if (!want || !article) return false;
    function fiberOf(node) {
      if (!node) return null;
      try {
        for (const key in node) {
          if (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$")) return node[key];
        }
      } catch {
        /* xray */
      }
      return null;
    }
    const seen = new WeakMap();
    function hunt(value, depth) {
      if (!value || typeof value !== "object" || depth > 5 || seen.get(value) <= depth) return false;
      seen.set(value, depth);
      try {
        const screen = String(value.screen_name || value.screenName || value.username || "").toLowerCase();
        if (screen === want && (value.following === true || value.legacy?.following === true)) return true;
        const kids = Array.isArray(value) ? value.slice(0, 20) : Object.values(value).slice(0, 24);
        return kids.some((kid) => hunt(kid, depth + 1));
      } catch {
        return false;
      }
    }
    let fiber = fiberOf(article);
    for (let hop = 0; hop < 40 && fiber; hop += 1) {
      if (hunt(fiber.memoizedProps || fiber.pendingProps, 0)) return true;
      fiber = fiber.return;
    }
    return false;
  }

  function adultCorpus(article, tweet) {
    const text = tweet.text || (tweet.source ?? ownedElement(article, '[data-testid="tweetText"]'))?.textContent;
    const name = tweet.nameRoot ?? ownedElement(article, '[data-testid="User-Name"]');
    return [tweet.name, tweet.handle, text, name?.textContent].filter(Boolean).join("\n");
  }

  function isWhitelistedHandle(handle) {
    const want = String(handle || "").toLowerCase();
    return Boolean(want && settings.whitelist.includes(want));
  }

  function scoreAdult(article, tweet) {
    const handle = String(tweet.handle || "").toLowerCase();
    if (isWhitelistedHandle(handle)) return { hide: false, reason: "whitelist" };
    if (handle && settings.blockedHandles.includes(handle)) return { hide: true, reason: "account", value: handle };
    if (!settings.hideAdult && !settings.customWords.length && !settings.temporary.length) return { hide: false, reason: "" };
    const text = adultCorpus(article, tweet);
    const compact = compactText(text);
    const customHit = settings.customWords.find((word) => compact.includes(compactText(word)));
    if (customHit) return { hide: true, reason: "custom", value: customHit };
    const temporary = settings.temporary.find((item) => item.until > Date.now() &&
      (item.list === "blockedHandles" ? handle === item.value : compact.includes(compactText(item.value))));
    if (temporary) return { hide: true, reason: "temporary", value: temporary };
    if (!settings.hideAdult) return { hide: false, reason: "" };
    const strong = countTerms(compact, ADULT_STRONG);
    const bait = countTerms(compact, ADULT_BAIT);
    const contact = countTerms(compact, ADULT_CONTACT);
    const soft = countTerms(compact, ADULT_SOFT);
    const anchored = strong > 0 || (bait > 0 && contact > 0) || (settings.adultLevel === "balanced" && soft >= 2 && (bait || contact));
    if (!anchored) return { hide: false, reason: "" };
    const emoji = (text.match(/[🔞💦🍑👅]/gu) || []).length;
    let score = strong * 8 + bait * 3 + contact * 3 + soft * 2 + (emoji >= 2 ? 3 : 0);
    if (strong) score += 4;
    if (bait && contact) score += 6;
    const threshold = settings.adultLevel === "conservative" ? 10 : 7;
    if (score >= threshold && settings.skipFollowing && fiberFollowing(article, handle)) return { hide: false, reason: "following" };
    return { hide: score >= threshold, reason: "adult" };
  }

  function isOrganicMediaTracking(node) {
    return Boolean(
      node?.querySelector?.(
        '[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetPhoto"], video'
      )
    );
  }

  function isAdArticle(article) {
    const cell = article.closest('[data-testid="cellInnerDiv"]') || article;
    if (cell.querySelector?.('[data-testid$="impression-pixel"]')) return true;
    const placement = article.closest('[data-testid="placementTracking"]');
    if (placement && !isOrganicMediaTracking(placement)) return true;
    if (!AD_TEXT.test(article.textContent)) return false;
    for (const el of article.querySelectorAll("span, div[dir='ltr']")) {
      if (el.childElementCount || !AD_LABELS.has(el.textContent.trim())) continue;
      if (el.closest(`${articleExtras}, a, button, [role="link"], [data-testid="tweetText"], [data-xink-full], [data-testid="card.wrapper"], [data-testid="quoteTweet"], [data-testid="cardPoll"]`)) continue;
      if (el.closest('[data-testid="User-Name"]') && !el.matches('[data-testid="User-Name"] > span:first-child')) continue;
      if (!isInsideQuote(el, article)) return true;
    }
    return false;
  }

  function hideNode(el, on) {
    if (!el) return;
    if (on) el.setAttribute("data-x2img-hide", "1");
    else el.removeAttribute("data-x2img-hide");
  }

  function sweepAds(zone) {
    document.querySelectorAll('[data-testid="placementTracking"], aside[role="complementary"]').forEach((node) => {
      // A wrapper around a post must stay visible so its restore button is reachable.
      const standalone = !node.closest('article') && !node.querySelector('article');
      const promo = !node.matches("aside") || node.querySelector('a[href*="/i/premium_sign_up"]');
      hideNode(node, Boolean(settings.hideAds && settings.filterZones[zone] && standalone && promo && !isOrganicMediaTracking(node)));
    });
  }

  function pageZone() {
    const path = location.pathname.replace(/\/+$/, "");
    if (!path || path === "/home") {
      const selected = document.querySelector('main [role="tab"][aria-selected="true"], [data-testid="primaryColumn"] [role="tab"][aria-selected="true"]');
      const tabs = selected?.closest('[role="tablist"]')?.querySelectorAll('[role="tab"]');
      if (selected && (tabs?.[1] === selected || /^(Following|正在关注|正在關注|已关注|已關注|關注中|フォロー中)$/i.test(selected.textContent.trim()))) return "following";
      return tabs && tabs[0] !== selected ? "other" : "home";
    }
    if (tweetIdFromHref(path)) return "detail";
    if (/^\/(search|explore|hashtag)(\/|$)/.test(path)) return "search";
    if (/^\/(i|notifications|messages|settings|compose|lists|bookmarks)(\/|$)/.test(path)) return "other";
    if (/^\/\w+(\/(with_replies|media|likes|highlights|articles))?$/.test(path)) return "profile";
    return "other";
  }

  function postZone(zone, tweet) {
    return zone === "detail" && tweet.id && tweet.id !== tweetIdFromHref(location.pathname) ? "replies" : zone;
  }

  function postKey(tweet) {
    return tweet.id || JSON.stringify([tweet.handle, tweet.createdAt, tweet.text, tweet.photos[0], tweet.videoPoster]);
  }

  const recentPosts = new Map();
  let duplicateRoute = "";

  // A bit mask replaces the persistent set of strings for unrelated
  // posts. Hash collisions only cause extra exact comparisons, never a fold.
  const bitCounts = new Uint8Array(256);
  for (let i = 1; i < bitCounts.length; i++) bitCounts[i] = bitCounts[i >>> 1] + (i & 1);

  function trigramBits(text) {
    const bits = new Uint8Array(256);
    for (let i = 2; i < text.length; i++) {
      const gram = (text.charCodeAt(i - 2) * 31 + text.charCodeAt(i - 1)) * 31 + text.charCodeAt(i);
      const bit = Math.imul(gram, 0x9e3779b1) >>> 21;
      bits[bit >>> 3] |= 1 << (bit & 7);
    }
    return bits;
  }

  function trigrams(text) {
    const grams = new Set();
    for (let i = 2; i < text.length; i++) grams.add(text.slice(i - 2, i + 1));
    return grams;
  }

  function similarPosts(post, other, threshold) {
    // Dice = 1 - symmetric difference / total set size. Every differing bit
    // needs at least one unique gram, and length - 2 bounds each set size.
    const total = (post.grams?.size ?? post.text.length - 2) + (other.grams?.size ?? other.text.length - 2);
    const required = threshold * total;
    const left = post.bits ||= trigramBits(post.text);
    const right = other.bits ||= trigramBits(other.text);
    let different = 0;
    for (let i = 0; i < left.length; i++) {
      different += bitCounts[left[i] ^ right[i]];
      if (total - different < required) return false;
    }
    const grams = post.grams ||= trigrams(post.text);
    if (grams.size < 40) return false;
    const previous = other.grams ||= trigrams(other.text);
    const minimum = threshold * (grams.size + previous.size);
    if (2 * Math.min(grams.size, previous.size) < minimum) return false;
    let shared = 0;
    for (const gram of grams) if (previous.has(gram)) shared++;
    return 2 * shared >= minimum;
  }

  function isDuplicate(tweet) {
    if (!tweet.id || !tweet.handle || tweet.truncated || tweet.quote || tweet.text.length > 2000) return false;
    const numbers = (tweet.text.match(/[+-]?\d+(?:[.,]\d+)*/g) || []).join("|");
    const text = compactText(tweet.text.normalize("NFKC")).replace(/\p{P}/gu, "");
    if (text.length < 24) return false;
    const handle = tweet.handle.toLowerCase();
    const previous = recentPosts.get(tweet.id);
    if (previous?.text === text && previous.handle === handle && previous.numbers === numbers) return previous.duplicate;
    const threshold = settings.duplicateLevel === "broad" ? 0.85 : 0.95;
    const fuzzy = settings.duplicateLevel !== "exact" && text.length >= 42;
    const post = { handle, text, numbers, duplicate: false };
    recentPosts.delete(tweet.id);
    for (const other of recentPosts.values()) {
      if (other.handle === handle || other.duplicate || other.numbers !== numbers) continue;
      if (other.text === text || (fuzzy && similarPosts(post, other, threshold))) {
        post.duplicate = true;
        post.grams = post.bits = null;
        break;
      }
    }
    recentPosts.set(tweet.id, post);
    if (recentPosts.size > 150) recentPosts.delete(recentPosts.keys().next().value);
    return post.duplicate;
  }

  const filterNames = { language: "语言", weak: "低质回复", rule: "时间线规则", manual: "手动", ad: "广告", adult: "引流", account: "账号", custom: "关键词", temporary: "临时", duplicate: "重复", ai: "AI" };
  const statsKey = "x2img-filter-stats-v1";
  let stats;
  function dailyStats() {
    const day = new Date().toDateString();
    if (stats?.day === day) return stats;
    try { stats = JSON.parse(readStore(statsKey, "null")); } catch { stats = null; }
    if (stats?.day !== day || !Array.isArray(stats.ids) || !stats.counts) stats = { day, ids: [], counts: {}, feedback: 0 };
    return stats;
  }

  function showStats() {
    const output = document.querySelector("#x2img-panel [data-stats]");
    if (!output) return;
    const { counts, feedback, restored = {} } = dailyStats();
    const total = Object.keys(filterNames).reduce((sum, key) => sum + (counts[key] || 0), 0);
    const names = ui(filterNames, { language: "Language", weak: "Low-quality replies", rule: "Rules", manual: "Manual", ad: "Ads", adult: "Spam", account: "Accounts", custom: "Words", temporary: "Temporary", duplicate: "Duplicates", ai: "AI" });
    const detail = Object.entries(names).filter(([key]) => counts[key] || restored[key]).map(([key, name]) => {
      const recovered = restored[key] || 0;
      return `${name} ${counts[key] || 0}` + (recovered ? ui(`（放行 ${recovered}）`, ` (${recovered} restored)`) : "");
    });
    output.textContent = [ui(`今日过滤 ${total} 条`, `Filtered today: ${total}`), ...detail, ui(`误判 ${feedback} 条`, `False positives: ${feedback}`)].join(" · ");
  }

  const ruleIds = new WeakMap();
  function ruleFingerprint(rule) {
    if (!ruleIds.has(rule)) {
      let hash = 2166136261;
      const identity = JSON.stringify([ruleKey(rule), rule.author, rule.word, rule.second || "", rule.exclude || ""]);
      for (const char of identity) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
      ruleIds.set(rule, (hash >>> 0).toString(36));
    }
    return ruleIds.get(rule);
  }

  function showRuleStats(node) {
    const totals = dailyStats().rules?.[node.dataset.ruleStats];
    const hits = totals?.hits || 0;
    const restored = totals?.restored || 0;
    node.textContent = ui(`今日命中 ${hits}`, `Today: ${hits} matches`);
    if (node.dataset.action === "fold") node.textContent += ui(` · 误判放行 ${restored}`, ` · ${restored} restored`);
  }

  // One digest per post and one storage write per timeline batch, even for overlapping rules.
  const pendingStats = new Map();
  const seenToday = new Set();
  const seenRules = new Set();
  let seenDay;
  function queueStat(id, event, ruleEvent = false) {
    if (!id) return;
    const day = new Date().toDateString();
    if (day !== seenDay) {
      seenToday.clear();
      seenRules.clear();
      seenDay = day;
    }
    const seen = ruleEvent ? seenRules : seenToday;
    const key = ruleEvent ? `${id}:${event}` : id;
    if (!event.startsWith("feedback:") && seen.has(key)) return;
    seen.add(key);
    if (seen.size > (ruleEvent ? 4000 : 2000)) seen.delete(seen.values().next().value);
    if (!pendingStats.size) queueMicrotask(flushStats);
    if (!pendingStats.has(id)) pendingStats.set(id, []);
    pendingStats.get(id).push(event);
  }

  function countRule(id, rule, restored = false) {
    queueStat(id, `${restored ? "restored" : "hits"}:${ruleFingerprint(rule)}`, true);
  }

  async function postFingerprint(day, id) {
    const bytes = new TextEncoder().encode(`${day}:${id}`);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest, 0, 8)).join(".");
  }

  function flushStats() {
    const batch = [...pendingStats];
    pendingStats.clear();
    const day = seenDay;
    const update = async () => {
      const entries = await Promise.all(batch.map(async ([id, events]) => [await postFingerprint(day, id), events]));
      stats = null;
      const current = dailyStats();
      if (current.day !== day) return;
      const seen = new Set(current.ruleEvents || []);
      const filtered = new Set(current.ids);
      const totals = current.rules ||= {};
      for (const [post, events] of entries) {
        for (const event of events) {
          const [type, key] = event.split(":");
          if (type === "feedback") {
            current.feedback++;
            const restored = current.restored ||= {};
            restored[key] = (restored[key] || 0) + 1;
          } else if (type === "hits" || type === "restored") {
            const pair = `${post}:${event}`;
            if (seen.has(pair)) continue;
            seen.add(pair);
            const counters = totals[key] ||= { hits: 0, restored: 0 };
            counters[type]++;
          } else if (!filtered.has(post)) {
            filtered.add(post);
            current.counts[type] = (current.counts[type] || 0) + 1;
          }
        }
      }
      current.ids = [...filtered].slice(-2000);
      current.ruleEvents = [...seen].slice(-4000);
      writeStore(statsKey, JSON.stringify(current));
      showStats();
      document.querySelectorAll("#x2img-panel [data-rule-stats]").forEach(showRuleStats);
    };
    if (navigator.locks) navigator.locks.request(statsKey, update).catch(() => {});
    else update().catch(() => {});
  }

  let expiryTimer;
  function scheduleExpiry() {
    clearTimeout(expiryTimer);
    if (!settings.temporary.length) return;
    const next = Math.min(...settings.temporary.map((item) => item.until));
    expiryTimer = setTimeout(() => {
      saveSettings({});
      renderTemporary();
      scheduleExpiry();
    }, Math.max(1, Math.min(2147483647, next - Date.now())));
  }

  function removeTemporary(item) {
    const previous = loadSettings().temporary;
    saveSettings({ temporary: previous.filter((entry) => entry.list !== item.list || entry.value !== item.value) });
    renderTemporary();
  }

  function renderTemporary() {
    const root = document.querySelector("#x2img-panel [data-temporary]");
    if (!root) return;
    root.replaceChildren();
    for (const item of settings.temporary) {
      const row = document.createElement("div");
      row.className = "temporary";
      const expiry = new Date(item.until).toLocaleString(ui("zh-CN", "en"));
      row.textContent = `${item.list === "blockedHandles" ? "@" : ""}${item.value} · ${ui(`${expiry} 到期`, `Expires ${expiry}`)}`;
      const cancel = document.createElement("button");
      cancel.className = "link";
      cancel.textContent = ui("解除", "Remove");
      cancel.onclick = () => removeTemporary(item);
      const extend = document.createElement("button");
      extend.className = "link";
      extend.textContent = ui("续期 24 小时", "Extend 24h");
      extend.onclick = () => {
        const temporary = loadSettings().temporary.map(entry => entry.list === item.list && entry.value === item.value
          ? { ...entry, until: entry.until + 86400000 } : entry);
        saveSettings({ temporary });
        renderTemporary();
      };
      row.append(extend, cancel);
      root.append(row);
    }
  }

  function postLanguage(article, tweet) {
    if (tweet.language !== undefined) return tweet.language;
    const code = mainTweetText(article)?.lang?.toLowerCase().split("-")[0];
    const unknown = !code || !/^[a-z]{2,3}$/.test(code) || /^q[a-t][a-z]$/.test(code) || ["und", "zxx", "mul", "art", "mis"].includes(code);
    tweet.language = unknown ? "" : code === "in" ? "id" : code;
    return tweet.language;
  }

  function weakReply(article, tweet) {
    if (!tweet.text || !tweet.handle || tweet.truncated || tweet.text.length > 100) return false;
    const text = tweet.text.normalize("NFKC").replace(/[\u200b\ufeff]/g, "").trim().replace(/\s+/g, " ");
    const repeated = /^(\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)(?:\s*\1){2,}$/u.test(text);
    const formula = /^(?:follow (?:me|back)|check (?:out )?my (?:bio|profile)|link in bio|互关|求回关|看我主页|主页有福利|关注我回关|私信我领(?:资料|福利)|点我主页|nice post|great post|支持一下)[!！.。\s]*$/iu.test(text);
    if (!repeated && !formula) return false;
    const mainId = tweetIdFromHref(location.pathname);
    const main = document.querySelector(`article[data-xink-post="${mainId}"]`);
    if (!main?.dataset.xinkAuthor || main.dataset.xinkAuthor === tweet.handle.toLowerCase() ||
        !(main.compareDocumentPosition(article) & Node.DOCUMENT_POSITION_FOLLOWING)) return false;
    return !article.querySelector('[data-testid="tweetPhoto"],video,[data-testid="card.wrapper"],[data-testid="poll"],[data-testid="cardPoll"],[data-testid="pollResults"],article') && !parseQuote(article);
  }

  // Cached only as long as the corresponding settings snapshot lives.
  const normalizedRules = new WeakMap();
  function normalizedRule(rule) {
    if (!normalizedRules.has(rule)) {
      normalizedRules.set(rule, {
        author: rule.author.toLowerCase(), word: compactText(rule.word),
        second: compactText(rule.second), exclude: compactText(rule.exclude),
      });
    }
    return normalizedRules.get(rule);
  }

  function matchesRule(rule, tweet, zone, text, language) {
    if (!rule.enabled || (rule.zone !== "all" && rule.zone !== zone)) return false;
    const { author, word, second, exclude } = normalizedRule(rule);
    if (exclude && text.includes(exclude)) return false;
    const firstHit = word && text.includes(word);
    const secondHit = second && text.includes(second);
    if (rule.action === "highlight" && !firstHit && !secondHit) return false;
    const authorHit = author && author === tweet.handle.toLowerCase();
    const languageHit = rule.language && rule.language === language;
    if (rule.mode === "any") return firstHit || secondHit || authorHit || languageHit;
    return (!word || firstHit) && (!second || secondHit) && (!author || authorHit) && (!rule.language || languageHit);
  }

  function ruleKey(rule) {
    return JSON.stringify([rule.author.toLowerCase(), compactText(rule.word), compactText(rule.second), rule.language || "",
      rule.mode || "all", compactText(rule.exclude), rule.zone, rule.action, rule.label]);
  }

  function validRule(rule) {
    return rule && typeof rule === "object" && Object.keys(rule).every(key =>
      ["author", "word", "zone", "action", "label", "enabled", "mode", "exclude", "language", "second"].includes(key)) &&
      (rule.mode === undefined || ["all", "any"].includes(rule.mode)) &&
      (rule.language === undefined || rule.language === "" || (typeof rule.language === "string" && Object.hasOwn(filterLanguages, rule.language))) &&
      [rule.exclude, rule.second].every(value => value === undefined || (typeof value === "string" && value.length <= 80 && (!value || value.trim()))) &&
      typeof rule.author === "string" && /^\w{0,15}$/.test(rule.author) &&
      typeof rule.word === "string" && rule.word.length <= 80 && (rule.author || rule.word.trim() || rule.language || rule.second) &&
      typeof rule.zone === "string" && (rule.zone === "all" || Object.hasOwn(FILTER_ZONES, rule.zone)) && typeof rule.enabled === "boolean" &&
      ["highlight", "tag", "fold"].includes(rule.action) && (rule.action !== "highlight" || rule.word.trim() || rule.second?.trim()) &&
      typeof rule.label === "string" && (rule.action === "tag" ? /^[^\x00-\x1f]{1,16}$/.test(rule.label) && !!rule.label.trim() : !rule.label);
  }

  // A label can itself be an X control name (e.g. Ad or Show more). Keep
  // annotations outside the text tree used by every post parser and export.
  const tagRows = new WeakMap();
  function renderTags(article, anchor, before, labels) {
    let row = tagRows.get(article);
    if (!anchor) {
      row?.host.remove();
      tagRows.delete(article);
      return;
    }
    if (!row) {
      const host = document.createElement("div");
      host.dataset.xinkTags = "";
      const root = host.attachShadow({ mode: "closed" });
      const style = document.createElement("style");
      style.textContent = `
        :host{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0;user-select:none;font:600 14px/1.5 TwitterChirp,system-ui,sans-serif}
        span{border-radius:999px;padding:2px 10px;background:#e5f3ff;color:#0066a8;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        :host([data-dark]) span{background:#123955;color:#8ecfff}`;
      row = { host, root, style };
      tagRows.set(article, row);
    }
    const { host, root, style } = row;
    const signature = JSON.stringify(labels);
    if (row.signature !== signature) {
      row.signature = signature;
      root.replaceChildren(style, ...labels.map(label => {
        const badge = document.createElement("span");
        badge.textContent = label;
        return badge;
      }));
    }
    host.toggleAttribute("data-dark", document.documentElement.dataset.xinkPage !== "light");
    if (before && anchor.previousElementSibling !== host) anchor.before(host);
    if (!before && anchor.nextElementSibling !== host) anchor.after(host);
  }

  const highlightRows = new Map();
  let highlights;
  function clearHighlights(article) {
    for (const range of highlightRows.get(article)?.ranges || []) highlights.delete(range);
    highlightRows.delete(article);
  }

  // Keep ranges until X replaces a text node, including same-text rerenders.
  function highlightWords(article, source, words, text) {
    if (!CSS.highlights || typeof Highlight !== "function") return;
    if (!highlights) {
      highlights = new Highlight();
      CSS.highlights.set("xink-words", highlights);
    }
    const previous = highlightRows.get(article);
    const signature = JSON.stringify(words);
    const raw = source.textContent;
    if (previous?.source === source && previous.raw === raw && previous.signature === signature &&
        previous.ranges.every(range => !range.collapsed && source.contains(range.commonAncestorContainer))) return;
    clearHighlights(article);
    // Map only the start and end of the first 100 matches, never allocate
    // an object per character. A match may span links and several text nodes.
    const edges = [];
    const ranges = [];
    const visibleText = text.slice(0, 60000);
    for (const word of words) {
      for (let i = visibleText.indexOf(word); i >= 0 && ranges.length < 100; i = visibleText.indexOf(word, i + word.length)) {
        const range = new Range();
        edges.push({ index: i, range }, { index: i + word.length - 1, range, end: true });
        ranges.push(range);
      }
    }
    edges.sort((a, b) => a.index - b.index);
    const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
    let next = 0;
    let position = 0;
    while (next < edges.length && walker.nextNode()) {
      const node = walker.currentNode;
      const data = node.data;
      const end = position + compactText(data).length;
      if (edges[next].index >= end) {
        position = end;
        continue;
      }
      for (let offset = 0; offset < data.length && next < edges.length; offset++) {
        const char = data[offset];
        if (/\s/.test(char)) continue;
        position += char.toLowerCase().length;
        while (next < edges.length && edges[next].index < position) {
          const edge = edges[next++];
          if (edge.end) edge.range.setEnd(node, offset + 1);
          else edge.range.setStart(node, offset);
        }
      }
    }
    for (const range of ranges) highlights.add(range);
    highlightRows.set(article, { source, raw, signature, ranges });
  }

  function applyRules(article, tweet, zone) {
    if (!settings.rules.length && !article.hasAttribute("data-xink-watched") && !tagRows.has(article)) {
      renderPostFilter(article, tweet, zone);
      return;
    }
    const source = settings.rules.length && (ownedElement(article, "[data-xink-full]") || mainTweetText(article));
    const text = source ? compactText(source.textContent) : "";
    const language = settings.rules.some(rule => rule.language) ? postLanguage(article, tweet) : "";
    const matches = settings.rules.filter(rule => matchesRule(rule, tweet, zone, text, language));
    renderPostFilter(article, tweet, zone, matches.filter(rule => rule.action === "fold"));
    const visible = !article.hasAttribute("data-x2img-folded");
    if (visible) {
      for (const rule of matches) {
        if (rule.action !== "fold") countRule(tweet.id, rule);
      }
    }
    const labels = visible ? unique(matches.filter(rule => rule.action === "tag").map(rule => rule.label)).slice(0, 3) : [];
    const anchor = labels.length && (source || ownedElement(article, '[data-testid="User-Name"]'));
    renderTags(article, anchor, anchor === source, labels);
    const words = unique(matches.filter(rule => rule.action === "highlight")
      .flatMap(rule => [normalizedRule(rule).word, normalizedRule(rule).second]).filter(word => word && text.includes(word)));
    article.toggleAttribute("data-dark-watch", visible && !!words.length && document.documentElement.dataset.xinkPage !== "light");
    article.toggleAttribute("data-xink-watched", visible && !!words.length);
    if (visible && words.length && source) highlightWords(article, source, words, text);
    else clearHighlights(article);
  }

  function setupRules(panel, status, flush) {
    const form = panel.querySelector("[data-rule-form]");
    const fields = form.elements;
    const list = panel.querySelector("[data-rules]");
    const preview = panel.querySelector("[data-rule-preview]");
    form.oninput = () => preview.replaceChildren();
    let editing = null;
    const sync = () => {
      fields.tag.closest("label").hidden = fields.action.value !== "tag";
      fields.tag.required = fields.action.value === "tag";
      fields.word.required = fields.action.value === "highlight" && !fields.second.value.trim();
    };
    const reset = () => {
      preview.replaceChildren();
      form.reset();
      editing = null;
      sync();
    };
    fields.second.oninput = sync;
    fields.action.onchange = sync;
    fields.cancel.onclick = reset;
    function commit(original, replacement) {
      flush();
      const rules = [...loadSettings().rules];
      const index = rules.findIndex(rule => JSON.stringify(rule) === JSON.stringify(original));
      if (original && index < 0) {
        status.textContent = ui("规则已变化，请重试", "Rules changed. Try again.");
        render();
        return;
      }
      if (original) rules.splice(index, 1);
      if (replacement) rules.splice(original ? index : rules.length, 0, replacement);
      const changed = replacement && (!original || ruleKey(original) !== ruleKey(replacement));
      const conflict = changed && rules.some(rule => rule !== replacement && ruleKey(rule) === ruleKey(replacement));
      if (!validPreference("rules", rules) || conflict) {
        status.textContent = ui("请检查规则内容、重复项及 80 条上限", "Check rule fields, duplicates and the 80-rule limit.");
        return;
      }
      saveSettings({ rules });
      status.textContent = ui("已保存", "Saved");
      reset();
      render();
    }
    function draft() {
      const action = fields.action.value;
      return { author: fields.author.value.trim().replace(/^@/, "").toLowerCase(), word: fields.word.value.trim(),
        second: fields.second.value.trim(), mode: fields.mode.value, language: fields.language.value, exclude: fields.exclude.value.trim(),
        zone: fields.zone.value, action, label: action === "tag" ? fields.tag.value.trim() : "", enabled: true };
    }
    form.onsubmit = event => {
      event.preventDefault();
      if (event.isTrusted) commit(editing, { ...draft(), enabled: editing?.enabled ?? true });
    };
    fields.preview.onclick = () => {
      const rule = draft();
      if (!form.reportValidity()) return;
      if (!validRule(rule)) {
        preview.textContent = ui("请填写有效的作者、关键词或语言", "Enter a valid author, keyword or language.");
        return;
      }
      const zone = pageZone();
      const hits = new Map();
      for (const article of document.querySelectorAll('article[data-testid="tweet"]')) {
        if (!isRootTweet(article)) continue;
        const tweet = timelinePost(article);
        const location = postZone(zone, tweet);
        const source = ownedElement(article, "[data-xink-full]") || mainTweetText(article);
        if (matchesRule(rule, tweet, location, compactText(source?.textContent), postLanguage(article, tweet))) {
          // A supplied fold returns before the stateful duplicate check.
          if (rule.action === "fold" && postFilter(article, tweet, location, rule)?.reason !== "rule") continue;
          if (rule.action !== "fold" && article.hasAttribute("data-x2img-folded")) continue;
          hits.set(postKey(tweet), `@${tweet.handle} · ${tweet.text.slice(0, 90)}`);
        }
      }
      preview.textContent = ui(`当前已加载贴文命中 ${hits.size} 条`, `Matches in loaded posts: ${hits.size}`);
      for (const excerpt of hits.values()) {
        const line = document.createElement("div");
        line.textContent = excerpt;
        preview.append(line);
      }
    };
    function render() {
      list.replaceChildren();
      for (const rule of settings.rules) {
        const row = document.createElement("div");
        const title = document.createElement("div");
        const option = field => [...fields[field].options].find(item => item.value === (rule[field] || "all")).text;
        title.textContent = [!rule.enabled && ui("已停用", "Disabled"), option("mode"), rule.author && `@${rule.author}`, rule.word, rule.second,
          rule.language && option("language"), rule.exclude && ui(`排除 ${rule.exclude}`, `Except ${rule.exclude}`),
          option("zone"), option("action"), rule.label].filter(Boolean).join(" · ");
        const counts = document.createElement("small");
        counts.dataset.ruleStats = ruleFingerprint(rule);
        counts.dataset.action = rule.action;
        showRuleStats(counts);
        title.append(counts);
        row.append(title);
        function action(label, onClick) {
          const button = document.createElement("button");
          button.className = "link";
          button.textContent = label;
          button.onclick = onClick;
          row.append(button);
        }
        action(ui("编辑", "Edit"), () => {
          editing = rule;
          preview.replaceChildren();
          for (const name of ["author", "word", "action", "zone", "second", "language", "exclude"]) fields[name].value = rule[name] || "";
          fields.mode.value = rule.mode || "all";
          fields.tag.value = rule.label;
          sync();
          fields.author.focus();
        });
        action(rule.enabled ? ui("停用", "Disable") : ui("启用", "Enable"), () => commit(rule, { ...rule, enabled: !rule.enabled }));
        action(ui("移除", "Remove"), () => commit(rule, null));
        list.append(row);
      }
    }
    reset();
    render();
  }

  function postFilter(article, tweet, zone, fold) {
    if (foldedPosts.has(postKey(tweet))) return { reason: "manual" };
    if (!settings.filterZones[zone] || settings.exceptions.includes(tweet.id)) return null;
    const match = scoreAdult(article, tweet);
    if (match.hide) return match;
    if (settings.hideAds && isAdArticle(article)) return { reason: "ad" };
    if (match.reason === "whitelist") return null;
    if (fold) return { reason: "rule", rule: fold, value: [fold.author && `@${fold.author}`, fold.word, fold.second, fold.language]
      .filter(Boolean).join(fold.mode === "any" ? " / " : " · ") };
    if (settings.languageMode !== "off" && settings.filterLanguages.length) {
      const code = postLanguage(article, tweet);
      if (code && settings.filterLanguages.includes(code) === (settings.languageMode === "hide")) return { reason: "language", value: code };
    }
    if (settings.hideWeakReplies && zone === "replies" && weakReply(article, tweet)) return { reason: "weak" };
    if (settings.hideDuplicates && isDuplicate(tweet)) return { reason: "duplicate" };
    return match.reason !== "following" && document.body?.hasAttribute("data-xink-smart-filter") ? { reason: "review" } : null;
  }

  function removeFilter(key, value) {
    closeSettingsPanel();
    const current = loadSettings();
    saveSettings({ [key]: current[key].filter((entry) => entry !== value) });
  }

  function renderPostFilter(article, tweet, zone, folds = []) {
    let match = postFilter(article, tweet, zone, folds[0]);
    const source = tweet.id ? tweet.source : ownedElement(article, '[data-testid="tweetText"]');
    if (match?.reason === "review") {
      match = null;
      // Model review can be enabled independently of the local spam filter.
      if (source && tweet.id && tweet.text && !tweet.truncated &&
          !(settings.skipFollowing && fiberFollowing(article, tweet.handle))) {
        if (source.dataset.x2imgReview !== tweet.id) source.dataset.x2imgReview = tweet.id;
        if (source.dataset.x2imgVerdict === tweet.id) match = { reason: "ai" };
      } else source?.removeAttribute("data-x2img-review");
    } else source?.removeAttribute("data-x2img-review");
    let bar = article.querySelector(":scope > [data-x2img-filter-bar]");
    const key = postKey(tweet);
    if (!match) {
      bar?.remove();
      article.removeAttribute("data-x2img-folded");
      revealedPosts.delete(key);
      return;
    }
    const { reason, value } = match;
    queueStat(tweet.id, reason);
    if (match.rule) folds.forEach(rule => countRule(tweet.id, rule));
    const label = ui({
      rule: `时间线规则 · ${value}`, manual: "已手动折叠", account: `已屏蔽 @${value}`, custom: `屏蔽词「${value}」`,
      adult: "疑似成人推广或引流", ad: "推广贴文",
      temporary: reason === "temporary" ? `临时屏蔽 ${value.list === "blockedHandles" ? "@" : ""}${value.value}` : "",
      language: `贴文语言 · ${value}`, weak: "疑似低质量回复",
      duplicate: "重复内容", ai: "AI 判定疑似推广或低质内容",
    }, {
      rule: `Timeline rule · ${value}`, manual: "Hidden on this page", account: `Muted @${value}`, custom: `Muted word “${value}”`,
      adult: "Possible adult spam", ad: "Promoted post",
      temporary: reason === "temporary" ? `Muted temporarily · ${value.list === "blockedHandles" ? "@" : ""}${value.value}` : "",
      language: `Language · ${value}`, weak: "Possible low-quality reply",
      duplicate: "Duplicate post", ai: "Flagged by AI as spam or low-quality content",
    })[reason];
    const expanded = revealedPosts.get(key) === label;
    article.toggleAttribute("data-x2img-folded", !expanded);
    const ruleId = match.rule ? folds.map(ruleFingerprint).join(".") : "";
    if (tweet.id && bar?.dataset.reason === label && bar.dataset.post === tweet.id && bar.dataset.ruleId === ruleId) {
      const toggle = bar.lastElementChild;
      if (toggle.getAttribute("aria-expanded") !== String(expanded)) {
        toggle.textContent = expanded ? ui("收起", "Collapse") : ui("展开", "Show");
        toggle.setAttribute("aria-expanded", String(expanded));
      }
      return;
    }
    bar?.remove();
    bar = document.createElement("div");
    bar.dataset.x2imgFilterBar = "1";
    bar.dataset.reason = label;
    bar.dataset.ruleId = ruleId;
    bar.dataset.post = tweet.id;
    bar.toggleAttribute("data-light", document.documentElement.dataset.xinkPage === "light");
    const description = document.createElement("span");
    description.textContent = description.title = label;
    bar.append(description);
    function action(text, run) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = text;
      button.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (event.isTrusted && postKey(parseTweet(article)) === key) run();
      };
      bar.append(button);
      return button;
    }
    if (reason === "manual") action(ui("撤销", "Undo"), () => {
      foldedPosts.delete(key);
      refreshMatchingPosts(article, tweet.id);
    });
    if (reason === "account") action(ui("取消屏蔽", "Unmute"), () => removeFilter("blockedHandles", value));
    if (reason === "custom") action(ui("移除屏蔽词", "Unmute"), () => removeFilter("customWords", value));
    if (reason === "temporary") action(ui("解除", "Unmute"), () => removeTemporary(value));
    if (tweet.id && reason !== "manual") action(ui("误判", "Allow"), () => {
      queueStat(tweet.id, `feedback:${reason}`);
      if (match.rule) folds.forEach(rule => countRule(tweet.id, rule, true));
      saveSettings({ exceptions: [...settings.exceptions, tweet.id] });
      toast(ui("已放行这条贴文", "Post allowed"));
    });
    const toggle = action(expanded ? ui("收起", "Collapse") : ui("展开", "Show"), () => {
      if (revealedPosts.get(key) === label) revealedPosts.delete(key);
      else revealedPosts.set(key, label);
      refreshMatchingPosts(article, tweet.id);
    });
    toggle.setAttribute("aria-expanded", String(expanded));
    article.prepend(bar);
  }

  let activeFilterMenu = null;

  function openFilterMenu(article, button) {
    const same = activeFilterMenu?.button === button;
    activeFilterMenu?.close();
    if (same) return;
    closeSettingsPanel();
    const tweet = parseTweet(article);
    const key = postKey(tweet);
    const handle = tweet.handle.toLowerCase();
    const zone = postZone(pageZone(), tweet);
    const menu = document.createElement("div");
    menu.id = "x2img-filter-menu";
    menu.lang = ui("zh-CN", "en");
    menu.dataset.theme = panelTheme();
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", ui("复制与导出、快捷过滤", "Copy, export and filter"));
    const controller = new AbortController();
    const options = { capture: true, signal: controller.signal };
    function close() {
      controller.abort();
      menu.remove();
      button.setAttribute("aria-expanded", "false");
      activeFilterMenu = null;
    }
    function run(action) {
      if (!menu.isConnected) return;
      close();
      if (!button.isConnected || postKey(parseTweet(article)) !== key) return;
      button.focus({ preventScroll: true });
      action();
    }
    function item(icon, text, action) {
      const entry = document.createElement("button");
      entry.type = "button";
      entry.innerHTML = panelIcon(icon);
      entry.append(text);
      entry.onclick = event => { if (event.isTrusted) run(action); };
      menu.append(entry);
      return entry;
    }
    const context = { tweetId: tweet.id, theme: menu.dataset.theme, lang: settings.uiLanguage };
    if (tweet.id) {
      const entry = item("copy", ui("复制与导出", "Copy and export"), () => {});
      Object.assign(entry.dataset, context, { xinkExport: "" });
    }
    if (tweet.id && handle) {
      const entry = item("translate", ui(`@${handle} 的翻译偏好`, `Translation for @${handle}`), () => {});
      Object.assign(entry.dataset, context, { xinkAuthorPrefs: handle });
    }
    if (tweet.id && (tweet.photos.length || article.querySelector("[data-xink-thread]"))) {
      const analyze = item("ai", ui("AI 分析", "AI analysis"), () => {});
      Object.assign(analyze.dataset, context, { xinkAnalyze: "" });
    }
    if (settings.mediaDownload || mediaQueue.length) item("media", ui("媒体管理", "Media"), () => openMedia(article));
    const rule = item("filter", ui("时间线规则", "Timeline rules"), () => {
      openSettingsPanel("filter");
      const form = document.querySelector("#x2img-panel [data-rule-form]");
      if (!form) return;
      form.elements.author.value = handle;
      form.elements.action.value = handle ? "tag" : "highlight";
      form.elements.action.onchange();
      form.previousElementSibling.previousElementSibling.scrollIntoView({ block: "start" });
      (handle ? form.elements.tag : form.elements.word).focus({ preventScroll: true });
    });
    if (rule.previousElementSibling) rule.dataset.groupStart = "";
    const duration = document.createElement("label");
    duration.innerHTML = `${ui("屏蔽时长", "Mute for")}<select>
      <option value="0">${ui("永久", "Forever")}</option><option value="1">${ui("1 小时", "1 hour")}</option>
      <option value="24">${ui("24 小时", "24 hours")}</option><option value="168">${ui("7 天", "7 days")}</option></select>`;
    function addRule(list, value) {
      const current = loadSettings();
      if (current[list].some((entry) => compactText(entry) === compactText(value))) return toast(ui("已在过滤列表中", "Already on this list"));
      const choice = duration.querySelector("select").selectedOptions[0];
      const hours = list === "whitelist" ? 0 : Number(choice.value);
      const temporary = current.temporary.filter((entry) => entry.list !== list || entry.value !== value);
      if (hours) {
        if (temporary.length >= 80) return toast(ui("临时屏蔽已满", "Temporary mute list is full"), "err");
        temporary.push({ list, value, until: Date.now() + hours * 3600000 });
        saveSettings({ temporary });
        return toast(ui(`已屏蔽 ${choice.text}`, `Muted for ${choice.text}`));
      }
      if (current[list].length >= 80) return toast(ui("列表已满，请先在设置中删除部分规则", "List full. Remove some rules in settings."), "err");
      saveSettings({ temporary, [list]: [...current[list], value] });
      toast(list === "customWords" ? ui("已添加屏蔽词", "Word muted") : ui("已更新账号过滤", "Account filter updated"));
    }
    item("fold", ui("仅折叠这条贴文", "Hide this post"), () => {
      foldedPosts.add(key);
      revealedPosts.delete(key);
      refreshMatchingPosts(article, tweet.id);
    });
    if (!settings.filterZones[zone]) {
      item("check", ui(`开启「${FILTER_ZONES[zone]}」过滤`, `Enable filters in ${ENGLISH_ZONES[zone]}`), () => saveSettings({ filterZones: { ...settings.filterZones, [zone]: true } }));
    } else {
      menu.append(duration);
      if (/^\w{1,15}$/.test(handle)) {
        if (isWhitelistedHandle(handle)) {
          item("undo", ui(`将 @${handle} 移出白名单`, `Stop allowing @${handle}`), () => removeFilter("whitelist", handle));
        } else if (settings.blockedHandles.includes(handle)) {
          item("undo", ui(`取消屏蔽 @${handle}`, `Unmute @${handle}`), () => removeFilter("blockedHandles", handle));
        } else {
          item("mute", ui(`本地屏蔽 @${handle}`, `Mute @${handle} locally`), () => addRule("blockedHandles", handle));
          item("check", ui(`将 @${handle} 加入白名单`, `Always allow @${handle}`), () => addRule("whitelist", handle));
        }
      }
      const form = document.createElement("form");
      form.innerHTML = `<input type="text" aria-label="${ui("屏蔽词", "Muted word")}" placeholder="${ui("输入屏蔽词", "Word to mute")}" required autocomplete="off"><button type="submit">${ui("屏蔽", "Mute")}</button>`;
      const input = form.querySelector("input");
      const selection = window.getSelection();
      const body = mainTweetText(article);
      if (selection && body?.contains(selection.anchorNode) && body.contains(selection.focusNode)) {
        input.value = selection.toString().trim().replace(/\s+/g, " ");
      }
      form.onsubmit = (event) => {
        event.preventDefault();
        if (!event.isTrusted) return;
        const word = input.value.trim().replace(/^@/, "").trim();
        if (!word || word.includes(",")) return toast(ui("请输入一个屏蔽词，避免使用英文逗号", "Enter one word or phrase without commas."), "err");
        run(() => addRule("customWords", word));
      };
      menu.append(form);
    }
    item("general", ui("过滤设置", "Filter settings"), () => openSettingsPanel("filter")).dataset.groupStart = "";
    document.documentElement.append(menu);
    const rect = button.getBoundingClientRect();
    const above = rect.top > innerHeight - rect.bottom && rect.bottom + menu.offsetHeight + 12 > innerHeight;
    menu.style.maxHeight = `${Math.max(80, (above ? rect.top : innerHeight - rect.bottom) - 12)}px`;
    menu.style.top = `${above ? rect.top - menu.offsetHeight - 4 : rect.bottom + 4}px`;
    menu.style.left = `${Math.max(8, Math.min(rect.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 8))}px`;
    button.setAttribute("aria-expanded", "true");
    activeFilterMenu = { button, close, key, article };
    const outside = (event) => {
      if (!menu.contains(event.target) && !button.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", outside, options);
    document.addEventListener("focusin", outside, options);
    document.addEventListener("scroll", outside, options);
    window.addEventListener("resize", close, options);
    document.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.target.matches?.("button") && menu.contains(event.target) && ["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        const buttons = [...menu.querySelectorAll("button")];
        const next = buttons.indexOf(event.target) + (event.key === "ArrowUp" ? -1 : 1);
        const index = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (next + buttons.length) % buttons.length;
        buttons[index].focus();
        return;
      }
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close();
      button.focus({ preventScroll: true });
    }, options);
    menu.querySelector("button").focus({ preventScroll: true });
  }

  function mountQuickFilter(article, tools) {
    const caret = ownedElement(article, '[data-testid="caret"]');
    const control = caret?.closest('button, [role="button"]') || caret;
    const anchor = control && control !== article && article.contains(control) ? wrappingCell(control) : null;
    let button = ownedElement(article, '[data-x2img-filter]');
    if (!anchor && !tools) {
      button?.remove();
      return;
    }
    if (!button || toolOwners.get(button) !== article) {
      button?.remove();
      const hint = ui("复制与导出、快捷过滤", "Copy, export and filter");
      button = createTool(article, "x2imgFilter", undefined, hint, ICONS.filter);
    }
    if (anchor) {
      if (button.nextElementSibling !== anchor) anchor.before(button);
    } else if (button.parentNode !== tools) tools.append(button);
  }

  function collectFiberMediaRaw(article, wantId) {
    const found = { photos: [], videos: [], gifs: [] };
    const taken = new WeakSet();
    wantId = String(wantId || "");

    function fiberOf(node) {
      if (!node) return null;
      let names = [];
      try {
        names = Object.getOwnPropertyNames(node);
      } catch {
        names = [];
      }
      for (const key of names) {
        if (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$")) {
          try {
            return node[key];
          } catch {
            /* xray */
          }
        }
      }
      try {
        for (const key in node) {
          if (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$")) return node[key];
        }
      } catch {
        /* xray */
      }
      return null;
    }

    function isNode(value) {
      return Boolean(value && (value.nodeType === 1 || value.nodeType === 3 || value.nodeType === 9 || value.nodeType === 11));
    }

    function tweetIdFromHref(href) {
      const match = String(href || "").match(/status\/(\d+)/);
      return match ? match[1] : "";
    }

    function tweetIdOf(value) {
      if (!value || typeof value !== "object") return "";
      return String(value.rest_id || value.restId || value.legacy?.id_str || value.legacy?.idStr || "");
    }

    function variantsOf(item) {
      return item?.video_info?.variants || item?.videoInfo?.variants || [];
    }

    function takeItem(item, allowUnbound) {
      if (!item || typeof item !== "object" || isNode(item) || taken.has(item)) return;
      const bound = tweetIdFromHref(item.expanded_url || item.expandedUrl || item.url || "");
      if (wantId && bound && bound !== wantId) return;
      if (wantId && !bound && !allowUnbound) return;
      taken.add(item);
      const type = String(item.type || item.media_type || "");
      const mp4s = variantsOf(item)
        .filter((row) => /mp4/i.test(row.content_type || row.contentType || "") && row.url)
        .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0));
      const modest = mp4s.filter((row) => (row.bitrate || 0) > 0 && row.bitrate <= 2176000);
      const picked = (modest[0] || mp4s[mp4s.length - 1] || {}).url;
      if (picked) {
        if (type === "animated_gif") found.gifs.push(picked);
        else found.videos.push(picked);
        return;
      }
      if (type === "video" || type === "animated_gif") return;
      const photo = item.media_url_https || item.mediaUrlHttps || item.media_url;
      if (photo) found.photos.push(photo);
    }

    function unwrap(value, depth) {
      if (!value || typeof value !== "object" || isNode(value) || depth > 6) return null;
      if (value.legacy?.extended_entities?.media || value.legacy?.extendedEntities?.media || value.legacy?.entities?.media) {
        return value;
      }
      return (
        unwrap(value.result, depth + 1) ||
        unwrap(value.tweet, depth + 1) ||
        unwrap(value.tweetResult, depth + 1) ||
        unwrap(value.tweet_results, depth + 1) ||
        unwrap(value.tweetResults, depth + 1)
      );
    }

    function take(value, allowUnbound) {
      if (variantsOf(value).length || /^(video|animated_gif|photo)$/i.test(String(value.type || value.media_type || ""))) {
        takeItem(value, allowUnbound);
      }
      const tweet = unwrap(value, 0);
      if (!tweet) return;
      const id = tweetIdOf(tweet);
      if (wantId && id && id !== wantId) return;
      const media =
        tweet.legacy?.extended_entities?.media ||
        tweet.legacy?.extendedEntities?.media ||
        tweet.legacy?.entities?.media ||
        [];
      for (const item of media) takeItem(item, true);
    }

    function search(root, allowUnbound) {
      const seen = new Set();
      const queue = [[root, 0]];
      const limit = 240;
      for (let cursor = 0; cursor < queue.length; cursor++) {
        const [value, depth] = queue[cursor];
        if (!value || typeof value !== "object" || isNode(value) || seen.has(value)) continue;
        seen.add(value);
        take(value, allowUnbound);
        if (depth >= 8 || queue.length >= limit) continue;
        let kids = [];
        try {
          kids = Array.isArray(value) ? value.slice(0, Math.min(24, limit - queue.length))
            : Object.values(value).slice(0, Math.min(40, limit - queue.length));
        } catch {
          kids = [];
        }
        for (const kid of kids) queue.push([kid, depth + 1]);
      }
    }

    // Media players and their article often share most of the ancestor chain.
    // Revisit a root only when the closer walk may also accept unbound media.
    const scanned = new WeakMap();
    function walkNode(node, hops) {
      let fiber = fiberOf(node);
      for (let hop = 0; hop < hops && fiber; hop += 1) {
        const props = fiber.memoizedProps || fiber.pendingProps;
        const allowUnbound = hop < 8;
        if (props && typeof props === "object" && (!scanned.has(props) || (allowUnbound && !scanned.get(props)))) {
          scanned.set(props, allowUnbound);
          search(props, allowUnbound);
        }
        fiber = fiber.return;
      }
    }

    walkNode(article, 50);
    try {
      const players = article.querySelectorAll(
        '[data-testid="videoPlayer"], [data-testid="videoComponent"], [data-testid="tweetPhoto"], video'
      );
      for (const player of players) walkNode(player, 24);
    } catch {
      /* sandbox */
    }
    return found;
  }

  function collectFiberMedia(article, wantId) {
    const merged = { photos: [], videos: [], gifs: [] };
    const runners = readersFor(collectFiberMediaRaw);
    const nodes = unique([article, article?.wrappedJSObject]);
    for (const node of nodes) {
      for (const run of runners) {
        try {
          const got = run(node, wantId || "");
          if (!got) continue;
          merged.photos.push(...(got.photos || []));
          merged.videos.push(...(got.videos || []));
          merged.gifs.push(...(got.gifs || []));
        } catch {
          /* fiber shape drifted */
        }
      }
    }
    return {
      photos: unique(merged.photos),
      videos: unique(merged.videos),
      gifs: unique(merged.gifs),
    };
  }

  function collectDownloadMedia(article, tweet = parseTweet(article)) {
    const fiber = collectFiberMedia(article, tweet.id);
    const photos = unique(
      [...(tweet.photos || []), ...fiber.photos].map((url) => upgradePbsUrl(url)).filter((url) => isAllowedImageUrl(url))
    );
    const domMedia = [];
    for (const el of article.querySelectorAll("video, source")) {
      if (!ownedByArticle(el, article)) continue;
      domMedia.push(el.currentSrc || "", el.src || "", el.getAttribute("src") || "");
    }
    for (const el of article.querySelectorAll("[href], [poster]")) {
      if (!ownedByArticle(el, article)) continue;
      domMedia.push(el.getAttribute("href") || "", el.getAttribute("poster") || "");
    }
    const videos = unique(
      [
        ...fiber.videos,
        ...domMedia.filter((src) => /video\.twimg\.com\/[^\s"'<>]+?\.mp4(?:$|[?#])/i.test(src)),
      ].filter((url) => isAllowedImageUrl(url))
    );
    const gifs = unique(
      [
        ...fiber.gifs,
        ...[...article.querySelectorAll("video[poster], img[src*='tweet_video_thumb']")].flatMap((el) => {
          if (!ownedByArticle(el, article)) return [];
          const match = String(el.getAttribute("poster") || el.getAttribute("src") || "").match(/tweet_video_thumb\/([A-Za-z0-9_-]+)/);
          return match ? [`https://video.twimg.com/tweet_video/${match[1]}.mp4`] : [];
        }),
        ...domMedia.filter((src) => /video\.twimg\.com\/tweet_video\//i.test(src)),
      ].filter((url) => isAllowedImageUrl(url))
    );
    const items = new Map();
    for (const url of photos) {
      const source = new URL(url, location.href);
      const pbs = source.hostname === "pbs.twimg.com" && source.pathname.startsWith("/media/");
      const key = pbs ? source.pathname.replace(/\.(?:jpe?g|png|webp|gif)$/i, "") : url;
      if (items.has(key)) continue;
      const format = source.searchParams.get("format") || source.pathname.split(".").pop();
      const ext = /^(png|webp|gif)$/i.test(format) ? format.toLowerCase() : "jpg";
      if (pbs) source.searchParams.set("name", "orig");
      items.set(key, { url: source.href, fallback: url, kind: "photo", ext });
    }
    for (const url of [...gifs, ...videos]) {
      const key = new URL(url).pathname;
      if (!items.has(key)) items.set(key, { url, kind: gifs.includes(url) ? "gif" : "video", ext: "mp4" });
    }
    return { tweet, items: [...items.values()] };
  }

  function expandFileName(template, tweet, index, total) {
    const fields = {
      handle: tweet.handle || "x", id: tweet.id || "card", name: tweet.name || "user",
      date: (tweet.createdAt || "").slice(0, 10) || "date", n: String(index + 1),
    };
    // Treat display names as literal text, including $ and other placeholders.
    const pattern = String(template || DEFAULT_SETTINGS.fileName);
    const name = pattern.replace(/\{(handle|id|name|date|n)\}/gi, (_, key) => fields[key.toLowerCase()])
      .replace(/[\p{Cc}\p{Bidi_Control}]/gu, "").replace(/[\\/:*?"<>|]+/g, "_")
      .replace(/\s+/g, " ").trim().replace(/^\.+|\.+$/g, "") || "media";
    // Leave room for ZIP numbering and the file extension, even with CJK names.
    const length = name.length > 72 ? new TextEncoder().encodeInto(name, new Uint8Array(216)).read : name.length;
    const number = total > 1 && (length < name.length || !/\{n\}/i.test(pattern));
    return name.slice(0, length).trimEnd() + (number ? `_${index + 1}` : "");
  }

  const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
    return value;
  });

  function crc32Of(bytes, previous = 0) {
    let crc = previous ^ 0xffffffff;
    for (let i = 0; i < bytes.length; i += 1) {
      crc = (crc >>> 8) ^ crcTable[(crc ^ bytes[i]) & 255];
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  // Keep the original Blob for the archive. Reading small slices lets the
  // browser paint progress and process cancellation between checksum passes.
  async function zipEntry(name, blob, signal) {
    const chunkSize = 1024 * 1024;
    let crc = 0;
    for (let start = 0; start < blob.size; start += chunkSize) {
      signal?.throwIfAborted();
      const chunk = await blob.slice(start, start + chunkSize).arrayBuffer();
      signal?.throwIfAborted();
      crc = crc32Of(new Uint8Array(chunk), crc);
    }
    return { name, data: blob, crc };
  }

  function u16(value) {
    return Uint8Array.of(value & 255, (value >>> 8) & 255);
  }

  function u32(value) {
    return Uint8Array.of(value & 255, (value >>> 8) & 255, (value >>> 16) & 255, (value >>> 24) & 255);
  }

  function zipStore(files) {
    const chunks = [];
    const centrals = [];
    let offset = 0;
    for (const file of files) {
      const nameBytes = new TextEncoder().encode(file.name);
      const data = file.data;
      const size = data.size ?? data.length;
      const crc = file.crc ?? crc32Of(data);
      const local = new Uint8Array([
        ...Uint8Array.of(0x50, 0x4b, 0x03, 0x04),
        ...u16(20),
        ...u16(0x0800),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(crc),
        ...u32(size),
        ...u32(size),
        ...u16(nameBytes.length),
        ...u16(0),
      ]);
      chunks.push(local, nameBytes, data);
      const central = new Uint8Array([
        ...Uint8Array.of(0x50, 0x4b, 0x01, 0x02),
        ...u16(20),
        ...u16(20),
        ...u16(0x0800),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(crc),
        ...u32(size),
        ...u32(size),
        ...u16(nameBytes.length),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u16(0),
        ...u32(0),
        ...u32(offset),
      ]);
      centrals.push(central, nameBytes);
      offset += local.length + nameBytes.length + size;
    }
    const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array([
      ...Uint8Array.of(0x50, 0x4b, 0x05, 0x06),
      ...u16(0),
      ...u16(0),
      ...u16(files.length),
      ...u16(files.length),
      ...u32(centralSize),
      ...u32(offset),
      ...u16(0),
    ]);
    return new Blob([...chunks, ...centrals, end], { type: "application/zip" });
  }

  async function mediaFile(item, signal) {
    let blob;
    let fallback = false;
    try { blob = await fetchMediaBlob(item.url, signal); }
    catch (error) {
      signal?.throwIfAborted();
      if (["too-large", "blocked-redirect", "blocked-url"].includes(error.message) || !item.fallback || item.fallback === item.url) throw error;
      blob = await fetchMediaBlob(item.fallback, signal);
      fallback = true;
    }
    if (!blob.size) throw new Error("媒体为空");
    const mime = blob.type.split(";")[0].toLowerCase();
    const ext = mime.match(/^image\/(jpeg|png|gif|webp|avif)$/)?.[1] || item.ext;
    return { blob, name: `${item.base}.${ext === "jpeg" ? "jpg" : ext}`, fallback };
  }

  async function downloadTweetMedia(article, wrap) {
    const { tweet, items } = collectDownloadMedia(article);
    if (!items.length) {
      wrap.remove();
      throw new Error(ui("请先展开媒体或打开贴文详情后重试", "Expand the media or open the post and try again."));
    }
    const files = [];
    const zipMulti = settings.zipMulti && items.length > 1;
    let totalBytes = 0;
    let downgraded = false;
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i];
      const base = expandFileName(settings.fileName, tweet, i, items.length);
      const { blob, name, fallback } = await mediaFile({ ...item, base }).catch(error => {
        if (error.message === "too-large") throw new Error(ui("单个媒体超过 80 MiB 上限", "File exceeds 80 MiB"));
        throw new Error(ui("下载失败，请检查网络或权限", "Download failed. Check connection or access."));
      });
      totalBytes += blob.size;
      if (zipMulti && totalBytes > MEDIA_FETCH_MAX) throw new Error(ui("ZIP 超过 80 MiB，请在媒体管理中分批下载", "Over 80 MiB. Split the selection in Media."));
      downgraded ||= fallback;
      files.push(zipMulti ? await zipEntry(name, blob) : { name, blob });
    }
    const note = downgraded ? ui("，部分图片使用大图代替原图", " · Some images use the large size") : "";
    if (zipMulti) {
      const zip = zipStore(files);
      downloadBlob(zip, `${expandFileName(settings.fileName, tweet, 0, 1)}.zip`);
      toast(ui(`已打包 ${files.length} 个文件`, `Packed ${files.length} files`) + note);
      return;
    }
    files.forEach((file) => downloadBlob(file.blob, file.name));
    toast(ui(`已交给浏览器 ${files.length} 个文件`, `Handed to browser · ${files.length}`) + note);
  }

  // Retain URLs and names only. Blobs live for one active job, never in history.
  const mediaQueue = [];
  let mediaPanel, mediaRunning = false;

  function updateQueue() {
    mediaPanel?.render();
    const active = mediaQueue.filter(job => job.state === "waiting" || job.state === "running");
    let indicator = document.getElementById("xink-queue-progress");
    if (!active.length || mediaPanel) return indicator?.remove();
    if (!indicator) {
      indicator = document.createElement("button");
      indicator.id = "xink-queue-progress";
      indicator.onclick = event => { if (event.isTrusted) openMedia(); };
      document.body.append(indicator);
    }
    const remaining = active.reduce((count, job) => count + job.items.length - job.done, 0);
    indicator.textContent = ui(`下载队列 · 剩余 ${remaining} 项`, `Downloads · ${remaining} remaining`);
  }

  async function runMediaQueue() {
    if (mediaRunning) return;
    mediaRunning = true;
    try {
      let job;
      while ((job = mediaQueue.find(item => item.state === "waiting"))) {
        job.state = "running";
        job.controller = new AbortController();
        const { signal } = job.controller;
        const files = [];
        let bytes = 0;
        updateQueue();
        try {
          for (const item of job.items) {
            const { blob, name } = await mediaFile(item, signal);
            signal.throwIfAborted();
            bytes += blob.size;
            if (bytes > MEDIA_FETCH_MAX) throw new Error("zip-limit");
            if (job.zip) files.push(await zipEntry(`${job.done + 1}_${name}`, blob, signal));
            else downloadBlob(blob, name);
            job.done++;
            updateQueue();
          }
          signal.throwIfAborted();
          if (job.zip) downloadBlob(zipStore(files), `Xink_${job.items[0].id}_${files.length}.zip`);
          job.state = "sent";
        } catch (error) {
          // An immediate retry may already have put this job back in the queue.
          if (signal.aborted) continue;
          job.state = "failed";
          job.error = error.message;
          if (!mediaPanel) toast(ui("媒体下载失败，请在媒体管理中重试", "Download failed. Retry in Media."), "err");
        } finally {
          delete job.controller;
          updateQueue();
        }
      }
    } finally { mediaRunning = false; }
  }

  function openMedia(firstArticle) {
    if (mediaPanel || !closeSettingsPanel()) return;
    const focus = firstArticle?.querySelector("[data-x2img-filter]");
    const host = document.createElement("dialog");
    host.id = "xink-media";
    host.lang = ui("zh-CN", "en");
    host.setAttribute("aria-label", ui("媒体管理", "Media"));
    const content = document.createElement("div");
    content.dataset.theme = panelTheme();
    host.append(content);
    const root = content.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
      *{box-sizing:border-box}
      main{width:min(620px,100vw);max-height:92dvh;overflow:auto;overscroll-behavior:contain;padding:0 20px 20px;scroll-padding-top:64px}
      header,.row{display:flex;align-items:center;flex-wrap:wrap;gap:10px}
      header{position:sticky;top:0;background:var(--paper);padding:8px 0;z-index:1;border-bottom:1px solid var(--line);margin-bottom:12px}
      h2,h3{margin:0;font-size:20px}h3{font-size:17px}
      button{cursor:pointer;border:1px solid var(--edge);background:transparent;color:inherit;font:inherit;font-weight:650;min-height:44px;padding:0 14px;border-radius:999px}
      button:enabled:hover{background:var(--hover)}button:disabled{opacity:.5;cursor:default}
      button.link{color:var(--blue);border:0;padding:0 8px;margin-left:auto}
      button.primary{background:var(--ink);color:var(--paper);border-color:transparent}
      button.primary:enabled:hover{background:var(--ink);opacity:.86}
      header button:first-child{display:grid;place-items:center;border:0;width:44px;padding:0;margin-left:-10px}
      header svg{width:20px;height:20px}
      :focus-visible{outline:2px solid var(--blue);outline-offset:2px}
      p,small{font-size:14px;color:var(--muted);margin:6px 0 12px}small,.job span{display:block;overflow-wrap:anywhere}.job span{flex:1;min-width:110px}label{display:flex;align-items:center;gap:6px;min-height:44px;cursor:pointer;overflow-wrap:anywhere}input{width:18px;height:18px;accent-color:#1d9bf0;flex:none}.group,.job{border-top:1px solid var(--line);padding:8px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(124px,1fr));gap:8px}.grid label{flex-wrap:wrap;border:1px solid var(--line);border-radius:14px;overflow:hidden;padding:0 4px 5px}.grid label:has(:checked){border-color:#1d9bf0;background:#1d9bf012}img{width:100%;height:104px;object-fit:contain;border-radius:12px}.queue{margin-top:12px}output{color:var(--blue)}
      @media(max-width:520px){main{max-height:100dvh;height:100dvh;padding:0 14px 24px}h2{font-size:18px}.row{gap:8px}.row button{font-size:14px}}
    </style><main><header><button aria-label="${ui("关闭", "Close")}">${panelIcon("close")}</button><h2>${ui("媒体管理", "Media")}</h2><button class="link">${ui("刷新列表", "Refresh")}</button></header>
    <p>${ui("仅列出当前渲染且未折叠的贴文。队列最多 50 项，关闭面板或站内跳转仍会继续，刷新页面后清空。", "Rendered, expanded posts only. Up to 50 items per tab. Continues when closed, resets on reload.")}</p>
    <div data-list></div><label><input type="checkbox" data-all>${ui("全选本页", "Select all")}</label>
    <p>${ui("逐项下载可能需要允许多个文件或多次选择保存位置。建议使用 ZIP。每个文件及每个压缩包上限 80 MiB，请在浏览器下载记录中核对。", "Individual downloads may be blocked or prompt repeatedly. Prefer ZIP. Limit 80 MiB per file or archive. Verify in browser downloads.")}</p>
    <div class="row"><button class="primary">${ui("下载选中项 ZIP", "Download ZIP")}</button><button data-single>${ui("逐项下载", "Download individually")}</button><output role="status"></output></div>
    <div class="row queue"><h3>${ui("下载队列", "Queue")}</h3><button class="link" data-clear>${ui("清除已交付", "Clear handed off")}</button></div><div data-jobs aria-live="polite"></div></main>`;
    const list = root.querySelector("[data-list]");
    const jobs = root.querySelector("[data-jobs]");
    const all = root.querySelector("[data-all]");
    const output = root.querySelector("output");
    const zip = root.querySelector(".primary");
    const single = root.querySelector("[data-single]");
    const choices = new Map();
    const selected = () => [...choices].filter(([control]) => control.checked).map(([, item]) => item);
    function sync() {
      const count = selected().length;
      all.checked = count > 0 && count === choices.size;
      all.indeterminate = count > 0 && !all.checked;
      all.disabled = !choices.size;
      for (const group of list.children) {
        const controls = [...group.querySelectorAll(".grid input")];
        const top = group.querySelector("input");
        top.checked = controls.every(control => control.checked);
        top.indeterminate = !top.checked && controls.some(control => control.checked);
      }
      zip.disabled = single.disabled = !count;
      output.textContent = ui(`已选 ${count} 项`, `${count} selected`);
    }
    function check(parent, title, onChange, preview) {
      const label = document.createElement("label");
      const control = document.createElement("input");
      control.type = "checkbox";
      if (preview && isAllowedImageUrl(preview)) {
        const image = document.createElement("img");
        image.alt = "";
        image.onerror = () => image.remove();
        image.loading = "lazy";
        image.referrerPolicy = "no-referrer";
        image.src = preview;
        label.append(image);
      }
      label.append(control, title);
      parent.append(label);
      control.onchange = () => { onChange?.(control.checked); sync(); };
      return control;
    }
    all.onchange = () => {
      for (const control of choices.keys()) control.checked = all.checked;
      sync();
    };
    async function scan() {
      if (refresh.disabled) return;
      const previous = new Set(selected().map(item => item.key));
      list.replaceChildren();
      list.inert = true;
      list.setAttribute("aria-busy", "true");
      refresh.disabled = all.disabled = zip.disabled = single.disabled = true;
      output.textContent = ui("正在读取媒体…", "Finding media…");
      choices.clear();
      const seen = new Set();
      const rows = [...document.querySelectorAll('article[data-xink-post]:not([data-x2img-folded])')].filter(isRootTweet);
      if (rows.includes(firstArticle)) rows.unshift(rows.splice(rows.indexOf(firstArticle), 1)[0]);
      let skipped = 0;
      let deadline = performance.now() + 6;
      for (const article of rows) {
        if (performance.now() >= deadline) {
          await new Promise(requestAnimationFrame);
          if (!host.open) return;
          deadline = performance.now() + 6;
        }
        if (!article.isConnected || article.hasAttribute("data-x2img-folded")) continue;
        let media;
        try { media = collectDownloadMedia(article); }
        catch {
          // A partially recycled row should not block the rest of the list.
          skipped++;
          continue;
        }
        const { tweet, items } = media;
        if (!tweet.id || !items.length) continue;
        const group = document.createElement("div");
        group.className = "group";
        const grid = document.createElement("div");
        grid.className = "grid";
        check(group, `@${tweet.handle} · ${tweet.id}`, checked => {
          for (const control of grid.querySelectorAll("input")) control.checked = checked;
        });
        group.append(grid);
        const players = article.querySelectorAll("video[poster]");
        const singleVideo = items.filter(media => media.kind !== "photo").length === 1;
        items.forEach((item, index) => {
          const key = new URL(item.url, location.href).pathname;
          if (seen.has(key)) return;
          seen.add(key);
          const kind = { photo: ui("图片", "Photo"), gif: "GIF", video: ui("视频", "Video") }[item.kind];
          const video = [...players].find(node => node.currentSrc === item.url || node.src === item.url);
          const poster = video?.poster || (singleVideo ? tweet.videoPoster : "");
          const control = check(grid, `${kind} ${index + 1}`, null, item.fallback || poster);
          control.checked = previous.has(key);
          choices.set(control, { ...item, id: tweet.id, key, base: expandFileName(settings.fileName, tweet, index, items.length) });
        });
        if (grid.children.length) list.append(group);
      }
      if (!choices.size) list.textContent = ui("当前没有可下载的媒体", "No media on screen");
      if (skipped) {
        const message = document.createElement("small");
        message.textContent = ui(`有 ${skipped} 条贴文读取失败，可刷新列表重试。`, `Skipped ${skipped} posts. Refresh to retry.`);
        list.after(message);
        message.dataset.skipped = "";
      }
      list.inert = false;
      list.removeAttribute("aria-busy");
      refresh.disabled = false;
      sync();
    }
    function enqueue(event, archive) {
      if (!event.isTrusted) return;
      const queued = new Set(mediaQueue.flatMap(job => job.items.map(item => item.key)));
      const items = selected().filter(item => !queued.has(item.key));
      if (!items.length) return output.textContent = ui("已在队列，请重试或清除记录", "Already queued. Retry or clear first.");
      if (queued.size + items.length > 50) return output.textContent = ui("队列上限 50 项，请减少选择或清理记录", "Limit 50. Select fewer or clear jobs.");
      for (const batch of archive ? [items] : items.map(item => [item])) {
        mediaQueue.push({ items: batch, state: "waiting", done: 0, zip: archive });
      }
      for (const control of choices.keys()) control.checked = false;
      sync();
      updateQueue();
      runMediaQueue();
    }
    function render() {
      jobs.replaceChildren();
      for (const job of mediaQueue) {
        const row = document.createElement("div");
        row.className = "row job";
        const info = document.createElement("span");
        const first = job.items[0];
        info.textContent = job.zip ? `${first.base} · ZIP ${job.done}/${job.items.length}` : `${first.base}.${first.ext}`;
        const status = document.createElement("small");
        const error = job.error === "zip-limit" ? ui("超过 80 MiB，请分批打包", "Over 80 MiB. Split the selection.") :
          job.error === "too-large" ? ui("文件超过 80 MiB", "File exceeds 80 MiB") : ui("下载失败，请检查网络或权限", "Download failed. Check connection or access.");
        status.textContent = { waiting: ui("等待中", "Waiting"), running: ui("下载中", "Downloading"), failed: error,
          cancelled: ui("已取消", "Cancelled"), sent: ui("已交给浏览器", "Handed to browser") }[job.state];
        info.append(status);
        row.append(info);
        function action(title, fn) {
          const button = document.createElement("button");
          button.textContent = title;
          button.onclick = event => { if (event.isTrusted) { fn(); updateQueue(); } };
          row.append(button);
        }
        if (["waiting", "running"].includes(job.state)) action(ui("取消", "Cancel"), () => {
          job.controller?.abort();
          job.state = "cancelled";
        });
        else {
          if (job.state !== "sent") action(ui("重试", "Retry"), () => {
            job.state = "waiting";
            job.done = 0;
            runMediaQueue();
          });
          action(ui("移除", "Remove"), () => mediaQueue.splice(mediaQueue.indexOf(job), 1));
        }
        jobs.append(row);
      }
    }
    mediaPanel = { render };
    const [close, refresh] = root.querySelectorAll("header button");
    close.onclick = () => host.close();
    refresh.onclick = event => {
      if (!event.isTrusted) return;
      root.querySelector("[data-skipped]")?.remove();
      scan();
    };
    zip.onclick = event => enqueue(event, true);
    single.onclick = event => enqueue(event, false);
    root.querySelector("[data-clear]").onclick = () => {
      for (let i = mediaQueue.length - 1; i >= 0; i--) if (mediaQueue[i].state === "sent") mediaQueue.splice(i, 1);
      updateQueue();
    };
    host.onkeydown = event => event.stopPropagation();
    host.onclose = () => {
      mediaPanel = null;
      host.remove();
      focus?.focus({ preventScroll: true });
      updateQueue();
    };
    document.body.append(host);
    host.showModal();
    scan();
    updateQueue();
  }

  function mountDownload(article, tweet, tools) {
    // Signed URLs and React media variants are resolved when downloading.
    const hasMedia = settings.mediaDownload && ownedElement(article,
      `${AGE_MEDIA_RE}, [data-testid="previewInterstitial"], [href*="video.twimg.com"], .x2img-age-cover`);
    if (!hasMedia) {
      tools.querySelector("[data-x2img-download]")?.remove();
      return;
    }
    const id = tweet.id || tweet.createdAt || "x";
    const wrap = tools.querySelector("[data-x2img-download]");
    if (wrap?.dataset.tweetId === id && toolOwners.get(wrap) === article) return;
    wrap?.remove();
    tools.append(createTool(article, "x2imgDownload", id, ui("下载媒体", "Download media"), ICONS.download));
  }

  async function startDownload(article, wrap, button) {
    if (button.dataset.busy === "1") return;
    button.dataset.busy = "1";
    button.innerHTML = ICONS.spin;
    try {
      await downloadTweetMedia(article, wrap);
    } catch (err) {
      toast(err.message || ui("下载失败", "Download failed"), "err");
    } finally {
      button.dataset.busy = "0";
      button.innerHTML = ICONS.download;
    }
  }

  function findPrimaryNav() {
    return (
      document.querySelector('header[role="banner"] nav') ||
      document.querySelector('nav[aria-label="Primary"]') ||
      document.querySelector('[data-testid="sidebarColumn"] nav')
    );
  }

  function isMoreNavItem(el) {
    if (!el || el.closest("[data-x2img-nav-spot]")) return false;
    const testid = el.getAttribute("data-testid") || "";
    if (/AppTabBar_More_Menu/i.test(testid)) return true;
    const aria = String(el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
    if (/^(更多|更多菜单|More|More menu|もっと見る)$/i.test(aria)) return true;
    const text = String(el.textContent || "").replace(/\s+/g, "").trim();
    return text === "更多" || text === "More" || text === "もっと見る";
  }

  function findMoreNavItem() {
    const scope = findPrimaryNav();
    if (!scope) return null;
    return [...scope.querySelectorAll("a, button, [role='link'], [role='button']")].find(isMoreNavItem) || null;
  }

  function navItemRoot(el) {
    let node = el;
    while (node.parentElement) {
      const siblings = [...node.parentElement.children].filter(
        (child) => child.matches?.("a, button, [role='link'], [role='button']") || child.querySelector?.("a, button, [role='link'], [role='button']")
      );
      if (siblings.length >= 3) return node;
      node = node.parentElement;
    }
    return el;
  }

  function navControl(root) {
    return root.matches?.("a, button, [role='link'], [role='button']")
      ? root
      : root.querySelector("a, button, [role='link'], [role='button']");
  }

  function replaceNavIcon(root, icon = ICONS.navSpot) {
    const svg = root.querySelector("svg");
    if (!svg) return;
    const box = document.createElement("span");
    box.innerHTML = icon;
    const next = box.firstElementChild;
    if (!next) return;
    next.setAttribute("aria-hidden", "true");
    if (svg.getAttribute("class")) next.setAttribute("class", svg.getAttribute("class"));
    if (svg.getAttribute("width")) next.setAttribute("width", svg.getAttribute("width"));
    if (svg.getAttribute("height")) next.setAttribute("height", svg.getAttribute("height"));
    if (svg.style.cssText) next.style.cssText = svg.style.cssText;
    svg.replaceWith(next);
  }

  function replaceNavLabel(root, label = ui("聚光", "Spotlight")) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let node;
    while ((node = walker.nextNode())) {
      if (/更多菜单|More menu|更多|More|もっと見る/.test(node.nodeValue)) nodes.push(node);
    }
    for (const item of nodes) {
      item.nodeValue = item.nodeValue.replace(/更多菜单|More menu|更多|More|もっと見る/g, label);
    }
  }

  function syncNavSpot() {
    document.querySelectorAll("[data-x2img-nav-spot]").forEach((root) => {
      const on = Boolean(spot.root);
      root.dataset.on = on ? "1" : "0";
      const control = navControl(root);
      if (!control) return;
      control.setAttribute("aria-pressed", on ? "true" : "false");
      control.setAttribute("aria-label", ui("聚光", "Spotlight"));
      control.setAttribute("title", ui("单击开关聚光，长按打开设置", "Toggle spotlight · Hold for settings"));
    });
  }

  function navInsertBeforeMore(node) {
    const more = findMoreNavItem();
    if (!more || !node) return null;
    const moreRoot = navItemRoot(more);
    const parent = moreRoot.parentElement;
    if (!parent) return moreRoot;
    if (node.nextElementSibling !== moreRoot) parent.insertBefore(node, moreRoot);
    return moreRoot;
  }

  function mountNavSpot() {
    const existing = document.querySelector("[data-x2img-nav-spot]");
    if (!settings.readingBand) {
      existing?.remove();
      return;
    }
    const more = findMoreNavItem();
    if (!more) return;
    const moreRoot = navItemRoot(more);
    if (existing) {
      navInsertBeforeMore(existing);
      syncNavSpot();
      return;
    }
    const root = moreRoot.cloneNode(true);
    root.dataset.x2imgNavSpot = "1";
    replaceNavIcon(root);
    replaceNavLabel(root);
    const control = navControl(root);
    if (control) {
      control.removeAttribute("href");
      control.removeAttribute("data-testid");
      control.removeAttribute("aria-haspopup");
      control.removeAttribute("aria-expanded");
      if (control.tagName === "A") {
        control.setAttribute("role", "button");
        control.tabIndex = 0;
        control.onkeydown = event => {
          if (!event.isTrusted || event.repeat || !["Enter", " "].includes(event.key)) return;
          event.preventDefault();
          event.stopPropagation();
          if (event.shiftKey) openSettingsPanel();
          else toggleSpot();
        };
      }
      let holdTimer = 0;
      let held = false;
      const clearHold = () => {
        clearTimeout(holdTimer);
        holdTimer = 0;
      };
      control.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        held = false;
        holdTimer = window.setTimeout(() => {
          held = true;
          openSettingsPanel();
        }, 520);
      });
      control.addEventListener("pointerup", clearHold);
      control.addEventListener("pointercancel", clearHold);
      control.addEventListener("pointerleave", clearHold);
      control.addEventListener(
        "click",
        (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (held || e.shiftKey) {
            held = false;
            if (e.shiftKey) openSettingsPanel();
            return;
          }
          toggleSpot();
        },
        true
      );
    }
    navInsertBeforeMore(root);
    syncNavSpot();
  }

  function applyMediaGrid(article) {
    if (!settings.mediaGrid) {
      article.removeAttribute("data-x2img-grid");
      return;
    }
    const list = article.querySelector('[data-testid="ScrollSnap-List"]');
    const items = list ? [...list.children].filter((child) => child.getAttribute("role") === "presentation") : [];
    if (items.length >= 2) article.setAttribute("data-x2img-grid", String(Math.min(items.length, 4)));
    else article.removeAttribute("data-x2img-grid");
  }

  function controlLabel(el) {
    return String(el?.textContent || el?.getAttribute?.("aria-label") || "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function findAgeViewControl(cover) {
    if (!cover) return null;
    for (const el of cover.querySelectorAll("button, [role='button']")) {
      const label = controlLabel(el);
      if (!label || label.length > 28) continue;
      if (SHOW_MORE_RE.test(label) || PROFILE_GATE_BTN_RE.test(label)) continue;
      if (AGE_VIEW_BTN_RE.test(label)) return el;
    }
    return null;
  }

  function findSensitiveProfileGate() {
    const root = document.querySelector("main") || document.body;
    if (!root) return null;
    const labeled = (el) => {
      const label = controlLabel(el);
      return Boolean(label && label.length <= 48 && PROFILE_GATE_BTN_RE.test(label));
    };
    for (const el of root.querySelectorAll("button, [role='button']")) {
      if (el.closest('article[data-testid="tweet"]')) continue;
      if (labeled(el)) return el;
      for (const span of el.querySelectorAll("span")) {
        if (labeled(span) && !span.closest('article[data-testid="tweet"]')) return el;
      }
    }
    return null;
  }

  const profileGateState = { path: "", clicks: 0 };

  function dismissSensitiveProfileGate() {
    if (!settings.unmaskAge) {
      profileGateState.path = "";
      profileGateState.clicks = 0;
      return;
    }
    const path = location.pathname.replace(/\/+$/, "") || "/";
    if (profileGateState.path !== path) {
      profileGateState.path = path;
      profileGateState.clicks = 0;
    }
    if (profileGateState.clicks >= 2) return;
    const button = findSensitiveProfileGate();
    if (!button) return;
    profileGateState.clicks += 1;
    button.click();
  }

  const postContent = `${articleExtras}, [data-testid="tweetText"], [data-xink-full]`;
  const protectedContent = `${postContent}, ${AGE_MEDIA_RE}`;

  function findAgeWarnNode(article) {
    if (!AGE_WARN_RE.test(article.textContent)) return null;
    const candidates = [...article.querySelectorAll("span, div")].filter((el) => {
      const text = (el.textContent || "").trim();
      return text && text.length <= 180 && AGE_WARN_RE.test(text) &&
        !el.closest(postContent) && !el.querySelector(protectedContent);
    });
    if (!candidates.length) return null;
    return candidates.reduce((best, el) => {
      const len = (el.textContent || "").trim().length;
      return !best || len < (best.textContent || "").trim().length ? el : best;
    }, null);
  }

  function applyAgeUnmask(article, tweet) {
    const allowed = settings.unmaskAge || isWhitelistedHandle(tweet.handle);
    const identity = `${tweet.handle}:${tweet.id}`;
    if (article.hasAttribute("data-x2img-owner") && (!allowed || article.dataset.x2imgOwner !== identity)) {
      article.querySelectorAll(".x2img-age-cover").forEach((node) => node.classList.remove("x2img-age-cover"));
      article.querySelectorAll("[data-x2img-unlocked]").forEach((node) => node.remove());
      delete article.dataset.x2imgUnmaskPending;
      delete article.dataset.x2imgUnmask;
      delete article.dataset.x2imgOwner;
    }
    if (!allowed) return;
    if (article.dataset.x2imgOwner !== identity) article.dataset.x2imgOwner = identity;
    if (article.dataset.x2imgUnmask !== "1") article.dataset.x2imgUnmask = "1";
    const warn = findAgeWarnNode(article);
    if (!warn) return;
    let cover = warn;
    for (let i = 0; i < 10 && cover.parentElement && cover.parentElement !== article; i += 1) {
      const parent = cover.parentElement;
      if (parent.querySelector(protectedContent)) break;
      cover = parent;
    }
    cover.classList.add("x2img-age-cover");
    if (article.querySelector("[data-x2img-unlocked]") || article.dataset.x2imgUnmaskPending === "1") return;
    const nativeMedia = [...article.querySelectorAll('[data-testid="tweetPhoto"] img, [data-testid="videoPlayer"] video, video')].filter(
      (el) => !el.closest("[data-x2img-unlocked]")
    );
    const alreadyShown = nativeMedia.some((el) => {
      const src = el.currentSrc || el.src || "";
      return src && !/abs\.twimg\.com|placeholder/i.test(src);
    });
    if (alreadyShown) return;
    const { items } = collectDownloadMedia(article);
    if (!items.length) {
      const view = findAgeViewControl(cover);
      if (!view) return;
      article.dataset.x2imgUnmaskPending = "1";
      view.click();
      return;
    }
    if (nativeMedia.length) return;
    const box = document.createElement("div");
    box.dataset.x2imgUnlocked = "1";
    box.style.cssText = "display:grid;gap:2px;border-radius:12px;overflow:hidden;margin-top:8px;";
    if (items.length === 2) box.style.gridTemplateColumns = "1fr 1fr";
    if (items.length === 3) box.style.gridTemplateColumns = "1.15fr 1fr";
    if (items.length >= 4) box.style.gridTemplateColumns = "1fr 1fr";
    items.slice(0, 4).forEach((item, index) => {
      if (item.kind === "photo") {
        const img = document.createElement("img");
        img.src = item.url;
        img.alt = "";
        img.style.cssText = `width:100%;height:100%;object-fit:cover;${items.length === 3 && index === 0 ? "grid-row:1 / span 2;" : ""}`;
        box.appendChild(img);
      } else {
        const video = document.createElement("video");
        video.src = item.url;
        video.controls = item.kind === "video";
        video.autoplay = item.kind === "gif";
        video.loop = item.kind === "gif";
        video.muted = true;
        video.playsInline = true;
        video.style.cssText = "width:100%;display:block;";
        box.appendChild(video);
      }
    });
    cover.after(box);
  }

  const READ_KEY = "xink-read-v1";
  const readIds = new Set();
  const readingRows = new Map();
  const visibleReadingRows = new Set();
  const expandedControls = new WeakMap();

  function readHistory() {
    try {
      const ids = JSON.parse(readStore(READ_KEY, "[]"));
      if (Array.isArray(ids)) return ids.filter((id) => /^\d+$/.test(id)).slice(-1000);
    } catch { /* discard damaged history */ }
    return [];
  }

  function inReadingArea(article) {
    if (!visibleReadingRows.has(article) || !article.isConnected || document.hidden || article.hasAttribute("data-x2img-folded")) return false;
    if (document.getElementById("x2img-panel") || dialogIds.some(id => document.getElementById(id))) return false;
    const rect = article.getBoundingClientRect();
    const visible = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 48);
    return rect.height > 0 && visible >= Math.min(innerHeight * 0.35, rect.height * 0.5);
  }

  function expandForReading(article, id) {
    const control = findShowMoreControl(article);
    if (!control || expandedControls.get(control) === id) return;
    const source = ownedElement(article, '[data-testid="tweetText"]');
    if (!source) return;
    const full = fullTextFromPage(article, id);
    if (shouldUseFullText(full, source.textContent)) {
      const body = document.createElement("div");
      body.dataset.xinkFull = id;
      body.dir = "auto";
      body.lang = source.lang;
      body.textContent = full;
      body.style.font = getComputedStyle(source).font;
      body.style.color = getComputedStyle(source).color;
      source.after(body);
      source.dataset.xinkReplaced = id;
      control.dataset.xinkReplaced = id;
    } else {
      const target = expandTarget(control);
      const href = target?.closest("a")?.getAttribute("href");
      if (!target || (href && href !== "#") || !control.matches('[data-testid="tweet-text-show-more-link"]')) return;
      expandedControls.set(control, id);
      target.click();
    }
  }

  function updateReading(article) {
    const row = readingRows.get(article);
    if (!row) return;
    if (!inReadingArea(article)) {
      clearTimeout(row.timer);
      row.timer = 0;
      return;
    }
    if (settings.autoExpand && row.truncated && !article.querySelector("[data-xink-full]")) expandForReading(article, row.id);
    if (!settings.markRead || row.timer || readIds.has(row.id)) return;
    row.timer = setTimeout(() => {
      row.timer = 0;
      if (!settings.markRead || !inReadingArea(article) || postIdentity(article).id !== row.id) return;
      const ids = new Set(readHistory());
      ids.add(row.id);
      writeStore(READ_KEY, JSON.stringify([...ids].slice(-1000)));
      readIds.add(row.id);
      if (readIds.size > 1000) readIds.delete(readIds.values().next().value);
      article.dataset.xinkRead = row.id;
    }, 2000);
  }

  const readingObserver = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && readingRows.has(target)) visibleReadingRows.add(target);
      else visibleReadingRows.delete(target);
      updateReading(target);
    }
  }, { threshold: [0, 0.1, 0.5, 1], rootMargin: "-48px 0px 0px" });

  let readingTick = 0;
  function checkReadingArea() {
    if (!visibleReadingRows.size || readingTick) return;
    readingTick = requestAnimationFrame(() => {
      readingTick = 0;
      for (const article of visibleReadingRows) updateReading(article);
    });
  }

  function stopReading(article) {
    clearTimeout(readingRows.get(article)?.timer);
    readingRows.delete(article);
    visibleReadingRows.delete(article);
    readingObserver.unobserve(article);
  }

  function paintReadState(article, id) {
    if (settings.markRead && readIds.has(id)) {
      if (article.dataset.xinkRead !== id) article.dataset.xinkRead = id;
    } else article.removeAttribute("data-xink-read");
  }

  function refreshReadState() {
    if (document.hidden) return;
    for (const article of readingRows.keys()) paintReadState(article, article.dataset.xinkPost);
  }

  function trackReading(article, tweet) {
    const row = readingRows.get(article);
    const folded = article.hasAttribute("data-x2img-folded");
    if (article.dataset.xinkLang !== settings.uiLanguage) article.dataset.xinkLang = settings.uiLanguage;
    paintReadState(article, tweet.id);
    let full = article.querySelector("[data-xink-full]");
    if (!settings.autoExpand || full?.dataset.xinkFull !== tweet.id || !tweet.truncated || folded) {
      full?.remove();
      full = null;
      if (article.querySelector("[data-xink-replaced]")) {
        article.querySelectorAll("[data-xink-replaced]").forEach((node) => node.removeAttribute("data-xink-replaced"));
      }
    }
    const source = tweet.id ? tweet.source : ownedElement(article, '[data-testid="tweetText"]');
    const text = full || source;
    if (source && text !== source) source.removeAttribute("data-xink-reading");
    if (text && !folded && tweet.id && (!tweet.truncated || text !== source)) {
      if (text.dataset.xinkReading !== tweet.id) text.dataset.xinkReading = tweet.id;
    } else text?.removeAttribute("data-xink-reading");
    if (folded || !tweet.id || (!settings.markRead && !(settings.autoExpand && tweet.truncated))) {
      if (row) stopReading(article);
      return;
    }
    if (row?.id !== tweet.id || row.truncated !== tweet.truncated) {
      if (row) stopReading(article);
      readingRows.set(article, { id: tweet.id, truncated: tweet.truncated, timer: 0 });
      readingObserver.observe(article);
    } else if (visibleReadingRows.has(article)) checkReadingArea();
  }

  // Keep the anchor in this tab. X may rebuild the timeline after the URL changes.
  let bookmark = null;
  let restoring = 0;
  function rememberPosition(event) {
    if (!settings.resumeReading || pageZone() === "detail" || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const article = rootTweetFrom(event.target);
    if (!article || isSpotChrome(event.target) || event.target.closest('button,[role="button"]')) return;
    const id = postIdentity(article).id;
    if (id) bookmark = { route: duplicateRoute, id, top: article.getBoundingClientRect().top, y: scrollY, left: false };
  }

  function cancelRestore() {
    clearTimeout(restoring);
    restoring = 0;
    if (bookmark?.returning) bookmark = null;
  }

  function restorePosition(route) {
    if (!settings.resumeReading) bookmark = null;
    if (!bookmark || restoring) return;
    if (route !== bookmark.route) {
      bookmark.left = true;
      return;
    }
    if (!bookmark.left || bookmark.returning) return;
    bookmark.returning = true;
    let attempts = 0;
    const restore = () => {
      if (!bookmark || !settings.resumeReading || duplicateRoute !== route || ++attempts > 15) return cancelRestore();
      const article = document.querySelector(`article[data-xink-post="${bookmark.id}"]:not([data-x2img-folded])`);
      if (article && article.getClientRects().length) {
        const delta = article.getBoundingClientRect().top - bookmark.top;
        if (Math.abs(delta) > 2) window.scrollBy(0, delta);
        if (attempts > 2) return cancelRestore();
      } else if (attempts === 2) window.scrollTo(0, bookmark.y);
      restoring = setTimeout(restore, 160);
    };
    restoring = setTimeout(restore, 60);
  }

  function refreshMatchingPosts(article, id) {
    if (!id) return refreshTimeline();
    const matches = new Set(document.querySelectorAll(`article[data-xink-post="${CSS.escape(id)}"]`));
    matches.add(article);
    const zone = pageZone();
    for (const row of matches) updateTimelinePost(row, zone);
    finishTimeline();
  }

  function updateTimelinePost(article, zone) {
    if (!article.isConnected || !isRootTweet(article)) return;
    spot.observer?.observe(article);
    const tweet = timelinePost(article);
    if (activeFilterMenu?.article === article && activeFilterMenu.key !== postKey(tweet)) activeFilterMenu.close();
    applyRules(article, tweet, postZone(zone, tweet));
    if (article.dataset.xinkPost !== tweet.id) article.dataset.xinkPost = tweet.id;
    const author = tweet.handle.toLowerCase();
    if (article.dataset.xinkAuthor !== author) article.dataset.xinkAuthor = author;
    trackReading(article, tweet);
    if (article.hasAttribute("data-x2img-folded")) return;
    applyMediaGrid(article);
    applyAgeUnmask(article, tweet);
    const anchor = findMountAnchor(article);
    if (!anchor) {
      article.querySelector("[data-x2img-tools]")?.remove();
      mountQuickFilter(article, null);
      return;
    }
    mountTools(article, tweet, anchor);
  }

  function prepareTimeline(pageChanged, zone = pageZone()) {
    for (const article of highlightRows.keys()) if (!article.isConnected) clearHighlights(article);
    for (const article of readingRows.keys()) if (!article.isConnected) stopReading(article);
    if (spot.observer) {
      for (const article of spot.nearby) {
        if (article.isConnected && isRootTweet(article)) continue;
        spot.nearby.delete(article);
        spot.observer.unobserve(article);
      }
    }
    const route = `${location.pathname}${location.search}:${zone}`;
    if (duplicateRoute !== route) {
      recentPosts.clear();
      duplicateRoute = route;
    }
    if (pageChanged) {
      for (const option of ["trends", "suggestions", "grok", "premium"]) {
        document.documentElement.toggleAttribute(`data-xink-${option}`, settings[option] === true);
      }
      document.documentElement.dataset.x2imgGrid = settings.mediaGrid ? "1" : "0";
      dismissSensitiveProfileGate();
      sweepAds(zone);
    }
    return zone;
  }

  function finishTimeline() {
    restorePosition(duplicateRoute);
    syncThreadButton();
    if (activeFilterMenu && (!activeFilterMenu.button.isConnected || activeFilterMenu.article.hasAttribute("data-x2img-folded"))) activeFilterMenu.close();
  }

  function applyTimelineExtras(articles = document.querySelectorAll('article[data-testid="tweet"]')) {
    const zone = prepareTimeline(true);
    articles.forEach(article => updateTimelinePost(article, zone));
    finishTimeline();
  }

  const spot = {
    root: null,
    follow: false,
    drag: null,
    bandTop: 0,
    bandH: 112,
    sourceEl: null,
    nearby: new Set(),
    observer: null,
    snapTimer: 0,
    lastLine: null,
    scrollTick: 0,
    lastScrollY: 0,
    windowed: false,
  };
  const SPOT_NEARBY_MARGIN = 600;

  function isSpotChrome(node) {
    return Boolean(node?.closest?.("#x2img-spot, #x2img-panel, #x2img-toast, #x2img-filter-menu, [data-x2img-filter], [data-x2img-filter-bar], [data-x2img-tools], [data-x2img-result], [data-x2img-nav-spot]"));
  }

  function isRootTweet(article) {
    return Boolean(
      article?.matches?.('article[data-testid="tweet"]') &&
        !article.parentElement?.closest('article[data-testid="tweet"]')
    );
  }

  function rootTweetFrom(node) {
    const article = node?.closest?.('article[data-testid="tweet"]');
    if (!article) return null;
    return article.parentElement?.closest('article[data-testid="tweet"]') || article;
  }

  function ownTweetEl(article, selector) {
    if (!article) return null;
    return (
      [...article.querySelectorAll(selector)].find((el) => el.closest('article[data-testid="tweet"]') === article) || null
    );
  }

  function mainTweetText(article) {
    return article && (articleBody(article) || ownedElement(article, '[data-testid="tweetText"]'));
  }

  function tweetActionTop(article) {
    const reply = ownedElement(article, '[data-testid="reply"]');
    const group = reply?.closest('[role="group"]') || reply?.closest(".bar");
    const box = (group || reply)?.getBoundingClientRect();
    return box && box.height ? box.top : 0;
  }

  function tweetContentRect(article, box = article?.getBoundingClientRect()) {
    if (!article) return null;
    if (box.width < 8 || box.height < 8) return null;
    const actionTop = articleBody(article) ? 0 : tweetActionTop(article);
    const bottom = actionTop > box.top + 36 ? actionTop : box.bottom;
    return { top: box.top, bottom, left: box.left, right: box.right };
  }

  function focusBounds(article) {
    if (!article?.isConnected || !isRootTweet(article) || article.hidden ||
        article.closest('[data-x2img-hide="1"], [data-x2img-folded]')) return null;
    const box = article.getBoundingClientRect();
    return box.width > 8 && box.height > 8 ? box : null;
  }

  function listRootTweets() {
    return [...document.querySelectorAll('article[data-testid="tweet"]')].filter(focusBounds);
  }

  function tweetFocusHead(article) {
    const name = ownTweetEl(article, '[data-testid="User-Name"]');
    const box = (name || mainTweetText(article))?.getBoundingClientRect();
    if (box && box.height) return { top: box.top, bottom: box.bottom };
    const rect = tweetContentRect(article);
    if (!rect) return null;
    return { top: rect.top, bottom: Math.min(rect.bottom, rect.top + 56) };
  }

  function tweetVisibleScore(article, box) {
    const rect = tweetContentRect(article, box);
    if (!rect) return 0;
    const top = Math.max(rect.top, 48);
    const bottom = Math.min(rect.bottom, window.innerHeight - 36);
    return Math.max(0, bottom - top);
  }

  function tweetStillFocused(article) {
    const box = focusBounds(article);
    if (!box) return false;
    const head = tweetFocusHead(article);
    if (!head) return false;
    const mid = window.innerHeight * 0.38;
    return head.bottom > mid - 24 && head.top < mid + 90 && tweetVisibleScore(article, box) >= 40;
  }

  function isLongTweet(article) {
    const textH = mainTweetText(article)?.getBoundingClientRect().height || 0;
    const rect = tweetContentRect(article);
    const h = rect ? rect.bottom - rect.top : 0;
    return textH >= 160 || h > Math.min(window.innerHeight * 0.55, 380);
  }

  function caretFromPoint(x, y) {
    if (document.caretRangeFromPoint) return document.caretRangeFromPoint(x, y);
    const pos = document.caretPositionFromPoint?.(x, y);
    if (!pos?.offsetNode) return null;
    const range = document.createRange();
    range.setStart(pos.offsetNode, pos.offset);
    range.collapse(true);
    return range;
  }

  function readingRootFrom(node) {
    return mainTweetText(rootTweetFrom(node));
  }

  function textNodesIn(root) {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeValue && node.nodeValue.replace(/\s+/g, "")
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });
    let node;
    while ((node = walker.nextNode())) out.push(node);
    return out;
  }

  function locateOffset(parts, index) {
    const last = parts[parts.length - 1];
    if (!last) return null;
    if (index <= 0) return { node: parts[0].node, offset: 0 };
    for (const part of parts) {
      if (index <= part.start + part.text.length) {
        return { node: part.node, offset: Math.max(0, index - part.start) };
      }
    }
    return { node: last.node, offset: last.text.length };
  }

  function sentenceBounds(text, index) {
    const i = Math.max(0, Math.min(index, text.length));
    let start = 0;
    for (let k = i - 1; k >= 0; k -= 1) {
      const ch = text[k];
      if (/[。！？!?…]/.test(ch) || (ch === "." && /\s/.test(text[k + 1] || ""))) {
        start = k + 1;
        while (start < text.length && /\s/.test(text[start])) start += 1;
        break;
      }
      if (ch === "\n" && text[k + 1] === "\n") {
        start = k + 2;
        break;
      }
    }
    let end = text.length;
    for (let k = i; k < text.length; k += 1) {
      const ch = text[k];
      if (/[。！？!?…]/.test(ch)) {
        end = k + 1;
        break;
      }
      if (ch === "." && /["”’)]*(?:\s|$)/.test(text.slice(k + 1, k + 3))) {
        end = k + 1;
        while (end < text.length && /["”’)]/.test(text[end])) end += 1;
        break;
      }
      if (ch === "\n" && text[k + 1] === "\n") {
        end = k;
        break;
      }
    }
    if (end <= start) return { start: 0, end: text.length };
    return { start, end };
  }

  function unionRect(range) {
    const rects = [...range.getClientRects()].filter((r) => r.width && r.height);
    if (!rects.length) {
      const box = range.getBoundingClientRect();
      if (!box.width && !box.height) return null;
      return box;
    }
    return {
      top: Math.min(...rects.map((r) => r.top)),
      bottom: Math.max(...rects.map((r) => r.bottom)),
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
    };
  }

  function lineRectFromCaret(caret, y) {
    const node = caret?.startContainer;
    if (!node || node.nodeType !== Node.TEXT_NODE) return null;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width && r.height);
    return rects.find((r) => y >= r.top - 4 && y <= r.bottom + 4) || rects[0] || null;
  }

  function sentenceRectFromPoint(x, y) {
    const caret = caretFromPoint(x, y);
    if (!caret) return null;
    const root = readingRootFrom(caret.startContainer);
    const line = lineRectFromCaret(caret, y);
    if (!root) return line;
    const nodes = textNodesIn(root);
    if (!nodes.length) return line;
    const parts = [];
    let offset = 0;
    let caretOffset = -1;
    for (const node of nodes) {
      parts.push({ node, start: offset, text: node.nodeValue });
      if (node === caret.startContainer) caretOffset = offset + caret.startOffset;
      offset += node.nodeValue.length;
    }
    if (caretOffset < 0) return line;
    const full = parts.map((p) => p.text).join("");
    const bounds = sentenceBounds(full, caretOffset);
    const a = locateOffset(parts, bounds.start);
    const b = locateOffset(parts, bounds.end);
    if (!a || !b) return line;
    const range = document.createRange();
    range.setStart(a.node, a.offset);
    range.setEnd(b.node, b.offset);
    const rect = unionRect(range);
    if (!rect) return line;
    if (rect.bottom - rect.top > Math.min(window.innerHeight * 0.32, 220)) return line || rect;
    return rect;
  }

  function spotLane() {
    const col =
      document.querySelector('[data-testid="primaryColumn"]') ||
      document.querySelector(".rail") ||
      document.querySelector('[role="main"]');
    if (!col) return { left: 0, right: 10 };
    const box = col.getBoundingClientRect();
    return {
      left: Math.max(0, Math.round(box.left)),
      right: Math.max(0, Math.round(window.innerWidth - box.right)),
    };
  }

  function spotThemeDark() {
    return (document.documentElement.dataset.xinkPage || pageTheme()) !== "light";
  }

  function currentSpotPaper() {
    const id = spotThemeDark() ? settings.spotPaperDark : settings.spotPaperLight;
    return SPOT_PAPERS.find((item) => item.id === id) || SPOT_PAPERS[spotThemeDark() ? 6 : 4];
  }

  function paperButtonsHtml() {
    const current = currentSpotPaper().id;
    return SPOT_PAPERS.map((item, index) => {
      const mix = settings.spotMix.includes(item.id) ? "1" : "0";
      const on = item.id === current ? "true" : "false";
      const name = ui(item.name, item.id);
      return `<button type="button" class="pchip" data-paper="${item.id}" aria-label="${name}" title="${index + 1} ${name}" aria-pressed="${on}" data-mix="${mix}" style="background:${item.paper}"></button>`;
    }).join("");
  }

  function applySpotBand(root) {
    const box = root.querySelector(".bandbox");
    if (!box) return;
    const mix = settings.spotMix.map((id) => SPOT_PAPERS.find((item) => item.id === id)).filter(Boolean);
    if (mix.length < 2) {
      box.style.background = "";
      return;
    }
    const stops = [];
    mix.forEach((item, i) => {
      stops.push(`${item.band} ${((i / mix.length) * 100).toFixed(2)}%`);
      stops.push(`${item.band} ${(((i + 1) / mix.length) * 100).toFixed(2)}%`);
    });
    box.style.background = `linear-gradient(to bottom,${stops.join(",")})`;
  }

  function applySpotPaper(root) {
    const paper = currentSpotPaper();
    const [r, g, b] = paper.pf.split(",").map((n) => Number(n));
    const dark = r * 299 + g * 587 + b * 114 < 128000;
    root.style.setProperty("--pf", paper.pf);
    root.style.setProperty("--dim", paper.dim);
    root.style.setProperty("--band", paper.band);
    root.style.color = paper.ink2;
    if (dark) delete root.dataset.light;
    else root.dataset.light = "1";
    applySpotBand(root);
  }

  function persistSpot(patch) {
    saveSettings(patch);
    paintSpot();
    syncSpotChrome();
    syncSettingsSpotControls();
  }

  function setSpotPaper(id, mix) {
    if (!SPOT_PAPER_IDS.includes(id)) return;
    if (mix) {
      const next = settings.spotMix.includes(id)
        ? settings.spotMix.filter((item) => item !== id)
        : [...settings.spotMix, id].slice(-3);
      persistSpot({ spotMix: next });
      return;
    }
    persistSpot(spotThemeDark() ? { spotPaperDark: id } : { spotPaperLight: id });
  }

  function setSpotHeight(value) {
    const next = clampSpotHeight(value);
    persistSpot({ spotHeight: next });
    if (spot.root) {
      spot.windowed = true;
      spot.bandH = next;
      paintSpot();
    }
  }

  function resetSpotSettings() {
    persistSpot({
      spotPaperLight: DEFAULT_SETTINGS.spotPaperLight,
      spotPaperDark: DEFAULT_SETTINGS.spotPaperDark,
      spotHeight: DEFAULT_SETTINGS.spotHeight,
      spotFollow: DEFAULT_SETTINGS.spotFollow,
      spotMix: [],
    });
    if (spot.root) {
      spot.follow = false;
      spot.windowed = false;
      const tweet = spot.sourceEl || firstVisibleTweet();
      if (tweet) applyTweetBand(tweet, { snap: true });
      else paintSpot();
    }
  }

  function pulseSpotSnap() {
    const root = spot.root;
    if (!root || spot.drag) return;
    root.classList.add("is-snap");
    clearTimeout(spot.snapTimer);
    spot.snapTimer = setTimeout(() => root.classList.remove("is-snap"), 260);
  }

  function paintSpot() {
    const root = spot.root;
    if (!root) return;
    const h = window.innerHeight;
    spot.bandH = Math.max(40, Math.min(spot.bandH, Math.round(h * 0.82)));
    spot.bandTop = Math.max(8, Math.min(spot.bandTop, h - spot.bandH - 8));
    const lane = spotLane();
    root.style.setProperty("--x2img-t", `${spot.bandTop}px`);
    root.style.setProperty("--x2img-b", `${spot.bandTop + spot.bandH}px`);
    root.style.setProperty("--x2img-gl", `${lane.left}px`);
    root.style.setProperty("--x2img-gr", `${lane.right}px`);
    root.classList.toggle("is-follow", spot.follow);
    root.classList.toggle("is-drag", Boolean(spot.drag));
  }

  function snapToRect(rect) {
    if (!rect) return;
    const height = Math.max(40, Math.round((rect.bottom - rect.top) + 14));
    const maxH = Math.min(260, Math.round(window.innerHeight * 0.5));
    spot.bandH = Math.min(height, maxH);
    spot.bandTop = Math.round(rect.top) - 7;
    pulseSpotSnap();
    paintSpot();
  }

  function spotPad() {
    const dock = spot.root?.querySelector(".dock");
    const dockH = dock ? Math.ceil(dock.getBoundingClientRect().height) : 0;
    return { top: 56, bottom: Math.max(16, dockH + 4) };
  }

  function ensureTweetInView(article) {
    const rect = tweetContentRect(article);
    if (!rect) return;
    const pad = spotPad();
    const viewH = window.innerHeight - pad.top - pad.bottom;
    if (rect.top >= pad.top && rect.bottom <= window.innerHeight - pad.bottom) return;
    if (rect.bottom - rect.top > viewH) {
      (mainTweetText(article) || article).scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    article.scrollIntoView({ block: "center", behavior: "instant" });
  }

  function applyTweetBand(article, { snap = true, scroll = false } = {}) {
    if (!article || !spot.root) return;
    if (scroll) ensureTweetInView(article);
    const rect = tweetContentRect(article);
    if (!rect) return;
    spot.sourceEl = article;
    const pad = spotPad();
    const viewTop = pad.top;
    const viewBot = window.innerHeight - pad.bottom;
    const maxH = Math.round(window.innerHeight * 0.78);
    if (spot.windowed) {
      spot.bandH = clampSpotHeight(settings.spotHeight);
      spot.bandTop = Math.round(Math.max(viewTop, Math.min(rect.top - 6, viewBot - spot.bandH)));
      if (snap) pulseSpotSnap();
      paintSpot();
      return;
    }
    const rawH = rect.bottom - rect.top;
    if (rawH <= maxH) {
      spot.bandH = Math.max(56, Math.round(rawH + 10));
      spot.bandTop = Math.round(rect.top) - 5;
    } else {
      const top = Math.max(rect.top, viewTop);
      const bottom = Math.min(rect.bottom, viewBot);
      if (bottom - top >= 56) {
        spot.bandTop = Math.round(top) - 4;
        spot.bandH = Math.round(bottom - top + 8);
      } else {
        spot.bandH = maxH;
        spot.bandTop = Math.round(rect.top) - 5;
      }
    }
    if (snap) pulseSpotSnap();
    paintSpot();
  }

  function snapToArticle(article) {
    if (!article || !spot.root) return;
    spot.windowed = false;
    applyTweetBand(article, { snap: true, scroll: true });
  }

  function pickFocusedTweet() {
    if (tweetStillFocused(spot.sourceEl)) return spot.sourceEl;
    // A scrollbar jump can move beyond the observer's margin before its
    // callback. Fall back to the full list if no nearby post is visible.
    // IntersectionObserver resolves percentage root margins against width.
    const jumped = Math.abs(window.scrollY - spot.lastScrollY) > SPOT_NEARBY_MARGIN;
    const nearby = !jumped && bestFocus(spot.nearby);
    if (nearby) return nearby;
    const tweets = listRootTweets();
    return bestFocus(tweets) || tweets[0] || null;
  }

  function bestFocus(tweets) {
    const mid = window.innerHeight * 0.38;
    let best = null;
    let bestScore = Infinity;
    for (const tweet of tweets) {
      const box = focusBounds(tweet);
      if (!box || box.bottom < 72 || box.top > window.innerHeight - 60) continue;
      const head = tweetFocusHead(tweet);
      if (!head || tweetVisibleScore(tweet, box) < 24) continue;
      const dist = Math.abs((head.top + head.bottom) / 2 - mid);
      if (dist < bestScore || (dist === bestScore && (best.compareDocumentPosition(tweet) & Node.DOCUMENT_POSITION_PRECEDING))) {
        bestScore = dist;
        best = tweet;
      }
    }
    return best;
  }

  function tweetOverlappingBand() {
    const tweets = listRootTweets();
    const top = spot.bandTop;
    const bottom = spot.bandTop + spot.bandH;
    let best = null;
    let bestOverlap = 0;
    for (const tweet of tweets) {
      const rect = tweetContentRect(tweet);
      if (!rect) continue;
      const overlap = Math.min(rect.bottom, bottom) - Math.max(rect.top, top);
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        best = tweet;
      }
    }
    return best;
  }

  function syncSpotChrome() {
    const root = spot.root;
    if (!root) return;
    applySpotPaper(root);
    const paper = currentSpotPaper();
    root.querySelectorAll("[data-paper]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.paper === paper.id ? "true" : "false");
      btn.dataset.mix = settings.spotMix.includes(btn.dataset.paper) ? "1" : "0";
    });
    const followBtn = root.querySelector("[data-follow]");
    if (followBtn) {
      followBtn.setAttribute("aria-pressed", spot.follow ? "true" : "false");
      followBtn.textContent = spot.follow ? "跟随中" : "跟随鼠标";
    }
    const height = root.querySelector("[data-bh]");
    if (height) height.value = String(settings.spotHeight);
    const label = root.querySelector("[data-hv]");
    if (label) label.textContent = `${settings.spotHeight}px`;
  }

  function syncSettingsSpotControls() {
    const panel = document.getElementById("x2img-panel");
    if (!panel) return;
    const paper = currentSpotPaper();
    panel.querySelectorAll("[data-paper]").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.paper === paper.id ? "true" : "false");
      btn.dataset.mix = settings.spotMix.includes(btn.dataset.paper) ? "1" : "0";
    });
    const height = panel.querySelector('[data-k="spotHeight"]');
    if (height) height.value = String(settings.spotHeight);
    const label = panel.querySelector("[data-hv]");
    if (label) label.textContent = `${settings.spotHeight}px`;
    const follow = panel.querySelector('[data-k="spotFollow"]');
    if (follow) follow.checked = spot.follow;
  }

  function setFollow(on) {
    spot.follow = Boolean(on);
    settings.spotFollow = spot.follow;
    spot.lastLine = null;
    paintSpot();
    syncSpotChrome();
    syncSettingsSpotControls();
  }

  function spotScroller() {
    const start = document.querySelector('article[data-testid="tweet"]') || document.body;
    let node = start;
    while (node && node !== document.documentElement) {
      const style = getComputedStyle(node);
      if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 20) return node;
      node = node.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }

  function stepTweet(dir) {
    spot.windowed = false;
    const tweets = listRootTweets();
    if (!tweets.length) return;
    let idx = spot.sourceEl ? tweets.indexOf(spot.sourceEl) : -1;
    if (idx < 0) {
      const current = pickFocusedTweet();
      idx = current ? tweets.indexOf(current) : 0;
    }
    const next = tweets[idx + dir];
    if (!next) {
      spotScroller().scrollBy({ top: dir * Math.round(window.innerHeight * 0.55), left: 0, behavior: "instant" });
      const again = listRootTweets();
      const fallback = again[Math.max(0, Math.min(again.length - 1, idx + dir))] || pickFocusedTweet();
      if (fallback) applyTweetBand(fallback, { snap: true, scroll: true });
      return;
    }
    applyTweetBand(next, { snap: true, scroll: true });
  }

  function syncSpotToTimeline() {
    if (!spot.root || spot.drag || spot.follow) {
      if (spot.root && !spot.drag) paintSpot();
      return;
    }
    const tweet = pickFocusedTweet();
    if (tweet !== spot.sourceEl) spot.windowed = false;
    if (tweet) applyTweetBand(tweet, { snap: false });
    else paintSpot();
  }

  function onSpotScroll() {
    if (!spot.root) return;
    if (spot.scrollTick) return;
    spot.scrollTick = requestAnimationFrame(() => {
      spot.scrollTick = 0;
      syncSpotToTimeline();
      spot.lastScrollY = window.scrollY;
    });
  }

  function onSpotPointerMove(e) {
    if (spot.drag) {
      spot.bandTop = spot.drag.top + (e.clientY - spot.drag.y);
      paintSpot();
      return;
    }
    if (!spot.follow || !spot.root || e.pointerType !== "mouse") return;
    if (e.target.closest?.(".dock,.tune,.grip")) return;
    const article = rootTweetFrom(document.elementFromPoint(e.clientX, e.clientY));
    if (!article || isSpotChrome(article)) return;
    if (article === spot.sourceEl) return;
    spot.windowed = false;
    applyTweetBand(article, { snap: true });
  }

  function onSpotPointerUp() {
    if (!spot.drag) return;
    spot.drag = null;
    spot.windowed = false;
    const tweet = tweetOverlappingBand() || pickFocusedTweet();
    if (tweet) applyTweetBand(tweet, { snap: true });
    else paintSpot();
  }

  function onSpotClick(e) {
    if (!spot.root || spot.drag || spot.follow) return;
    if (e.button !== 0 || !e.shiftKey) return;
    if (isSpotChrome(e.target)) return;
    const article = rootTweetFrom(e.target);
    if (!article) return;
    e.preventDefault();
    e.stopPropagation();
    if (isLongTweet(article) && mainTweetText(article)?.contains(e.target)) {
      const rect = sentenceRectFromPoint(e.clientX, e.clientY);
      if (rect) {
        spot.sourceEl = article;
        spot.windowed = true;
        snapToRect(rect);
        return;
      }
    }
    spot.windowed = false;
    applyTweetBand(article, { snap: true });
  }

  function editingText() {
    return activeFilterMenu || dialogIds.some(id => document.getElementById(id)) || document.activeElement?.isContentEditable ||
      document.activeElement?.closest("[data-xink-selection], [data-x2img-result], [data-x2img-translation-preview]") ||
      document.activeElement?.matches("input, textarea, select, [data-x2img-ai-settings], [data-x2img-composer]");
  }

  function onSpotKey(e) {
    if (!spot.root || e.isComposing || document.getElementById("x2img-panel")) return;
    if (e.key === "Escape" && document.querySelector("[data-xink-selection]")) return;
    if (editingText()) return;
    if (e.key === "Escape") {
      e.preventDefault();
      const tune = spot.root.querySelector(".tune.on");
      if (tune) {
        tune.classList.remove("on");
        return;
      }
      closeSpot();
      return;
    }
    if ((e.key === "f" || e.key === "F") && !e.altKey && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      setFollow(!spot.follow);
      return;
    }
    if (e.key === "j" || e.key === "J" || e.key === "ArrowDown") {
      e.preventDefault();
      stepTweet(1);
      return;
    }
    if (e.key === "k" || e.key === "K" || e.key === "ArrowUp") {
      e.preventDefault();
      stepTweet(-1);
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[1-7]$/.test(e.key)) {
      e.preventDefault();
      setSpotPaper(SPOT_PAPER_IDS[Number(e.key) - 1], e.shiftKey);
    }
  }

  function bindSpotChrome(root) {
    root.querySelector(".grip")?.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      if (spot.follow) setFollow(false);
      spot.drag = { y: e.clientY, top: spot.bandTop };
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      paintSpot();
    });
    root.querySelectorAll("[data-paper]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        setSpotPaper(btn.dataset.paper, e.shiftKey);
      });
    });
    root.querySelector("[data-follow]")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setFollow(!spot.follow);
    });
    root.querySelector("[data-tune]")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      root.querySelector(".tune")?.classList.toggle("on");
    });
    root.querySelector("[data-close]")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeSpot();
    });
    root.querySelector("[data-bh]")?.addEventListener("input", (e) => {
      setSpotHeight(e.target.value);
    });
    root.querySelector("[data-spot-reset]")?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      resetSpotSettings();
    });
  }

  function openSpot() {
    if (spot.root) {
      paintSpot();
      return;
    }
    const root = document.createElement("div");
    root.id = "x2img-spot";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", ui("聚光阅读", "Spotlight"));
    root.innerHTML = `
      <div class="veil" aria-hidden="true"></div>
      <div class="bandbox" aria-hidden="true"></div>
      <div class="grip" aria-hidden="true"></div>
      <div class="dock">
        <button type="button" class="tbtn" data-close>退出</button>
      </div>
    `;
    spot.root = root;
    spot.follow = settings.spotFollow;
    spot.drag = null;
    spot.sourceEl = null;
    spot.lastScrollY = window.scrollY;
    spot.lastLine = null;
    spot.windowed = false;
    document.documentElement.appendChild(root);
    bindSpotChrome(root);
    spot.observer = new IntersectionObserver((entries, observer) => {
      if (observer !== spot.observer) return;
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target.isConnected) spot.nearby.add(target);
        else spot.nearby.delete(target);
      }
    }, { rootMargin: `${SPOT_NEARBY_MARGIN}px 0px` });
    for (const article of document.querySelectorAll('article[data-testid="tweet"]')) {
      if (isRootTweet(article)) spot.observer.observe(article);
    }
    spot.bandH = settings.spotHeight;
    spot.bandTop = Math.round(window.innerHeight * 0.42) - Math.round(settings.spotHeight / 2);
    paintSpot();
    syncSpotChrome();
    window.addEventListener("pointermove", onSpotPointerMove);
    window.addEventListener("pointerup", onSpotPointerUp);
    window.addEventListener("pointercancel", onSpotPointerUp);
    window.addEventListener("keydown", onSpotKey, true);
    window.addEventListener("resize", paintSpot);
    window.addEventListener("scroll", onSpotScroll, true);
    document.addEventListener("click", onSpotClick, true);
    syncNavSpot();
  }

  function closeSpot() {
    if (!spot.root) return;
    window.removeEventListener("pointermove", onSpotPointerMove);
    window.removeEventListener("pointerup", onSpotPointerUp);
    window.removeEventListener("pointercancel", onSpotPointerUp);
    window.removeEventListener("keydown", onSpotKey, true);
    window.removeEventListener("resize", paintSpot);
    window.removeEventListener("scroll", onSpotScroll, true);
    document.removeEventListener("click", onSpotClick, true);
    if (spot.scrollTick) cancelAnimationFrame(spot.scrollTick);
    spot.observer.disconnect();
    spot.observer = null;
    spot.nearby.clear();
    clearTimeout(spot.snapTimer);
    spot.root.remove();
    spot.root = null;
    spot.follow = false;
    spot.drag = null;
    spot.sourceEl = null;
    spot.lastLine = null;
    spot.scrollTick = 0;
    spot.windowed = false;
    syncNavSpot();
  }

  function firstVisibleTweet() {
    const tweets = listRootTweets();
    const mid = window.innerHeight * 0.42;
    let best = null;
    let bestDist = Infinity;
    for (const article of tweets) {
      const rect = tweetContentRect(article);
      if (!rect) continue;
      if (rect.bottom < 72 || rect.top > window.innerHeight - 72) continue;
      const dist = Math.abs((rect.top + rect.bottom) / 2 - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = article;
      }
    }
    return best || tweets[0] || null;
  }

  function toggleSpot() {
    if (spot.root) {
      closeSpot();
      return;
    }
    openSpot();
    const article = firstVisibleTweet();
    if (article) snapToArticle(article);
  }

  function closeSettingsPanel() {
    const panel = document.getElementById("x2img-panel");
    if (panel && !panel.dispatchEvent(new Event("xink-before-close", { cancelable: true }))) return false;
    panel?.dispatchEvent(new Event("x2img-flush"));
    panel?.close();
    panel?.remove();
    if (panel) checkReadingArea();
    return true;
  }

  function ui(zh, en) {
    return settings.uiLanguage === "en" ? en : zh;
  }

  function pageTheme() {
    const [r, g, b] = pagePaperRGB();
    if (r + g + b < 30) return "black";
    return r * 299 + g * 587 + b * 114 < 128000 ? "dim" : "light";
  }

  function panelTheme() {
    return settings.panelTheme === "auto" ? pageTheme() : settings.panelTheme;
  }

  function refreshToolLabels() {
    function label(selector, text) {
      for (const button of document.querySelectorAll(selector)) {
        button.title = text;
        button.setAttribute("aria-label", text);
      }
    }
    label("[data-x2img-action] button", ui("复制图卡 · 右键或长按编辑", "Copy card · Right-click or hold to edit"));
    label("[data-x2img-download] button", ui("下载媒体", "Download media"));
    label("button[data-x2img-filter]", ui("复制与导出、快捷过滤", "Copy, export and filter"));
    label("button[data-xink-translate]", ui("翻译贴文", "Translate post"));
    label("button[data-xink-translate][aria-busy=true]", ui("取消翻译", "Cancel translation"));
    label("button[data-x2img-summary]", ui("AI 总结 · 右键追问或拟回复", "Summarize · Right-click to ask or draft a reply"));
    label("button[data-xink-reply]", ui("AI 回复", "Draft AI reply"));
    label("button[data-xink-reply][aria-expanded=true]", ui("收起 AI 回复", "Hide AI reply"));
    label("button[data-xink-reply][aria-busy=true]", ui("取消 AI 回复", "Cancel AI reply"));
    const thread = document.querySelector("button[data-xink-thread]");
    if (thread) {
      const count = thread.dataset.xinkThread.split(",").length;
      label("button[data-xink-thread]", ui(`总结作者线程（${count} 条）`, `Summarize thread (${count} posts)`));
    }
    label(":is([data-x2img-summary],[data-xink-thread])[aria-expanded=true]", ui("收起总结", "Hide summary"));
    label(":is([data-x2img-summary],[data-xink-thread])[aria-busy=true]", ui("取消总结", "Cancel summary"));
    document.querySelector("[data-x2img-nav-spot]")?.remove();
    mountNavSpot();
    activeFilterMenu?.close();
  }

  function syncAppearance() {
    if (document.hidden) return;
    const root = document.documentElement;
    const page = pageTheme();
    const theme = settings.panelTheme === "auto" ? page : settings.panelTheme;
    if (root.dataset.xinkPage !== page) {
      root.dataset.xinkPage = page;
      if (spot.root) syncSpotChrome();
      for (const tools of document.querySelectorAll("[data-x2img-tools]")) {
        const article = tools.closest("article");
        if (article) scheduleColor(tools, findMountAnchor(article)?.querySelector("svg"));
      }
      for (const panel of document.querySelectorAll("[data-xink-translation], [data-xink-full], [data-x2img-result]")) {
        const article = panel.closest("article");
        if (article) scheduleColor(panel, article.querySelector("[data-x2img-source]") || mainTweetText(article));
      }
      document.querySelectorAll("[data-xink-tags]").forEach(node => node.toggleAttribute("data-dark", page !== "light"));
      document.querySelectorAll("[data-xink-watched]").forEach(node => node.toggleAttribute("data-dark-watch", page !== "light"));
      document.querySelectorAll("[data-x2img-filter-bar]").forEach(node => node.toggleAttribute("data-light", page === "light"));
    }
    if (root.dataset.xinkLang !== settings.uiLanguage) {
      if (root.dataset.xinkLang) refreshToolLabels();
      root.dataset.xinkLang = settings.uiLanguage;
    }
    if (root.dataset.xinkTheme === theme) return;
    root.dataset.xinkTheme = theme;
    document.querySelectorAll(surfaces).forEach(node => { node.dataset.theme = theme; });
    document.querySelectorAll("#x2img-filter-menu [data-theme]").forEach(node => { node.dataset.theme = theme; });
  }

  // Lucide icons, inline for offline userscript installs.
  const panelIcons = {
    general: "M4 5h16M4 12h16M4 19h16M8 3v4m8 3v4m-8 3v4",
    filter: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11ZM9 12l2 2 4-4",
    ai: "m10 3 2.5 7L20 12.5 12.5 15 10 22l-2.5-7L1 12.5 7.5 10 10 3ZM19 2v6m-3-3h6",
    translate: "m5 8 6 6m-7 0 6-6 2-4M2 5h12M7 2v3m5 17 5-11 5 11m-8-4h6",
    media: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8.5 7a1.5 1.5 0 1 0 .01 0M21 15l-5-5L5 21",
    reading: "M12 7c-3-3-7-3-10-2v14c3-1 7-1 10 2 3-3 7-3 10-2V5c-3-1-7-1-10 2Zm0 0v14",
    data: "M3 5a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0",
    close: "M6 6l12 12M18 6 6 18", download: "M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5",
    copy: "M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM5 16q-2 0-2-2V5q0-2 2-2h9q2 0 2 2",
    fold: "M3 7h18M3 17h18M9 2l3 3 3-3M9 22l3-3 3 3",
    check: "M4 12l5 5L20 6", undo: "M9 14 4 9l5-5M4 9h10a5 5 0 0 1 0 10H11",
    mute: "M11 5 6 9H3v6h3l5 4V5Zm5 5 5 5m0-5-5 5",
    upload: "M12 15V3m-5 5 5-5 5 5M3 15v5h18v-5", clear: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7",
    light: "M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    dim: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z", black: "M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0",
    auto: "M2 4h20v13H2ZM12 17v4m-4 0h8",
  };

  function panelIcon(name) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${panelIcons[name]}"/></svg>`;
  }

  function settingsMarkup() {
    const sections = {
      general: ui("通用设置", "General"), filter: ui("内容净化", "Filters"), ai: ui("AI 助手", "AI assistant"),
      translate: ui("翻译设置", "Translation"), media: ui("图卡与媒体", "Cards & media"),
      reading: ui("阅读增强", "Reading"), data: ui("数据管理", "Data"),
    };
    const toggle = (key, label, on = settings[key]) => `<label class="row">${label}<input type="checkbox" data-k="${key}" ${on ? "checked" : ""}></label>`;
    const select = (key, label, choices) => `<label class="row">${label}<select data-k="${key}">${Object.entries(choices).map(([value, text]) =>
      `<option value="${value}" ${settings[key] === value ? "selected" : ""}>${text}</option>`).join("")}</select></label>`;
    const list = (key, label) => `<label>${label}<textarea data-k="${key}">${escapeHtml(settings[key].join("\n"))}</textarea></label>`;
    const shortcut = { "": ui("关闭", "Off") };
    for (const key of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") shortcut[key] = `Alt + ${key}`;
    const themes = {
      auto: [ui("跟随 X", "Match X"), "var(--hover)", "var(--ink)"], light: [ui("浅色", "Light"), "#fff", "#0f1419"],
      dim: [ui("深色", "Dim"), "#15202b", "#fff"], black: [ui("纯黑", "Black"), "#000", "#fff"],
    };
    const zones = ENGLISH_ZONES;
    const reading = { autoExpand: "Expand long posts", markRead: "Mark read posts", resumeReading: "Restore timeline position", trends: "Hide trends", suggestions: "Hide account suggestions", grok: "Hide Grok", premium: "Hide Premium" };
    const clear = (attr, label) => `<button class="link" ${attr}>${panelIcon("clear")}${label}</button>`;
    return `
      <div class="brand">Xink <small>v0.36.0</small></div>
      <div class="head"><button class="x" data-close aria-label="${ui("关闭", "Close")}" title="Esc">${panelIcon("close")}</button>
        <h2 id="xink-title"></h2><output role="status"></output></div>
      <div role="tablist" aria-label="${ui("设置", "Settings")}">${Object.entries(sections).map(([key, label]) =>
        `<button role="tab" data-tab="${key}" id="xink-tab-${key}" aria-controls="xink-page-${key}">${panelIcon(key)}${label}</button>`).join("")}</div>
      <div class="body">
        <section data-page="general">
          <h3>${ui("外观", "Appearance")}</h3>
          <div class="themes">${Object.entries(themes).map(([key, [name, bg, color]]) => `<button data-theme-choice="${key}" aria-pressed="${settings.panelTheme === key}"><i style="--swatch:${bg};--sample:${color}">${panelIcon(key)}</i>${name}</button>`).join("")}</div>
          ${select("uiLanguage", ui("界面语言", "Interface language"), { zh: "简体中文", en: "English" })}
          <h3>${ui("快捷键", "Keyboard shortcuts")}</h3>
          ${select("settingsShortcut", ui("打开设置", "Open settings"), shortcut)}
          ${select("spotShortcut", ui("聚光阅读", "Spotlight"), shortcut)}
        </section>
        <section data-page="filter">
          <h3 data-filters>${ui("过滤规则", "Rules")}</h3>
          ${toggle("hideAdult", ui("折叠成人推广和引流贴文", "Collapse adult spam and bait"))}
          ${toggle("hideAds", ui("过滤广告和 Premium 推销", "Hide ads and Premium offers"))}
          ${toggle("hideDuplicates", ui("折叠不同账号的重复贴文", "Collapse duplicate posts"))}
          ${select("duplicateLevel", ui("去重强度", "Duplicate matching"), { exact: ui("仅相同正文", "Exact"), balanced: ui("均衡 · 95%", "Balanced · 95%"), broad: ui("宽泛 · 85%", "Broad · 85%") })}
          ${toggle("hideWeakReplies", ui("折叠重复表情、套话和引流回复", "Collapse repetitive emoji, stock replies and bait"))}
          ${select("languageMode", ui("按贴文语言过滤", "Filter by post language"), { off: ui("关闭", "Off"), hide: ui("折叠所选语言", "Hide selected"), only: ui("仅显示所选语言", "Only selected") })}
          <div data-language-list ${settings.languageMode === "off" ? "hidden" : ""}>
            <p>${ui("按 X 标记的语言判断。未选择语言或语言未知时保留贴文。", "Uses X’s language tags. Unknown languages and an empty selection keep posts visible.")}</p>
            <div class="zones">${Object.entries(filterLanguages).map(([code, names]) => toggle(`lang-${code}`, ui(...names), settings.filterLanguages.includes(code))).join("")}</div>
          </div>
          ${toggle("skipFollowing", ui("已关注账号跳过引流检测", "Skip spam checks for followed accounts"))}
          ${select("adultLevel", ui("过滤强度", "Sensitivity"), { balanced: ui("均衡", "Balanced"), conservative: ui("保守", "Conservative") })}
          <h3>${ui("自动过滤范围", "Filter locations")}</h3>
          <div class="zones">${Object.entries(FILTER_ZONES).map(([key, name]) => toggle(`zone-${key}`, ui(name, zones[key]), settings.filterZones[key])).join("")}</div>
          <h3>${ui("时间线规则", "Timeline rules")}</h3>
          <p>${ui("作者、关键词或语言至少填一项。排除词优先，关键词忽略大小写和空白。高亮需命中关键词。每帖最多三个标签。", "Enter an author, keyword or language. Exclusions win. Keywords ignore case and spaces. Highlights require a matching keyword. Up to three labels per post.")}</p>
          <form data-rule-form autocomplete="off">
            <label>${ui("匹配方式", "Match")}<select name="mode"><option value="all">${ui("全部满足", "All conditions")}</option><option value="any">${ui("任一满足", "Any condition")}</option></select></label>
            <label>${ui("贴文语言", "Post language")}<select name="language"><option value="">${ui("不限", "Any")}</option>${Object.entries(filterLanguages).map(([code, names]) => `<option value="${code}">${ui(...names)}</option>`).join("")}</select></label>
            <label>${ui("作者", "Author")}<input type="text" name="author" maxlength="16" placeholder="@handle"></label>
            <label>${ui("正文关键词", "Body keyword")}<input type="text" name="word" maxlength="80"></label>
            <label>${ui("第二个关键词", "Second keyword")}<input type="text" name="second" maxlength="80"></label>
            <label>${ui("排除含此词的贴文", "Exclude posts containing")}<input type="text" name="exclude" maxlength="80"></label>
            <label>${ui("分区", "Location")}<select name="zone"><option value="all">${ui("全部分区", "All")}</option>${Object.entries(FILTER_ZONES).map(([key, name]) => `<option value="${key}">${ui(name, zones[key])}</option>`).join("")}</select></label>
            <label>${ui("动作", "Action")}<select name="action"><option value="highlight">${ui("关注并高亮", "Watch and highlight")}</option><option value="tag">${ui("添加标签", "Label")}</option><option value="fold">${ui("折叠贴文", "Collapse")}</option></select></label>
            <label hidden>${ui("标签文字", "Label text")}<input type="text" name="tag" maxlength="16" placeholder="${ui("纯文本，最多 16 个 UTF-16 单元", "Plain text, 16 UTF-16 units")}"></label>
            <div><button type="submit">${ui("保存规则", "Save rule")}</button><button type="button" name="preview" class="link">${ui("预览命中", "Preview matches")}</button><button type="button" name="cancel" class="link">${ui("重置", "Reset")}</button></div>
          </form><div data-rule-preview role="status"></div><div data-rules></div>
          <h3>${ui("本地规则", "Local lists")}</h3>
          <p class="hint">${ui("每行一项。白名单优先，也会揭开成人内容提示。", "One entry per line. Allowed accounts also bypass adult warnings.")}</p>
          ${list("customWords", ui("屏蔽词", "Muted words"))}${list("blockedHandles", ui("屏蔽账号", "Muted accounts"))}${list("whitelist", ui("账号白名单", "Allowed accounts"))}
          <div data-temporary></div>${clear("data-clear-feedback", ui("清除误判放行记录", "Clear false-positive exceptions"))}
        </section>
        <section data-page="ai"><div data-service="ai"></div></section>
        <section data-page="translate"><div data-service="translate"></div></section>
        <section data-page="media">
          <h3>${ui("图卡", "Image cards")}</h3>
          ${select("cardTheme", ui("图卡外观", "Card theme"), { auto: themes.auto[0], light: themes.light[0], dark: themes.dim[0] })}
          ${select("cardTemplate", ui("默认模板", "Default template"), Object.fromEntries(Object.entries(CARD_TEMPLATES).map(([id, names]) => [id, ui(...names)])))}
          <p>${ui("单击图卡按钮复制，右键或长按可预览、编辑及合并线程。", "Click to copy. Right-click or hold to edit a card or combine a thread.")}</p>
          ${toggle("showQr", ui("显示二维码", "Show QR code"))}${toggle("showStats", ui("显示互动数", "Show engagement counts"))}
          <h3>${ui("媒体下载", "Media downloads")}</h3>
          <button class="link" data-manage-media>${ui("媒体管理与下载队列", "Media and download queue")}</button>
          ${toggle("mediaDownload", ui("下载图片、视频和 GIF", "Download photos, videos and GIFs"))}${toggle("zipMulti", ui("多个媒体打包为 ZIP", "Bundle multiple files as ZIP"))}
          <label>${ui("文件名模板", "Filename pattern")}<input type="text" data-k="fileName" maxlength="180" value="${escapeHtml(settings.fileName)}"></label>
          <div class="hint">{handle}　{id}　{name}　{date}　{n}</div>
          <h3>${ui("媒体显示", "Display")}</h3>${toggle("mediaGrid", ui("多媒体网格视图", "Media grid"))}${toggle("unmaskAge", ui("本地去掉年龄遮罩", "Remove age covers locally"))}
        </section>
        <section data-page="reading">
          <h3>${ui("时间线", "Timeline")}</h3>
          ${Object.entries(readingOptions).map(([key, name]) => toggle(key, ui(name, reading[key]))).join("")}
          <h3>${ui("聚光阅读", "Spotlight")}</h3>
          ${toggle("readingBand", ui("显示聚光入口", "Show spotlight in navigation"))}
          <div class="papers">${paperButtonsHtml()}</div>
          <label class="slide">${ui("长帖高度", "Long post height")}<input type="range" data-k="spotHeight" min="56" max="260" value="${settings.spotHeight}"><b data-hv>${settings.spotHeight}px</b></label>
          ${toggle("spotFollow", ui("跟随鼠标（本次）", "Follow pointer this session"), spot.follow)}
          <button class="link" data-spot-reset>${ui("恢复聚光默认设置", "Reset spotlight")}</button>
        </section>
        <section data-page="data">
          <h3>${ui("使用统计", "Usage")}</h3><div data-stats></div><div data-usage></div><div data-history></div>
          <h3>${ui("配置备份", "Settings backup")}</h3>
          <p class="hint">${ui("包含通用设置、长期过滤规则、图卡与阅读偏好。AI 与翻译配置、密钥和已读记录仅保留在本机。", "Includes general settings, permanent filters, cards and reading preferences. AI and translation settings, keys and read markers stay on this device.")}</p>
          <label class="row">${ui("备份含作者和关键词。另附私人标签规则", "Backups include authors and keywords. Include private label rules")}<input type="checkbox" data-export-tags></label>
          <div class="tools"><button class="link" data-export>${panelIcon("download")}${ui("导出配置", "Export settings")}</button>
          <button class="link" data-import>${panelIcon("upload")}${ui("导入配置", "Import settings")}</button><input type="file" hidden accept=".json,application/json"></div>
          <h3>${ui("本地数据", "Local data")}</h3><div class="tools">${clear("data-clear-cache", ui("清除当前页缓存", "Clear page caches"))}${clear("data-clear-read", ui("清除已读记录", "Clear read markers"))}</div>
        </section>
      </div>`;
  }

  function openSettingsPanel(initial = "general") {
    activeFilterMenu?.close();
    if (!closeSettingsPanel()) return;
    loadSettings();
    const panel = document.createElement("dialog");
    panel.id = "x2img-panel";
    panel.lang = settings.uiLanguage === "en" ? "en" : "zh-CN";
    panel.dataset.theme = panelTheme();
    panel.setAttribute("aria-labelledby", "xink-title");
    panel.innerHTML = settingsMarkup();
    const status = panel.querySelector("output");
    const tabs = [...panel.querySelectorAll("[data-tab]")];
    const sections = [...panel.querySelectorAll("[data-page]")];
    for (const section of sections) {
      section.hidden = true;
      section.id = `xink-page-${section.dataset.page}`;
      section.setAttribute("role", "tabpanel");
      section.setAttribute("aria-labelledby", `xink-tab-${section.dataset.page}`);
    }
    const body = panel.querySelector(".body");
    const pending = {};
    let timer;
    function flush() {
      clearTimeout(timer);
      if (!Object.keys(pending).length) return;
      saveSettings(pending);
      for (const key of Object.keys(pending)) delete pending[key];
      status.textContent = ui("已保存", "Saved");
    }
    panel.querySelector("[data-manage-media]").onclick = event => { if (event.isTrusted) openMedia(); };
    setupRules(panel, status, flush);
    panel.addEventListener("x2img-flush", flush);
    panel.oncancel = (event) => { event.preventDefault(); closeSettingsPanel(); };
    panel.addEventListener("keydown", (event) => event.stopPropagation());
    function showHistory() {
      const count = readHistory().length;
      panel.querySelector("[data-history]").textContent = ui(`本机已读记录 ${count} 条`, `Read posts on this device: ${count}`);
    }
    function selectTab(tab) {
      flush();
      status.textContent = "";
      const page = tab.dataset.tab;
      panel.dataset.current = page;
      if (page === "data") {
        stats = null;
        showStats();
        showHistory();
      }
      panel.querySelector("h2").textContent = tab.textContent;
      for (const other of tabs) {
        other.tabIndex = tab === other ? 0 : -1;
        other.setAttribute("aria-selected", String(tab === other));
      }
      for (const section of sections) {
        section.hidden = page !== section.dataset.page;
      }
      body.scrollTop = 0;
      tab.focus({ preventScroll: true });
      tab.scrollIntoView({ block: "nearest", inline: "nearest" });
      panel.dispatchEvent(new CustomEvent("xink-settings-page", { bubbles: true }));
    }
    for (const [index, tab] of tabs.entries()) {
      tab.onclick = () => selectTab(tab);
      tab.onkeydown = (event) => {
        const offsets = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, Home: -index, End: tabs.length - index - 1 };
        if (!Object.hasOwn(offsets, event.key)) return;
        event.preventDefault();
        selectTab(tabs[(index + tabs.length + offsets[event.key]) % tabs.length]);
      };
    }
    panel.querySelectorAll("[data-theme-choice]").forEach((button) => {
      button.onclick = () => {
        pending.panelTheme = button.dataset.themeChoice;
        flush();
        panel.dataset.theme = panelTheme();
        panel.querySelectorAll("[data-theme-choice]").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
      };
    });
    panel.querySelectorAll("[data-k]").forEach((field) => {
      const key = field.dataset.k;
      if (key === "spotHeight" || key === "spotFollow") return;
      const text = field.tagName === "TEXTAREA" || field.type === "text";
      field.addEventListener(text ? "input" : "change", () => {
        if (key === "uiLanguage") {
          if (!closeSettingsPanel()) {
            field.value = settings.uiLanguage;
            return;
          }
          saveSettings({ uiLanguage: field.value });
          openSettingsPanel();
          return;
        }
        if (key.endsWith("Shortcut") && field.value && field.value === settings[key === "spotShortcut" ? "settingsShortcut" : "spotShortcut"]) {
          field.value = settings[key];
          status.textContent = ui("快捷键已占用", "Shortcut in use");
          return;
        }
        if (key === "languageMode") panel.querySelector("[data-language-list]").hidden = field.value === "off";
        if (key.startsWith("lang-")) {
          pending.filterLanguages = [...panel.querySelectorAll("[data-language-list] input:checked")].map(input => input.dataset.k.slice(5));
        } else if (key.startsWith("zone-")) pending.filterZones = { ...settings.filterZones, [key.slice(5)]: field.checked };
        else pending[key] = field.type === "checkbox" ? field.checked : field.value;
        if (text) {
          clearTimeout(timer);
          timer = setTimeout(flush, 300);
        } else flush();
        if (key === "readingBand" && !settings.readingBand) closeSpot();
      });
    });
    panel.querySelectorAll("[data-paper]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        setSpotPaper(btn.dataset.paper, e.shiftKey);
      });
    });
    panel.querySelector('[data-k="spotHeight"]')?.addEventListener("input", (e) => {
      setSpotHeight(e.target.value);
    });
    panel.querySelector('[data-k="spotFollow"]')?.addEventListener("change", (e) => {
      setFollow(e.target.checked);
    });
    panel.querySelector("[data-spot-reset]")?.addEventListener("click", (e) => {
      e.preventDefault();
      resetSpotSettings();
    });
    panel.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeSettingsPanel));
    document.documentElement.appendChild(panel);
    panel.showModal();
    checkReadingArea();
    selectTab(tabs.find((tab) => tab.dataset.tab === initial) || tabs[0]);
    const fileInput = panel.querySelector('[type="file"]');
    panel.querySelector("[data-export]").onclick = (event) => {
      if (!event.isTrusted) return;
      const current = loadSettings();
      const values = Object.fromEntries(backupKeys.map(key => [key, validPreference(key, current[key]) ? current[key] : DEFAULT_SETTINGS[key]]));
      if (!panel.querySelector("[data-export-tags]").checked) values.rules = values.rules.filter(rule => rule.action !== "tag");
      const json = JSON.stringify({ format: "xink-settings", version: 1, settings: values }, null, 2);
      downloadBlob(new Blob([json], { type: "application/json" }), "xink-settings.json");
    };
    panel.querySelector("[data-import]").onclick = () => fileInput.click();
    fileInput.onchange = async () => {
      const file = fileInput.files[0];
      fileInput.value = "";
      if (!file) return;
      let values;
      try {
        if (file.size > 1024 * 1024) throw new Error("Oversized backup");
        values = parseBackup(await file.text());
      } catch {
        status.textContent = ui("配置文件无效", "Invalid backup");
        return;
      }
      const replaceLabels = values.rules.some(rule => rule.action === "tag");
      const message = replaceLabels ? ui("备份包含标签，将覆盖所有设置和规则，继续吗？", "Replace preferences and rules including labels?") :
        ui("用备份覆盖通用设置、过滤规则、图卡与阅读偏好？本机标签会保留。", "Replace preferences and rules? Local labels will be kept.");
      if (!panel.open || !confirm(message)) return;
      if (!replaceLabels) {
        values.rules = [...values.rules, ...loadSettings().rules.filter(rule => rule.action === "tag")];
        if (values.rules.length > 80) {
          status.textContent = ui("保留标签后超过 80 条规则，请先清理", "Over 80 rules including local labels. Remove some rules first.");
          return;
        }
      }
      if (!closeSettingsPanel()) return;
      saveSettings(values);
      refreshSpotPreferences();
      openSettingsPanel("data");
      document.querySelector("#x2img-panel output").textContent = ui("配置已导入", "Settings imported");
    };
    panel.querySelector("[data-clear-cache]").onclick = (event) => {
      if (!event.isTrusted) return;
      recentPosts.clear();
      status.textContent = ui("已清除当前页缓存", "Page caches cleared");
    };
    panel.querySelector("[data-clear-read]").onclick = event => {
      if (!event.isTrusted) return;
      readIds.clear();
      writeStore(READ_KEY, "[]");
      showHistory();
      refreshReadState();
      status.textContent = ui("已清除已读记录", "Read markers cleared");
    };
    panel.querySelector("[data-clear-feedback]").onclick = event => {
      if (!event.isTrusted) return;
      saveSettings({ exceptions: [] });
      status.textContent = ui("已清除放行记录", "Exceptions cleared");
    };
    stats = null;
    showStats();
    renderTemporary();
  }

  function refreshSpotPreferences() {
    if (!settings.readingBand) closeSpot();
    else if (spot.root) {
      if (spot.windowed) spot.bandH = settings.spotHeight;
      paintSpot();
      syncSpotChrome();
    }
  }

  let refreshTimeline;
  function boot() {
    loadSettings();
    let themeFrame = 0;
    let readStateDirty = false;
    const themeObserver = new MutationObserver(() => {
      if (themeFrame || document.hidden) return;
      themeFrame = requestAnimationFrame(() => { themeFrame = 0; syncAppearance(); });
    });
    let themeColumn;
    function observeTheme() {
      const column = document.querySelector('[data-testid="primaryColumn"]');
      if (column === themeColumn) return;
      themeColumn = column;
      themeObserver.disconnect();
      for (const node of [document.documentElement, document.body, column]) {
        if (node) themeObserver.observe(node, { attributeFilter: ["style", "class"] });
      }
      syncAppearance();
    }
    window.addEventListener("storage", event => {
      if (event.key === READ_KEY) {
        readIds.clear();
        for (const id of readHistory()) readIds.add(id);
        if (settings.markRead) {
          if (document.hidden) readStateDirty = true;
          else refreshReadState();
        }
      } else if (event.key === SETTINGS_KEY) {
        const before = settings;
        loadSettings();
        refreshSpotPreferences();
        applySettingChanges(before);
        const output = document.querySelector("#x2img-panel output");
        if (output) output.textContent = ui("其他标签页已更新，请重新打开设置", "Changes in another tab. Reopen settings.");
      }
    });
    document.addEventListener("xink-open-service", event => {
      if (event.detail !== "ai" && event.detail !== "translate") return;
      event.preventDefault();
      const tab = document.querySelector(`#x2img-panel [data-tab="${event.detail}"]`);
      if (tab) tab.click();
      else openSettingsPanel(event.detail);
    });
    for (const id of readHistory()) readIds.add(id);
    window.addEventListener("scroll", checkReadingArea, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) visibleReadingRows.forEach(updateReading);
      else checkReadingArea();
    });
    bindTimelineTools();
    document.addEventListener("click", rememberPosition, true);
    for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) window.addEventListener(type, cancelRestore, { passive: true });
    scheduleExpiry();
    injectPageStyle(PAGE_CSS, "x2img-page-style");
    const pending = new Set();
    const tweetSelector = 'article[data-testid="tweet"]';
    const pageControls = '[data-testid="placementTracking"], aside, nav, [role="tablist"]';
    const pageRoots = `${pageControls}, [data-testid="primaryColumn"]`;
    const chrome = `${dialogs}, #x2img-panel, #x2img-filter-menu, #x2img-spot, #x2img-toast, #xink-queue-progress, [data-xink-selection], [data-x2img-notice], [data-xink-tags], [data-x2img-tools], [data-x2img-filter-bar], [data-x2img-filter], [data-x2img-result], [data-x2img-nav-spot], [data-x2img-unlocked], [data-xink-translation], [data-x2img-composer], [data-x2img-translation-preview]`;
    const counters = 'time, [data-testid="like"], [data-testid="unlike"], [data-testid="reply"], [data-testid="retweet"], [data-testid="unretweet"], [data-testid="bookmark"], [data-testid="removeBookmark"], a[href$="/analytics"]';
    let pageChanged = true;
    let full = true;
    let frame = 0;

    refreshTimeline = () => {
      full = true;
      if (document.hidden || !document.body) return;
      cancelAnimationFrame(frame);
      flush();
    };

    function flush(frameContinuation = false) {
      frame = 0;
      if (document.hidden) return;
      const zone = pageZone();
      if (`${location.pathname}${location.search}:${zone}` !== duplicateRoute) {
        activeFilterMenu?.close();
        full = true;
      }
      if (full) {
        pending.clear();
        document.querySelectorAll(tweetSelector).forEach(article => pending.add(article));
        pageChanged = true;
        full = false;
      }
      if (pageChanged) observeTheme();
      prepareTimeline(pageChanged, zone);
      if (pageChanged || (spot.root && (!frameContinuation || !spot.sourceEl?.isConnected))) refreshNavigation();
      pageChanged = false;
      // Preserve document order for duplicate detection. Otherwise service the
      // viewport first, reading geometry in one pass before changing any rows.
      if (pending.size > 12 && !settings.hideDuplicates && !frameContinuation) {
        for (const article of [...pending]) {
          const rect = article.getBoundingClientRect();
          if (rect.bottom < 0 || rect.top > innerHeight) {
            pending.delete(article);
            pending.add(article);
          }
        }
      }
      const deadline = performance.now() + 6;
      let processed = 0;
      for (const article of pending) {
        pending.delete(article);
        if (!article.isConnected) continue;
        updateTimelinePost(article, zone);
        processed++;
        if (processed >= 24 || performance.now() >= deadline) break;
      }
      if (pending.size) frame = requestAnimationFrame(() => flush(true));
      else finishTimeline();
    }

    const schedule = (records = []) => {
      let cleanup = false;
      if (document.hidden) {
        // After the first background mutation, a rescan on return is enough.
        full = true;
        observer.disconnect();
        return;
      }
      if (!records.length) pageChanged = true;
      for (const record of records) {
        if (record.attributeName === "data-xink-smart-filter" && record.target === document.body) {
          full = true;
          continue;
        }
        if (record.attributeName === "aria-selected") {
          if (record.target.matches('[role="tab"]')) pageChanged = true;
          continue;
        }
        const target = record.target.nodeType === Node.TEXT_NODE ? record.target.parentElement : record.target;
        if (!target || !target.isConnected) continue;
        // Animated counts replace whole spans. A replaced button or status
        // link still reaches us as a mutation of its parent or its href.
        if (record.type !== "attributes" && target.closest(counters)) continue;
        if (record.type === "characterData" && !target.closest('[data-testid="tweetText"], [data-testid="User-Name"], [data-testid="twitterArticleRichTextView"]')) continue;
        if (target.matches("[data-x2img-tools]") && [...record.removedNodes].some(node =>
          node.matches?.("[data-x2img-action], [data-x2img-summary], [data-xink-reply], [data-xink-translate], [data-x2img-filter]"))) {
          const owner = rootTweetFrom(target);
          if (owner) pending.add(owner);
        }
        if (target.closest(`${chrome}, [contenteditable="true"]`)) continue;
        // Only ignore display-only updates. Replaced controls, status links,
        // and verdicts still invalidate a recycled timeline row.
        if ((record.attributeName === "src" || record.attributeName === "poster") &&
            !target.closest(`${AGE_MEDIA_RE}, [data-testid="previewInterstitial"]`)) continue;
        const article = rootTweetFrom(target);
        if (record.type !== "childList") {
          if (article) pending.add(article);
          else if (target.closest('aside, nav')) pageChanged = true;
          continue;
        }
        if (article && [...record.removedNodes].some(node => node.matches?.("[data-x2img-tools], [data-x2img-filter]"))) pending.add(article);
        for (const node of [...record.addedNodes, ...record.removedNodes]) {
          if (node.matches?.(`${dialogs}, #x2img-panel`)) {
            checkReadingArea();
            continue;
          }
          if (node.matches?.(chrome)) continue;
          if (article) {
            pending.add(article);
            continue;
          }
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const tweets = node.matches(tweetSelector) ? [node] : node.querySelectorAll(tweetSelector);
          if (node.isConnected) tweets.forEach(item => pending.add(item));
          else tweets.forEach(item => pending.delete(item));
          if (!pageChanged && (target.closest(pageControls) || node.matches(pageRoots) || node.querySelector(pageRoots))) pageChanged = true;
          if (!pageChanged && !tweets.length && settings.unmaskAge && node.isConnected &&
              (target.closest('button, [role="button"]') || node.matches('button, [role="button"]') || node.querySelector('button, [role="button"]'))) {
            pageChanged = true;
          }
          if (tweets.length && !node.isConnected) cleanup = true;
        }
      }
      if (!frame && (pending.size || pageChanged || full || cleanup)) frame = requestAnimationFrame(() => flush());
    };
    const observer = new MutationObserver(schedule);
    function resumeTimeline() {
      if (!document.body) return;
      if (document.hidden) {
        if (frame || pending.size) full = true;
        cancelAnimationFrame(frame);
        frame = 0;
        pending.clear();
        return;
      }
      if (themeColumn !== undefined) syncAppearance();
      observer.observe(document.body, {
        childList: true, subtree: true, characterData: true, attributeFilter: ["aria-selected", "href", "data-x2img-verdict", "data-xink-smart-filter", "lang", "alt", "src", "poster"],
      });
      if (full || pageChanged) flush();
      else if (readStateDirty) refreshReadState();
      readStateDirty = false;
    }
    document.addEventListener("visibilitychange", resumeTimeline);
    window.addEventListener("popstate", () => schedule());
    window.navigation?.addEventListener("currententrychange", () => schedule());
    resumeTimeline();
    document.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (editingText() || e.metaKey || e.ctrlKey) return;
      if (!e.altKey || e.shiftKey || e.repeat) return;
      const key = /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : e.key.toUpperCase();
      if (key && key === settings.settingsShortcut) {
        e.preventDefault();
        openSettingsPanel();
      } else if (key && key === settings.spotShortcut) {
        e.preventDefault();
        toggleSpot();
      }
    });
    if (typeof GM_registerMenuCommand === "function") {
      GM_registerMenuCommand("设置", openSettingsPanel);
      GM_registerMenuCommand("聚光", toggleSpot);
      GM_registerMenuCommand("将当前贴文转成图卡", () => {
        const article = firstVisibleTweet() || document.querySelector('article[data-testid="tweet"]');
        if (!article) {
          toast("没有读到贴文内容", "err");
          return;
        }
        startCopyFromClick(article);
      });
    }
  }

  const onX = /(?:^|\.)(?:x|twitter)\.com\.?$/i.test(location.hostname);
  // A page attribute on X must never expose the developer controls or
  // enable the demo's extra image hosts.
  const preview = !onX && document.documentElement.dataset.x2imgPreview === "1";
  if (onX || preview) boot();
  if (preview) {
    window.X2IMG = {
      generateCard,
      parseTweet,
      sampleTweet,
      renderCard,
      tweetPermalink,
      makeQr,
      injectAll,
      renderCanvas,
      hydrateTweet,
      completeTweet,
      loadSettings,
      saveSettings,
      scoreAdult,
      isAdArticle,
      collectDownloadMedia,
      expandFileName,
      zipStore,
      applyTimelineExtras,
      openSettingsPanel,
      dismissSensitiveProfileGate,
      openSpot,
      closeSpot,
      toggleSpot,
    };
  }
})();
