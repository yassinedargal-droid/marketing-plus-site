# Pages À propos, Mentions légales et Politique de confidentialité (Marketing+)
from html import escape as e


def _about_html(services, wa):
    lis = ''.join('<li><a href="/services/%s">%s</a> : %s</li>' % (s['slug'], e(s['name']), e(s['card'])) for s in services)
    return f'''<h2>Qui sommes-nous ?</h2>
<p>Marketing+ est une agence de marketing digital basée au Maroc. Derrière le nom, une équipe jeune qui vit sur les réseaux sociaux, connaît leurs codes et sait les mettre au service des entreprises d’ici : commerces de quartier, cabinets, marques locales et boutiques en ligne.</p>
<p>Notre conviction est simple : une entreprise sérieuse mérite une image sérieuse. Trop de bons professionnels perdent des clients parce que leur page Instagram est à l’abandon, que leurs photos sont floues ou qu’on ne les trouve pas sur Google. On est là pour réparer ça.</p>

<h2>Ce que nous faisons</h2>
<ul>{lis}</ul>

<h2>Notre façon de travailler</h2>
<div class="vals">
<div class="card"><h3><i>✦</i>Sans engagement</h3><p>Pas de contrat de 6 ou 12 mois. Vous restez parce que le travail vous convient, pas parce que vous êtes coincé.</p></div>
<div class="card"><h3><i>◆</i>Disponibles 7j/7</h3><p>De 11h à 23h, week-end compris. Les urgences ne préviennent pas, nous non plus on ne ferme pas.</p></div>
<div class="card"><h3><i>▲</i>Vous gardez la main</h3><p>Chaque accompagnement inclut un audit et une formation, pour que vous puissiez gérer vous-même ensuite.</p></div>
</div>

<h2>Ce que nous ne promettons pas</h2>
<p>Nous ne vous promettrons jamais de ventes miracles. Personne ne peut le faire honnêtement. Ce que nous travaillons, c’est ce que nous maîtrisons : votre notoriété, votre image de marque et votre positionnement face à la concurrence. Une marque visible et crédible, c’est elle qui donne envie de vous contacter.</p>

<h2>L’expérience de l’équipe</h2>
<p>Avant Marketing+, les membres de notre équipe ont participé à des projets pour des organisations comme inwi, Al Barid Bank, Amana, Sonarges, Wafa Assurance, Dacia ou l’UIR. Ces références sont celles de l’équipe, pas des clients de Marketing+ : elles montrent simplement le niveau d’exigence que nous apportons à chaque projet, petit ou grand.</p>

<h2>Où intervenons-nous ?</h2>
<p>Partout au Maroc, à distance ou en personne. Nous nous déplaçons chez nos clients pour les échanges, les audits et les tournages.</p>

<div class="band"><h2>Faisons connaissance</h2><p>Le premier échange est gratuit et sans engagement. On regarde ensemble votre présence en ligne et ce qu’on peut améliorer.</p>
<div class="ctas"><a class="gold-btn" href="/rendez-vous.html">Réserver un échange gratuit →</a><a class="btn2 wa" href="{wa}" target="_blank" rel="noopener">Écrire sur WhatsApp</a></div></div>'''


ABOUT = {
    'lead': 'Marketing+ aide les entreprises marocaines à soigner leur image en ligne : réseaux sociaux, publicité, site web, Google et vidéos. Sans engagement, et avec une équipe disponible 7j/7.',
    'desc': 'Marketing+, agence de marketing digital au Maroc : une équipe jeune, disponible 7j/7, qui travaille votre notoriété, votre image de marque et votre positionnement. Sans engagement.',
    'html': _about_html,
}


def MENTIONS(email, wa, updated):
    return f'''<p class="upd">Dernière mise à jour : {updated}</p>
<h2>Éditeur du site</h2>
<p>Le site <strong>lemarketingplus.com</strong> est édité par <strong>Marketing+</strong>, activité de conseil et de services en marketing digital exercée à titre individuel au Maroc.</p>
<ul>
<li>E-mail : <a href="mailto:{email}">{email}</a></li>
<li>WhatsApp : <a href="https://wa.me/{wa}">+212 70 810 65 22</a></li>
<li>Disponibilité : tous les jours, de 11h à 23h</li>
</ul>
<p>Responsable de la publication : le fondateur de Marketing+, joignable aux coordonnées ci-dessus.</p>

<h2>Hébergement</h2>
<p>Le site est hébergé par <strong>Vercel Inc.</strong>, 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (<a href="https://vercel.com" target="_blank" rel="noopener">vercel.com</a>).</p>
<p>Les données envoyées via les formulaires sont stockées dans une base de données gérée par <strong>Supabase</strong> (<a href="https://supabase.com" target="_blank" rel="noopener">supabase.com</a>).</p>

<h2>Propriété intellectuelle</h2>
<p>Les textes, visuels, logos et contenus de ce site sont la propriété de Marketing+, sauf mention contraire. Toute reproduction, totale ou partielle, sans autorisation écrite préalable est interdite.</p>
<p>Les marques et logos d’autres entreprises cités sur le site, notamment dans les articles ACTU+, appartiennent à leurs propriétaires respectifs. Les articles ACTU+ commentent l’actualité du marketing à partir d’informations publiques et sont rédigés par Marketing+.</p>

<h2>Responsabilité</h2>
<p>Les informations publiées sur ce site sont données à titre indicatif et peuvent évoluer. Marketing+ s’efforce de les tenir à jour, mais ne peut garantir qu’elles soient complètes ou exemptes d’erreurs. Les liens vers d’autres sites sont fournis pour information : Marketing+ n’est pas responsable de leur contenu.</p>

<h2>Données personnelles</h2>
<p>Pour savoir quelles données nous recueillons et comment exercer vos droits, consultez notre <a href="/confidentialite">politique de confidentialité</a>.</p>

<h2>Droit applicable</h2>
<p>Le présent site et ses mentions légales sont soumis au droit marocain.</p>'''


