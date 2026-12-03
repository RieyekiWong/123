import {vietyComplete} from './viety-model.js';
import {createVietyInstaller} from './viety-installer.js';
import {DESKTOP_PROGRAM_ICONS} from './desktop-program-icons.js';

export const freshPoliceInstall=()=>({started:false,open:false,progress:0});
export const legacyPoliceInstalled=(state,raw=state.matthew)=>vietyComplete(state)&&raw?.terminalInstalled===true&&(state.read.includes('CH5-03')||state.read.includes('CH5-01')&&raw.filedSources?.includes('CH5-01'));
export const policeDownloadComplete=state=>vietyComplete(state)&&state.policeInstall?.started===true&&state.policeInstall.progress===100;
export function restorePoliceInstall(raw,state,legacy){
  if(!vietyComplete(state))return freshPoliceInstall();
  if(legacyPoliceInstalled(state,legacy))return {started:true,open:false,progress:100};
  if(raw?.started!==true)return freshPoliceInstall();
  const progress=Number.isFinite(raw.progress)?Math.max(0,Math.min(100,Math.floor(raw.progress))):0;
  return {started:true,open:progress<100&&raw.open===true,progress};
}
export function startPoliceInstall(state){
  if(!vietyComplete(state)||state.policeInstall?.started)return false;
  state.policeInstall=legacyPoliceInstalled(state)?{started:true,open:false,progress:100}:{started:true,open:true,progress:0};return true;
}
export function advancePoliceInstall(state){
  const install=state.policeInstall;
  if(!vietyComplete(state)||!install?.started||!install.open||state.workspace!=='computer'||install.progress>=100)return false;
  install.progress=Math.min(100,install.progress+5);return true;
}
export function createPoliceInstaller(options){
  return createVietyInstaller({...options,profile:{stateKey:'policeInstall',allowed:vietyComplete,begin:startPoliceInstall,advance:advancePoliceInstall,iconFile:DESKTOP_PROGRAM_ICONS['app-police'].file,programName:'SNOWLEY PD',prefix:'police',className:'police-installer'}});
}
