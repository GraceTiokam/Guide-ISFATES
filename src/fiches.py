# -*- coding: utf-8 -*-
"""Fiches « En bref », public concerné et mots-clés de recherche.

FICHES : résumé en 7 points affiché en haut de chaque page de démarche.
  Les montants et délais reprennent ceux de src/sections : si une information
  change, la corriger aux deux endroits.
  "src"     = liens officiels (url, libellé FR, libellé DE)
  "checked" = date à laquelle la source a réellement été relue. Ne la remplir
              qu'après lecture de la source ; sinon la laisser absente, la page
              affiche alors « à confirmer auprès de l'organisme ».
  "partial" = la source relue ne couvre qu'une partie de la page : la date en tête
              de page reste celle de src/site.py (LAST_CHECK).
AUDIENCE : pays et profils concernés, affichés sous le titre de la page.
KEYWORDS : synonymes et sigles pris en compte par la recherche.
"""

DEC = {"fr": "décembre 2026", "de": "Dezember 2026"}

LABELS = {
    "fr": {"title": "En bref", "what": "À faire", "when": "Quand", "where": "Où", "docs": "Documents",
           "cost": "Coût", "result": "Résultat", "src": "Source officielle", "open": "Consulter la source officielle",
           "checked": "source relue en", "unchecked": "source non encore vérifiée", "aud": "Pour qui ?"},
    "de": {"title": "Kurz gefasst", "what": "Zu tun", "when": "Wann", "where": "Wo", "docs": "Unterlagen",
           "cost": "Kosten", "result": "Ergebnis", "src": "Offizielle Quelle", "open": "Offizielle Quelle öffnen",
           "checked": "Quelle gelesen im", "unchecked": "Quelle noch nicht geprüft", "aud": "Für wen?"},
}

F = lambda **k: k
CF8 = "https://www.cameroun.campusfrance.org/fr/vous-souhaitez-etudier-en-france-la-procedure-en-7-etapes"
CFP = "https://www.cameroun.campusfrance.org/fr/la-procedure-pre-consulaire-et-le-choix-definitif"
SP = "https://www.service-public.gouv.fr/particuliers/vosdroits/F2231"

