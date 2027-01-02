#!/usr/bin/env bash
# Richtet die Produktions-Pipeline in einem frischen Container ein (idempotent).
# Remotion-Pakete, Python-Umgebung mit Qwen3-TTS (Stimmklon) + faster-whisper, Modelle.
set -u
cd "$(dirname "$0")"
# Vom Umgebungs-Setup vorbereiteter Cache (/opt/studio): Pakete und Modell nur verlinken statt neu laden.
CACHE=/opt/studio/studio
if [ -d "$CACHE" ] && [ "$(cd "$CACHE" && pwd)" != "$(pwd)" ]; then
  [ -e vorlage/node_modules ] || { [ -d "$CACHE/vorlage/node_modules" ] && ln -s "$CACHE/vorlage/node_modules" vorlage/node_modules; }
  [ -e werkzeug/.venv ] || { [ -d "$CACHE/werkzeug/.venv" ] && ln -s "$CACHE/werkzeug/.venv" werkzeug/.venv; }
  [ -e stimmen/qwen3-pytorch-base ] || { [ -d "$CACHE/stimmen/qwen3-pytorch-base" ] && ln -s "$CACHE/stimmen/qwen3-pytorch-base" stimmen/qwen3-pytorch-base; }
fi
if [ ! -d vorlage/node_modules/remotion ]; then
  (cd vorlage && npm ci --no-audit --no-fund --loglevel=error) || echo "WARN: npm ci fehlgeschlagen"
fi
if [ ! -f stimmen/qwen3-pytorch-base/model.safetensors ] || [ ! -f stimmen/qwen3-pytorch-base/speech_tokenizer/model.safetensors ] || [ ! -x werkzeug/.venv/bin/python ]; then
  python3 werkzeug/stimme_einrichten.py --qwen || echo "WARN: Stimme einrichten fehlgeschlagen"
fi
[ -f vorlage/src/videos/register.ts ] || (cd werkzeug && python3 -c "import neu; neu.register_schreiben()")
echo "studio bereit"
