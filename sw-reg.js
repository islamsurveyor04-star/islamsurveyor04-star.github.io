/* تسجيل الـservice worker العام + تسخين الكاش عشان الصفحة تفتح أوف لاين بعد أول زيارة */
(function(){
  try{
    if(!('serviceWorker' in navigator))return;
    if(document.querySelector('script[data-swown]'))return;
    var own=false;
    try{
      own = !!(window.__ALEF_SW || document.documentElement.getAttribute('data-ownsw'));
    }catch(e){}
    if(own)return;
    navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).catch(function(){});
    navigator.serviceWorker.ready.then(function(){
      try{
        var urls=[location.href];
        var sel='img[src],script[src],link[rel=stylesheet],audio[src],source[src]';
        [].forEach.call(document.querySelectorAll(sel),function(el){
          var u=el.src||el.href;
          if(u&&u.indexOf(location.origin)===0)urls.push(u);
        });
        urls.forEach(function(u){try{fetch(u,{cache:'reload'}).catch(function(){})}catch(e){}});
      }catch(e){}
    }).catch(function(){});
  }catch(e){}
})();
