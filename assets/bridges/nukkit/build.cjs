'use strict';
const fs=require('node:fs'),path=require('node:path');
function build(contract,dest){
  const out=path.resolve(dest),cfg=path.join(out,'deploy/plugins/UIX');
  fs.mkdirSync(cfg,{recursive:true});
  fs.writeFileSync(path.join(cfg,'contract.json'),JSON.stringify(contract,null,2)+'\n');
  fs.cpSync(path.join(__dirname,'source'),path.join(out,'source'),{recursive:true});
  return require(path.join(out,'source/build.cjs'))();
}
module.exports=build;
module.exports.build=build;
