import styles from './MentionsLegales.module.css';

const MentionsLegales = () => {
  return (
    <div className={styles.mentionsLegales}>
      <title>Mentions légales | Cookly</title>
      <meta name="description" content="Mentions légales de la plateforme Cookly : éditeur, hébergeur, propriété intellectuelle et responsabilités." />
      <h1>Mentions Légales</h1>

      <section className={styles.section}>
        <h2>1. Éditeur du site</h2>
        <p>
          Le site internet <strong>www.cookly.karcherthomas.com</strong> est le site officiel de
          <strong>Cookly</strong>.
        </p>
        <h3>Coordonnées</h3>
        <ul>
          <li>
            <strong>Raison sociale :</strong> Cookly SAS
          </li>
          <li>
            <strong>Adresse :</strong> 12 rue principale XXX, Strasbourg, France
          </li>
          <li>
            <strong>SIRET :</strong> 411 XX XX XX
          </li>
          <li>
            <strong>RCS :</strong> XX XX XX R.C.S. Strasbourg
          </li>
          <li>
            <strong>TVA intracommunautaire :</strong> FR814XXXX
          </li>
        </ul>
        <h3>Responsables</h3>
        <ul>
          <li>
            <strong>Responsable de la publication :</strong> M. KARCHER Thomas
          </li>
          <li>
            <strong>Rédaction :</strong> Service marketing opérationnel de Cookly
          </li>
          <li>
            <strong>Webmaster :</strong> Cookly SAS
          </li>
        </ul>
        <p>La réalisation et la maintenance de ce site sont effectuées par Cookly.</p>
      </section>

      <section className={styles.section}>
        <h2>2. Hébergement</h2>
        <p>Le site www.cookly.karcherthomas.com est hébergé par :</p>
        <ul>
          <li>
            <strong>Hébergeur :</strong> OVH
          </li>
          <li>
            <strong>Adresse :</strong> 140 Quai du Sartel – 59100 Roubaix – France
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>3. Propriété intellectuelle</h2>
        <p>
          Ce site est la propriété exclusive de Cookly et est protégé par la législation sur les
          droits d&apos;auteur, en particulier par le code de la propriété intellectuelle. Tous les
          droits de reproduction ou de représentation sont réservés.
        </p>

        <h3>Contenus protégés</h3>
        <ul>
          <li>
            <strong>Crédit photos :</strong> sauf mention contraire, les photos sont la propriété de
            Cookly
          </li>
          <li>
            <strong>Vidéos :</strong> sauf mention contraire, les vidéos sont la propriété de Cookly
          </li>
          <li>
            <strong>Développement, intégration et conception :</strong> Cookly
          </li>
        </ul>

        <p>
          Toute reproduction partielle ou totale des informations contenues sur le site
          www.cookly.karcherthomas.com, y compris pour les documents téléchargeables et les
          représentations iconographiques et photographiques, sur quelque support que ce soit, ne
          peut être faite sans autorisation préalable sollicitée auprès de Cookly.
        </p>
        <p>
          Les bases de données utilisées par le site sont protégées par le code de la propriété
          intellectuelle. Est ainsi interdite l&apos;extraction du contenu des bases de données.
          Toute violation de cette règle entraîne l&apos;application des sanctions prévues au titre
          « droit du producteur des bases de données » du code de la propriété intellectuelle.
        </p>
        <p>
          Les marques et logos de Cookly et de ses partenaires présents sur le site ne peuvent faire
          l&apos;objet d&apos;aucune reproduction totale ou partielle sans l&apos;autorisation
          expresse de Cookly.
        </p>

        <h3>Reproduction sur support papier</h3>
        <p>
          La reproduction des textes de ce site sur un support papier est autorisée, tout
          particulièrement dans le cadre pédagogique, sous réserve du respect des trois conditions
          suivantes :
        </p>
        <ol>
          <li>Gratuité de la diffusion</li>
          <li>
            Respect de l&apos;intégrité des documents reproduits : pas de modification ni altération
            d&apos;aucune sorte
          </li>
          <li>
            Citation claire et lisible de la source sous la forme suivante :
            <em>
              « Ce document provient du site Internet www.cookly.karcherthomas.com, les droits de
              reproduction sont réservés et strictement limités. »
            </em>
          </li>
        </ol>
        <p>
          Pour d&apos;autres utilisations, veuillez faire une demande par
          <strong>contact@karcherthomas.com</strong>.
        </p>
        <p>
          Toute exploitation non autorisée du site ou de l&apos;un quelconque des éléments
          qu&apos;il contient sera considérée comme constitutive d&apos;une contrefaçon et
          poursuivie conformément aux dispositions des articles L.335-2 et suivants du Code de
          Propriété Intellectuelle.
        </p>
      </section>

      <section className={styles.section}>
        <h2>4. Contenu du site et responsabilité</h2>
        <p>
          Le site www.cookly.karcherthomas.com a pour objet de proposer un service collaboratif
          d&apos;aide au batch cooking : découverte de recettes, génération de listes de courses et
          organisation de sessions de cuisine.
        </p>
        <p>
          En dépit du soin apporté par Cookly au recueil des informations ainsi qu&apos;à la
          réalisation du site, les contenus et documents électroniques peuvent encore contenir des
          erreurs ou présenter un caractère obsolète.
        </p>
        <p>
          Cookly ne peut encourir aucune responsabilité du fait d&apos;erreurs, d&apos;omissions, ou
          pour les résultats qui pourraient être obtenus par l&apos;usage de ces informations. Les
          informations contenues dans le site sont diffusées à titre informatif et sont non
          contractuelles.
        </p>
        <p>
          Par ailleurs, Cookly ne pourrait être tenu responsable en cas d&apos;erreurs techniques
          (mauvais affichage, document non téléchargeable, coupure ou tout autre événement
          indépendant de sa volonté).
        </p>
        <p>
          Si vous constatez des erreurs sur le site, contactez-nous par mail à l&apos;adresse :
          <strong>contact@karcherthomas.com</strong>.
        </p>
      </section>

      <section className={styles.section}>
        <h2>5. Protection des données personnelles (RGPD)</h2>
        <p>
          Cookly se conforme aux obligations issues de la loi n°78-17 du 6 janvier 1978 modifiée,
          dite loi « Informatique et Libertés », et aux principes du Règlement n°2016/679 du
          Parlement européen et du Conseil du 27 avril 2016 relatif à la protection des personnes
          physiques à l&apos;égard du traitement des données à caractère personnel et à la libre
          circulation de ces données (ci-après le « RGPD »).
        </p>

        <h3>Vos droits</h3>
        <p>Conformément à ces législations, vous disposez des droits suivants :</p>
        <ul>
          <li>
            <strong>Droit d&apos;accès :</strong> obtenir une copie de vos données personnelles
          </li>
          <li>
            <strong>Droit de rectification :</strong> corriger vos informations inexactes
          </li>
          <li>
            <strong>Droit à l&apos;effacement :</strong> demander la suppression de vos données
            (droit à l&apos;oubli)
          </li>
          <li>
            <strong>Droit à la limitation :</strong> restreindre le traitement de vos données
          </li>
          <li>
            <strong>Droit à la portabilité :</strong> exporter vos données dans un format lisible
          </li>
          <li>
            <strong>Droit d&apos;opposition :</strong> vous opposer au traitement de vos données
            pour motifs légitimes
          </li>
          <li>
            <strong>Directives post-mortem :</strong> définir des directives relatives à la
            conservation, l&apos;effacement et la communication de vos données après votre décès
          </li>
        </ul>

        <h3>Exercer vos droits</h3>
        <p>
          Pour exercer ces droits, contactez notre Référent à la Protection des Données en
          justifiant de votre identité (par référence à votre numéro client ou à tout élément
          permettant de vous identifier) :
        </p>
        <ul>
          <li>
            <strong>Par email :</strong> rgpd@karcherthomas.com
          </li>
          <li>
            <strong>Par voie postale :</strong> Référent Protection des Données – Cookly SAS, 12 rue
            principale XXX, Strasbourg
          </li>
        </ul>
        <p>
          Cookly pourra vous demander de joindre une photocopie de votre pièce d&apos;identité en
          cas de difficulté à vous identifier. Cette photocopie sera détruite une fois votre demande
          d&apos;exercice de droit satisfaite.
        </p>

        <h3>Engagements</h3>
        <p>
          Cookly s&apos;engage à ce qu&apos;aucune information personnelle ne soit, à l&apos;insu
          des internautes, publiée, échangée, transférée, cédée ou vendue sur un support quelconque
          à des tiers.
        </p>
        <p>
          Le ou les traitements de données automatisés établis à partir du site
          www.cookly.karcherthomas.com ont fait l&apos;objet d&apos;un enregistrement dans le
          registre de traitements de données personnelles tenu par Cookly.
        </p>
      </section>

      <section className={styles.section}>
        <h2>6. Liens hypertextes</h2>
        <p>
          Les liens hypertextes présents sur le site de Cookly et dirigeant les utilisateurs vers
          d&apos;autres sites internet ne sauraient engager la responsabilité de Cookly quant au
          contenu et fonctionnement de ces sites tiers.
        </p>
      </section>

      <section className={styles.section}>
        <h2>7. Dommages et virus</h2>
        <p>
          La responsabilité de Cookly ne pourra jamais être recherchée en cas de dysfonctionnements
          ou dommages causés au système informatique du visiteur consécutifs au piratage de son site
          ou virus transportés à son insu ou à l&apos;insu de ses partenaires techniques.
        </p>
      </section>
      {/* 
      <section className={styles.section}>
        <h2>8. Politique de cookies</h2>
        <p>
          Lors de la consultation des sites de Cookly, des cookies peuvent être déposés sur votre
          terminal.
        </p>
        <h3>Définition d&apos;un cookie</h3>
        <p>
          Un cookie est un fichier texte déposé sur votre terminal (tablette, ordinateur, téléphone
          mobile) lors de la visite d&apos;un site ou de la consultation d&apos;une publicité. Il a
          pour but de collecter des informations relatives à votre navigation et de vous adresser
          des services adaptés à votre terminal.
        </p>
        <p>
          Les cookies sont gérés par votre navigateur internet. Pour en savoir plus sur le mode de
          fonctionnement des cookies et les moyens de les paramétrer, consultez notre page sur la
          <strong>Politique de gestion des cookies</strong>.
        </p>
      </section> */}

      <section className={styles.section}>
        <h2>8. Webmaster</h2>
        <p>
          Pour tout signalement au sujet du site, de son fonctionnement et de ses contenus, veuillez
          nous contacter à l&apos;adresse suivante : <strong>contact@karcherthomas.com</strong>.
        </p>
      </section>
    </div>
  );
};

export default MentionsLegales;
