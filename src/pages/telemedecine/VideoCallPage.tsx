import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import AgoraRTC from 'agora-rtc-sdk-ng';
import type {
  IAgoraRTCClient,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
  IRemoteVideoTrack,
  IRemoteAudioTrack,
} from 'agora-rtc-sdk-ng';
import { rendezVousApi } from '../../api/rendezVous.api';

interface CallData {
  appId:  string;
  canal:  string;
  token:  string;
  uid:    number;
}

async function resolveCallPayload(
  idFromUrl: string | undefined,
  state: unknown
): Promise<CallData | null> {
  const fromState = state as CallData | null;
  if (
    fromState?.appId &&
    fromState?.canal &&
    fromState?.token != null &&
    fromState?.uid != null
  ) {
    return fromState;
  }
  if (!idFromUrl || Number.isNaN(Number(idFromUrl))) return null;
  const res = await rendezVousApi.rejoindre(Number(idFromUrl));
  const d = res.data.data as {
    appId?: string;
    canal?: string;
    token?: string;
    uid?: number;
  };
  if (!d?.appId || !d?.canal || d?.token == null || d?.uid == null) return null;
  return {
    appId: d.appId,
    canal: d.canal,
    token: d.token,
    uid:   Number(d.uid),
  };
}

const VideoCallPage: React.FC = () => {
  const { id: idParam } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate  = useNavigate();

  const clientRef    = useRef<IAgoraRTCClient | null>(null);
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);

  const [joined,    setJoined]    = useState(false);
  const [hasRemote, setHasRemote] = useState(false);
  const [micMuted,  setMicMuted]  = useState(false);
  const [camOff,    setCamOff]    = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [canalLabel, setCanalLabel] = useState<string>('');

  const localTracksRef = useRef<[IMicrophoneAudioTrack, ICameraVideoTrack] | null>(null);
  const remoteVideoTrackRef = useRef<IRemoteVideoTrack | null>(null);
  const remoteAudioTrackRef = useRef<IRemoteAudioTrack | null>(null);

  const cleanup = useCallback(async () => {
    try {
      localTracksRef.current?.[0]?.close();
      localTracksRef.current?.[1]?.close();
    } catch {
      /* pistes déjà fermées */
    }
    localTracksRef.current = null;
    remoteVideoTrackRef.current = null;
    remoteAudioTrackRef.current = null;
    try {
      await clientRef.current?.leave();
    } catch {
      /* */
    }
    clientRef.current = null;
    setJoined(false);
    setHasRemote(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const stateSnapshot = location.state;

    const run = async () => {
      setError(null);
      let data: CallData | null = null;
      try {
        data = await resolveCallPayload(idParam, stateSnapshot);
      } catch {
        if (!cancelled) {
          setError('Impossible de récupérer les accès à la visio.');
          navigate('/rendez-vous', { replace: true });
        }
        return;
      }

      if (!data) {
        if (!cancelled) navigate('/rendez-vous', { replace: true });
        return;
      }
      if (cancelled) return;

      setCanalLabel(data.canal);

      try {
        const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
        clientRef.current = client;

        client.on('user-published', async (user, mediaType) => {
          await client.subscribe(user, mediaType);
          if (mediaType === 'video') {
            remoteVideoTrackRef.current = user.videoTrack ?? null;
            setHasRemote(true);
            if (remoteVideoRef.current && user.videoTrack) {
              user.videoTrack.play(remoteVideoRef.current);
            }
          }
          if (mediaType === 'audio' && user.audioTrack) {
            remoteAudioTrackRef.current = user.audioTrack;
            user.audioTrack.play();
          }
        });

        client.on('user-unpublished', (_user, mediaType) => {
          if (mediaType === 'video') {
            setHasRemote(false);
            remoteVideoTrackRef.current = null;
          }
        });

        client.on('user-left', () => {
          setHasRemote(false);
        });

        await client.join(data.appId, data.canal, data.token, data.uid);
        if (cancelled) return;

        const [audioTrack, videoTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        localTracksRef.current = [audioTrack, videoTrack];

        if (localVideoRef.current) {
          videoTrack.play(localVideoRef.current);
        }

        await client.publish([audioTrack, videoTrack]);
        if (!cancelled) setJoined(true);
      } catch (err) {
        console.error('Agora error:', err);
        if (!cancelled) {
          setError('Impossible de rejoindre l\'appel. Vérifiez la caméra, le micro et la connexion.');
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
      void cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- stateSnapshot : évite de relancer Agora à chaque render parent
  }, [idParam, navigate, cleanup]);

  /* Si la piste distante arrive avant que le div soit monté */
  useEffect(() => {
    const t = remoteVideoTrackRef.current;
    const el = remoteVideoRef.current;
    if (t && el && hasRemote) {
      t.play(el);
    }
  }, [hasRemote, joined]);

  const handleRaccrocher = async () => {
    if (!window.confirm('Voulez-vous terminer l\'appel ?')) return;
    await cleanup();
    navigate('/rendez-vous', { replace: true });
  };

  const toggleMic = async () => {
    const audio = localTracksRef.current?.[0];
    if (!audio) return;
    await audio.setMuted(!micMuted);
    setMicMuted(v => !v);
  };

  const toggleCam = async () => {
    const video = localTracksRef.current?.[1];
    if (!video) return;
    await video.setMuted(!camOff);
    setCamOff(v => !v);
  };

  if (!idParam && !location.state) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">

      {/* Zone vidéo */}
      <div className="flex-1 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent z-10" />

        {/* Vidéo distante (plein écran) */}
        <div ref={remoteVideoRef} className="h-full w-full bg-slate-950">
          {!hasRemote && (
            <div className="absolute inset-0 z-[5] flex flex-col items-center justify-center px-6 text-center text-white">
              {!joined ? (
                <>
                  <div className="mb-5 h-14 w-14 rounded-full border-[3px] border-emerald-400/30 border-t-emerald-400 animate-spin" />
                  <p className="text-lg font-extrabold tracking-tight">Connexion en cours…</p>
                  <p className="mt-2 max-w-sm text-sm text-slate-400">Lien sécurisé vers la salle de visioconférence.</p>
                  {canalLabel ? (
                    <span className="mt-4 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold text-slate-300">
                      {canalLabel}
                    </span>
                  ) : null}
                </>
              ) : (
                <>
                  <div className="mb-5 flex h-28 w-28 items-center justify-center rounded-full border-2 border-emerald-500/30 bg-slate-800/80 shadow-inner">
                    <span className="text-5xl" aria-hidden>
                      👤
                    </span>
                  </div>
                  <p className="text-lg font-extrabold">En attente de l&apos;autre participant…</p>
                  <p className="mt-2 max-w-xs text-sm text-slate-400">La vidéo s&apos;affichera dès que le cardiologue rejoint l&apos;appel.</p>
                </>
              )}
            </div>
          )}
        </div>

        {/* Vidéo locale (vignette) */}
        <div
          ref={localVideoRef}
          className={`absolute bottom-5 right-5 z-20 h-28 w-40 overflow-hidden rounded-2xl border-2 border-white/20 bg-slate-800 shadow-2xl ring-2 ring-black/20 ${
            camOff ? 'opacity-40' : ''
          }`}
        />

        {error && (
          <div className="absolute left-1/2 top-5 z-30 max-w-md -translate-x-1/2 rounded-2xl border border-red-400/30 bg-red-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-xl">
            {error}
          </div>
        )}
      </div>

      {/* Barre de contrôles */}
      <div className="border-t border-white/10 bg-slate-950/90 px-6 pb-8 pt-5 backdrop-blur-md supports-[backdrop-filter]:bg-slate-950/75">
        <div className="mx-auto flex max-w-md items-center justify-center gap-8">
          <button
            type="button"
            onClick={() => void toggleMic()}
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl transition-all
              ${
                micMuted
                  ? 'border-rose-500/40 bg-rose-950/50 text-white'
                  : 'border-white/10 bg-slate-800 text-white hover:bg-slate-700'
              }`}
            title={micMuted ? 'Activer micro' : 'Couper micro'}
          >
            {micMuted ? '🔇' : '🎤'}
          </button>

          <button
            type="button"
            onClick={() => void handleRaccrocher()}
            className="flex h-[4.25rem] w-[4.25rem] items-center justify-center rounded-2xl bg-red-600 text-2xl text-white shadow-lg shadow-red-600/40 transition-all hover:bg-red-500 hover:shadow-red-500/50"
            title="Raccrocher"
          >
            📵
          </button>

          <button
            type="button"
            onClick={() => void toggleCam()}
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl transition-all
              ${
                camOff
                  ? 'border-rose-500/40 bg-rose-950/50 text-white'
                  : 'border-white/10 bg-slate-800 text-white hover:bg-slate-700'
              }`}
            title={camOff ? 'Activer caméra' : 'Couper caméra'}
          >
            {camOff ? '🚫' : '📹'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VideoCallPage;
