import { useEffect, useState } from 'react';

function CharacterImage({ src, name }) {
  const [tentative, setTentative] = useState(0);
  const [echec, setEchec] = useState(false);

  useEffect(() => {
    if (!echec || tentative >= 2) return;

    // Attendre avant de relancer, et annuler si la carte disparaît.
    const timer = setTimeout(() => {
      setEchec(false);
      setTentative((ancienne) => ancienne + 1);
    }, 1000 * (tentative + 1));

    return () => clearTimeout(timer);
  }, [echec, tentative]);

  const imageUrl = tentative === 0
    ? src
    : `${src}${src.includes('?') ? '&' : '?'}retry=${tentative}`;

  if (echec) {
    return (
      <div className="catalogue-image-placeholder" role="status">
        {tentative < 2 ? (
          <span>Nouvelle tentative de chargement…</span>
        ) : (
          <>
            <span>Photo indisponible</span>
            <button
              type="button"
              aria-label={`Réessayer la photo de ${name}`}
              onClick={() => {
                setEchec(false);
                setTentative((ancienne) => ancienne + 1);
              }}
            >
              Réessayer
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={name}
      width="150"
      height="150"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setEchec(true)}
    />
  );
}

export default CharacterImage;
