# kinesys

upload a track, get a kinetic-typography lyric video back. uploading
prepares the job (transcribe -> align -> stage); nothing renders until the
playground's render button calls `POST /jobs/{id}/render`.

- root https://kinesys.casuconsulto.click/ is the upload page. lyrics are
  strongly recommended; skipping them falls back to whisper
  auto-transcription and it probably won't be right.
- the service is fastapi behind caddy tls on api.casuconsulto.click:8001,
  uvicorn on internal 127.0.0.1:8002, systemd `kinesys.service` on the aws
  box. vercel api routes were rejected for uploads/renders: body-size
  limits, function timeouts, renders take minutes. the playground stays on
  vercel.
- vocal stems for timing: when a track comes from suno, download the vocal
  stem and time words from the isolated vocal — onsets are unambiguous with
  the instrumental out. local fallback is demucs.

seed prose, Dec 11 2026 — expand during the documentation pass.
