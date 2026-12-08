// « Comment utiliser CITADEL » : une vidéo faite des vrais écrans de l'application, dans les six langues.
// On choisit d'abord la langue, puis les scènes défilent seules (pause, retour, suivant au clavier ou au doigt).
(function () {
  // img : capture de l'application (img/app-*.webp) ; sinon icon : écran dessiné (inscription, réglages, essai, fin).
  const SCENES = [
    { icon: 'compte' }, { img: 'sos' }, { img: 'compte' }, { img: 'recoit' }, { img: 'calme' }, { img: 'jarrive' }, { img: 'suivi' },
    { img: 'chat' }, { img: 'groupe' }, { img: 'infos' }, { img: 'trajet' }, { icon: 'securite' }, { icon: 'essai' }, { icon: 'echos' }, { icon: 'profil' }, { icon: 'fin' },
  ];
  const NAMES = { fr: 'Français', ln: 'Lingála', sw: 'Kiswahili', lua: 'Tshiluba', kg: 'Kikongo', en: 'English' };
  // Pour chaque langue : ui = boutons du lecteur ; s = une phrase par scène ; list = les 5 réglages ; essai = les mots de l'écran d'essai.
  const T = {
    fr: {
      ui: { choose: 'Choisissez votre langue', prev: 'Précédent', next: 'Suivant', pause: 'Pause', play: 'Lecture', close: 'Fermer', again: 'Revoir', get: 'Télécharger l’application', lang: 'Langue', of: 'sur' },
      s: [
        'Installez CITADEL. Entrez votre nom, votre numéro de téléphone et un mot de passe, puis votre ville, votre commune et votre quartier.',
        'Voici l’écran principal. Le grand bouton rouge, c’est le SOS. En dessous, vous pouvez choisir ce qui se passe : kuluna, vol, malaise, incendie…',
        'Touchez SOS. Vous avez 5 secondes pour annuler si c’était une erreur. Ensuite, l’alerte part toute seule.',
        'Votre famille, votre groupe de quartier et les voisins autour de vous reçoivent l’alerte, avec une sirène et l’endroit exact où vous êtes.',
        'L’inconnu tout près de vous, à moins de 30 mètres, ne reçoit rien : si c’est l’agresseur, il ne voit pas l’alerte.',
        'Les voisins touchent « J’arrive ». La carte leur montre le chemin jusqu’à vous.',
        'Sur votre écran, vous voyez qui arrive et à quelle distance.',
        'Après l’alerte, on se parle dans la discussion. Quand le danger est passé, touchez « Je suis en sécurité ».',
        'Créez votre groupe de quartier avec les voisins que vous connaissez. Un nouveau voisin entre seulement si des membres le connaissent.',
        'Dans « Infos » : embouteillages, coupures de courant ou d’eau, routes inondées, signalés par les habitants.',
        '« Accompagne-moi » : votre famille suit votre trajet et sait que vous êtes bien arrivé. Si quelqu’un vous gêne en chemin, un faux appel vous aide à partir.',
        'Dans « Ma sécurité », faites les 5 réglages qui comptent le jour du danger.',
        'Entraînez-vous avec le « Mode d’essai » : envoyez un SOS d’essai à un proche assis à côté de vous et regardez comment il vient vous aider. Personne d’autre n’est prévenu.',
        'Dans « Échos », racontez comment CITADEL vous a aidé, et proposez vos idées pour l’améliorer. Quand votre idée est ajoutée, vous êtes prévenu.',
        'Dans « Profil » : votre photo, la taille du texte, la couleur, votre mot de passe, et une adresse e-mail pour retrouver votre compte si vous oubliez le mot de passe.',
        'Vous savez tout. Installez CITADEL et faites de votre quartier une citadelle.',
      ],
      echos: { title: 'Échos', items: ['Témoignages', 'Idée ajoutée à CITADEL'] }, profil: { title: 'Profil', items: ['Ma photo', 'Taille du texte', 'Couleur', 'Mot de passe', 'E-mail'] },
      list: ['2 proches prévenus par SMS', 'Ma position partagée avec ma famille', 'Un geste de SOS discret', 'Mes codes secrets', 'Un groupe de quartier'],
      essai: { badge: 'ESSAI', who: 'Jules vient vous aider', signup: ['Nom', 'Numéro de téléphone', 'Mot de passe', 'Commune et quartier'] },
    },
    ln: {
      ui: { choose: 'Pona monoko na yo', prev: 'Liboso', next: 'Sima', pause: 'Pema', play: 'Tala', close: 'Kanga', again: 'Tala lisusu', get: 'Zwa application', lang: 'Monoko', of: 'na' },
      s: [
        'Tya CITADEL. Koma nkombo na yo, nimero ya telefone, mot de passe, sima engumba, komini mpe quartier na yo.',
        'Tala écran ya liboso. Libumu monene ya motane, yango SOS. Na nse, okoki kopona likambo ezali kosalema : bakuluna, bobotolami, bokono, moto…',
        'Simba SOS. Ozali na sekonde 5 mpo na kolongola soki ezali libunga. Sima, likebisi ekei yango moko.',
        'Libota na yo, groupe ya quartier mpe ba voisins ya penepene bazwi likebisi, na sirène mpe esika oyo ozali ndenge ezali.',
        'Moto oyo oyebi te, na metele ya nse ya 30 pene na yo, azwi eloko te : soki azali moto ya mabe, amoni likebisi te.',
        'Ba voisins basimbi « Nazali koya, nakosalisa ». Carte emonisi bango nzela kino epai na yo.',
        'Na écran na yo, omoni nani azali koya mpe ntaka boni.',
        'Sima ya likebisi, bolobaka na chat. Ntango likama esili, simba « Nazali malamu ».',
        'Kela groupe ya quartier na ba voisins oyebi. Voisin ya sika akotaka kaka soki bamembre bayebi ye.',
        'Na « Sango » : mabulu na nzela, mwinda ya kokatama to mayi ya kokatama, banzela etondi mayi, bayebisami na bato ya quartier.',
        '« Kende na ngai » : libota na yo elandi mobembo na yo mpe eyebi ete okómi malamu. Soki moto moko azali kotungisa yo na nzela, telefone ya lokuta ekosalisa yo okende.',
        'Na « Bokengi na ngai », sala ba réglages 5 oyo ezali na ntina na mokolo ya likama.',
        'Meka na « Mode ya komekola » : tinda SOS ya komekola na moko ya bandeko na yo afandi pembeni na yo mpe tala ndenge akoya kosalisa yo. Moto mosusu ayebisami te.',
        'Na « Mingongo », lobá ndenge CITADEL esalisaki yo, mpe pesá makanisi na yo mpo na kobongisa yango. Soki batii likanisi na yo, bakoyebisa yo.',
        'Na « Profil » : foto na yo, monene ya makomi, langi, mot de passe na yo, mpe adresse e-mail mpo na kozwa lisusu compte na yo soki obosani mot de passe.',
        'Oyebi nyonso. Tya CITADEL mpe sala ete quartier na yo ezala citadelle.',
      ],
      echos: { title: 'Mingongo', items: ['Matatoli', 'Batii likanisi na CITADEL'] }, profil: { title: 'Profil', items: ['Foto na ngai', 'Monene ya makomi', 'Langi', 'Mot de passe', 'E-mail'] },
      list: ['Bandeko 2 ya penepene bayebisami na SMS', 'Esika nazali ezali kokabolama na libota na ngai', 'Elembo ya SOS ya kobombana', 'Ba code na ngai ya sekele', 'Groupe ya quartier'],
      essai: { badge: 'ESSAI', who: 'Jules azali koya kosalisa yo', signup: ['Nkombo', 'Nimero ya telefone', 'Mot de passe', 'Komini mpe quartier'] },
    },
    sw: {
      ui: { choose: 'Chagua lugha yako', prev: 'Iliyotangulia', next: 'Inayofuata', pause: 'Simamisha', play: 'Cheza', close: 'Funga', again: 'Tazama tena', get: 'Pakua programu', lang: 'Lugha', of: 'kati ya' },
      s: [
        'Sakinisha CITADEL. Weka jina lako, nambari ya simu na nenosiri, kisha mji, wilaya na mtaa wako.',
        'Hii ndiyo skrini kuu. Kitufe kikubwa chekundu ni SOS. Chini yake, chagua kinachotokea: kuluna, wizi, kuumwa ghafla, moto…',
        'Gusa SOS. Una sekunde 5 za kughairi kama ni kosa. Kisha tahadhari inaondoka yenyewe.',
        'Familia yako, kikundi chako cha mtaa na majirani wa karibu wanapokea tahadhari, pamoja na king’ora na mahali ulipo hasa.',
        'Mtu asiyejulikana aliye karibu nawe, chini ya mita 30, hapokei kitu: kama ni mshambuliaji, haoni tahadhari.',
        'Majirani wanagusa « Nakuja kusaidia ». Ramani inawaonyesha njia hadi kwako.',
        'Kwenye skrini yako, unaona nani anakuja na yuko umbali gani.',
        'Baada ya tahadhari, mnazungumza kwenye chat. Hatari ikiisha, gusa « Niko salama ».',
        'Unda kikundi chako cha mtaa na majirani unaowajua. Jirani mpya anaingia tu kama wanachama wanamjua.',
        'Kwenye « Habari »: foleni, kukatika kwa umeme au maji, barabara zilizojaa maji, vinavyoripotiwa na wakazi.',
        '« Nisindikize »: familia yako inafuata safari yako na inajua umefika salama. Mtu akikusumbua njiani, simu bandia inakusaidia kuondoka.',
        'Kwenye « Usalama wangu », fanya mipangilio 5 muhimu siku ya hatari.',
        'Jizoeze na « Hali ya mazoezi »: tuma SOS ya mazoezi kwa mpendwa aliye kando yako na uone jinsi anavyokuja kukusaidia. Hakuna mtu mwingine anayearifiwa.',
        'Katika « Mwangwi », simulia jinsi CITADEL ilivyokusaidia, na pendekeza mawazo yako ya kuiboresha. Wazo lako likiongezwa, utajulishwa.',
        'Katika « Wasifu » : picha yako, ukubwa wa maandishi, rangi, nenosiri lako, na barua pepe ya kurejesha akaunti yako ukisahau nenosiri.',
        'Sasa unajua yote. Sakinisha CITADEL na ufanye mtaa wako kuwa ngome.',
      ],
      echos: { title: 'Mwangwi', items: ['Ushuhuda', 'Wazo limeongezwa kwenye CITADEL'] }, profil: { title: 'Wasifu', items: ['Picha yangu', 'Ukubwa wa maandishi', 'Rangi', 'Nenosiri', 'Barua pepe'] },
      list: ['Watu 2 wa karibu wanaarifiwa kwa SMS', 'Mahali nilipo panashirikiwa na familia yangu', 'Ishara ya siri ya SOS', 'Nambari zangu za siri', 'Kikundi cha mtaa'],
      essai: { badge: 'ESSAI', who: 'Jules anakuja kukusaidia', signup: ['Jina', 'Nambari ya simu', 'Nenosiri', 'Wilaya na mtaa'] },
    },
    lua: {
      ui: { choose: 'Sungula muakulu webe', prev: 'Wa kumpala', next: 'Wa kumbelu', pause: 'Imanyisha', play: 'Tshimbila', close: 'Tshiena', again: 'Mona kabidi', get: 'Kuteka application', lang: 'Muakulu', of: 'pa' },
      s: [
        'Teka CITADEL. Fundila dîna diebe, nimero wa telefone ne mot de passe, kupita tshimenga, komine ne nsombelo webe.',
        'Edi ndi écran wa kumpala. Dibumbu dikole dibenga, ndi SOS. Panshi pa diaku, sungula tshidi tshienzeka : bakuluna, buivi, buadi budi bukuata, kapia…',
        'Tuta SOS. Udi ne sekonde 5 bua kubenga bu mbibi. Pashishe, dimanyisha didi dienda diayi.',
        'Bena muanda webe, tshisumbu tshia nsombelo webe ne bena nsombelo badi pabuipi badi bapeta dimanyisha, ne sirène ne muaba udi bushuwa.',
        'Muntu wa kayi kumuenyi udi pabuipi ne wewe, ku metre 30, kapeti tshintu to : bu mmuena njiwu, kamoni dimanyisha to.',
        'Bena nsombelo badi batuta « Ndi mfika, ndi ndambuluisha ». Carte idi ibaleja njila too ne kudi wewe.',
        'Pa écran webe, udi umona nganyi udi uya ne kule kuinyi.',
        'Dimanyisha dimane, tudi tuakula mu chat. Padi njiwu mipite, tuta « Ndi mu bukubi ».',
        'Enza tshisumbu tshiebe tshia nsombelo ne bena nsombelo badi bamanye. Muena nsombelo mupiamupia udi mua kuyila bu bena tshisumbu badi bamumanye.',
        'Mu « Ngumu » : tshitupa tshia bimotoka, kupita kua nsanga anyi mayi, njila mijule mayi, bidi bamanyisha kudi bena nsombelo.',
        '« Nfila » : bena muanda webe badi balonda luendu luebe ne bamanye ne wafika bimpe. Muntu yeye ukutatshisha mu njila, telefone wa dishima udi ukuambuluisha bua kumbuka.',
        'Mu « Bukubi buanyi », enza malongesha 5 adi a mushinga dituku dia njiwu.',
        'Longa ne « Mode wa dilonga » : tuma SOS wa dilonga kudi muntu wa muanda udi ku luseke luebe, ne mone muudi uya kukuambuluisha. Muntu mukuabo kayi umanyishibua to.',
        'Mu « Mêyi », amba muvua CITADEL mukuambuluishe, ne fila meji ebe bua kuyilengeja. Padibu baela meji ebe, nebakumanyishe.',
        'Mu « Profil » : foto webe, bunene bua mafunda, langi, mot de passe webe, ne adresse e-mail bua kupeta kabidi compte webe paudi upua mot de passe muoyo.',
        'Udi umanye bionso. Teka CITADEL ne enza nsombelo webe citadelle.',
      ],
      echos: { title: 'Mêyi', items: ['Bukamuenyi', 'Meji mmaela mu CITADEL'] }, profil: { title: 'Profil', items: ['Foto wanyi', 'Bunene bua mafunda', 'Langi', 'Mot de passe', 'E-mail'] },
      list: ['Bantu 2 ba pabuipi badi bamanyishibua ku SMS', 'Muaba wanyi mukabuluibue ne bena muanda wanyi', 'Tshilejilu tshia SOS tshia kabuuki', 'Ma code anyi a nkama', 'Tshisumbu tshia nsombelo'],
      essai: { badge: 'ESSAI', who: 'Jules udi uya kukuambuluisha', signup: ['Dîna', 'Nimero wa telefone', 'Mot de passe', 'Komine ne nsombelo'] },
    },
    kg: {
      ui: { choose: 'Sola ndinga na nge', prev: 'Ya ntete', next: 'Ya nima', pause: 'Vingila', play: 'Tanga', close: 'Kanga', again: 'Tala diaka', get: 'Kutula application', lang: 'Ndinga', of: 'na' },
      s: [
        'Tula CITADEL. Sonika zina na nge, nimero ya telefone ti mot de passe, na nima mbanza, komine ti kisika nge ke vandaka.',
        'Yai kele écran ya ntete. Mpongo ya ngola yina kele SOS. Na nsi na yo, sola kima yina ke salama : bakuluna, kuyibama, kimbefo, kiya…',
        'Simba SOS. Nge kele ti ba sekonde 5 sambu na kubasisa kana yo kele kukonda. Na nima, nsangu ya kukebisa ke kwenda yo mosi.',
        'Dikanda na nge, kimvuka ya kisika na nge ti bantu ya kuzinga nge ke zwa kukebisa, ti sirène mpi kisika nge kele.',
        'Muntu ya nge ke zaba ve, na pene ya metre 30, ke zwa kima ve : kana yandi kele muntu ya mbi, yandi ke mona kukebisa ve.',
        'Bantu ya kuzinga nge ke simba « Munu ke kwisa, munu ke sadisa ». Carte ke monisa bo nzila sambu na kukwisa na nge.',
        'Na écran na nge, nge ke mona nani ke kwisa mpi bo kele na ntama boni.',
        'Na nima ya kukebisa, beto ke sola na chat. Kigonsa kana me nunga, simba « Munu kele na ngemba ».',
        'Sala kimvuka na nge ya kisika ti bantu nge ke zaba. Muntu ya mpa ke kota kaka kana bambandi ke zaba yandi.',
        'Na « Nsangu » : kiyeka na nzila, kukatuka ya kitangi to masa, nzila ya me tala masa, bantu ya kisika ke tuba yo.',
        '« Kwenda ti munu » : dikanda na nge ke landa nzila na nge mpi ke zaba nde nge me kuma ngemba. Kana muntu ke yangisa nge na nzila, telefone ya luvunu ke sadisa nge na kukatuka.',
        'Na « Lutaninu na munu », sala ba réglages 5 yina kele ya mfunu na kilumbu ya kigonsa.',
        'Longa na « Mode ya kulonga » : tinda SOS ya kulonga na mosi ya bampangi na nge ke vandaka na ngenda na nge, mpi tala mutindu yandi ke kwisa kusadisa nge. Muntu ya nkaka ke zabisama ve.',
        'Na « Ndinga », tubila mutindu CITADEL sadisaka nge, mpi pesa mabanza na nge sambu na kutomisa yo. Kana bo me tula dibanza na nge, bo ta zabisa nge.',
        'Na « Profil » : foto na nge, nene ya masonuku, langi, mot de passe na nge, mpi adresse e-mail sambu na kuvutula compte na nge kana nge me vila mot de passe.',
        'Nge zaba yonso. Tula CITADEL mpi sala nde kisika na nge vanda citadelle.',
      ],
      echos: { title: 'Ndinga', items: ['Bimbangi', 'Bo me tula dibanza na CITADEL'] }, profil: { title: 'Profil', items: ['Foto na munu', 'Nene ya masonuku', 'Langi', 'Mot de passe', 'E-mail'] },
      list: ['Bantu 2 ya pene ke zabisama na SMS', 'Kisika na munu ke monisama na dikanda na munu', 'Kimenga ya SOS ya kuvukisa', 'Ba code na munu ya kinsweki', 'Kimvuka ya kisika'],
      essai: { badge: 'ESSAI', who: 'Jules ke kwisa kusadisa nge', signup: ['Zina', 'Nimero ya telefone', 'Mot de passe', 'Komine ti kisika'] },
    },
    en: {
      ui: { choose: 'Choose your language', prev: 'Previous', next: 'Next', pause: 'Pause', play: 'Play', close: 'Close', again: 'Watch again', get: 'Download the app', lang: 'Language', of: 'of' },
      s: [
        'Install CITADEL. Enter your name, your phone number and a password, then your city, commune and neighbourhood.',
        'This is the main screen. The big red button is SOS. Below it, you can choose what is happening: kuluna gang, theft, feeling unwell, fire…',
        'Tap SOS. You have 5 seconds to cancel if it was a mistake. Then the alert goes out by itself.',
        'Your family, your neighbourhood group and the neighbours around you receive the alert, with a siren and your exact location.',
        'A stranger right next to you, within 30 metres, receives nothing: if it is the attacker, he does not see the alert.',
        'The neighbours tap “I am coming to help”. The map shows them the way to you.',
        'On your screen, you see who is coming and how far away they are.',
        'After the alert, you talk in the chat. When the danger has passed, tap “I am safe”.',
        'Create your neighbourhood group with the neighbours you know. A new neighbour joins only if members know them.',
        'In “Info”: traffic jams, power or water cuts, flooded roads, reported by the residents.',
        '“Walk with me”: your family follows your trip and knows you arrived safely. If someone bothers you on the way, a fake call helps you leave.',
        'In “My safety”, set up the 5 settings that matter on the day of danger.',
        'Practise with “Practice mode”: send a practice SOS to a loved one sitting next to you and watch how they come to help. Nobody else is alerted.',
        'In “Echoes”, tell how CITADEL helped you, and suggest your ideas to improve it. When your idea is added, you are told.',
        'In “Profile”: your photo, text size, colour, your password, and an email address to recover your account if you forget your password.',
        'You know it all. Install CITADEL and make your neighbourhood a citadel.',
      ],
      echos: { title: 'Echoes', items: ['Stories', 'Idea added to CITADEL'] }, profil: { title: 'Profile', items: ['My photo', 'Text size', 'Colour', 'Password', 'Email'] },
      list: ['2 close contacts warned by SMS', 'My location shared with my family', 'A discreet SOS gesture', 'My secret codes', 'A neighbourhood group'],
      essai: { badge: 'ESSAI', who: 'Jules is coming to help you', signup: ['Name', 'Phone number', 'Password', 'Commune and neighbourhood'] },
    },
  };

  const box = document.getElementById('guide');
  if (!box) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => box.querySelector(s);
  let lang = 'fr', i = 0, playing = true, timer = 0, left = 0, started = 0;

  const txt = () => T[lang] || T.fr;
  const ui = (k) => txt().ui[k] || T.fr.ui[k];
  const say = (n) => txt().s[n] || T.fr.s[n];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // Durée d'une scène : le temps de lire la phrase calmement.
  // Langues avec voix (Kokoro, fr et en) : la scène dure le temps de la phrase dite ; sinon le temps de lire.
  const VOIX = { fr: 1, en: 1 };
  const durs = {};
  const au = new Audio();
  const dur = (n) => durs[lang + n] || Math.max(6500, 2500 + say(n).length * 62);

  function drawn(kind) {
    const t = txt(), f = T.fr;
    if (kind === 'compte') return `<div class="g-ecran"><svg class="g-logo" viewBox="0 0 64 64"><path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M47.3 19.1A20 20 0 1 0 47.3 44.9"/><circle cx="32" cy="32" r="6.5" fill="var(--rouge)"/></svg>${(t.essai || f.essai).signup.map((x) => `<span class="g-champ">${esc(x)}</span>`).join('')}<span class="g-bouton">✓</span></div>`;
    if (kind === 'securite') return `<div class="g-ecran"><b class="g-gros">5 / 5</b>${(t.list || f.list).map((x) => `<span class="g-ligne"><i>✓</i>${esc(x)}</span>`).join('')}</div>`;
    if (kind === 'essai') return `<div class="g-ecran"><span class="g-badge">${esc((t.essai || f.essai).badge)}</span><span class="g-boule">SOS</span><span class="g-ligne vert"><i>➜</i>${esc((t.essai || f.essai).who)}</span></div>`;
    if (kind === 'echos') { const e = t.echos || f.echos; return `<div class="g-ecran"><b class="g-gros">${esc(e.title)}</b><span class="g-ligne"><i>✎</i>${esc(e.items[0])}</span><span class="g-ligne vert"><i>✓</i>${esc(e.items[1])}</span></div>`; }
    if (kind === 'profil') { const e = t.profil || f.profil; return `<div class="g-ecran"><b class="g-gros">${esc(e.title)}</b>${e.items.map((x) => `<span class="g-ligne"><i>›</i>${esc(x)}</span>`).join('')}</div>`; }
    return `<div class="g-ecran"><svg class="g-logo grand" viewBox="0 0 64 64"><path fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" d="M47.3 19.1A20 20 0 1 0 47.3 44.9"/><circle cx="32" cy="32" r="6.5" fill="var(--rouge)"/></svg><b class="g-gros">CITADEL</b></div>`;
  }

  function show(n) {
    i = Math.max(0, Math.min(SCENES.length - 1, n));
    const sc = SCENES[i];
    const tel = $('.g-tel');
    // Toutes les anciennes vues partent, même celle pas encore affichée (clics rapides sur « Suivant »).
    tel.querySelectorAll('.g-vue').forEach((o) => { o.classList.remove('on'); setTimeout(() => o.remove(), 700); });
    const v = document.createElement('div');
    v.className = 'g-vue';
    v.innerHTML = sc.img ? `<img src="img/app-${sc.img}.webp?v=4" alt="" width="720" height="1560">` : drawn(sc.icon);
    tel.appendChild(v);
    requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('on')));
    const cap = $('.g-texte');
    cap.classList.remove('on');
    cap.innerHTML = `<span class="g-num">${i + 1} ${esc(ui('of'))} ${SCENES.length}</span>${esc(say(i))}`;
    void cap.offsetWidth;
    cap.classList.add('on');
    $('.g-fin').hidden = i !== SCENES.length - 1;
    box.querySelectorAll('.g-barre i').forEach((b, k) => {
      b.style.transition = 'none';
      b.style.width = k < i ? '100%' : '0%';
    });
    left = dur(i);
    if (!VOIX[lang]) return run();
    // La scène avance quand la voix a fini (+ une courte pause).
    au.pause();
    au.onloadedmetadata = () => { durs[lang + i] = au.duration * 1000 + 900; left = dur(i); run(); };
    au.src = `audio/${lang}/${String(i + 1).padStart(2, '0')}.mp3?v=3`;
    au.currentTime = 0;
    if (playing) au.play().catch(() => {});
  }

  function run() {
    clearTimeout(timer);
    const bar = box.querySelectorAll('.g-barre i')[i];
    if (!playing) {
      bar.style.transition = 'none';
      bar.style.width = (100 * (1 - left / dur(i))) + '%';
      return;
    }
    started = Date.now();
    bar.style.transition = 'none';
    bar.style.width = (100 * (1 - left / dur(i))) + '%';
    void bar.offsetWidth;
    bar.style.transition = `width ${left}ms linear`;
    bar.style.width = '100%';
    timer = setTimeout(() => (i < SCENES.length - 1 ? show(i + 1) : pause()), left);
  }

  function pause() {
    if (playing) left = Math.max(0, left - (Date.now() - started));
    playing = false;
    au.pause();
    run();
    label();
  }
  function play() {
    if (i === SCENES.length - 1 && left <= 0) return show(0), (playing = true), label();
    playing = true;
    if (VOIX[lang]) au.play().catch(() => {});
    run();
    label();
  }
  function label() {
    const b = $('.g-lecture');
    b.textContent = playing ? '❚❚' : '►';
    b.setAttribute('aria-label', playing ? ui('pause') : ui('play'));
    box.classList.toggle('arrete', !playing);
    const m = $('.g-son');
    m.hidden = !VOIX[lang];
    m.textContent = lang === 'fr' ? (au.muted ? 'Son coupé' : 'Son') : au.muted ? 'Muted' : 'Sound';
  }

  function texts() {
    $('.g-choix h2').textContent = ui('choose');
    $('.g-prec').setAttribute('aria-label', ui('prev'));
    $('.g-suiv').setAttribute('aria-label', ui('next'));
    $('.g-fermer').setAttribute('aria-label', ui('close'));
    $('.g-langue').textContent = ui('lang');
    $('.g-fin .btn').textContent = ui('get');
    $('.g-fin .calme').textContent = ui('again');
  }

  function start(l) {
    lang = l;
    texts();
    box.classList.add('joue');
    playing = !still;
    show(0);
    label();
    $('.g-lecture').focus();
  }
  function choose() {
    clearTimeout(timer);
    au.pause();
    box.classList.remove('joue');
    $('.g-choix h2').textContent = ui('choose');
    $('.g-choix button[data-l="' + lang + '"]')?.focus();
  }

  // Les langues, chacune écrite dans sa propre langue.
  $('.g-langues').innerHTML = Object.keys(NAMES).map((l) => `<button type="button" data-l="${l}">${NAMES[l]}</button>`).join('');
  $('.g-barre').innerHTML = SCENES.map(() => '<span><i></i></span>').join('');
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.l) start(b.dataset.l);
    else if (b.classList.contains('g-lecture')) playing ? pause() : play();
    else if (b.classList.contains('g-prec')) show(i - 1);
    else if (b.classList.contains('g-suiv')) show(i + 1);
    else if (b.classList.contains('g-langue')) choose();
    else if (b.classList.contains('g-son')) { au.muted = !au.muted; label(); }
    else if (b.classList.contains('calme')) { playing = true; show(0); label(); }
    else if (b.classList.contains('g-fermer')) box.close();
  });
  box.addEventListener('keydown', (e) => {
    if (!box.classList.contains('joue')) return;
    if (e.key === 'ArrowRight') show(i + 1);
    else if (e.key === 'ArrowLeft') show(i - 1);
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); playing ? pause() : play(); }
  });
  // Glisser du doigt : scène suivante ou précédente.
  let x0 = null;
  $('.g-scene').addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  $('.g-scene').addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1));
  });
  box.addEventListener('close', () => { clearTimeout(timer); au.pause(); box.classList.remove('joue'); });
  $('.g-fin .btn').addEventListener('click', () => box.close());

  // Ouvrir : la langue de la page est proposée en premier.
  document.querySelectorAll('[data-guide]').forEach((b) => b.addEventListener('click', () => {
    lang = document.documentElement.lang in NAMES ? document.documentElement.lang : 'fr';
    box.showModal();
    choose();
  }));
})();
