cd /home/claude/q3; for n in "$@"; do ffmpeg -y -loglevel error -i vid/$n.mp4 -vf "scale=512:256:flags=lanczos,fps=30" -c:v roqvideo -an vid/$n.tmp.roq && mv vid/$n.tmp.roq vid/$n.roq; done
