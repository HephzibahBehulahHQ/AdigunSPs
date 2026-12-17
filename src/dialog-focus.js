// Keep simple product dialogs in their own keyboard cycle. Leave the browser's
// native video-control keyboard behavior intact instead of flattening its shadow UI.
export function keepDialogFocus(dialog){
 dialog.addEventListener('keydown',event=>{
  if(event.key!=='Tab'||dialog.querySelector('video[controls]'))return;
  const controls=[...dialog.querySelectorAll('button,a[href],input,select,textarea,[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&e.getClientRects().length&&!e.closest('[inert],[hidden]'));
  if(!controls.length)return;const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 });
}
