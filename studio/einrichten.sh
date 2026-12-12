#!/usr/bin/env bash
# Richtet die Produktions-Pipeline in einem frischen Container ein (idempotent).
# Remotion-Pakete, Python-Umgebung mit Qwen3-TTS (Stimmklon) + faster-whisper, Modelle.
set -u
cd "$(dirname "$0")"
if [ ! -d vorlage/node_modules/remotion ]; then
  (cd vorlage && npm ci --no-audit --no-fund --loglevel=error) || echo "WARN: npm ci fehlgeschlagen"
fi
if [ ! -f stimmen/qwen3-pytorch-base/model.safetensors ] || [ ! -x werkzeug/.venv/bin/python ]; then
  python3 werkzeug/stimme_einrichten.py --qwen || echo "WARN: Stimme einrichten fehlgeschlagen"
fi
echo "studio bereit"
