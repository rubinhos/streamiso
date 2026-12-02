#!/bin/sh
# SERVER_IP is comma-separated in .env; Neko wants the addresses separated by spaces.
export NEKO_WEBRTC_NAT1TO1="$(printf '%s' "$SERVER_IP" | tr ',' ' ')"
exec "$@"
