FROM debian:bookworm-slim

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    mpv \
    socat \
    pulseaudio \
    libasound2-plugin-bluez \
    && rm -rf /var/lib/apt/lists/*

ENTRYPOINT ["sh", "-c", "exec mpv --idle=yes --input-ipc-server=/tmp/mpv/socket/mpv.sock --no-video ${MPV_EXTRA_ARGS:-}"]
