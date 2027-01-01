// Failure to register an offline worker must not block the online player.
if('serviceWorker' in navigator&&window.isSecureContext){
  const register=()=>{
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{
      // A cached first page can open just as the connection drops. Retry
      // registration when connectivity returns, never reload the open page.
      window.addEventListener('online',register,{once:true})
      if(!navigator.serviceWorker.controller)
        console.warn('Trenergy доступен только онлайн: не удалось подготовить офлайн-режим.')
    })
  }
  register()
}
