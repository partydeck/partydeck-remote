FROM denoland/deno:latest

ENV LANG=C.UTF-8
ENV LC_ALL=C.UTF-8

# Install basic development tools
RUN apt update && apt install -y less man-db sudo tmux git fzf micro

ENV DENO_DIR=
ENV DENO_INSTALL_ROOT=
ENV DENO_NO_UPDATE_CHECK=
ENV DENO_NO_PROMPT=

RUN mkdir /home/deno &&\
    chown deno:deno /home/deno &&\
    chsh -s /bin/bash deno &&\
    echo "export PS1='\[\033[01;32m\]\u@\h\[\033[00m\]:\[\033[01;34m\]\w\[\033[00m\]\$ ';" > /home/deno/.bashrc &&\
    echo 'eval "$(fzf --bash)"' >> /home/deno/.bashrc &&\
    echo "set -g mouse on" >> /home/deno/.tmux.conf

# Switch to deno user

ARG USERNAME=deno
RUN echo $USERNAME ALL=\(root\) NOPASSWD:ALL > /etc/sudoers.d/$USERNAME \
    && chmod 0440 /etc/sudoers.d/$USERNAME

# Set `DEVCONTAINER` environment variable to help with orientation
ENV DEVCONTAINER=true

USER deno
