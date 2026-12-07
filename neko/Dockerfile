# Player: Neko's VLC image + Java for Blu-ray menus (BD-J, run by libbluray).
# Java 11 on purpose: with Java 21/25, libbluray 1.3.4 stops at the disc's BD-Live check, before the menu.

# Tested release. neko-inject.html depends on Neko's page, so check menus and remote keys before changing it.
ARG NEKO_IMAGE=ghcr.io/m1k1o/neko/vlc:3.2.0@sha256:ced2c475546f831517c910db09b94917acf5370feaf54401564a4a92ec69afa4
FROM ${NEKO_IMAGE}

ARG TEMURIN_VERSION=11.0.33.1+1
ARG TARGETARCH

RUN set -eux; \
    apt-get update; \
    # libbluray-bin: bd_list_titles, which tells the launcher a Blu-ray's audio and subtitle languages
    apt-get install -y --no-install-recommends curl ca-certificates libbluray-bin; \
    # The BD-J module is two .jar files; installing the package would also pull Debian's Java 21.
    cd /tmp; \
    apt-get download libbluray-bdj; \
    dpkg-deb -x libbluray-bdj_*.deb /; \
    rm libbluray-bdj_*.deb; \
    ls /usr/share/java/libbluray-j2se-*.jar; \
    case "${TARGETARCH:-amd64}" in amd64) arch=x64 ;; arm64) arch=aarch64 ;; *) echo "unsupported: $TARGETARCH"; exit 1 ;; esac; \
    tag="jdk-$(echo "$TEMURIN_VERSION" | sed 's/+/%2B/')"; \
    file="OpenJDK11U-jre_${arch}_linux_hotspot_$(echo "$TEMURIN_VERSION" | tr + _).tar.gz"; \
    base="https://github.com/adoptium/temurin11-binaries/releases/download/$tag"; \
    cd /tmp; \
    curl -fsSLO "$base/$file"; \
    curl -fsSL "$base/$file.sha256.txt" | sha256sum -c -; \
    mkdir -p /opt/java; \
    tar -xzf "$file" -C /opt/java --strip-components=1; \
    rm "$file"; \
    apt-get purge -y --auto-remove curl; \
    rm -rf /var/lib/apt/lists/*; \
    /opt/java/bin/java -version; \
    # What the player tells the catalog (the player-info volume), written by the launcher as user neko
    mkdir -p /info; \
    chown neko:neko /info

# libbluray looks for Java here
ENV JAVA_HOME=/opt/java

# Turns SERVER_IP (comma-separated) into Neko's NEKO_WEBRTC_NAT1TO1, then starts Neko as the base image does
COPY --chmod=755 entrypoint.sh /usr/local/bin/streamiso-entrypoint
ENTRYPOINT ["/usr/local/bin/streamiso-entrypoint"]
CMD ["/usr/bin/supervisord", "-c", "/etc/neko/supervisord.conf"]
