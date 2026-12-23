# -*- coding: utf-8 -*-
"""Pages outils : glossaire, calendrier, légende.

Toutes les définitions et dates reprennent des phrases du guide
(src/sections). La page source est indiquée pour chaque entrée :
si une information change, il faut la modifier à la fois ici et dans
la section d'origine.
"""

# (terme, définition FR, définition DE, clé de page source)
GLOSSARY = [
    ("ANEF", "Portail « Étrangers en France » sur lequel tu valides ton VLS-TS dans les 3 mois suivant ton arrivée, puis renouvelles ton titre de séjour.",
     "Portal „Étrangers en France“, auf dem du dein VLS-TS innerhalb von 3 Monaten nach der Ankunft validierst und später deinen Aufenthaltstitel verlängerst.", "metz-demarches"),
    ("Anmeldung", "Déclaration de ton adresse à Sarrebruck, à faire dans les deux semaines suivant ton emménagement.",
     "Anmeldung deiner Adresse in Saarbrücken, innerhalb von zwei Wochen nach dem Einzug.", "saar-installation"),
    ("Aufenthaltserlaubnis", "Titre de séjour allemand. À demander après l’Anmeldung, au moins un mois avant la fin du visa.",
     "Deutscher Aufenthaltstitel. Nach der Anmeldung zu beantragen, mindestens einen Monat vor Ablauf des Visums.", "saar-installation"),
    ("Ausländerbehörde", "Service des étrangers en Allemagne. Dans la Sarre, il se trouve à Lebach.",
     "Zuständig für Aufenthaltstitel. Im Saarland sitzt sie in Lebach.", "saar-installation"),
    ("AVI", "Attestation de virement irrévocable : somme bloquée sur un compte puis versée chaque mois, l’un des moyens de prouver tes ressources pour le visa français.",
     "Attestation de virement irrévocable: gesperrter Betrag, der monatlich ausgezahlt wird; eine Möglichkeit, deine Mittel für das französische Visum nachzuweisen.", "france-visas"),
    ("CROUS", "Organisme public français chargé des résidences étudiantes, des restaurants universitaires et des bourses.",
     "Französische Einrichtung für Wohnheime, Mensen und Stipendien.", "metz-logement"),
    ("RIB", "Relevé d’identité bancaire : le document qui donne ton IBAN, demandé par ameli, la CAF ou ton employeur.",
     "Relevé d’identité bancaire: Dokument mit deiner IBAN, das ameli, CAF oder Arbeitgeber verlangen.", "metz-banque"),
    ("UE", "Deux sens : Union européenne (« étudiant hors UE ») ou unité d’enseignement, un groupe de cours qui rapporte des crédits ECTS.",
     "Zwei Bedeutungen im Französischen: Europäische Union („hors UE“) oder unité d’enseignement, ein Modul mit ECTS-Credits.", "contingent"),
    ("Visale", "Garantie gratuite d’Action Logement qui remplace un garant pour louer un logement en France.",
     "Kostenlose Bürgschaft von Action Logement, die in Frankreich eine Bürgin oder einen Bürgen ersetzt.", "metz-logement"),
    ("CAF", "Caisse d’allocations familiales : organisme des aides sociales en France, à contacter après avoir trouvé ton logement.",
     "Caisse d’allocations familiales: zuständig für Sozialleistungen in Frankreich, nach der Wohnungssuche zu kontaktieren.", "metz-demarches"),
    ("Carte Vitale", "Carte de l’assurance maladie française. Elle facilite la prise en charge et le remboursement des soins ; tu la commandes depuis ton compte ameli une fois ton numéro de sécurité sociale attribué.",
     "Karte der französischen Krankenversicherung. Sie erleichtert die Kostenübernahme und Erstattung von Behandlungen; du bestellst sie über dein ameli-Konto, sobald dir eine Sozialversicherungsnummer zugeteilt wurde.", "sante"),
    ("C2S", "Complémentaire santé solidaire : mutuelle accessible si tu es éligible selon tes ressources.",
     "Complémentaire santé solidaire: Zusatzversicherung, falls du je nach Einkommen berechtigt bist.", "metz-demarches"),
    ("CCSS", "Centre commun de la sécurité sociale (Luxembourg), auprès duquel tu dois t’affilier à ton arrivée si tu n’es pas déjà couvert·e.",
     "Centre commun de la sécurité sociale (Luxemburg), bei dem du dich nach der Ankunft anmelden musst, wenn du nicht schon versichert bist.", "faq"),
    ("Contingent", "Parcours dans lequel tu es inscrit·e administrativement (français ou allemand). Il détermine notamment tes années dans le pays partenaire et le pays de ton stage de fin d’études.",
     "Studienverlauf, in dem du administrativ eingeschrieben bist (französisch oder deutsch). Er bestimmt u. a. deine Jahre im Partnerland und das Land deines Abschlusspraktikums.", "contingent"),
    ("CPAM / ameli", "Caisse primaire d’assurance maladie, qui gère la Sécurité sociale étudiante en France ; ameli est son site et son compte en ligne.",
     "Caisse primaire d’assurance maladie, zuständig für die studentische Sozialversicherung in Frankreich; ameli ist ihre Website und das Online-Konto.", "sante"),
    ("CVEC", "Contribution vie étudiante et de campus, à payer chaque année au CROUS selon ton contingent (105 € en 2026-2027, source : etudiant.gouv.fr).",
     "Contribution vie étudiante et de campus, je nach Kontingent jedes Jahr an das CROUS zu zahlen (105 € im Studienjahr 2026/27, Quelle: etudiant.gouv.fr).", "metz-etudes"),
    ("Deutschland-Semesterticket", "Titre de transport qui permet, selon ses conditions, d’utiliser les transports publics correspondants dans toute l’Allemagne.",
     "Ticket, mit dem du gemäß den Ticketbedingungen die entsprechenden öffentlichen Verkehrsmittel in ganz Deutschland nutzen kannst.", "saar-logement"),
    ("DIVA", "L’association étudiante du DFHI-ISFATES.", "Der Studierendenverein des DFHI-ISFATES.", "metz-vie"),
    ("ECTS", "Système européen de crédits : 1 an d’études = 60 crédits, 1 semestre = 30 crédits.",
     "Europäisches Leistungspunktesystem: 1 Studienjahr = 60 Credits, 1 Semester = 30 Credits.", "contingent"),
    ("HITAS", "Hanseatic Institute of Technology and Applied Sciences : établissement d’enseignement supérieur privé de Douala (Cameroun), partenaire de l’ISFATES-DFHI. Ses étudiants candidatent sur le portail de la htw saar jusqu’au 31 mai.",
     "Hanseatic Institute of Technology and Applied Sciences: private Hochschule in Douala (Kamerun), Partnerin des ISFATES-DFHI. Ihre Studierenden bewerben sich bis zum 31. Mai im Portal der htw saar.", "compte-htw"),
    ("Études en France (EEF)", "Plateforme en ligne de Campus France, obligatoire dans certains pays, dont le Cameroun, avant la demande de visa étudiant.",
     "Onlineplattform von Campus France; in manchen Ländern, darunter Kamerun, vor dem Antrag auf ein Studierendenvisum vorgeschrieben.", "campus-france"),
    ("France-Visas", "Site officiel français où tu remplis ta demande de visa, après l’entretien Campus France.",
     "Offizielle französische Website, auf der du nach dem Gespräch bei Campus France deinen Visumantrag ausfüllst.", "france-visas"),
    ("Klausurphase", "Période d’examens en fin de semestre à la htw saar.", "Prüfungsphase am Ende des Semesters an der htw saar.", "saar-outils"),
    ("M10", "Transmission numérique de ton assurance maladie à la htw saar : tu reçois un e-mail de la htw saar qui te la demande.",
     "Digitale Meldung deiner Krankenversicherung an die htw saar: Du erhältst dazu eine E-Mail der htw saar.", "sante"),
    ("Mutuelle", "Complémentaire santé : la Sécurité sociale rembourse environ 70 % des soins, la mutuelle couvre les 30 % restants.",
     "Zusatzversicherung: Die Sozialversicherung erstattet etwa 70 % der Behandlungskosten, die Mutuelle deckt die restlichen 30 %.", "sante"),
    ("Rundfunkbeitrag", "Redevance qui finance en Allemagne les médias publics (radio, télévision, en ligne).",
     "Beitrag, der in Deutschland die öffentlich-rechtlichen Medien (Radio, Fernsehen, online) finanziert.", "saar-installation"),
    ("SIM-Portal", "Portail de la htw saar sur lequel tu crées ton compte de candidature et téléverses tes documents.",
     "Portal der htw saar, auf dem du dein Bewerberkonto anlegst und deine Unterlagen hochlädst.", "compte-htw"),
    ("Sperrkonto", "Compte bloqué : l’un des moyens de prouver tes ressources pour le visa allemand.",
     "Gesperrtes Konto: eine Möglichkeit, deine Finanzierung für das deutsche Visum nachzuweisen.", "saar-visa"),
    ("Studierendenwerk Saarland", "Organisme chargé du logement, de la restauration (Mensa), des aides financières et des conseils sociaux à Sarrebruck.",
     "Zuständig für Wohnen, Verpflegung (Mensa), finanzielle Hilfen und Sozialberatung in Saarbrücken.", "contacts"),
    ("TLS Contact", "Prestataire qui encaisse les frais de procédure Campus France, puis reçoit ta demande de visa. Il ne décide pas du visa.",
     "Dienstleister, der die Gebühren für das Campus-France-Verfahren annimmt und später deinen Visumantrag entgegennimmt. Über das Visum entscheidet er nicht.", "tls"),
    ("UFA / DFH", "Université franco-allemande (Deutsch-Französische Hochschule) : elle verse une aide financière pendant tes années dans le pays partenaire.",
     "Deutsch-Französische Hochschule (Université franco-allemande): Sie zahlt eine finanzielle Förderung für deine Jahre im Partnerland.", "argent"),
    ("VLS-TS", "Visa long séjour valant titre de séjour, obligatoire pour tout séjour d’études de plus de 90 jours en France.",
     "Langzeitvisum mit der Funktion eines Aufenthaltstitels, Pflicht für jeden Studienaufenthalt in Frankreich von mehr als 90 Tagen.", "visa"),
    ("VPD", "Vorprüfungsdokumentation : certificat délivré par uni-assist, demandé pour ta candidature à la htw saar.",
     "Vorprüfungsdokumentation: von uni-assist ausgestelltes Zertifikat für deine Bewerbung an der htw saar.", "uni-assist"),
]

