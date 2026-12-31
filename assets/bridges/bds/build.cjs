'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
// RFC 4122 v5, DNS namespace. Keep the same header UUID on upgrades.
function uuid(name){
  const ns = Buffer.from('6ba7b8109dad11d180b400c04fd430c8','hex');
  const b = createHash('sha1').update(ns).update(name).digest().subarray(0,16);
  b[6] = (b[6] & 15) | 80;
  b[8] = (b[8] & 63) | 128;
  return b.toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5');
}
function build(contract, dest){
  const {namespace, version = [1,0,0]} = contract;
  if (!/^[a-z][a-z0-9_]*$/.test(namespace) || !Array.isArray(version) || version.length!==3 ||
      !version.every(x=>Number.isInteger(x)&&x>=0&&x<=65535)) throw Error('BDS • namespace/version');
  const id = which=>uuid('bedrock-uix.'+namespace+'.'+which+'.invalid');
  const manifest = {
    format_version:2,
    header:{name:'UIX • '+namespace,description:'Серверные формы Bedrock',uuid:id('bp'),version,min_engine_version:[1,21,90]},
    modules:[{type:'data',uuid:id('data'),version},
      {type:'script',language:'javascript',entry:'scripts/main.js',uuid:id('script'),version}],
    dependencies:['@minecraft/server','@minecraft/server-ui'].map(module_name=>({module_name,version:'2.0.0'}))
  };
  const write = (file,value)=>fs.writeFileSync(path.join(dest,file),JSON.stringify(value,null,2)+'\n');
  const scripts = path.join(dest,'BP','scripts');
  fs.mkdirSync(scripts,{recursive:true});
  write('BP/manifest.json',manifest);
  write('world_behavior_packs.example.json',[{pack_id:manifest.header.uuid,version}]);
  fs.copyFileSync(path.join(__dirname,'main.js'),path.join(scripts,'main.js'));
  const encoded = JSON.stringify(JSON.stringify(contract)).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  fs.writeFileSync(path.join(scripts,'contract.js'),'export default JSON.parse('+encoded+');\n');
  return [];
}
module.exports = build;
module.exports.build = build;