FICHES = {
    "compte-htw": F(
        what=("Créer ton compte et déposer ta candidature en Bachelor.", "Konto anlegen und dich für den Bachelor bewerben."),
        when=("De mi-avril au 31 mai 2027 pour la rentrée 2027/28.", "Mitte April bis 31. Mai 2027 für das Wintersemester 2027/28."),
        where=("Portail SIM de la htw saar.", "SIM-Portal der htw saar."),
        docs=("Certificats de langue, CV, lettre de motivation, bulletins et diplômes, VPD.", "Sprachzertifikate, Lebenslauf, Motivationsschreiben, Zeugnisse und Abschlüsse, VPD."),
        result=("Un numéro de candidature, puis la réponse sur le portail.", "Eine Bewerbungsnummer, danach die Antwort im Portal."),
        src=[("https://www.dfhi-isfates.eu/de/studieninteressierte/bewerbung-zulassung/nicht-eu-bewerber/", "DFHI, candidats hors UE", "DFHI, Bewerbung von außerhalb der EU"),
             ("https://www.dfhi-isfates.eu/de/studieninteressierte/bewerbung-zulassung/bachelor/", "DFHI, candidature en Bachelor", "DFHI, Bewerbung Bachelor")], checked=DEC),
    "uni-assist": F(
        what=("Faire évaluer tes diplômes et obtenir le VPD.", "Zeugnisse bewerten lassen und die VPD erhalten."),
        when=("Au moins 8 semaines avant la fin des candidatures. Le DFHI compte 6 à 8 semaines.", "Mindestens 8 Wochen vor Bewerbungsschluss. Das DFHI rechnet mit 6 bis 8 Wochen."),
        where=("Ton compte My assist (uni-assist).", "Dein Konto bei My assist (uni-assist)."),
        docs=("Bulletins, relevés et diplômes, en allemand ou en anglais.", "Zeugnisse, Notenübersichten und Abschlüsse auf Deutsch oder Englisch."),
        cost=("75 € pour le premier vœu, 30 € par vœu supplémentaire.", "75 € für den ersten Studienwunsch, 30 € für jeden weiteren."),
        result=("Le VPD en PDF, valable 1 an.", "Die VPD als PDF, 1 Jahr gültig."),
        src=[("https://www.uni-assist.de/bewerben/bewerbung-planen/vpd/", "uni-assist, page VPD", "uni-assist, Seite zur VPD"),
             ("https://www.dfhi-isfates.eu/de/studieninteressierte/bewerbung-zulassung/nicht-eu-bewerber/", "DFHI, candidats hors UE", "DFHI, Bewerbung von außerhalb der EU")], checked=DEC),
    "admission-htw": F(
        what=("Confirmer ton inscription après l’admission.", "Dich nach der Zulassung einschreiben."),
        when=("Dès que l’admission apparaît sur le portail, dans le délai indiqué.", "Sobald die Zulassung im Portal steht, innerhalb der dort genannten Frist."),
        where=("Portail SIM de la htw saar.", "SIM-Portal der htw saar."),
        docs=("Passeport, certificat de langue, assurance maladie.", "Reisepass, Sprachzertifikat, Krankenversicherung."),
        result=("Ton numéro d’immatriculation.", "Deine Matrikelnummer."),
        src=[("https://www.htwsaar.de/en/studieren/studienbewerbung/bachelor/application-with-a-foreign-university-entrance-qualification", "htw saar, diplômes étrangers (en anglais)", "htw saar, ausländische Zeugnisse (Englisch)")]),
    "inscriptions": F(
        what=("T’inscrire à la htw saar, à l’Université de Lorraine et à l’UFA.", "Dich an der htw saar, der Université de Lorraine und der DFH einschreiben."),
        when=("D’abord la htw saar, puis l’UL. UFA : jusqu’au 30 septembre.", "Zuerst htw saar, dann UL. DFH: bis zum 30. September."),
        where=("Portails des trois établissements.", "Portale der drei Einrichtungen."),
        result=("Trois inscriptions valides ; sans l’UFA, pas de bourse UFA.", "Drei gültige Einschreibungen; ohne DFH kein DFH-Stipendium."),
        src=[("https://login.dfh-ufa.org/?lang=fr", "UFA, inscription en ligne", "DFH, Online-Einschreibung")]),
    "campus-france": F(
        what=("Créer ton dossier Études en France (procédure pré-consulaire).", "Dein Dossier bei Études en France anlegen (vorkonsularisches Verfahren)."),
        when=("Dès que tu as ton admission, avant toute demande de visa.", "Sobald du die Zulassung hast, vor jedem Visumantrag."),
        where=("Plateforme Études en France.", "Plattform Études en France."),
        docs=("Admission, bulletins, relevés, diplômes, CV, lettre de motivation.", "Zulassung, Zeugnisse, Abschlüsse, Lebenslauf, Motivationsschreiben."),
        cost=("101 000 FCFA, à payer à l’étape 6.", "101 000 FCFA, zu zahlen in Etappe 6."),
        result=("Un dossier vérifié, qui permet de demander l’autorisation de paiement.", "Ein geprüftes Dossier, mit dem du die Zahlungsfreigabe beantragen kannst."),
        src=[(CFP, "Campus France Cameroun, procédure pré-consulaire", "Campus France Kamerun, vorkonsularisches Verfahren (Französisch)")], checked=DEC),
    "tls": F(
        what=("Payer les frais de procédure, puis passer l’entretien.", "Verfahrensgebühren zahlen, danach das Gespräch führen."),
        when=("Rendez-vous de paiement sous 72 heures après l’autorisation.", "Zahlungstermin innerhalb von 72 Stunden nach der Freigabe."),
        where=("Paiement chez TLS Contact, entretien chez Campus France (Yaoundé ou Douala).", "Zahlung bei TLS Contact, Gespräch bei Campus France (Yaoundé oder Douala)."),
        docs=("Autorisation de paiement imprimée et tous les originaux.", "Ausgedruckte Zahlungsfreigabe und alle Originale."),
        cost=("85 000 FCFA (Campus France) + 16 000 FCFA (TLS Contact) = 101 000 FCFA.", "85 000 FCFA (Campus France) + 16 000 FCFA (TLS Contact) = 101 000 FCFA."),
        result=("Le message de fin d’instruction, 15 jours ouvrables maximum après l’entretien.", "Die Nachricht über den Abschluss der Prüfung, höchstens 15 Werktage nach dem Gespräch."),
        src=[(CF8, "Campus France Cameroun, les étapes et les frais", "Campus France Kamerun, Schritte und Gebühren (Französisch)"),
             (CFP, "Procédure pré-consulaire", "Vorkonsularisches Verfahren (Französisch)")], checked=DEC),
    "visa": F(
        what=("Réunir les pièces du visa long séjour étudiant.", "Unterlagen für das Langzeitvisum zusammenstellen."),
        when=("Prépare-les dès le début ; le dépôt vient après l’entretien.", "Von Anfang an vorbereiten; Abgabe erst nach dem Gespräch."),
        where=("France-Visas pour le formulaire, TLS Contact pour le dépôt.", "Formular bei France-Visas, Abgabe bei TLS Contact."),
        docs=("Voir la liste à cocher ci-dessous.", "Siehe Checkliste unten."),
        cost=("50 € avec la procédure Études en France, sinon 99 €. Hors frais de service.", "50 € mit dem Verfahren Études en France, sonst 99 €. Ohne Servicegebühr."),
        result=("Un dossier complet, prêt pour l’étape 9.", "Vollständige Unterlagen für Etappe 9."),
        src=[("https://france-visas.gouv.fr/etudiant", "France-Visas, étudiants", "France-Visas, Studierende (Französisch)"),
             (SP, "Service-Public, étudiant étranger", "Service-Public, ausländische Studierende (Französisch)")]),
    "france-visas": F(
        what=("Remplir la demande en ligne, puis la déposer.", "Antrag online ausfüllen und dann abgeben."),
        when=("Formulaire après l’entretien ; dépôt à la date attribuée.", "Formular nach dem Gespräch; Abgabe am zugeteilten Termin."),
        where=("france-visas.gouv.fr, puis TLS Contact.", "france-visas.gouv.fr, danach TLS Contact."),
        docs=("Originaux et photocopies de chaque pièce de la liste.", "Originale und Kopien aller Unterlagen der Liste."),
        cost=("Frais de visa et service TLS Contact : détail à l’étape 8.", "Visumgebühr und Service von TLS Contact: siehe Etappe 8."),
        result=("La décision du consulat et ton passeport en retour.", "Die Entscheidung des Konsulats und dein Reisepass zurück."),
        src=[(CFP, "Campus France Cameroun, demande de visa", "Campus France Kamerun, Visumantrag (Französisch)"),
             ("https://france-visas.gouv.fr/", "France-Visas", "France-Visas")], checked=DEC),
    "metz-demarches": F(
        what=("Valider ton VLS-TS, puis demander l’assurance maladie et, si tu y as droit, les aides.", "VLS-TS validieren, dann Krankenversicherung und, falls berechtigt, Beihilfen beantragen."),
        when=("VLS-TS : dans les 3 mois suivant ton arrivée.", "VLS-TS: innerhalb von 3 Monaten nach der Ankunft."),
        where=("En ligne : ANEF, ameli, caf.fr.", "Online: ANEF, ameli, caf.fr."),
        docs=("Passeport, visa, adresse en France, certificat de scolarité, acte de naissance, RIB.", "Reisepass, Visum, Adresse in Frankreich, Immatrikulationsbescheinigung, Geburtsurkunde, RIB."),
        cost=("100 € pour valider le VLS-TS. Affiliation à l’assurance maladie gratuite.", "100 € für die Validierung. Anmeldung bei der Krankenversicherung kostenlos."),
        result=("Un séjour régulier et une couverture santé.", "Ein rechtmäßiger Aufenthalt und Krankenversicherungsschutz."),
        src=[(SP, "Service-Public, VLS-TS étudiant", "Service-Public, VLS-TS für Studierende (Französisch)")], checked=DEC, partial=True),
    "saar-visa": F(
        what=("Demander un visa d’études pour l’Allemagne.", "Studienvisum für Deutschland beantragen."),
        when=("Pendant les vacances entre la L1 et la L2.", "In den Ferien zwischen L1 und L2."),
        where=("Portail consulaire allemand, puis ambassade d’Allemagne à Paris.", "Konsularportal, danach deutsche Botschaft in Paris."),
        docs=("Passeport, titre de séjour français, inscription, preuve de B2, ressources, assurance maladie, photo.", "Reisepass, französischer Aufenthaltstitel, Einschreibung, B2-Nachweis, Finanzierung, Krankenversicherung, Foto."),
        cost=("75 €, en espèces au rendez-vous, non remboursables.", "75 €, beim Termin in bar, nicht erstattbar."),
        result=("Le visa allemand, à compléter par un titre de séjour après ton arrivée.", "Das deutsche Visum; nach der Ankunft folgt die Aufenthaltserlaubnis."),
        src=[("https://digital.diplo.de", "Portail consulaire allemand", "Konsularportal")]),
    "saar-installation": F(
        what=("Déclarer ton adresse (Anmeldung), demander ton titre de séjour (Aufenthaltserlaubnis) et régler la redevance.", "Wohnsitz anmelden, Aufenthaltserlaubnis beantragen und Rundfunkbeitrag regeln."),
        when=("Anmeldung : dans les deux semaines suivant l’emménagement. Titre de séjour : au moins un mois avant la fin du visa.", "Anmeldung: innerhalb von zwei Wochen nach dem Einzug. Aufenthaltserlaubnis: mindestens einen Monat vor Ablauf des Visums."),
        where=("Bürgeramt de Sarrebruck ou en ligne ; service des étrangers à Lebach pour le titre de séjour.", "Bürgeramt Saarbrücken oder online; Ausländerbehörde in Lebach für den Aufenthaltstitel."),
        docs=("Passeport et attestation du bailleur (Wohnungsgeberbestätigung).", "Reisepass und Wohnungsgeberbestätigung."),
        cost=("Titre de séjour : environ 100 €. Rundfunkbeitrag : 18,36 € par mois et par logement.", "Aufenthaltstitel: etwa 100 €. Rundfunkbeitrag: 18,36 € pro Monat und Wohnung."),
        result=("L’attestation de domicile, demandée par la banque et l’administration.", "Die Meldebestätigung, die Bank und Behörden verlangen."),
        src=[("https://www.htwsaar.de/english/international/international-office/international-degree-seeking-students/first-steps/getting-your-residence-permit", "htw saar, titre de séjour (en anglais)", "htw saar, Aufenthaltserlaubnis (Englisch)"),
             ("https://www.saarbruecken.de", "Ville de Sarrebruck", "Stadt Saarbrücken")], checked=DEC, partial=True),
    "lux-visa": F(
        what=("Obtenir le droit de séjourner au Luxembourg pour ta L2.", "Aufenthaltsrecht in Luxemburg für die L2 erhalten."),
        when=("Avant l’entrée au Luxembourg, idéalement dès mars-avril de la L1.", "Vor der Einreise, am besten ab März–April der L1."),
        where=("Direction générale de l’immigration, puis ta commune.", "Einwanderungsbehörde, danach deine Gemeinde."),
        docs=("Passeport, admission, ressources, logement, assurance maladie.", "Reisepass, Zulassung, Finanzierung, Wohnung, Krankenversicherung."),
        cost=("Variable selon la procédure.", "Je nach Verfahren unterschiedlich."),
        result=("Un séjour autorisé de plus de 90 jours.", "Ein erlaubter Aufenthalt von mehr als 90 Tagen."),
        src=[("https://guichet.public.lu/fr/citoyens/immigration.html", "Guichet.lu, immigration", "Guichet.lu, Immigration (Französisch)")]),
}

