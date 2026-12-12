(function(){
  var COMMON={en:{back:"Back to portfolio"},id:{back:"Kembali ke portofolio"}};
  var q=new URLSearchParams(location.search).get("lang"),saved=null;
  try{saved=localStorage.getItem("lang")}catch(e){}
  var lang=(q==="en"||q==="id")?q:(saved||(navigator.language.indexOf("id")===0?"id":"en"));
  var api={
    get lang(){return lang},
    t:function(k){var d=window.DICT||{};return (d[lang]&&d[lang][k])||(d.en&&d.en[k])||(COMMON[lang]&&COMMON[lang][k])||k},
    apply:function(){
      document.documentElement.lang=lang;
      document.querySelectorAll("[data-i18n]").forEach(function(e){e.textContent=api.t(e.dataset.i18n)});
      document.querySelectorAll("[data-i18n-ph]").forEach(function(e){e.placeholder=api.t(e.dataset.i18nPh)});
      document.querySelectorAll(".lang button").forEach(function(b){b.setAttribute("aria-pressed",String(b.dataset.l===lang))});
      document.title=api.t("title");
      if(window.onLang)window.onLang(lang);
    },
    set:function(l){lang=l;try{localStorage.setItem("lang",l)}catch(e){}api.apply()}
  };
  window.I=api;
  document.addEventListener("DOMContentLoaded",function(){
    document.querySelectorAll(".lang button").forEach(function(b){b.onclick=function(){api.set(b.dataset.l)}});
    api.apply();
  });
})();