# Calendrier : (période FR, période DE, [(texte FR, texte DE, clé de page, type)])
# type : "deadline" (échéance), "info"
CALENDAR = [
    ("Janvier", "Januar", [
        ("15 janvier : date limite de candidature au Master Management européen de la construction (rentrée d’été).",
         "15. Januar: Bewerbungsfrist für den Master Europäisches Baumanagement (Start im Sommersemester).", "master", "deadline"),
    ]),
    ("Mars – avril", "März – April", [
        ("Demande de logement en ligne au Studierendenwerk Saarland, dès mars.",
         "Wohnungsantrag online beim Studierendenwerk Saarland, ab März.", "saar-logement", "info"),
        ("Luxembourg : démarche de séjour à lancer avant le départ de France, idéalement dès mars-avril de la L1.",
         "Luxemburg: Aufenthaltsverfahren vor der Abreise aus Frankreich beginnen, idealerweise ab März–April der L1.", "lux-visa", "info"),
        ("Mi-avril : ouverture des candidatures en Bachelor sur le SIM-Portal de la htw saar (rentrée 2027/28 : jusqu’au 31 mai 2027).",
         "Mitte April: Die Bachelor-Bewerbung im SIM-Portal der htw saar öffnet (Wintersemester 2027/28: bis 31. Mai 2027).", "compte-htw", "info"),
    ]),
    ("Mai – juin", "Mai – Juni", [
        ("Campus France : la procédure est généralement lancée aux alentours du mois de mai.",
         "Campus France: Das Verfahren beginnt in der Regel um den Monat Mai.", "campus-france", "info"),
        ("31 mai : fin des candidatures en Bachelor sur le portail htw saar, y compris pour les étudiants de HITAS.",
         "31. Mai: Ende der Bachelor-Bewerbung im Portal der htw saar, auch für Studierende von HITAS.", "compte-htw", "deadline"),
        ("15 juin : date limite de candidature aux Masters du DFHI qui commencent au semestre d’hiver.",
         "15. Juni: Bewerbungsfrist für die DFHI-Master mit Start im Wintersemester.", "master", "deadline"),
        ("À vérifier : le DFHI décide des admissions après le test de langue de mi-juillet, donc après la période de paiement Campus France. Demande à l’ISFATES quel document il envoie à Campus France et à quelle date.",
         "Zu prüfen: Das DFHI entscheidet erst nach dem Sprachtest Mitte Juli über die Zulassung, also nach dem Zahlungszeitraum von Campus France. Frag das ISFATES, welches Schreiben es wann an Campus France schickt.", "campus-france", "info"),
        ("Paiement des frais de procédure chez TLS Contact : généralement entre le 15 mai et le 30 juin. Tu as 72 heures après l’autorisation de paiement pour prendre rendez-vous.",
         "Zahlung der Verfahrensgebühren bei TLS Contact: in der Regel zwischen dem 15. Mai und dem 30. Juni. Nach der Zahlungsfreigabe hast du 72 Stunden, um einen Termin zu buchen.", "tls", "info"),
        ("Après l’entretien Campus France : e-mail de fin d’instruction dans un délai maximum de 15 jours ouvrables.",
         "Nach dem Gespräch bei Campus France: E-Mail zum Abschluss der Prüfung innerhalb von höchstens 15 Werktagen.", "tls", "info"),
        ("Ensuite : formulaire France-Visas, puis dépôt de la demande de visa au rendez-vous attribué par TLS Contact (un seul rendez-vous).",
         "Danach: Formular bei France-Visas, dann Abgabe des Visumantrags am von TLS Contact zugeteilten Termin (nur ein Termin).", "france-visas", "info"),
    ]),
    ("Juillet", "Juli", [
        ("Mi-juillet, en général : test de langue interne du DFHI (français et anglais). L’admission est décidée ensuite.",
         "Meist Mitte Juli: interner Sprachtest des DFHI (Französisch und Englisch). Danach fällt die Entscheidung über die Zulassung.", "compte-htw", "info"),
    ]),
    ("Vacances entre la L1 et la L2", "Ferien zwischen L1 und L2", [
        ("Visa pour l’Allemagne : fais ta demande pendant ces vacances. Compte environ 4 semaines à partir du rendez-vous, parfois plus.",
         "Visum für Deutschland: Stelle deinen Antrag in diesen Ferien. Rechne mit etwa 4 Wochen ab dem Termin, manchmal länger.", "saar-visa", "deadline"),
    ]),
    ("Août – septembre", "August – September", [
        ("Avant le 30 août : réinscription à l’UFA recommandée, notamment pour le contingent français qui souhaite bénéficier d’un préfinancement.",
         "Vor dem 30. August: Rückmeldung bei der DFH empfohlen, insbesondere für das französische Kontingent, das eine Vorfinanzierung erhalten möchte.", "metz-etudes", "info"),
        ("30 septembre : l’inscription (ou la réinscription) à l’UFA reste possible jusqu’à cette date, plus après. Sans inscription, pas de bourse.",
         "30. September: Die Einschreibung (oder Rückmeldung) bei der DFH ist bis zu diesem Tag möglich, danach nicht mehr. Ohne Einschreibung kein Stipendium.", "inscriptions", "deadline"),
        ("Septembre : remise de la carte étudiante de l’Université de Lorraine.",
         "September: Du erhältst den Studierendenausweis der Université de Lorraine.", "metz-etudes", "info"),
    ]),
    ("Après ton arrivée", "Nach der Ankunft", [
        ("France : valide ton VLS-TS en ligne dans les 3 mois suivant ton entrée en France.",
         "Frankreich: Validiere dein VLS-TS online innerhalb von 3 Monaten nach deiner Einreise.", "metz-demarches", "deadline"),
        ("Allemagne : Anmeldung dans les deux semaines suivant ton emménagement.",
         "Deutschland: Anmeldung innerhalb von zwei Wochen nach dem Einzug.", "saar-installation", "deadline"),
        ("Allemagne : demande ton titre de séjour (Aufenthaltserlaubnis) au moins un mois avant la fin de ton visa.",
         "Deutschland: Beantrage deine Aufenthaltserlaubnis mindestens einen Monat vor Ablauf des Visums.", "saar-installation", "deadline"),
        ("Luxembourg : déclaration d’arrivée à la commune, dans les 3 jours selon Guichet.lu pour les ressortissants de pays tiers (à vérifier).",
         "Luxemburg: Anmeldung bei der Gemeinde, laut Guichet.lu für Drittstaatsangehörige innerhalb von 3 Tagen (zu prüfen).", "lux-visa", "deadline"),
    ]),
    ("Fin novembre – début décembre", "Ende November – Anfang Dezember", [
        ("Élections de la DIVA : tu peux te porter candidat·e à un poste de responsable.",
         "Wahlen der DIVA: Du kannst dich für einen Verantwortungsposten bewerben.", "metz-vie", "info"),
    ]),
    ("Avant un changement de pays", "Vor einem Länderwechsel", [
        ("Relance les démarches (visa, logement, santé) 2 à 3 mois à l’avance.",
         "Starte die Schritte (Visum, Wohnung, Gesundheit) 2 bis 3 Monate im Voraus neu.", "changer-pays", "info"),
        ("Visa pour l’Allemagne : compte environ 4 semaines à partir du rendez-vous, parfois plus.",
         "Visum für Deutschland: etwa 4 Wochen ab dem Termin, manchmal länger.", "saar-visa", "info"),
    ]),
]

