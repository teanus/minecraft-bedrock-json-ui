'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
function build(contract,dest){
  const out=path.resolve(dest),cfg=path.join(out,'deploy/plugin_data/UIX');
  fs.mkdirSync(cfg,{recursive:true});
  fs.writeFileSync(path.join(cfg,'contract.json'),JSON.stringify(contract,null,2)+'\n');
  fs.cpSync(path.join(__dirname,'source'),path.join(out,'source'),{recursive:true});
  const php=process.env.UIX_PHP||'php';
  const probe=spawnSync(php,['-r','exit(PHP_VERSION_ID>=80100 && extension_loaded("phar") ? 0 : 1);'],{cwd:out,windowsHide:true});
  if(probe.status!==0)return ['PMMP • исходники готовы. Для PHAR укажите UIX_PHP на PHP 8.1+ с Phar, затем запустите php -d phar.readonly=0 source/build.php.'];
  const run=spawnSync(php,['-d','phar.readonly=0','source/build.php'],{cwd:out,encoding:'utf8',windowsHide:true});
  if(run.status!==0)throw Error('PMMP • '+(run.error||run.stderr||run.stdout));
  return [];
}
module.exports=build;
module.exports.build=build;
