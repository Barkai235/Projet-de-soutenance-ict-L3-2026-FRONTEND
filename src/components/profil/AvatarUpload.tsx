import React, { useEffect, useRef, useState } from 'react';
import { profilApi }   from '../../api/profil.api';
import { useAuthStore }from '../../store/auth.store';
import { API_BASE_URL } from '../../config/api';
import { useToast } from '../../contexts/ToastContext';

export type AvatarUploadVariant = 'default' | 'cardiologue';

interface Props {
  photoUrl?:    string;
  nom:          string;
  prenom:       string;
  onUpdated?:   (url: string) => void;
  /** Thème bouton / pastille : teal pour l’espace cardiologue */
  variant?:     AvatarUploadVariant;
}

/** Construit l'URL d'affichage : si photoUrl est déjà absolue on la garde telle quelle */
function toSrc(photoUrl: string): string {
  return photoUrl.startsWith('http') ? photoUrl : `${API_BASE_URL}${photoUrl}`;
}

const AvatarUpload: React.FC<Props> = ({
  photoUrl, nom, prenom, onUpdated, variant = 'default',
}) => {
  const toast = useToast();
  const { updateUser }  = useAuthStore();
  const inputRef        = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [serverImgFailed, setServerImgFailed] = useState(false);

  const isCardio = variant === 'cardiologue';
  const ringBtn =
    isCardio
      ? 'bg-teal-600 hover:bg-teal-700'
      : 'bg-blue-600 hover:bg-blue-700';
  const ringFallback =
    isCardio
      ? 'bg-teal-600'
      : 'bg-blue-600';

  const initiales =
    `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase();

  useEffect(() => {
    setServerImgFailed(false);
  }, [photoUrl]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const serverSrc = photoUrl && !serverImgFailed ? toSrc(photoUrl) : null;
  const src = preview ?? serverSrc;

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setServerImgFailed(false);
    const blobUrl = URL.createObjectURL(file);
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return blobUrl;
    });
    setLoading(true);

    try {
      const res = await profilApi.uploadPhoto(file);
      const payload = res.data?.data as { photo_url?: string } | undefined;
      const url = payload?.photo_url;
      if (!url) {
        toast.error('Réponse serveur invalide pour la photo.');
        setPreview((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return null;
        });
        return;
      }
      updateUser({ photo: url });
      onUpdated?.(url);
      toast.success('Photo de profil enregistrée.');
      // Afficher l’URL serveur (vérifie CORP / VITE_API_URL) plutôt que garder le blob
      setPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    } catch (err: unknown) {
      setPreview((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Impossible d’enregistrer la photo (format ou taille).';
      toast.error(msg);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {src ? (
          <img
            src={src}
            alt="Photo profil"
            onError={() => {
              if (preview) return;
              setServerImgFailed(true);
              toast.error(
                'Photo introuvable ou bloquée. Vérifiez que l’API tourne et que VITE_API_URL pointe vers le bon serveur.'
              );
            }}
            className="w-24 h-24 rounded-full object-cover border-4
                       border-white shadow-lg"
          />
        ) : (
          <div
            className={`w-24 h-24 rounded-full ${ringFallback} flex items-center
                          justify-center text-white text-3xl font-bold
                          border-4 border-white shadow-lg`}
          >
            {initiales}
          </div>
        )}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className={`absolute bottom-0 right-0 w-8 h-8 ${ringBtn}
                     text-white rounded-full flex items-center justify-center
                     shadow-md transition-colors
                     border-2 border-white disabled:opacity-50`}
        >
          {loading ? (
            <div className="w-3 h-3 border-2 border-white
                            border-t-transparent rounded-full animate-spin"/>
          ) : (
            <span className="text-xs">📷</span>
          )}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleChange}
        className="hidden"
      />

      <p className="text-xs text-gray-400">
        JPG, PNG ou WebP — max 5 Mo
      </p>
    </div>
  );
};

export default AvatarUpload;
