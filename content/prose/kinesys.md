# kinesys

upload a track, get a kinetic-typography lyric video back — words
dancing on beat like they mean it, because they do, oz wrote them.
uploading prepares the job (transcribe -> align -> stage); nothing
renders until the playground's render button gets hit. preparation is
automatic, commitment is manual. there's probably a metaphor there
but the render queue doesn't care.

- root https://kinesys.casuconsulto.click/ is the upload page. lyrics
  strongly recommended; skip them and whisper auto-transcribes, and
  whisper has never once heard a song the way the person who wrote it
  hears it. it probably won't be right.
- the service is fastapi behind caddy tls on api.casuconsulto.click:8001,
  uvicorn internal on 127.0.0.1:8002, systemd `kinesys.service` on the
  aws box. vercel api routes were rejected for uploads/renders —
  body-size limits, function timeouts, renders take minutes. the
  playground stays on vercel where the pretty things live.
- vocal stems for timing: suno tracks bring their vocal stem, words
  get timed off the isolated vocal where onsets are unambiguous.
  local fallback is demucs. timing lyrics off a full mix is trying to
  hear one voice at a party; stems are the quiet room.

seed prose, Dec 11 2026 — expand during the documentation pass.
