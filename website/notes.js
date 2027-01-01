// Launch wording and phone number in the legal notice, all five languages.
const TEL='+4915630059527',SHOW='+49 1563 0059527';
const S={
de:[['Bald für iPhone und Android','Sehr bald für iPhone und Android'],['Bald. Wer sich','Sehr bald. Den genauen Tag entscheidet auch die Prüfung durch Apple. Wer sich']],
en:[['Coming soon to iPhone and Android','Coming very soon to iPhone and Android'],['Soon. Everyone on','Very soon. The exact day also depends on Apple’s review. Everyone on']],
fr:[['Bientôt sur iPhone et Android','Très bientôt sur iPhone et Android'],['Bientôt. Les inscrits','Très bientôt. Le jour exact dépend aussi de la validation d’Apple. Les inscrits']],
es:[['Pronto en iPhone y Android','Muy pronto en iPhone y Android'],['Pronto. Quien','Muy pronto. El día exacto depende también de la revisión de Apple. Quien']],
pt:[['Em breve no iPhone e Android','Muito em breve no iPhone e Android'],['Em breve. Quem','Muito em breve. O dia exato também depende da análise da Apple. Quem']]};
const IMP={'/de/impressum':'Telefon: ','/en/legal-notice':'Phone: ','/fr/mentions-legales':'Téléphone : ','/es/aviso-legal':'Teléfono: ','/pt/aviso-legal':'Telefone: '};
export function notes(h,p){
  for(const [a,b] of S[p.slice(1,3)]||[])h=h.split(a).join(b);
  if(IMP[p])h=h.replace(/(<a href="mailto:[^"]*">[^<]*<\/a>)(\s*<\/p>)/,(m,a,b)=>a+'<br>'+IMP[p]+'<a href="tel:'+TEL+'">'+SHOW+'</a>'+b);
  return h;
}
