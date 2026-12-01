(()=>{'use strict';
const LOGIN='login.php';
window.PPAI={async request(params={},method='GET'){const options={method,headers:{'Accept':'application/json'}};let url='api.php';if(method==='POST'){options.headers['Content-Type']='application/json';options.body=JSON.stringify(params)}else{url+='?'+new URLSearchParams(params).toString()}const response=await fetch(url,options);const data=await response.json();if(response.status===401){location.replace(LOGIN+'?expired=1');throw new Error(data.message||'Sesi tamat.')}if(!response.ok||data.success===false)throw new Error(data.message||'Permintaan gagal.');return data;},async logout(){try{await this.request({action:'api',task:'logout'})}catch(e){}location.replace('logout.php')}};
// Butang logout setiap halaman diarahkan ke logout.php oleh skrip modul.
})();
