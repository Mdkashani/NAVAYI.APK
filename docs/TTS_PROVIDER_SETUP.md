# NAVAYI TTS provider setup

NAVAYI routes all text-to-speech requests through the authenticated `navayi-api` Supabase Edge Function. Provider credentials stay in Supabase secrets and are never shipped in the APK.

## Provider routing

- `gemini`: Google Gemini 3.8 Flash TTS (default model `gemini-3.8-flash-tts`).
- `fish`: Fish Audio (default model `s2.1-pro-free`; set `FISH_AUDIO_TTS_MODEL=s2.1-pro` for production).
- `elevenlabs`: ElevenLabs (default model `eleven_multilingual_v2`).

With `NAVAYI_TTS_PROVIDER=auto` or no explicit provider, the server selects the first configured provider in this order: Gemini, Fish Audio, ElevenLabs. A request may explicitly pass `provider` as `gemini`, `fish`, or `elevenlabs`.

## Google Gemini 3.8 Flash TTS

1. In Google Cloud, enable the Gemini Enterprise Agent Platform API for the project.
2. Create a service account with the Vertex AI User role (`roles/aiplatform.user`).
3. Create a JSON key for that service account and keep the file outside the repository.
4. Set the following Supabase secrets:

```sh
supabase secrets set --project-ref jumzuzpnaxobzycrbefr \
  GEMINI_TTS_SERVICE_ACCOUNT_JSON="$(cat /secure/path/service-account.json)" \
  GEMINI_TTS_MODEL="gemini-3.8-flash-tts" \
  GEMINI_TTS_LOCATION="eu" \
  GEMINI_TTS_VOICE="Charon"
```

The function exchanges the service-account assertion for a short-lived Google OAuth token server-side and caches it only in the Edge Function isolate. The default region is EU. The model returns audio bytes; WAV/PCM responses are stored as WAV, while MP3 responses retain MP3.

## Fish Audio

Set `FISH_AUDIO_API_KEY` and the selected voice model ID as `FISH_AUDIO_VOICE_ID_DEFAULT`. The user profile URL is not assumed to be a voice model ID; use the actual model/voice ID shown by Fish Audio. Optional settings:

```sh
supabase secrets set --project-ref jumzuzpnaxobzycrbefr \
  FISH_AUDIO_API_KEY="..." \
  FISH_AUDIO_VOICE_ID_DEFAULT="..." \
  FISH_AUDIO_TTS_MODEL="s2.1-pro-free"
```

## ElevenLabs

Set `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID_DEFAULT`. Optional model selection is controlled by `ELEVENLABS_TTS_MODEL`.

## Security and verification

- Never put provider keys, service-account JSON, or voice credentials in Flutter assets, source control, APK files, or client-side configuration.
- Keep `verify_jwt=true`; the app must call the function with the authenticated Supabase session.
- Do not use a paid provider for a smoke test until the relevant account has sufficient provider balance.
- Verify each provider independently with the same Persian benchmark text and compare pronunciation, prosody, latency, output format, and cost before selecting a production default.
- VoiceStudio's documented API currently targets a locally running desktop app; it is not used as a cloud backend provider. AnyToSpeech is not wired because a stable public server API contract has not been verified.