# Profils : (drapeau ou None, FR, DE)
CM = ("cm", "Étudiants du Cameroun", "Studierende aus Kamerun")
FR = ("fr", "Concerne la France", "Betrifft Frankreich")
DE = ("de", "Concerne l’Allemagne", "Betrifft Deutschland")
LU = ("lu", "Concerne le Luxembourg", "Betrifft Luxemburg")
GC = (None, "Génie civil uniquement", "Nur Bauingenieurwesen")
TOUS = (None, "Tous les étudiants", "Alle Studierenden")
NONUE = (None, "Étudiants hors UE", "Studierende von außerhalb der EU")
CA = (None, "Contingent allemand", "Deutsches Kontingent")

AUDIENCE = {
    "compte-htw": [DE, CA], "uni-assist": [DE, NONUE], "admission-htw": [DE, CA], "inscriptions": [FR, DE, TOUS],
    "visa-france": [FR, CM], "campus-france": [FR, CM], "tls": [FR, CM], "france-visas": [FR, CM],
    "visa": [FR, NONUE], "logement-visa": [FR, NONUE],
    "metz-demarches": [FR, NONUE], "metz-logement": [FR, TOUS], "metz-banque": [FR, TOUS],
    "saar-visa": [DE, NONUE], "saar-installation": [DE, TOUS], "saar-logement": [DE, TOUS],
    "luxembourg": [LU, GC], "lux-visa": [LU, GC, NONUE], "lux-vie": [LU, GC],
    "changer-pays": [FR, DE, LU, NONUE],
}

