// all lessons: id -> {t: title, scenes}
const LESSONS=require('./lessons.js');
new Function('LESSONS','module',require('fs').readFileSync(__dirname+'/lessons2.js','utf8'))(LESSONS,{});
module.exports=LESSONS;
