import { Config } from "@remotion/cli/config";

// Gleiche Einstellungen auf Mac und Windows; werkzeug/render.py setzt Qualität und Lautheit.
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Cloud-Umgebung: vorinstallierten Headless-Chrome nutzen (Download von remotion.media ist gesperrt)
Config.setBrowserExecutable("/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell");