KEYWORDS = {
    "compte-htw": "inscription bewerbung candidature sim portail allemagne deutschland b2 langue sprachzertifikat",
    "uni-assist": "vpd traduction ubersetzung diplome zeugnis allemagne deutschland",
    "admission-htw": "immatriculation einschreibung allemagne deutschland",
    "inscriptions": "ufa dfh ul universite de lorraine reinscription ruckmeldung",
    "visa-france": "senegal maroc tunisie algerie gabon congo cote d ivoire benin togo autre pays anderes land marokko frais kosten gebuhren etapes chronologie ablauf cameroun kamerun eef",
    "campus-france": "eef etudes en france pastel cameroun kamerun yaounde douala dossier",
    "tls": "tlscontact paiement zahlung frais gebuhren entretien gesprach cameroun kamerun fcfa xaf cfa",
    "visa": "renouveler renouvellement prolonger prolongation verlangern verlangerung titre de sejour vls-ts frais kosten gebuhren tarif consulat ambassade konsulat cameroun kamerun frankreich",
    "france-visas": "tlscontact ressources finanzierung avi garant burge rendez-vous termin cameroun kamerun",
    "metz-demarches": "renouveler renouvellement prolonger verlangern anef ofii vls-ts titre de sejour aufenthaltstitel cpam ameli secu securite sociale caf apl logement prefecture frankreich",
    "metz-banque": "rib compte konto sim esim forfait handy",
    "metz-logement": "lojement logment crous studapart lokaviz wohnung colocation wg residence visale",
    "metz-transports": "bus mettis lemet velo fahrrad",
    "metz-etudes": "cvec crous responsabilite civile haftpflicht erasmus",
    "saar-visa": "mobilite mobilitat bamf visum sperrkonto compte bloque botschaft ambassade allemagne auslandsportal",
    "saar-installation": "aufenthaltserlaubnis aufenthaltstitel auslanderbehorde lebach titre de sejour renouveler prolonger verlangern anmeldung burgeramt rundfunkbeitrag gez kirchensteuer allemagne redevance",
    "saar-logement": "wohnung wg colocation studierendenwerk semesterticket deutschlandticket saarvv",
    "lux-visa": "guichet immigration aufenthaltstitel genie civil baumanagement",
    "luxembourg": "genie civil gcme baumanagement uni.lu",
    "argent": "frais de scolarite droits differencies studiengebuhren cout ufa dfh bourse stipendium erasmus daad finanzen geld",
    "sante": "krankenkasse krankenversicherung cpam ameli secu securite sociale mutuelle tk aok carte vitale",
    "stage": "convention praktikumsvereinbarung gratification entreprise",
    "contacts": "email telephone scolarite studienburo",
}
