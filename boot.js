// Failure to register an offline worker must not block the online player.
if('serviceWorker' in navigator&&window.isSecureContext){
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{
    console.warn('Trenergy доступен только онлайн: не удалось подготовить офлайн-режим.')
  })
}
