'use strict';
function emit(p,key,screen){
 const check=(ok,where)=>{if(!ok) throw Error('custom_form '+key+' • '+where);};
 const quote=s=>JSON.stringify(s).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
 const text=s=>typeof s==='string'&&!/[\x00-\x08\x0b-\x1f]/.test(s);
 const valid=(s)=>text(s)&&!/\{[a-z][a-z0-9_]*\}/.test(s);
 check([p.namespace,key].every(k=>typeof k==='string'&&/^[a-z][a-z0-9_]*$/.test(k)),'namespace/id');
 check(valid(screen.title)&&screen.title.trim()&&!screen.title.includes('['+p.namespace+':'),'title');
 check(Array.isArray(screen.fields)&&screen.fields.length>0,'fields');
 const title='['+p.namespace+':'+key+'] '+screen.title;
 const unsupported=new Set(),java=[],js=[];
 const fields=screen.fields.map((field,i)=>{
   const f={...field},at='fields['+i+']';
   check(typeof f.type==='string'&&/^[a-z][a-z_0-9]*$/.test(f.type),at+'.type');
   if(!['toggle','slider','input','dropdown','label'].includes(f.type)){unsupported.add(f.type);return f;}
   check(valid(f.text),at+'.text');
   const label=quote(f.text);
   let j,b;
   if(f.type==='toggle'){
    if(f.default===undefined)f.default=false;
    check(typeof f.default==='boolean',at+'.default');
    j=`ElementToggle(${label}, ${f.default})`;
    b=`toggle(${label}, {defaultValue:${f.default}})`;
   }else if(f.type==='slider'){
    if(f.step===undefined)f.step=1;
    if(f.default===undefined)f.default=f.min;
    check([f.min,f.max,f.step,f.default].every(Number.isFinite)&&f.min<f.max&&f.step>0&&f.default>=f.min&&f.default<=f.max,at+'.min/max/step/default');
    const n=(f.default-f.min)/f.step;
    check(Math.abs(n-Math.round(n))<1e-6,at+'.default ≠ min + n × step');
    if(!Number.isInteger(f.step)||f.step>2147483647||![f.min,f.max,f.default].every(x=>Number.isFinite(Math.fround(x)))||Math.fround(f.min)>=Math.fround(f.max))unsupported.add('slider вне диапазона Java');
    j=`ElementSlider(${label}, ${f.min}f, ${f.max}f, ${f.step}, ${f.default}f)`;
    b=`slider(${label}, ${f.min}, ${f.max}, {valueStep:${f.step}, defaultValue:${f.default}})`;
   }else if(f.type==='input'){
    if(f.default===undefined)f.default='';
    if(f.placeholder===undefined)f.placeholder='';
    check(valid(f.default)&&valid(f.placeholder),at+'.default/placeholder');
    j=`ElementInput(${label}, ${quote(f.placeholder)}, ${quote(f.default)})`;
    b=`textField(${label}, ${quote(f.placeholder)}, {defaultValue:${quote(f.default)}})`;
   }else if(f.type==='dropdown'){
    if(f.default===undefined)f.default=0;
    check(Array.isArray(f.options)&&f.options.length&&f.options.every(valid)&&Number.isInteger(f.default)&&f.default>=0&&f.default<f.options.length,at+'.options/default');
    j=`ElementDropdown(${label}, new java.util.ArrayList<>(java.util.List.of(${f.options.map(quote).join(', ')})), ${f.default})`;
    b=`dropdown(${label}, ${quote(f.options)}, {defaultValueIndex:${f.default}})`;
   }else{
    j=`ElementLabel(${label})`;b=`label(${label})`;
   }
   java.push(`        form.addElement(new ${j});`);
   js.push(`    form.${b};`);
   return f;
 });
 const payload={type:'custom_form',title,content:fields};
 const files={'custom_form.json':JSON.stringify(payload,null,2)+'\n'};
 const intro=`# ${key}\n\ncustom_form.json содержит серверный пакет native custom_form. Разметка поставляется в RP. Строки в этом примере статические.\n\n`;
 if(unsupported.size){
   files['README.md']=intro+'Автоматические помощники для трёх платформ пропущены. Специальные поля требуют отдельной обработки — '+[...unsupported].join(', ')+'.\n';
   return files;
 }
 const encoded=Buffer.from(JSON.stringify(payload)).toString('base64');
 files['PMMP.php']=String.raw`<?php
declare(strict_types=1);

use pocketmine\form\Form;
use pocketmine\player\Player;

// $show = require __DIR__ . '/PMMP.php';
// $show($player, static function(Player $player, array $values): void { ... });
return static function(Player $player, Closure $done): void {
    $payload = json_decode(base64_decode('${encoded}'), true, 64, JSON_THROW_ON_ERROR);
    $player->sendForm(new class($payload, $done) implements Form {
        private bool $used = false;
        public function __construct(private array $payload, private Closure $done){}
        public function jsonSerialize(): array { return $this->payload; }
        public function handleResponse(Player $player, mixed $data): void {
            if($this->used) return;
            $this->used = true;
            $fields = $this->payload['content'];
            if(!is_array($data) || !array_is_list($data) || count($data) !== count($fields)) return;
            foreach($fields as $i => $f){
                $v = $data[$i];
                $valid = match($f['type']){
                    'label' => $v === null,
                    'toggle' => is_bool($v),
                    'input' => is_string($v),
                    'dropdown' => is_int($v) && isset($f['options'][$v]),
                    'slider' => (is_int($v) || is_float($v)) && $v >= $f['min'] && $v <= $f['max']
                        && abs(($v-$f['min'])/$f['step'] - round(($v-$f['min'])/$f['step'])) < 0.00001,
                    default => false
                };
                if(!$valid) return;
            }
            ($this->done)($player, $data);
        }
    });
};
`;
 files['UixForm.java']=`package uix.forms.f_${key};

import cn.nukkit.Player;
import cn.nukkit.form.element.*;
import cn.nukkit.form.window.FormWindowCustom;
import cn.nukkit.form.response.FormResponseCustom;
import java.util.function.BiConsumer;
import java.util.concurrent.atomic.AtomicBoolean;

public final class UixForm {
    public static FormWindowCustom create() {
        FormWindowCustom form = new FormWindowCustom(${quote(title)});
${java.join('\n')}
        return form;
    }
    public static void show(Player player, BiConsumer<Player,FormResponseCustom> done) {
        FormWindowCustom form = create();
        AtomicBoolean used = new AtomicBoolean();
        form.addHandler((p, id) -> {
            if (p != player || !used.compareAndSet(false, true) || form.wasClosed()) return;
            FormResponseCustom data = form.getResponse();
            if (data != null) done.accept(p, data);
        });
        player.showFormWindow(form);
    }
}
`;
 files['form.js']=`import { ModalFormData } from "@minecraft/server-ui";

export async function show(player, done) {
    const form = new ModalFormData().title(${quote(title)});
${js.join('\n')}
    const result = await form.show(player);
    if (player.isValid && !result.canceled && result.formValues) {
        return done(player, result.formValues);
    }
}
`;
 files['README.md']=intro+`Фрагменты для интеграции в код плагина или поведенческого пака. Отдельное меню запускается вызовом функции. Примеры не добавляют команды в игру.

- PMMP 5. Файл PMMP.php возвращает функцию отправки. Вызовите её с игроком и замыканием, принимающим игрока и массив значений. После изменения полей пересоберите файлы, поскольку PHP содержит снимок данных.
- Cloudburst Nukkit. Разместите UixForm.java в пакете uix.forms.f_${key} и вызовите UixForm.show(player, (p, data) -> { ... }). Методы FormResponseCustom читают ответ по индексу поля, например getSliderResponse(i) и getToggleResponse(i).
- BDS. Скопируйте form.js в scripts поведенческого пака с зависимостью @minecraft/server-ui 2.0.0. Вызовите await show(player, (p, values) => { ... }) и обработайте исключение при отмене соединения. Используйте system.run для выхода из beforeEvents.

Индексы начинаются с нуля. У подписи нет вводимого значения. Отмена не запускает обработчик. Проверяйте актуальность ответа, права, типы, диапазоны и входной текст до изменения состояния.
`;
 return files;
}
module.exports={emit};