DURATIONS = [
    ("uni-assist (VPD) : 4 à 6 semaines selon uni-assist, 6 à 8 selon le DFHI ; demande-le au moins 8 semaines avant la fin des candidatures.", "uni-assist (VPD): 4 bis 6 Wochen laut uni-assist, 6 bis 8 laut DFHI; mindestens 8 Wochen vor Bewerbungsschluss beantragen.", "uni-assist"),
    ("Visa pour la France : souvent 4 à 8 semaines, sans garantie.", "Visum für Frankreich: oft 4 bis 8 Wochen, ohne Garantie.", "visa"),
    ("Master : commence tes recherches environ un an avant la fin de ton Bachelor.", "Master: Beginne deine Suche etwa ein Jahr vor dem Ende deines Bachelors.", "master"),
]

L = {
    "fr": {"src": "Voir la page", "deadline": "Échéance", "durations": "Délais à prévoir",
           "intro": "Les dates ci-dessous sont celles citées dans le guide. Elles peuvent changer d’une année à l’autre : vérifie-les toujours auprès de l’organisme concerné.",
           "gl_intro": "Les sigles et mots allemands ou français que tu croiseras dans le guide. Chaque définition renvoie à la page où le sujet est traité.",
           "legend": "Comment lire le guide", "must": "Obligatoire", "must_d": "Démarche imposée : tu ne peux pas y échapper.", "obl": "Attention", "obl_d": "Risque ou point sensible à surveiller.",
           "reco": "Recommandé par l’organisme", "reco_d": "Conseil d’une administration ou d’un établissement, nommé dans l’encadré.",
           "info": "À savoir", "info_d": "Information complémentaire pour comprendre une démarche.",
           "ok": "Conseil", "ok_d": "Astuce d’ancien·ne·s étudiant·e·s.",
           "ver": "À vérifier", "ver_d": "Information qui change souvent ou à confirmer auprès de l’organisme.",
           "save": "Les listes à cocher restent enregistrées dans ton navigateur."},
    "de": {"src": "Zur Seite", "deadline": "Frist", "durations": "Bearbeitungszeiten einplanen",
           "intro": "Die folgenden Termine stammen aus dem Leitfaden. Sie können sich von Jahr zu Jahr ändern: Prüfe sie immer bei der zuständigen Stelle.",
           "gl_intro": "Die Abkürzungen und deutschen oder französischen Begriffe, denen du im Leitfaden begegnest. Jede Erklärung verweist auf die Seite zum Thema.",
           "legend": "So liest du den Leitfaden", "must": "Pflicht", "must_d": "Vorgeschriebener Schritt, den du erledigen musst.", "obl": "Achtung", "obl_d": "Risiko oder heikler Punkt.",
           "reco": "Von der Stelle empfohlen", "reco_d": "Rat einer Behörde oder Hochschule, die im Kasten genannt wird.",
           "info": "Gut zu wissen", "info_d": "Zusätzliche Information, um einen Schritt zu verstehen.",
           "ok": "Tipp", "ok_d": "Tipp von ehemaligen Studierenden.",
           "ver": "Zu prüfen", "ver_d": "Angabe, die sich oft ändert oder bei der Stelle bestätigt werden muss.",
           "save": "Die Checklisten werden in deinem Browser gespeichert."},
}