def PRIVACY(email, wa, updated):
    return f'''<p class="upd">Dernière mise à jour : {updated}</p>
<p>Chez Marketing+, nous recueillons uniquement les données nécessaires pour vous répondre et vous accompagner. Cette page explique lesquelles, pourquoi, et comment exercer vos droits, conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel.</p>

<h2>Qui est responsable de vos données ?</h2>
<p>Marketing+, joignable par e-mail à <a href="mailto:{email}">{email}</a> ou sur WhatsApp au <a href="https://wa.me/{wa}">+212 70 810 65 22</a>.</p>

<h2>Quelles données recueillons-nous ?</h2>
<h3>Quand vous nous contactez</h3>
<p>Via le formulaire de contact : votre nom, votre numéro de téléphone ou WhatsApp, le nom de votre entreprise, votre objectif et la description de votre projet.</p>
<h3>Quand vous prenez rendez-vous</h3>
<p>Votre nom, votre téléphone, votre e-mail si vous le donnez, le mode d’échange choisi (appel, WhatsApp ou visio), la date et l’heure du rendez-vous, et ce que vous nous dites de votre projet.</p>
<h3>Quand vous visitez le site</h3>
<p>Des statistiques de visite (pages vues, articles lus) qui ne permettent pas de vous identifier directement. Si vous l’acceptez, des outils de mesure d’audience et de publicité peuvent aussi être utilisés (voir « Cookies et mesure d’audience »).</p>
<p>Notre hébergeur peut enregistrer des données techniques de connexion (adresse IP, type de navigateur) pour assurer le fonctionnement et la sécurité du site.</p>

<h2>Pourquoi les utilisons-nous ?</h2>
<ul>
<li>Répondre à vos demandes et vous recontacter.</li>
<li>Organiser et confirmer vos rendez-vous.</li>
<li>Préparer un audit ou un devis à votre demande.</li>
<li>Mesurer la fréquentation du site et améliorer son contenu.</li>
</ul>
<p>Nous ne vendons jamais vos données et nous ne les utilisons pas pour vous envoyer de la publicité sans votre accord.</p>

<h2>Qui y a accès ?</h2>
<p>Seule l’équipe Marketing+ consulte vos demandes. Pour faire fonctionner le site, nous faisons appel à des prestataires techniques qui traitent certaines données pour notre compte :</p>
<ul>
<li><strong>Vercel</strong> : hébergement du site ;</li>
<li><strong>Supabase</strong> : stockage des demandes et des rendez-vous ;</li>
<li><strong>Telegram</strong> : notification interne pour nous prévenir d’une nouvelle demande ;</li>
<li><strong>Google</strong> et <strong>Meta</strong> : mesure d’audience et publicité, uniquement si vous l’acceptez.</li>
</ul>
<p>Certains de ces prestataires sont situés hors du Maroc, notamment aux États-Unis. Vos données peuvent donc être transférées à l’étranger, chez des prestataires qui appliquent leurs propres mesures de sécurité.</p>

<h2>Combien de temps les gardons-nous ?</h2>
<p>Les demandes de contact et de rendez-vous sont conservées au maximum 3 ans après notre dernier échange, puis supprimées. Vous pouvez demander leur suppression avant ce délai.</p>

<h2>Cookies et mesure d’audience</h2>
<p>Le site enregistre dans votre navigateur quelques informations utiles à son fonctionnement, comme votre choix concernant le suivi. Les outils de mesure d’audience (Google Analytics) et de publicité (Pixel Meta) ne sont activés qu’avec votre accord, et vous pouvez retirer cet accord à tout moment en effaçant les données du site dans votre navigateur.</p>

<h2>Vos droits</h2>
<p>Conformément à la loi n° 09-08, vous disposez d’un droit d’accès, de rectification et d’opposition au traitement de vos données. Vous pouvez aussi demander leur suppression.</p>
<p>Pour exercer ces droits, écrivez-nous à <a href="mailto:{email}">{email}</a> en précisant votre demande. Nous vous répondrons dans les meilleurs délais.</p>
<p>Si vous estimez que vos droits ne sont pas respectés, vous pouvez vous adresser à la Commission nationale de contrôle de la protection des données à caractère personnel (CNDP) : <a href="https://www.cndp.ma" target="_blank" rel="noopener">www.cndp.ma</a>.</p>

<h2>Sécurité</h2>
<p>Nous prenons des mesures raisonnables pour protéger vos données : accès réservé à l’équipe, connexions chiffrées (HTTPS) et prestataires reconnus.</p>

<h2>Modifications</h2>
<p>Cette politique peut être mise à jour. La date de dernière mise à jour est indiquée en haut de la page.</p>'''
