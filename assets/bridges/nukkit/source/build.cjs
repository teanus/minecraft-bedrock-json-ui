'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync,spawnSync}=require('node:child_process');
function compile(){
  const api=process.env.UIX_NUKKIT_JAR && path.resolve(process.env.UIX_NUKKIT_JAR);
  const jdk=process.env.JAVA_HOME && path.resolve(process.env.JAVA_HOME);
  const tool=name=>jdk ? path.join(jdk,'bin',name+(process.platform==='win32'?'.exe':'')) : name;
  if(!api || !fs.existsSync(api)) return ['Nukkit • для JAR задайте UIX_NUKKIT_JAR с путём к полному nukkit.jar и запустите node source/build.cjs.'];
  if(['javac','jar','java'].some(t=>spawnSync(tool(t),['--version'],{windowsHide:true,cwd:__dirname}).status!==0))
    return ['Nukkit • укажите JAVA_HOME для JDK 17 и запустите node source/build.cjs.'];
  const deploy=path.resolve(__dirname,'../deploy/plugins'),contract=path.join(deploy,'UIX/contract.json');
  const temp=fs.mkdtempSync(path.join(__dirname,'build-'));
  const run=(name,args)=>execFileSync(tool(name),args,{cwd:temp,windowsHide:true,stdio:'pipe',encoding:'utf8'});
  try{
    const src=f=>path.join(__dirname,f);
    run('javac',['--release','17','-encoding','UTF-8','-proc:none','-cp',api,'-d',temp,src('src/uix/Main.java'),src('src/uix/Session.java'),src('Test.java')]);
    run('java',['-ea','-cp',temp+path.delimiter+api,'uix.Test',contract]);
    fs.copyFileSync(contract,path.join(temp,'contract.json'));
    fs.copyFileSync(src('plugin.yml'),path.join(temp,'plugin.yml'));
    run('jar',['--create','--file',path.join(deploy,'UIX.jar'),'contract.json','plugin.yml',...fs.readdirSync(path.join(temp,'uix')).filter(f=>!f.startsWith('Test')&&f.endsWith('.class')).map(f=>'uix/'+f)]);
    return [];
  }finally{
    const actual=fs.realpathSync(temp);
    if(path.dirname(actual)===fs.realpathSync(__dirname)&&path.basename(actual).startsWith('build-'))
      fs.rmSync(actual,{recursive:true,force:true});
  }
}
module.exports=compile;
if(require.main===module){
  const warnings=compile();
  if(warnings.length){console.error(warnings.join('\n'));process.exitCode=1;}
  else console.log('UIX.jar • OK');
}
