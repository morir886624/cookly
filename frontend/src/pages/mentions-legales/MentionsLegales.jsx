import styles from './MentionsLegales.module.css';

const MentionsLegales = () => {
  return (
    <div className={styles.mentionsLegales}>
      <h1>Mentions Légales</h1>

      <section className={styles.section}>
        <h2>1. Éditeur du site</h2>
        <p>
          Le site internet <strong>www.XXX.fr</strong> est le site officiel
          de <strong>(NOM_ENTREPRISE)</strong>.
        </p>
        <h3>Coordonnées</h3>
        <ul>
          <li><strong>Raison sociale :</strong> (Nom_Entreprise) SAS</li>
          <li><strong>Adresse :</strong> 12 rue principale XXX, Strasbourg, France</li>
          <li><strong>SIRET :</strong> 411 XX XX XX</li>
          <li><strong>RCS :</strong> XX XX XX R.C.S. Strasbourg</li>
          <li><strong>TVA intracommunautaire :</strong> FR814XXXX</li>
        </ul>
        <h3>Responsables</h3>
        <ul>
          <li><strong>Responsable de la publication :</strong> M./Mme XXX (personne physique)</li>
          <li><strong>Rédaction :</strong> Service marketing opérationnel de (Nom_Entreprise)</li>
          <li><strong>Webmaster :</strong> (Nom_Entreprise) SAS</li>
        </ul>
        <p>
          La réalisation et la maintenance de ce site sont effectuées par XXX.
        </p>
      </section>

      <section className={styles.section}>
        <h2>2. Hébergement</h2>
        <p>Le site www.XXX.fr est hébergé par :</p>
        <ul>
          <li><strong>Hébergeur :</strong> OVH</li>
          <li><strong>Adresse :</strong> 140 Quai du Sartel – 59100 Roubaix – France</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2>3. Propriété intellectuelle</h2>
        <p>
          Ce site est la propriété exclusive de (Nom_Entreprise) et est protégé par la
          législation sur les droits d'auteur, en particulier par le code de la propriété
          intellectuelle. Tous les droits de reproduction ou de représentation sont réservés.
        </p>

        <h3>Contenus protégés</h3>
        <ul>
          <li><strong>Crédit photos :</strong> sauf mention contraire, les photos sont la propriété de (NOM_ENTREPRISE)</li>
          <li><strong>Vidéos :</strong> sauf mention contraire, les vidéos sont la propriété de (NOM_ENTREPRISE)</li>
          <li><strong>Développement, intégration et conception :</strong> XXXX</li>
        </ul>

        <p>
          Toute reproduction partielle ou totale des informations contenues sur le site
          www.XXX.fr, y compris pour les documents téléchargeables et les représentations
          iconographiques et photographiques, sur quelque support que ce soit, ne peut être
          faite sans autorisation préalable sollicitée auprès de (NOM_ENTREPRISE).
        </p>
        <p>
          Les bases de données utilisées par le site sont protégées par le code de la propriété
          intellectuelle. Est ainsi interdite l'extraction du contenu des bases de données.
          Toute violation de cette règle entraîne l'application des sanctions prévues au titre
          « droit du producteur des bases de données » du code de la propriété intellectuelle.
        </p>
        <p>
          Les marques et logos de (Nom_Entreprise) et de ses partenaires présents sur le site ne
          peuvent faire l'objet d'aucune reproduction totale ou partielle sans l'autorisation
          expresse de (NOM_ENTREPRISE).
        </p>

        <h3>Reproduction sur support papier</h3>
        <p>
          La reproduction des textes de ce site sur un support papier est autorisée, tout
          particulièrement dans le cadre pédagogique, sous réserve du respect des trois
          conditions suivantes :
        </p>
        <ol>
          <li>Gratuité de la diffusion</li>
          <li>Respect de l'intégrité des documents reproduits : pas de modification ni altération d'aucune sorte</li>
          <li>
            Citation claire et lisible de la source sous la forme suivante :
            <em>« Ce document provient du site Internet www.XXX.fr, les droits de reproduction sont
            réservés et strictement limités. »</em>
          </li>
        </ol>
        <p>
          Pour d'autres utilisations, veuillez faire une demande par <strong>contact@xxx.fr</strong>.
        </p>
        <p>
          Toute exploitation non autorisée du site ou de l'un quelconque des éléments qu'il
          contient sera considérée comme constitutive d'une contrefaçon et poursuivie
          conformément aux dispositions des articles L.335-2 et suivants du Code de Propriété
          Intellectuelle.
        </p>
      </section>

      <section className={styles.section}>
        <h2>4. Contenu du site et responsabilité</h2>
        <p>
          Le site www.XXX.fr a pour objet de fournir une information concernant l'ensemble des
          activités de la société.
        </p>
        <p>
          En dépit du soin apporté par (Nom_Entreprise) au recueil des informations ainsi qu'à
          la réalisation du site, les contenus et documents électroniques peuvent encore
          contenir des erreurs ou présenter un caractère obsolète. Les textes diffusés peuvent,
          par ailleurs, avoir fait l'objet de mise à jour entre le moment où vous les avez
          téléchargés et celui où vous en prenez connaissance.
        </p>
        <p>
          (Nom_Entreprise) ne peut encourir aucune responsabilité du fait d'erreurs, d'omissions,
          ou pour les résultats qui pourraient être obtenus par l'usage de ces informations.
          Les informations contenues dans le site sont diffusées à titre informatif et sont non
          contractuelles.
        </p>
        <p>
          Par ailleurs, (Nom_Entreprise) ne pourrait être tenu responsable en cas d'erreurs
          techniques (mauvais affichage, document non téléchargeable, coupure ou tout autre
          événement indépendant de sa volonté).
        </p>
        <p>
          Si vous constatez des erreurs sur le site, contactez-nous par mail à l'adresse :
          {' '}<strong>contact@xxx.fr</strong>.
        </p>
      </section>

      <section className={styles.section}>
        <h2>5. Protection des données personnelles (RGPD)</h2>
        <p>
          (Nom_Entreprise) se conforme aux obligations issues de la loi n°78-17 du 6 janvier
          1978 modifiée, dite loi « Informatique et Libertés », et aux principes du Règlement
          n°2016/679 du Parlement européen et du Conseil du 27 avril 2016 relatif à la
          protection des personnes physiques à l'égard du traitement des données à caractère
          personnel et à la libre circulation de ces données (ci-après le « RGPD »).
        </p>

        <h3>Vos droits</h3>
        <p>Conformément à ces législations, vous disposez des droits suivants :</p>
        <ul>
          <li><strong>Droit d'accès :</strong> obtenir une copie de vos données personnelles</li>
          <li><strong>Droit de rectification :</strong> corriger vos informations inexactes</li>
          <li><strong>Droit à l'effacement :</strong> demander la suppression de vos données (droit à l'oubli)</li>
          <li><strong>Droit à la limitation :</strong> restreindre le traitement de vos données</li>
          <li><strong>Droit à la portabilité :</strong> exporter vos données dans un format lisible</li>
          <li><strong>Droit d'opposition :</strong> vous opposer au traitement de vos données pour motifs légitimes</li>
          <li><strong>Directives post-mortem :</strong> définir des directives relatives à la conservation, l'effacement et la communication de vos données après votre décès</li>
        </ul>

        <h3>Exercer vos droits</h3>
        <p>
          Pour exercer ces droits, contactez notre Référent à la Protection des Données en
          justifiant de votre identité (par référence à votre numéro client ou à tout élément
          permettant de vous identifier) :
        </p>
        <ul>
          <li><strong>Par email :</strong> rgpd@XXX.com</li>
          <li><strong>Par voie postale :</strong> Référent Protection des Données – (Nom_Entreprise) SAS, 12 rue principale XXX, Strasbourg</li>
        </ul>
        <p>
          (Nom_Entreprise) pourra vous demander de joindre une photocopie de votre pièce
          d'identité en cas de difficulté à vous identifier. Cette photocopie sera détruite une
          fois votre demande d'exercice de droit satisfaite.
        </p>

        <h3>Engagements</h3>
        <p>
          (Nom_Entreprise) s'engage à ce qu'aucune information personnelle ne soit, à l'insu
          des internautes, publiée, échangée, transférée, cédée ou vendue sur un support
          quelconque à des tiers.
        </p>
        <p>
          Le ou les traitements de données automatisés établis à partir du site www.XXX.fr ont
          fait l'objet d'un enregistrement dans le registre de traitements de données
          personnelles tenu par (NOM_ENTREPRISE).
        </p>
      </section>

      <section className={styles.section}>
        <h2>6. Liens hypertextes</h2>
        <p>
          Les liens hypertextes présents sur le site de (Nom_Entreprise) et dirigeant les
          utilisateurs vers d'autres sites internet ne sauraient engager la responsabilité de
          (Nom_Entreprise) quant au contenu et fonctionnement de ces sites tiers.
        </p>
      </section>

      <section className={styles.section}>
        <h2>7. Dommages et virus</h2>
        <p>
          La responsabilité de (Nom_Entreprise) ne pourra jamais être recherchée en cas de
          dysfonctionnements ou dommages causés au système informatique du visiteur consécutifs
          au piratage de son site ou virus transportés à son insu ou à l'insu de ses
          partenaires techniques.
        </p>
      </section>

      <section className={styles.section}>
        <h2>8. Politique de cookies</h2>
        <p>
          Lors de la consultation des sites de (NOM_ENTREPRISE), des cookies peuvent être
          déposés sur votre terminal.
        </p>
        <h3>Définition d'un cookie</h3>
        <p>
          Un cookie est un fichier texte déposé sur votre terminal (tablette, ordinateur,
          téléphone mobile) lors de la visite d'un site ou de la consultation d'une publicité.
          Il a pour but de collecter des informations relatives à votre navigation et de vous
          adresser des services adaptés à votre terminal.
        </p>
        <p>
          Les cookies sont gérés par votre navigateur internet. Pour en savoir plus sur le mode
          de fonctionnement des cookies et les moyens de les paramétrer, consultez notre page
          sur la <strong>Politique de gestion des cookies</strong>.
        </p>
      </section>

      <section className={styles.section}>
        <h2>9. Webmaster</h2>
        <p>
          Pour tout signalement au sujet du site, de son fonctionnement et de ses contenus,
          veuillez nous contacter à l'adresse suivante : <strong>contact@xxx.fr</strong>.
        </p>
      </section>
    </div>
  );
};

export default MentionsLegales;