def glossary(lang, url, esc):
    l = L[lang]
    items = []
    letters = []
    for term, fr, de, key in sorted(GLOSSARY, key=lambda g: g[0].lower()):
        letter = term[0].upper()
        anchor = ""
        if letter not in letters:
            letters.append(letter)
            anchor = ' id="l-%s"' % letter
        items.append('<div class="gl-item"%s><dt>%s</dt><dd><p>%s</p><a class="more" href="%s">%s<svg class="i go" aria-hidden="true"><use href="#i-arrow"/></svg></a></dd></div>' % (
            anchor, esc(term), esc(fr if lang == "fr" else de), url(key), l["src"]))
    az = "".join('<a href="#l-%s">%s</a>' % (c, c) for c in letters)
    return ('<section class="sec"><p class="page-intro">%s</p><nav class="az" aria-label="A–Z">%s</nav>'
            '<dl class="glossary">%s</dl></section>') % (esc(l["gl_intro"]), az, "".join(items))


def calendar(lang, url, esc, icon):
    l = L[lang]
    blocks = []
    for pfr, pde, entries in CALENDAR:
        lis = []
        for fr, de, key, kind in entries:
            badge = '<span class="tag tag-deadline">%s %s</span>' % (icon("alert"), l["deadline"]) if kind == "deadline" else ""
            lis.append('<li class="cal-e%s">%s<p>%s</p><a class="more" href="%s">%s<svg class="i go" aria-hidden="true"><use href="#i-arrow"/></svg></a></li>' % (
                " is-deadline" if kind == "deadline" else "", badge, esc(fr if lang == "fr" else de), url(key), l["src"]))
        blocks.append('<li class="cal-p"><h2 class="cal-h">%s %s</h2><ul>%s</ul></li>' % (
            icon("cal"), esc(pfr if lang == "fr" else pde), "".join(lis)))
    dur = "".join('<li><p>%s</p><a class="more" href="%s">%s<svg class="i go" aria-hidden="true"><use href="#i-arrow"/></svg></a></li>' % (
        esc(fr if lang == "fr" else de), url(key), l["src"]) for fr, de, key in DURATIONS)
    return ('<section class="sec"><div class="verify"><p><b>%s</b> %s</p></div>'
            '<ol class="calendar">%s</ol><h2>%s</h2><ul class="durations">%s</ul></section>') % (
        l["ver"], esc(l["intro"]), "".join(blocks), l["durations"], dur)


def legend(lang, icon):
    l = L[lang]
    return ('<section class="home-sec legend-sec" aria-labelledby="lg-t"><div class="wrap"><h2 id="lg-t">%s</h2><ul class="legend">'
            '<li class="lg-must">%s<b>%s</b><span>%s</span></li>'
            '<li class="lg-warn">%s<b>%s</b><span>%s</span></li>'
            '<li class="lg-reco">%s<b>%s</b><span>%s</span></li>'
            '<li class="lg-info">%s<b>%s</b><span>%s</span></li>'
            '<li class="lg-ok">%s<b>%s</b><span>%s</span></li>'
            '<li class="lg-ver">%s<b>%s</b><span>%s</span></li>'
            '</ul><p class="small">%s %s</p></div></section>') % (
        l["legend"], icon("alert"), l["must"], l["must_d"], icon("warn"), l["obl"], l["obl_d"], icon("school"), l["reco"], l["reco_d"], icon("bulb"), l["info"], l["info_d"],
        icon("check"), l["ok"], l["ok_d"], icon("search"), l["ver"], l["ver_d"], icon("check"), l["save"])
