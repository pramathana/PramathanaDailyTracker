/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("png"); // laut memakai gradasi halus; JPEG membuatnya bergaris
Config.setPixelFormat("yuv420p");
Config.setColorSpace("bt709"); // warna sama di WhatsApp, Instagram, dan pemutar biasa
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
