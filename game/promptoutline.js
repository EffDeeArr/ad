/* ===== promptoutline.js (0.9.473): the bright prompts in the middle of the screen ("A hidden chest is nearby", "Press F to ...",
   "Reloading", "HEADSHOT" and the like) get a black outline, so they read against any background.
   Any text the HUD draws centred near the crosshair gets the outline; the rest of the HUD is left as it was. ===== */
(function(){const P2=CanvasRenderingContext2D.prototype,fill=P2.fillText;let busy=0;
 P2.fillText=function(t,x,y,mw){
  try{if(!busy&&typeof ctx!='undefined'&&this===ctx&&this.textAlign=='center'&&typeof LW=='number'&&Math.abs(x-LW/2)<LW*.12&&Math.abs(y-LH/2)<LH*.3&&this.globalAlpha>.05){
   busy=1;const fs=parseFloat((this.font.match(/([\d.]+)px/)||[0,8])[1])||8;this.save();this.lineJoin='round';this.miterLimit=2;this.strokeStyle='#000';this.lineWidth=Math.max(1.6,fs*.32);
   if(mw!==undefined)this.strokeText(t,x,y,mw);else this.strokeText(t,x,y);this.restore();busy=0}}catch(e){busy=0}
  return mw!==undefined?fill.call(this,t,x,y,mw):fill.call(this,t,x,y)}})();
